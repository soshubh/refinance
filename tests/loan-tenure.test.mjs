import test from 'node:test';
import assert from 'node:assert/strict';
import {parseLoanTenure} from '../lib/loan-tenure.mjs';
import {predefinedReply} from '../lib/predefined-chat.mjs';
import {validateProfileEdit} from '../lib/profile-edit.mjs';
test('tenure supports months, years, mixed units, reversed order and written numbers',()=>{
 for(const [input,expected] of [['12',12],['12 months',12],['6 years',72],['six years twelve months',84],['6 years 6 months',78],['12 months and 6 years',84],['1.5 years',18],['6y 12m',84],['twenty-four months',24]])assert.equal(parseLoanTenure(input),expected,input);
 for(const input of ['-6 months','0 years','601 months','1.2 months','6 years nonsense','12 months six'])assert.equal(parseLoanTenure(input),null,input);
 assert.equal(validateProfileEdit('months','six years six months').value,78);
});
test('current loan and comparison use the same mixed-unit parser',()=>{
 const profile={residence:'India',employment:'Unemployed',citizenship:'India',university:'Cornell',lender:'SBI',balance:500000,currency:'INR',rate:12};
 const intake=predefinedReply('6 years 12 months',profile,{intake:true});assert.equal(intake.profile.months,84);
 const comparison=predefinedReply('six years six months',{...profile,months:84},{scenario:{rate:8,field:'months'}});assert.equal(comparison.state.scenario.months,78);
});
