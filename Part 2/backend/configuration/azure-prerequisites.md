# Azure access and prerequisites

The application is deployed and verified in Azure for Students, resource group rg-menusnap-cw2, Italy North. See resource-inventory.md for the current values. Earlier statements that no resources or tooling existed are superseded.

Management changes require authorized access to that subscription, normally through the student's Portal/Cloud Shell session. The local Azure CLI is installed in an isolated environment but has no authenticated subscription session; a visible Chrome login is not automatically a CLI login. Never bypass university Conditional Access. Cloud Shell can use an ephemeral Bash session with no mounted Storage account. Upload scripts again if that session ends.

Microsoft.Insights registration was completed for monitoring. If a fresh authorized subscription reports MissingSubscriptionRegistration, register the specific required provider and retry; do not change region/security policy to work around provisioning failures.

Application operation requires the existing Blob container, Cosmos container and two connector connections. Preserve resource names and trigger identities on update. Obtain callback URLs privately from each HTTP trigger; keep them out of source control.

The actual multipart upload contract and 8 MiB prototype cap were validated against the deployed workflows. Lab 6 and tutor-specific instructions were not supplied; do not claim that this proves exact reproduction of an unseen lab. The supplied CW2 brief was reviewed and requires Azure CRUD, Git CI/CD and useful advanced services; it does not mandate extra Functions, SQL or a new authentication service for this CW1 design.
