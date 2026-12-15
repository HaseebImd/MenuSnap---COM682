#!/usr/bin/env python3
"""Run in the student's signed-in Azure Cloud Shell. Never exports tokens or keys."""
import datetime as dt
import json
import re
import subprocess
import urllib.error
import urllib.parse
import urllib.request
import zipfile
from pathlib import Path

SUBSCRIPTION = 'cc00baec-25f5-4e8f-8657-76ea6e487f6e'
GROUP = 'rg-menusnap-cw2'
ROOT = f'/subscriptions/{SUBSCRIPTION}/resourceGroups/{GROUP}'
WORKFLOWS = ['menusnap-iups', 'menusnap-rai', 'menusnap-rsi', 'menusnap-uai', 'menusnap-dai']
OUT = Path.home() / 'menusnap-azure-evidence'


def cli(*args):
    return json.loads(subprocess.check_output(['az', *args, '-o', 'json'], text=True))


def clean(value):
    if isinstance(value, dict):
        return {key: clean(item) for key, item in value.items()
                if key.lower() not in {'access_token', 'accesskey', 'accountkey', 'connectionstring', 'authorization'}}
    if isinstance(value, list):
        return [clean(item) for item in value]
    if isinstance(value, str):
        return re.sub(r'([?&](?:sig|token|code)=)[^&\s"\']+', r'\1REDACTED', value, flags=re.I)
    return value


