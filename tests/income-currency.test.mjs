import test from 'node:test';
import assert from 'node:assert/strict';
import {parseIncomeCurrency} from '../lib/income-currency.mjs';
import {cleanProfile} from '../lib/chat-assistant.mjs';
import {predefinedReply} from '../lib/predefined-chat.mjs';
test('income accepts common currency codes, names and other ISO currencies',()=>{
 for(const [text,code] of [['GBP','GBP'],['euros','EUR'],['Canadian dollars','CAD'],['Singapore dollars','SGD'],['5000 AED','AED'],['£5000','GBP'],['chf','CHF'],['Swiss francs','CHF']])assert.equal(parseIncomeCurrency(text),code,text);
 assert.equal(parseIncomeCurrency('Other currency'),null);
 assert.equal(cleanProfile({incomeCurrency:'GBP'}).incomeCurrency,'GBP');
 const profile={residence:'United Kingdom',citizenship:'United Kingdom',employment:'Employed',income:5000};
 const reply=predefinedReply('GBP',profile,{intake:true});assert.equal(reply.profile.incomeCurrency,'GBP');
 assert.equal(cleanProfile({currency:'EUR'}).currency,null);
});
