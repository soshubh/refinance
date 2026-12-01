import test from 'node:test';
import assert from 'node:assert/strict';
import {isPersonalResultRequest,prototypeLoginStep} from '../lib/prototype-login.mjs';
test('personal result intents require login while exploration remains open',()=>{
 for (const text of ['Show offers','Show my savings','Compare scenarios']) assert(isPersonalResultRequest(text));
 for (const text of ['Explore refinancing','Check my eligibility','View testimonials']) assert.equal(isPersonalResultRequest(text),false);
});
test('phone alone cannot log in; any non-empty prototype OTP completes login',()=>{
 let result=prototypeLoginStep({phase:'phone'},'+12025550100');
 assert.equal(result.state.phase,'otp');assert.equal(result.contact,undefined);
 assert.equal(prototypeLoginStep(result.state,'').contact,undefined);
 assert.equal(prototypeLoginStep(result.state,'any code').contact.prototypeLogin,true);
 result=prototypeLoginStep(result.state,'123456');assert.equal(result.contact.prototypeLogin,true);assert.equal(result.contact.verified,false);assert.equal(result.state.phase,null);
 assert.equal(prototypeLoginStep({phase:'phone'},'cancel').cancelled,true);
});

test('optional login can be skipped, but the comparison result gate cannot',()=>{
 const optional=prototypeLoginStep({phase:'phone',optional:true},'Skip for now');
 assert.equal(optional.cancelled,true);
 const required=prototypeLoginStep({phase:'otp',phone:'+12025550100'},'Skip for now');
 assert.equal(required.contact,undefined);assert.equal(required.state.phase,'otp');
 const verified=prototypeLoginStep(required.state,'any otp');assert.equal(verified.contact.prototypeLogin,true);
});

test('phone login ignores spaces including pasted non-breaking spaces',()=>{
 for(const phone of ['+1 202 555 0100',' +1\u00a0202\u00a0555\u00a00100 ']) {
  const result=prototypeLoginStep({phase:'phone'},phone);
  assert.equal(result.state.phone,'+12025550100');assert.equal(result.state.phase,'otp');
 }
});