def main():
    subprocess.run(['az', 'account', 'set', '--subscription', SUBSCRIPTION], check=True)
    token = cli('account', 'get-access-token', '--resource', 'https://management.azure.com/')['accessToken']

    def arm(path, method='GET', body=None):
        data = None if body is None else json.dumps(body).encode()
        request = urllib.request.Request('https://management.azure.com' + path, data=data, method=method,
                                         headers={'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json'})
        try:
            with urllib.request.urlopen(request, timeout=45) as response:
                content = response.read()
                return json.loads(content) if content else {}
        except urllib.error.HTTPError as error:
            # Report the ARM error safely, without headers or token-bearing URLs.
            try:
                detail = json.loads(error.read()).get('error', {})
                message = clean(detail.get('message', 'Azure request failed'))
                code = detail.get('code', error.code)
            except (ValueError, AttributeError):
                code, message = error.code, 'Azure request failed'
            raise RuntimeError(f'{method} Azure API: {code}: {message}') from None

    OUT.mkdir(exist_ok=True)

    def save(name, value):
        (OUT / name).write_text(json.dumps(clean(value), indent=2) + '\n')

    resources = arm(ROOT + '/resources?api-version=2021-04-01')['value']
    save('resource-inventory.json', [{key: r.get(key) for key in ['name', 'type', 'location', 'id']} for r in resources])
    cosmos_path = ROOT + '/providers/Microsoft.DocumentDB/databaseAccounts/menusnap-cosmos-hamza01'
    cosmos = arm(cosmos_path + '?api-version=2024-05-15')['properties']
    container_path = cosmos_path + '/sqlDatabases/menusnap/containers/photos'
    container = arm(container_path + '?api-version=2024-05-15')['properties']['resource']
    throughput = arm(container_path + '/throughputSettings/default?api-version=2024-05-15')['properties']['resource']
    storage_path = ROOT + '/providers/Microsoft.Storage/storageAccounts/menusnapcw2hamza01'
    storage = arm(storage_path + '?api-version=2023-05-01')['properties']
    blob_service = arm(storage_path + '/blobServices/default?api-version=2023-05-01')['properties']
    photo_container = arm(storage_path + '/blobServices/default/containers/menu-photos?api-version=2023-05-01')['properties']
    settings = {
        'cosmos': {'enableFreeTier': cosmos.get('enableFreeTier'), 'capacity': cosmos.get('capacity'),
                   'partitionKey': container.get('partitionKey'), 'throughput': throughput.get('throughput')},
        'storage': {key: storage.get(key) for key in
                    ['minimumTlsVersion', 'supportsHttpsTrafficOnly', 'allowBlobPublicAccess', 'publicNetworkAccess']},
        'blobService': {key: blob_service.get(key) for key in ['deleteRetentionPolicy', 'containerDeleteRetentionPolicy', 'isVersioningEnabled']},
        'photoContainerPublicAccess': photo_container.get('publicAccess')}
    save('resource-settings.json', settings)
    print('Read current Cosmos, partition/throughput and Storage settings (no keys).')
    for name in WORKFLOWS:
        resource = ROOT + '/providers/Microsoft.Logic/workflows/' + name
        live = arm(resource + '?api-version=2019-05-01')
        props = live['properties']
        definition = props['definition']
        # Retain only connection resource references; never export authentication material.
        connections = props.get('parameters', {}).get('$connections', {}).get('value', {})
        safe_connections = {key: {field: item[field] for field in ['id', 'connectionId', 'connectionName'] if field in item}
                            for key, item in connections.items()}
        secure = [key for key, param in definition.get('parameters', {}).items()
                  if str(param.get('type', '')).lower().startswith('secure')]
        for key in secure:
            definition['parameters'][key].pop('defaultValue', None)
        save(name + '.json', {'definition': definition, 'parameters': {
            '$connections': {'type': 'Object', 'value': safe_connections}}})
        runs = arm(resource + '/runs?api-version=2019-05-01&$top=10')
        save(name + '-runs.json', [{'name': r['name'], **{key: r.get('properties', {}).get(key)
             for key in ['status', 'startTime', 'endTime']}} for r in runs.get('value', [])])
        print('Exported:', name, '(definition and run statuses only)')

    upload = ROOT + '/providers/Microsoft.Logic/workflows/menusnap-iups'
    alert_path = ROOT + '/providers/Microsoft.Insights/metricAlerts/menusnap-upload-failures'
    alert = {
        'location': 'global',
        'tags': {'project': 'MenuSnap', 'purpose': 'CW2 monitoring'},
        'properties': {
            'description': 'MenuSnap upload workflow has failed runs. Inspect Logic App run history to diagnose.',
            'severity': 2, 'enabled': True, 'scopes': [upload],
            'evaluationFrequency': 'PT1M', 'windowSize': 'PT5M', 'autoMitigate': True,
            'criteria': {
                'odata.type': 'Microsoft.Azure.Monitor.SingleResourceMultipleMetricCriteria',
                'allOf': [{'name': 'FailedUploadRuns', 'metricName': 'RunsFailed',
                           'metricNamespace': 'Microsoft.Logic/workflows', 'timeAggregation': 'Total',
                           'operator': 'GreaterThan', 'threshold': 0, 'criterionType': 'StaticThresholdCriterion'}]},
            'actions': []}}
    arm(alert_path + '?api-version=2018-03-01', 'PUT', alert)
    saved = arm(alert_path + '?api-version=2018-03-01')
    save('monitoring-alert.json', saved)
    print('Verified enabled Azure Monitor rule:', saved['name'])
    print('The rule records alerts in Azure Monitor; no email/SMS action is configured.')
    now = dt.datetime.now(dt.timezone.utc)
    start = now - dt.timedelta(hours=24)
    span = start.strftime('%Y-%m-%dT%H:%M:%SZ') + '/' + now.strftime('%Y-%m-%dT%H:%M:%SZ')
    query = urllib.parse.urlencode({'api-version': '2018-01-01', 'metricnames': 'RunsFailed,RunsSucceeded',
                                   'timespan': span, 'interval': 'PT1H', 'aggregation': 'Total'})
    metrics = arm(upload + '/providers/Microsoft.Insights/metrics?' + query)
    save('monitoring-metrics.json', metrics)
    summary = {}
    for metric in metrics.get('value', []):
        summary[metric['name']['value']] = sum(point.get('total', 0) or 0
            for series in metric.get('timeseries', []) for point in series.get('data', []))
    save('verification-summary.json', {'verifiedAt': dt.datetime.now(dt.timezone.utc).isoformat(),
         'alertEnabled': saved['properties']['enabled'], 'uploadMetricsLast24Hours': summary,
         'workflowExports': WORKFLOWS, 'notifications': 'Azure Monitor portal only'})
    print('Upload metrics, last 24 hours:', summary)
    archive = OUT.with_suffix('.zip')
    with zipfile.ZipFile(archive, 'w', zipfile.ZIP_DEFLATED) as output:
        for file in OUT.glob('*.json'):
            output.write(file, file.name)
    print('\nDownload this evidence archive using Cloud Shell Manage files > Download:')
    print(archive)


if __name__ == '__main__':
    main()
