import test from 'node:test';
import assert from 'node:assert/strict';
import {parseFinancialAmount} from '../lib/financial-input.mjs';
import {predefinedReply} from '../lib/predefined-chat.mjs';
test('amounts accept common units, currencies, commas, words and natural phrasing',()=>{
 for(const [text,value] of [['5 lakh INR',500000],['50k rupees',50000],['₹5,00,000',500000],['my outstanding balance is five lakh rupees',500000],['USD 50 thousand',50000],['2.5 cr INR',25000000]])assert.equal(parseFinancialAmount(text).value,value,text);
 assert(parseFinancialAmount('50000 Lakh Inr').needsClarification);
 assert.equal(parseFinancialAmount('-5000 INR').value,-5000);
 assert.equal(parseFinancialAmount('50000 or 500000 INR'),null);
});
test('ambiguous amounts are clarified without overwriting the profile; currency can be answered separately',()=>{
 const profile={residence:'India',employment:'Unemployed',citizenship:'India',university:'Cornell',lender:'SBI'};
 const ambiguous=predefinedReply('50000 Lakh Inr',profile,{intake:true});assert.match(ambiguous.reply,/Did you mean/);assert.equal(ambiguous.profile.balance,undefined);assert(ambiguous.suggestions.includes('INR 50000'));
 const accepted=predefinedReply('INR 50000',profile,{intake:true});assert.equal(accepted.profile.balance,50000);assert.equal(accepted.profile.currency,'INR');
 const noCurrency=predefinedReply('50000',profile,{intake:true});assert.equal(noCurrency.profile.balance,50000);assert.match(noCurrency.reply,/currency/);
 const withCurrency=predefinedReply('INR',noCurrency.profile,noCurrency.state);assert.equal(withCurrency.profile.balance,50000);assert.equal(withCurrency.profile.currency,'INR');
});
