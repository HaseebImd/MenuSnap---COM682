#!/usr/bin/env python3
"""Package the reviewed workflows into one self-contained Cloud Shell updater."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
names = ['menusnap-iups', 'menusnap-rai', 'menusnap-rsi', 'menusnap-uai', 'menusnap-dai']
payload = {name: json.loads((ROOT / 'workflows' / (name + '.json')).read_text())['definition'] for name in names}


def validate_actions(actions, seen, depth=0):
    assert depth <= 8, 'Workflow nesting exceeds the Consumption limit.'
    for name, action in actions.items():
        assert name not in seen, 'Duplicate workflow action: ' + name
        seen.add(name)
        assert set(action.get('runAfter', {})).issubset(actions), 'Invalid sibling dependency: ' + name
        if action['type'] == 'InitializeVariable':
            assert depth == 0, 'Variable initialization must be at root: ' + name
        if action['type'] == 'ParseJson':
            schema = action['inputs']['schema']
            assert '"pattern"' not in json.dumps(schema), 'Unsupported ParseJson pattern: ' + name
        if action['type'] == 'Response' and action['inputs']['statusCode'] == 204:
            assert 'body' not in action['inputs'], '204 response must have no body.'
        validate_actions(action.get('actions', {}), seen, depth + 1)
        validate_actions(action.get('else', {}).get('actions', {}), seen, depth + 1)


for name, definition in payload.items():
    assert definition['contentVersion'] == '1.1.0.0', name
    assert list(definition['triggers']) == ['When_an_HTTP_request_is_received'], name
    validate_actions(definition['actions'], set())

runner = '''#!/usr/bin/env python3
# Reviewed MenuSnap backend update. Keeps existing resource/trigger IDs and connections.
import datetime as dt
import copy
import json
import subprocess
import urllib.error
import urllib.request
from pathlib import Path

SUBSCRIPTION = 'cc00baec-25f5-4e8f-8657-76ea6e487f6e'
GROUP = 'rg-menusnap-cw2'
DEFINITIONS = json.loads(PAYLOAD_LITERAL)

def main():
    token = json.loads(subprocess.check_output(['az', 'account', 'get-access-token', '--subscription', SUBSCRIPTION, '--resource', 'https://management.azure.com/', '-o', 'json'], text=True))['accessToken']
    def arm(name, body=None):
        url = f'https://management.azure.com/subscriptions/{SUBSCRIPTION}/resourceGroups/{GROUP}/providers/Microsoft.Logic/workflows/{name}?api-version=2019-05-01'
        request = urllib.request.Request(url, method='GET' if body is None else 'PUT',
            data=None if body is None else json.dumps(body).encode(),
            headers={'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json'})
        try:
            with urllib.request.urlopen(request, timeout=60) as response:
                return json.load(response)
        except urllib.error.HTTPError as error:
            detail = json.loads(error.read()).get('error', {})
            raise RuntimeError(f"{name}: {detail.get('code', error.code)}: {detail.get('message', 'Azure update failed')}") from None
    def writable(resource, definition):
        # PUT needs location and connection parameters. Exclude computed resource fields.
        body = {key: copy.deepcopy(resource[key]) for key in ['location', 'tags'] if key in resource}
        props = resource['properties']
        body['properties'] = {key: copy.deepcopy(props[key]) for key in
            ['parameters', 'state', 'accessControl', 'integrationAccount', 'integrationServiceEnvironment'] if key in props}
        body['properties']['definition'] = definition
        identity = resource.get('identity')
        if identity:
            body['identity'] = {'type': identity['type']}
            if identity.get('userAssignedIdentities'):
                body['identity']['userAssignedIdentities'] = {key: {} for key in identity['userAssignedIdentities']}
        return body
    originals = {}
    for name in DEFINITIONS:
        original = arm(name)
        if original['properties']['state'] != 'Enabled':
            raise RuntimeError(name + ' is not enabled; stop for review.')
        if set(original['properties']['definition']['triggers']) != set(DEFINITIONS[name]['triggers']):
            raise RuntimeError(name + ' trigger differs; stop to preserve callback URLs.')
        originals[name] = writable(original, original['properties']['definition'])
    backup = Path.home() / ('menusnap-backup-' + dt.datetime.now(dt.timezone.utc).strftime('%Y%m%d%H%M%S') + '.json')
    backup.write_text(json.dumps(originals, indent=2))
    backup.chmod(0o600)
    changed = []
    try:
        for name, definition in DEFINITIONS.items():
            # Include the in-flight resource in rollback if verification/transport fails.
            changed.append(name)
            body = copy.deepcopy(originals[name])
            body['properties']['definition'] = definition
            arm(name, body)
            verified = arm(name)
            if verified['properties']['definition']['contentVersion'] != '1.1.0.0':
                raise RuntimeError(name + ': version verification failed.')
            print('Updated and verified:', name, flush=True)
    except Exception:
        print('Update failed; restoring original definitions.', flush=True)
        for name in reversed(changed):
            try:
                arm(name, originals[name])
                print('Restored:', name, flush=True)
            except Exception:
                print('RESTORE NEEDS MANUAL REVIEW:', name, flush=True)
        raise
    print('All five workflows updated. Existing callback URLs and connection settings preserved.')
    print('Backup:', backup)

if __name__ == '__main__':
    main()
'''
runner = runner.replace('PAYLOAD_LITERAL', repr(json.dumps(payload, separators=(',', ':'))))
compile(runner, 'apply-workflows.py', 'exec')
output = ROOT / 'configuration/private/apply-workflows.py'
output.parent.mkdir(parents=True, exist_ok=True)
output.write_text(runner)
output.chmod(0o600)
print('Ready for Cloud Shell upload:', output)
