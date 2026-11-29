# Modernized accounting CLI

Run `npm start` and `npm test` in this directory (Node.js 20+). No third-party packages or services. Use the provided VS Code launch configuration or `node src/accounting/index.js` from the repository root.

The original COBOL sources remain unchanged. Balances are held in integer cents and process-local memory. There are no real school accounts, persistent database, network services or authentication. The code preserves the observed valid-input menu and monetary behavior. Explicit strict decimal parsing, overflow rejection and EOF handling are intentional modern robustness changes; malformed legacy inputs were not characterized. The independent parity workflow compares complete legacy and modern transcripts for three representative sessions.

See ../../docs/TESTPLAN.md and ../../docs/README.md. Implementation by ChatGPT alternative-agent workflow, not a live Copilot IDE session.
