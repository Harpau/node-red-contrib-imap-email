# Contributing

This file is for people who change the package. Using the nodes is described
in the [README](README.md).

## Development Setup

```bash
git clone https://github.com/Harpau/node-red-contrib-imap-email.git
cd node-red-contrib-imap-email
npm install
```

Node.js `>=22.0.0` is required. To try a checkout in a Node-RED instance, link
it:

```bash
cd /path/to/node-red-contrib-imap-email
npm link

cd ~/.node-red
npm link @compeso/node-red-contrib-imap-email
```

Or install the current state of the repository from GitHub:

```bash
cd ~/.node-red
npm install github:Harpau/node-red-contrib-imap-email
```

Restart Node-RED afterwards. Use a test instance and a test mailbox, not a
production system.

## Checks

Run these before every pull request:

```bash
npm install
npm audit --omit=dev
npm test
npm run pack:check
git diff --check
```

Changes to the connection check on start, to the contracts with the IMAP
library or to the node lifecycle also need the Node-RED integration tests. They
run against a separate installation of Node-RED and of the freshly packed
module:

```bash
NODE_RED_TEST_DIR=/path/to/isolated-install npm run test:integration
```

The [release checklist](docs/RELEASE_DE.md) (German) describes how to set up
that installation, the strict minimum-version installs, the tests with the
actual libraries and the provider test. External provider tests and current
GitHub CI results are release requirements; historical results do not
establish readiness for a new version.

Do not run a plain `npm pack` in the repository root. Tarballs kept there are
evidence of earlier tests; pack with `--pack-destination` to a directory
outside the repository instead.

## Rules

- No credentials, tokens or private endpoints in tests, examples or
  documentation. Tests run against a local synthetic IMAP server.
- Message content is untrusted input. Parsing stays in the worker thread.
- `imap email in` must never search or load a whole mailbox.
- The public node types are `imap-email account`, `imap-email in` and
  `imap-email ack`. A node saved by an earlier version must stay valid in the
  editor; a new setting has to accept a missing value and use its default.
- A change that users can see needs an entry in [CHANGELOG.md](CHANGELOG.md)
  and, where it applies, in the README, the node help and the examples.
- Do not publish this package to npm or flows.nodered.org without explicit
  human approval.

Architecture and binding requirements are in [AGENTS.md](AGENTS.md) and in the
[design decisions](docs/design-decisions-imap-email.md).

## Security

Report suspected vulnerabilities privately as described in the
[security policy](SECURITY.md), not in a public issue or pull request.
