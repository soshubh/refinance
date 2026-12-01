import test from 'node:test';
import assert from 'node:assert/strict';
import {parseBookingDate,parseBookingTime,availableBookingTimes,bookingToday} from '../lib/booking-availability.mjs';
const now=new Date('2026-11-30T10:15:00Z'); // 3:45 PM IST
 test('dates accept relative days, ordinals, month names and numeric dates',()=>{
 assert.equal(parseBookingDate('today',now),'2026-11-30');assert.equal(parseBookingDate("today's date",now),'2026-11-30');
 assert.equal(parseBookingDate('tomorrow',now),'2026-12-01');assert.equal(parseBookingDate('12th December',now),'2026-12-12');
 assert.equal(parseBookingDate('2026-12-12',now),'2026-12-12');assert.equal(parseBookingDate('12/12/2026',now),'2026-12-12');
 assert.equal(parseBookingDate('31 February',now),null);
 assert.equal(bookingToday(new Date('2026-11-30T20:00:00Z')),'2026-12-01');
 });
 test('slots exclude elapsed times and stay within working hours',()=>{
 assert.deepEqual(availableBookingTimes('2026-11-30',now),['4:00 PM','4:30 PM','5:00 PM','5:30 PM']);
 assert.equal(availableBookingTimes('2026-11-30',new Date('2026-11-30T12:30:00Z')).length,0);
 assert.equal(availableBookingTimes('2026-12-12',now)[0],'9:00 AM');
 assert.equal(parseBookingTime('12 am'),0);assert.equal(parseBookingTime('12 pm'),720);assert.equal(parseBookingTime('4:30 PM IST'),990);assert.equal(parseBookingTime('25:00'),null);
 });
