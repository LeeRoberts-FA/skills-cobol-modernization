'use strict';
const readline = require('node:readline');
const MAX_CENTS = 99999999;
function parseAmount(input) {
  if (typeof input !== 'string' || !/^\d{1,6}(?:\.\d{1,2})?$/.test(input.trim())) {
    throw new RangeError('Enter a nonnegative amount with up to two decimal places.');
  }
  const [whole, fraction = ''] = input.trim().split('.');
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
}
function formatBalance(cents) {
  return String(Math.floor(cents / 100)).padStart(6, '0') + '.' + String(cents % 100).padStart(2, '0');
}
function validateCents(value) {
  if (!Number.isSafeInteger(value) || value < 0 || value > MAX_CENTS) throw new RangeError('Invalid amount.');
}
class Account {
  constructor(balance = 100000) { validateCents(balance); this.balance = balance; }
  total() { return this.balance; }
  credit(amount) {
    validateCents(amount);
    if (this.balance + amount > MAX_CENTS) throw new RangeError('Credit exceeds maximum balance.');
    this.balance += amount; return this.balance;
  }
  debit(amount) {
    validateCents(amount);
    if (amount > this.balance) return false;
    this.balance -= amount; return true;
  }
}
const MENU = [
  '--------------------------------', 'Account Management System', '1. View Balance',
  '2. Credit Account', '3. Debit Account', '4. Exit',
  '--------------------------------', 'Enter your choice (1-4): '
];
async function run(input = process.stdin, output = process.stdout) {
  const account = new Account();
  const rl = readline.createInterface({input, crlfDelay: Infinity, terminal: false});
  const lines = rl[Symbol.asyncIterator]();
  const say = message => output.write(message + '\n');
  const next = async () => { const v = await lines.next(); return v.done ? null : v.value.trim(); };
  try {
    for (;;) {
      MENU.forEach(say);
      const choice = await next();
      if (choice === null || choice === '4') break;
      if (choice === '1') say('Current balance: ' + formatBalance(account.total()));
      else if (choice === '2' || choice === '3') {
        say(choice === '2' ? 'Enter credit amount: ' : 'Enter debit amount: ');
        const raw = await next();
        if (raw === null) break;
        try {
          const amount = parseAmount(raw);
          if (choice === '2') say('Amount credited. New balance: ' + formatBalance(account.credit(amount)));
          else if (account.debit(amount)) say('Amount debited. New balance: ' + formatBalance(account.total()));
          else say('Insufficient funds for this debit.');
        } catch (err) {
          if (!(err instanceof RangeError)) throw err;
          say(err.message);
        }
      } else say('Invalid choice, please select 1-4.');
    }
    say('Exiting the program. Goodbye!');
  } finally { rl.close(); }
}
module.exports = { Account, parseAmount, formatBalance, run, MAX_CENTS };
if (require.main === module) run().catch(err => { console.error(err.message); process.exitCode = 1; });
