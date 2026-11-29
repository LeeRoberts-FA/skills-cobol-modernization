# Accounting modernization test plan

Legacy runtime evidence: [GnuCOBOL 3.2.0 CI run 46204898008](https://github.com/LeeRoberts-FA/skills-cobol-modernization/actions/runs/46204898008), job 141165203895. Original source compiled unchanged. Results below were observed in the job log. All scenarios use fictional data, not real school accounts.

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status (Pass/Fail) | Comments |
|---|---|---|---|---|---|---|---|
| T01 | Initial balance | New process | Choose 1 | 001000.00 | 001000.00 | Pass | View is read-only |
| T02 | Credit | Balance 1000.00 | Choose 2; enter 125.50; choose 1 | 001125.50 | 001125.50 | Pass | Decimal amount |
| T03 | Debit | Balance 1125.50 | Choose 3; enter 25.50; choose 1 | 001100.00 | 001100.00 | Pass | Decimal amount |
| T04 | Insufficient funds | Balance 1100.00 | Choose 3; enter 2000; choose 1 | Error; 001100.00 unchanged | Insufficient funds; 001100.00 | Pass | No write |
| T05 | Invalid menu | Running | Choose 9 | Invalid choice; menu repeats | Error then menu/exit | Pass | No state change intended |
| T06 | Exit | Running | Choose 4 | Goodbye; process exits | Goodbye; exit 0 | Pass | Bounded by timeout |
| T07 | Process restart | Prior session changed balance | Start new process; choose 1 | 001000.00 | 001000.00 | Pass | No persistent storage |
| T08 | Exact debit | Balance 1000.00 | Choose 3; enter 1000; choose 1 | 000000.00 | 000000.00 | Pass | Equality permitted |
| T09 | Zero debit | Balance 0.00 | Choose 3; enter 0; choose 1 | 000000.00 | 000000.00 | Pass | No negative balance |
| T10 | Malformed/negative/overprecision input | Running | Enter invalid amount | Characterize legacy; modern version rejects clearly | Not measured | Pending | Explicit modernization policy, not proven legacy parity |
| T11 | Maximum representable balance and overflow | Running | Credit beyond 999999.99 | Modern version rejects overflow without changing balance | Not measured | Pending | Intentional guard; legacy overflow unspecified |
| T12 | Unexpected EOF | Running | Close input during menu or amount prompt | Modern version exits without hanging | Not measured | Pending | Robustness policy |

Node.js implementation must use integer cents, preserve the observed menu and messages and process-local behavior. Strict input validation, overflow protection and EOF handling are explicit modern safety improvements, not claims about legacy malformed input behavior. Compare both executables' complete output for representative valid sessions; use unit tests for business rules and CLI tests for menu interaction. No Copilot IDE or local user acceptance claimed.
