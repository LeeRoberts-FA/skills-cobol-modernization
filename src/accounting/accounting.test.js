'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {spawnSync} = require('node:child_process');
const path = require('node:path');
const {Account, parseAmount, formatBalance, MAX_CENTS} = require('./index');
function session(input) {
  const p = spawnSync(process.execPath,[path.join(__dirname,'index.js')],{input,encoding:'utf8',timeout:5000});
  assert.ifError(p.error); assert.equal(p.status,0,p.stderr); return p.stdout;
}
test('T01 initial balance and formatting',()=>assert.equal(formatBalance(new Account().total()),'001000.00'));
test('T02 exact credit',()=>assert.equal(new Account().credit(parseAmount('125.50')),112550));
test('T03 exact debit',()=>{const a=new Account(112550);assert.equal(a.debit(parseAmount('25.50')),true);assert.equal(a.total(),110000);});
test('T04 insufficient funds preserves balance',()=>{const a=new Account(110000);assert.equal(a.debit(200000),false);assert.equal(a.total(),110000);});
test('T05 invalid choice and T06 exit',()=>{const s=session('9\n4\n');assert.match(s,/Invalid choice, please select 1-4\./);assert.match(s,/Exiting the program\. Goodbye!/);});
test('T07 process restart',()=>{assert.match(session('2\n125.50\n4\n'),/001125\.50/);assert.match(session('1\n4\n'),/001000\.00/);});
test('T08 exact debit and T09 zero debit',()=>{const a=new Account();assert.equal(a.debit(100000),true);assert.equal(a.debit(0),true);assert.equal(a.total(),0);});
test('T10 strict invalid amounts',()=>{for(const x of ['-1','1.234','abc','','1e3','1000000','NaN'])assert.throws(()=>parseAmount(x),RangeError);const a=new Account();assert.throws(()=>a.credit(1.5),RangeError);assert.equal(a.total(),100000);assert.match(session('2\n-1\n1\n4\n'),/Current balance: 001000\.00/);});
test('T11 overflow and upper bound',()=>{const a=new Account(MAX_CENTS-1);assert.equal(a.credit(1),MAX_CENTS);assert.throws(()=>a.credit(1),RangeError);assert.equal(a.total(),MAX_CENTS);});
test('T12 EOF terminates',()=>{assert.match(session(''),/Goodbye!/);assert.match(session('2\n'),/Goodbye!/);});
test('representative CLI session retains balances and error messages',()=>{const s=session('1\n2\n125.50\n1\n3\n25.50\n1\n3\n2000\n1\n9\n4\n');for(const msg of ['Current balance: 001000.00','Amount credited. New balance: 001125.50','Amount debited. New balance: 001100.00','Insufficient funds for this debit.','Current balance: 001100.00','Invalid choice, please select 1-4.','Exiting the program. Goodbye!'])assert.ok(s.includes(msg),msg);});
