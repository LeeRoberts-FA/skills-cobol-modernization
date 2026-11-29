# Legacy COBOL accounting system

## Scope and evidence

This is a source-derived analysis of the supplied fictional Mergington High School accounting exercise. Documentation prepared with ChatGPT as an alternative development assistant; no Copilot IDE session or COBOL runtime execution is claimed for this step. The source is a single balance demonstration, not a complete school accounting product.

## Source modules

| File | Program | Responsibility |
|---|---|---|
| `src/cobol/main.cob` | MainProgram | Displays menu, accepts a one-digit choice, dispatches TOTAL, CREDIT or DEBIT to Operations, loops until exit. Invalid menu choices produce an error message. |
| `src/cobol/operations.cob` | Operations | Reads balance through DataProgram, displays totals, accepts credit/debit amounts, performs arithmetic and applies insufficient-funds rule before debit. |
| `src/cobol/data.cob` | DataProgram | Holds a working-storage balance initialized to 1000.00; READ copies it to the caller, WRITE copies the caller's balance into storage. |

## Observed business rules

- One balance begins at 1000.00.
- Menu 1 displays the current balance without intentionally modifying it.
- Menu 2 reads the balance, adds the accepted amount, writes and displays the new balance.
- Menu 3 permits subtraction when the current balance is greater than or equal to the accepted amount; otherwise it displays an insufficient-funds message and does not write.
- Menu 4 exits and prints a goodbye message. Other choices produce an invalid-choice message and return to the menu.
- Amount and balance fields use unsigned `PIC 9(6)V99`: six integer digits and two implied decimal digits. The source contains no explicit input-validation or overflow handling. Actual ACCEPT behavior for malformed, negative or out-of-range input must be characterized through the original compiler/runtime before deciding parity.
- The balance is process-local working storage. There are no files, databases, student identifiers, account records, transaction history, authentication or durable persistence in the supplied implementation. Do not invent these features as existing behavior.
- Linkage passes operation codes and the balance. The READ/WRITE literals and six-character operation field deserve runtime verification with the actual compiler rather than assumptions about padding.

## Modernization requirements

Preserve menu operations, starting balance, decimal monetary precision, read/write separation, exact-balance debit, insufficient-funds behavior and exit flow. Characterize ambiguous legacy input behavior before introducing explicit validation. Prefer integer cents or exact decimal arithmetic in Node.js; document intentional differences rather than silently changing rules.

## Data flow

```mermaid
sequenceDiagram
    actor User
    participant Main as MainProgram
    participant Ops as Operations
    participant Data as DataProgram
    loop Until choice 4
        Main->>User: Display menu and accept choice
        alt View balance
            Main->>Ops: TOTAL
            Ops->>Data: READ
            Data-->>Ops: Stored balance
            Ops-->>User: Current balance
        else Credit
            Main->>Ops: CREDIT
            Ops->>User: Request amount
            User-->>Ops: Amount
            Ops->>Data: READ
            Data-->>Ops: Balance
            Ops->>Data: WRITE balance plus amount
            Ops-->>User: Updated balance
        else Debit
            Main->>Ops: DEBIT
            Ops->>User: Request amount
            User-->>Ops: Amount
            Ops->>Data: READ
            Data-->>Ops: Balance
            alt Sufficient funds
                Ops->>Data: WRITE balance minus amount
                Ops-->>User: Updated balance
            else Insufficient funds
                Ops-->>User: Insufficient funds
            end
        else Exit
            Main-->>User: Goodbye
        else Invalid choice
            Main-->>User: Invalid choice
        end
    end
```

Next: compile the unchanged legacy program, observe representative and edge-case behavior, and create a reproducible test plan before implementing Node.js.
