# Security policy

Security fixes target the latest maintained core line and the [supported environments](README.md#support). The 0.4.x line and the two Angular 8 generators are unmaintained. The migration guides describe how to replace them.

Use [private vulnerability reporting](https://github.com/schuchard/ng-schematics/security/advisories/new) if available. Otherwise contact the maintainer at the address in the [npm maintainer record](https://www.npmjs.com/package/@schuchard/schematics-core). Include the affected version, Node and Angular versions, impact and a minimal reproduction. Remove tokens and private project data. Keep details out of public issues until a fix is available.

Maintainers should check the active lockfile and both freshly installed consumers. Review all findings and block a release for unresolved high or critical findings. Confirm the affected package and runtime path before applying a dependency update.
