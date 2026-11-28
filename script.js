
const form=document.querySelector('#loan-form'),amount=document.querySelector('#amount'),rate=document.querySelector('#rate'),months=document.querySelector('#months'),years=document.querySelector('#years'),newRate=document.querySelector('#new-rate'),fx=document.querySelector('#fx');
let loanCurrency='INR',displayCurrency='INR',path='INR';
const money=(value,currency=loanCurrency)=>new Intl.NumberFormat(currency==='INR'?'en-IN':'en-US',{style:'currency',currency,maximumFractionDigits:0}).format(value);
function payment(p,r,n){const m=r/1200;return m===0?p/n:p*m/(1-Math.pow(1+m,-n));}
function updateCalculator(){
form.querySelectorAll('input[type="range"]').forEach(slider=>{
  const min=Number(slider.min)||0, max=Number(slider.max)||100;
  const progress=max>min?((Number(slider.value)-min)/(max-min))*100:0;
  slider.style.setProperty('--slider-progress',`${Math.max(0,Math.min(100,progress))}%`);
});
 document.querySelector('#years-label').textContent=years.value+' yrs';document.querySelector('#rate-label').textContent=Number(newRate.value).toFixed(2)+'%';
 const valid=[amount,rate,months].every(el=>el.value!==''&&el.validity.valid);const conversion=path==='CONVERT';const needsDisplayFX=displayCurrency!==loanCurrency;document.querySelector('#fx-field').hidden=!(conversion||needsDisplayFX);const savingsFxNote=document.querySelector('#savings-fx-note');savingsFxNote.hidden=!needsDisplayFX;savingsFxNote.textContent='Converted using example rate ₹'+fx.value+' per USD; not a live quote.';
 document.querySelectorAll('.calc-highlights span').forEach(el => el.textContent = '');
 const resultIds=['total-saving','next-emi','next-interest','next-total','emi-change','old-emi','old-interest','old-total'];
 if(!valid||(conversion&&(!fx.value||!fx.validity.valid))){resultIds.forEach(id=>document.getElementById(id).textContent='—');document.querySelector('#current-emi').value=valid?money(payment(+amount.value,+rate.value,+months.value)):'';document.querySelector('#calc-status').textContent=conversion?'Enter an exchange rate to calculate your comparison.':'Enter valid loan details to calculate savings.';return;}
 const p=+amount.value,n=+months.value,nextN=+years.value*12,exchange=conversion?+fx.value:1,oldEMI=payment(p,+rate.value,n),nextEMI=payment(p/exchange,+newRate.value,nextN),oldTotal=oldEMI*n,nextTotal=nextEMI*nextN*exchange,saving=oldTotal-nextTotal;
 document.querySelector('#current-emi').value=money(oldEMI);const displayFX=+fx.value;document.querySelector('#total-saving').textContent=displayCurrency===loanCurrency?money(saving):displayFX>0&&fx.validity.valid?money(loanCurrency==='USD'?saving*displayFX:saving/displayFX,displayCurrency):'Enter exchange rate';document.querySelector('#new-summary').textContent='New tenure: '+years.value+' yrs · Rate: '+Number(newRate.value).toFixed(2)+'%';
 const values={'old-emi':oldEMI,'next-emi':nextEMI*exchange,'old-interest':oldTotal-p,'next-interest':nextTotal-p,'old-total':oldTotal,'next-total':nextTotal,'emi-change':nextEMI*exchange-oldEMI};const resultConversion=displayCurrency===loanCurrency?1:loanCurrency==='USD'?+fx.value:1/(+fx.value);Object.entries(values).forEach(([id,value])=>document.getElementById(id).textContent=money(value*resultConversion,displayCurrency));
 const monthlyChange = (oldEMI - nextEMI * exchange) * resultConversion;
 const emiChange = document.querySelector('#emi-change');
 const emiLabel = document.querySelector('#emi-change-label');
 const emiSavings = monthlyChange >= 0;
 emiChange.textContent = money(Math.abs(monthlyChange), displayCurrency);
 emiChange.classList.toggle('is-saving', emiSavings);
 emiLabel.textContent = emiSavings ? 'Monthly EMI savings' : 'Monthly EMI increase';
 const termChange = n - nextN;
 const interestBefore = oldTotal - p;
 const interestChange = interestBefore > 0 ? (interestBefore - (nextTotal - p)) / interestBefore * 100 : null;
 const displayValid = Number.isFinite(resultConversion) && resultConversion > 0;
 document.querySelector('#monthly-highlight').textContent = displayValid ? money(Math.abs(monthlyChange), displayCurrency) + (monthlyChange >= 0 ? ' less / month' : ' more / month') : '';
 document.querySelector('#tenure-highlight').textContent = termChange === 0 ? 'Same loan tenure' : Math.abs(termChange) + (termChange > 0 ? ' months sooner' : ' months longer');
 document.querySelector('#interest-highlight').textContent = interestChange === null ? '' : Math.abs(interestChange).toFixed(0) + (interestChange >= 0 ? '% less interest' : '% more interest');
 document.querySelector('#calc-status').textContent=(saving<0?'This scenario increases your total repayment. ':'')+(conversion?'Comparison shown in INR using your entered exchange rate.':'')+(needsDisplayFX?(+fx.value>0?' Savings converted at ₹'+fx.value+' per USD.':' Enter an exchange rate to display savings in '+displayCurrency+'.'):'');
}
document.querySelectorAll('[data-currency]').forEach(button=>button.addEventListener('click',()=>{const nextCurrency=button.dataset.currency;if(nextCurrency===loanCurrency)return;const exchangeRate=Number(fx.value);if(!(exchangeRate>0)||!fx.validity.valid){document.querySelector('#calc-status').textContent='Enter a valid exchange rate before switching loan currency.';document.querySelector('#fx-field').hidden=false;return;}amount.value=String(loanCurrency==='USD'?Number(amount.value)*exchangeRate:Number(amount.value)/exchangeRate);loanCurrency=nextCurrency;path=loanCurrency;document.querySelectorAll('[data-currency]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.currency===loanCurrency)));document.querySelectorAll('[data-path]').forEach(el=>{el.disabled=loanCurrency==='USD'?el.dataset.path!=='USD':el.dataset.path==='USD';el.setAttribute('aria-pressed',String(el.dataset.path===path));});updateCalculator();}));
document.querySelectorAll('[data-path]').forEach(button=>button.addEventListener('click',()=>{path=button.dataset.path;document.querySelectorAll('[data-path]').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));updateCalculator();}));
document.querySelectorAll('[data-display-currency]').forEach(button=>button.addEventListener('click',()=>{displayCurrency=button.dataset.displayCurrency;document.querySelectorAll('[data-display-currency]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.displayCurrency===displayCurrency)));updateCalculator();}));
form.addEventListener('input',updateCalculator);form.addEventListener('submit',event=>event.preventDefault());document.querySelectorAll('[data-contact]').forEach(button=>button.addEventListener('click',event=>{event.preventDefault();document.querySelector('#contact').showModal();}));document.querySelector('#year').textContent=new Date().getFullYear();updateCalculator();

document.querySelectorAll('.student-review').forEach(card=>{
 const quote=card.querySelector(':scope > p');
 const person=card.querySelector('.person');
 const name=person?.querySelector('strong');
 const avatar=person?.querySelector('.avatar');
 if(avatar){
  const photo=document.createElement('img');
  photo.src=card.dataset.profilePhoto || 'assets/hero-insight-outcome-portrait.png';
  photo.alt=''; photo.loading='lazy'; photo.decoding='async';
  avatar.replaceChildren(photo);
 }
 card.querySelector('a')?.remove();
 if(quote)quote.classList.add('testimonial-quote');
 if(name){
  const meta=document.createElement('span');meta.className='testimonial-profile';
  const role=document.createElement('span');role.className='testimonial-role';role.textContent='Borrower story';
  name.before(meta);meta.append(name,role);
 }
});

document.querySelectorAll('.paired-carousel').forEach(carousel => {
 const track = carousel.querySelector('.student-reviews-grid,.borrower-stories-grid');
 const slides = [...track.children];
 const controls = document.createElement('div'); controls.className = 'stories-controls';
 const progress = document.createElement('div'); progress.className = 'stories-progress';
 const fill = document.createElement('span'); progress.append(fill); progress.setAttribute('aria-hidden', 'true');
 const buttons = document.createElement('div'); buttons.className = 'stories-buttons';
 const previous = document.createElement('button'), next = document.createElement('button');
 previous.type = next.type = 'button';
 const chevron = direction => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', direction === 'left' ? 'M14 6L8 12L14 18' : 'M10 6L16 12L10 18');
  svg.append(path); return svg;
 };
 previous.append(chevron('left')); next.append(chevron('right'));
 const name = carousel.querySelector('h2,h3').textContent;
 previous.setAttribute('aria-label', 'Previous ' + name); next.setAttribute('aria-label', 'Next ' + name);
 buttons.append(previous, next); controls.append(progress, buttons); carousel.append(controls);
 let animation;
 const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
 const move = direction => {
  cancelAnimationFrame(animation);
  const width = slides[1] ? slides[1].offsetLeft - slides[0].offsetLeft : track.clientWidth;
  const start = track.scrollLeft, max = track.scrollWidth - track.clientWidth;
  const target = Math.max(0, Math.min(max, start + direction * width));
  if (reducedMotion.matches) { track.scrollLeft = target; return; }
  let started;
  const step = time => {
   started ??= time;
   const t = Math.min(1, (time - started) / 850);
   const eased = 1 - Math.pow(1 - t, 4);
   track.scrollLeft = start + (target - start) * eased;
   if (t < 1) animation = requestAnimationFrame(step);
  };
  animation = requestAnimationFrame(step);
 };
 track.addEventListener('pointerdown', () => cancelAnimationFrame(animation));
 track.addEventListener('wheel', () => cancelAnimationFrame(animation), { passive: true });
 previous.addEventListener('click', () => move(-1)); next.addEventListener('click', () => move(1));
 const update = () => {
  const max = track.scrollWidth - track.clientWidth;
  previous.disabled = track.scrollLeft <= 2; next.disabled = max <= 0 || track.scrollLeft >= max - 2;
  fill.style.width = (max <= 0 ? 100 : 15 + Math.max(0, Math.min(1, track.scrollLeft / max)) * 85) + '%';
  {
   const viewport = track.getBoundingClientRect();
   const edge = Math.min(180, viewport.width * .14);
   slides.forEach(slide => {
    const rect = slide.getBoundingClientRect();
    const center = rect.left + rect.width / 2;
    const distance = Math.min(center - viewport.left, viewport.right - center);
    const strength = Math.max(0, Math.min(1, distance / edge));
    slide.style.setProperty('--review-opacity', String(.25 + strength * .75));
    slide.style.setProperty('--review-scale', String(.94 + strength * .06));
    slide.style.setProperty('--review-offset', (reducedMotion.matches ? 0 : (1 - strength) * 16) + 'px');
   });
  }

 };
 track.addEventListener('scroll', update, { passive: true });
 if ('ResizeObserver' in window) new ResizeObserver(update).observe(track);
 update();
});

const caseStudyExcerpts={
 'Akshat: funding the finish':'A refinancing top-up helped fund the final stretch of his Monash degree.',
 'Rajeev: a fresh start':'No House, No Parents, 670 Credit Score—and a Brother He Needed to Free: How Rajeev Got 4.9% From a US Bank.',
 'Rohan: refinancing from London':'A smarter switch from a high-rate Indian loan created meaningful savings while working in London.',
 'Mandeep: releasing family collateral':'A new loan path helped release family collateral tied to her education loan.',
 'Kajal: reducing repayments in India':'A lower rate and corrected charges helped reduce monthly repayments after returning to India.',
 'Vandana: moving to USD':'Switching loan currency helped lower the cost of repayment and unlock US tax benefits.',
 'Abhijit: returning to INR':'Returning to India did not have to mean continuing a costly dollar repayment.',
 'Shashank: lowering monthly repayments':'A better rate brought down monthly repayments and reduced long-term interest.',
 'Refinancing after missed payments':'A recovery story after missed payments and several lender rejections.',
 'Arjun: refinancing on STEM OPT':'A data scientist on STEM OPT used refinancing to secure a more competitive rate.',
 'A Cornell MBA journey':'A student story about beginning again in a new country.',
 'Refinancing in two stages':'One borrower used two refinancing moves to unlock significant savings.',
 'Student life in London':'Practical insights from a graduate navigating life and study in London.',
 'Opening an NRI account abroad':'How one student opened an NRI account while living in Boston.',
 'Reconsidering a German master’s':'A candid student story about reassessing a master’s degree abroad.',
 'Students share their experiences':'Students share their experiences of studying and financing education abroad.',
 'Education funding experiences':'Real stories from students navigating education funding choices.',
 'Borrower savings in practice':'A closer look at what refinancing savings can mean in real life.',
 'Personal statements for Harvard':'Student insights on the personal statements behind successful applications.',
 'Inside the Brandeis experience':'An inside view of the Brandeis student experience.'
};
document.querySelectorAll('.borrower-story').forEach(story=>{const title=story.querySelector('h4');const excerpt=caseStudyExcerpts[title?.textContent.trim()];if(excerpt){const copy=document.createElement('p');copy.className='story-excerpt';copy.textContent=excerpt;title.after(copy);}});

const reasons=document.querySelector('.hero-reasons');
if(reasons&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
 reasons.querySelectorAll('li').forEach((item,index)=>item.style.setProperty('--reason-index',index));
 const reasonsObserver=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){reasons.classList.add('is-entering');reasonsObserver.disconnect();}},{threshold:.15});
 reasonsObserver.observe(reasons);
}

const processSteps=document.querySelector('.process .steps');
if(processSteps){
 const showProcessSteps=()=>processSteps.classList.add('is-visible');
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window)){showProcessSteps();}
 else{const processObserver=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){showProcessSteps();processObserver.disconnect();}},{threshold:.25});processObserver.observe(processSteps);}
}

if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches&&'IntersectionObserver' in window){
 const revealTargets=document.querySelectorAll('.hero-copy>h1,.hero-copy>.actions,.hero-copy>.review-strip,.calc-heading,.calc-grid>.calc-panel,.calc-results>.calc-saving,.calc-results>.calc-panel,.process-intro,.process .help,.stories>.wrap>h2,.stories-description,.student-review,.case-studies>.wrap>h2,.borrower-story,.faq-intro,.faq-list>details,.footer-brand,.footer-links,.footer-bottom');
 const pageObserver=new IntersectionObserver(entries=>{let stagger=0;entries.forEach(entry=>{if(!entry.isIntersecting)return;entry.target.style.setProperty('--reveal-delay',Math.min(stagger++*70,210)+'ms');entry.target.classList.remove('page-reveal-pending');entry.target.classList.add('page-reveal-visible');pageObserver.unobserve(entry.target);});},{threshold:.05});
 revealTargets.forEach(target=>{target.classList.add('page-reveal-pending');pageObserver.observe(target);});
 window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',event=>{if(event.matches){pageObserver.disconnect();revealTargets.forEach(target=>target.classList.remove('page-reveal-pending','page-reveal-visible'));}});
}

// A native scroll surface with seamless repetition, hover pause, and pointer dragging.
const insightRoot = document.querySelector('.hero-insights');
if (insightRoot && !insightRoot.hidden) {
 const track = insightRoot.querySelector('.insight-stage');
 const originals = [...track.children];
 const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
 const mobileStories = window.matchMedia('(max-width: 700px)');
 const getPosition = () => mobileStories.matches ? insightRoot.scrollLeft : insightRoot.scrollTop;
 const setPosition = value => { if (mobileStories.matches) insightRoot.scrollLeft = value; else insightRoot.scrollTop = value; };
 for (let group = 0; group < 2; group++) {
  originals.forEach(profile => {
   const copy = profile.cloneNode(true);
   copy.setAttribute('aria-hidden', 'true');
   copy.inert = true;
   track.append(copy);
  });
 }
 let cycle = 0, hovered = false, focused = false, dragging = false, visible = true;
 let lastTime = 0, frame, dragY = 0, dragScroll = 0, distance = 0;
 const measure = () => {
  const previous = cycle;
  cycle = mobileStories.matches
   ? track.children[originals.length].offsetLeft - track.children[0].offsetLeft
   : track.children[originals.length].offsetTop - track.children[0].offsetTop;
  if (cycle && !previous) setPosition(cycle);
 };
 const normalize = () => {
  if (!cycle) return;
  const position = getPosition();
  if (position < cycle * .5) setPosition(position + cycle);
  else if (position >= cycle * 1.5) setPosition(position - cycle);
 };
 const tick = time => {
  const elapsed = Math.min(time - (lastTime || time), 50);
  lastTime = time;
  if (!document.hidden && visible && !hovered && !focused && !dragging && !motion.matches) {
   distance += elapsed * .012;
   if (distance >= 1) {
    const pixels = Math.floor(distance); distance -= pixels;
    setPosition(getPosition() + pixels); normalize();
   }
  }
  frame = requestAnimationFrame(tick);
 };
 insightRoot.addEventListener('mouseenter', () => { hovered = true; });
 insightRoot.addEventListener('mouseleave', () => { hovered = false; });
 insightRoot.addEventListener('focusin', () => { focused = true; });
 insightRoot.addEventListener('focusout', () => { focused = false; });
 insightRoot.addEventListener('pointerdown', event => {
  if (event.pointerType === 'touch' || event.button !== 0) return;
  dragging = true; dragY = mobileStories.matches ? event.clientX : event.clientY; dragScroll = getPosition();
  insightRoot.classList.add('is-dragging');
  insightRoot.setPointerCapture(event.pointerId);
  event.preventDefault();
 });
 insightRoot.addEventListener('pointermove', event => {
  if (!dragging) return;
  setPosition(dragScroll + dragY - (mobileStories.matches ? event.clientX : event.clientY));
 });
 const endDrag = () => {
  dragging = false; insightRoot.classList.remove('is-dragging'); normalize();
 };
 insightRoot.addEventListener('pointerup', endDrag);
 insightRoot.addEventListener('pointercancel', endDrag);
 insightRoot.addEventListener('lostpointercapture', endDrag);
 insightRoot.addEventListener('scroll', () => { if (!dragging) normalize(); }, { passive: true });
 mobileStories.addEventListener('change', () => { cycle = 0; insightRoot.scrollLeft = 0; insightRoot.scrollTop = 0; measure(); });
 if ('ResizeObserver' in window) { const observer = new ResizeObserver(measure); observer.observe(track); observer.observe(insightRoot); }
 if ('IntersectionObserver' in window) new IntersectionObserver(entries => {
  visible = entries[0].isIntersecting;
 }).observe(insightRoot);
 measure();
 frame = requestAnimationFrame(tick);
 window.addEventListener('pagehide', () => cancelAnimationFrame(frame));
 window.addEventListener('pageshow', event => {
  if (event.persisted) { lastTime = 0; frame = requestAnimationFrame(tick); }
 });
}

// Keep navigation legible over the hero and over subsequent sections.
const siteHeader = document.querySelector('.header');
const updateHeader = () => siteHeader.classList.toggle('is-scrolled', window.scrollY > 24);
window.addEventListener('scroll', updateHeader, { passive: true });
window.addEventListener('pageshow', updateHeader);
updateHeader();

// Repeated logos provide a seamless loop without duplicate focus stops.
document.querySelectorAll('.logo-marquee-track').forEach(track => {
 const duplicate = track.children[1];
 duplicate.setAttribute('aria-hidden', 'true');
 duplicate.inert = true;
});

// Native touch scrolling; pointer dragging adds the same control for mouse users.
document.querySelectorAll('.logo-marquee').forEach(row => {
 row.tabIndex = 0;
 const track = row.querySelector('.logo-marquee-track');
 const group = track.firstElementChild;
 const motionPreference = window.matchMedia('(prefers-reduced-motion:reduce)');
 let drag = null, touching = false, hovered = false, resumeAt = 0, previousTime = 0, scrollRemainder = 0;
 const direction = row.closest('.community-employers') ? -1 : 1;
 function ensureCoverage() {
  const span = group.getBoundingClientRect().width;
  if (!span) return;
  while (track.scrollWidth < row.clientWidth + span * 2) {
   const clone = group.cloneNode(true);
   clone.setAttribute('aria-hidden', 'true'); clone.inert = true;
   track.append(clone);
  }
  if (row.scrollLeft === 0) row.scrollLeft = span;
 }
 ensureCoverage();
 if (window.ResizeObserver) new ResizeObserver(ensureCoverage).observe(row);
 row.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') hovered = true; });
 row.addEventListener('pointerleave', () => { hovered = false; resumeAt = performance.now() + 600; });
 row.addEventListener('pointerdown', () => { touching = true; });
 const releaseTouch = () => { touching = false; resumeAt = performance.now() + 1200; };
 row.addEventListener('pointerup', releaseTouch);
 row.addEventListener('pointercancel', releaseTouch);
 row.addEventListener('wheel', () => { resumeAt = performance.now() + 1500; }, { passive: true });
 function autoScroll(time) {
  const elapsed = previousTime ? Math.min(time - previousTime, 50) : 0;
  previousTime = time;
  if (!document.hidden && !motionPreference.matches && !drag && !touching && !hovered && !row.matches(':focus-visible') && time >= resumeAt) {
   const span = group.getBoundingClientRect().width;
   if (span > 0) {
    scrollRemainder += elapsed * .025;
    const pixels = Math.floor(scrollRemainder);
    scrollRemainder -= pixels;
    let next = row.scrollLeft + direction * pixels;
    if (next >= span * 2) next -= span;
    if (next < span) next += span;
    row.scrollLeft = next;
   }
  }
  requestAnimationFrame(autoScroll);
 }
 requestAnimationFrame(autoScroll);
 row.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'mouse' || event.button !== 0) return;
  drag = { x: event.clientX, scroll: row.scrollLeft, moved: false };
  row.setPointerCapture(event.pointerId);
 });
 row.addEventListener('pointermove', event => {
  if (!drag) return;
  const distance = event.clientX - drag.x;
  if (Math.abs(distance) > 4) drag.moved = true;
  if (drag.moved) {
   row.classList.add('is-dragging');
   row.scrollLeft = drag.scroll - distance;
  }
 });
 const finish = () => { row.classList.remove('is-dragging'); drag = null; };
 row.addEventListener('pointerup', finish);
 row.addEventListener('pointercancel', finish);
 row.addEventListener('lostpointercapture', finish);
 row.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  row.scrollBy({ left: event.key === 'ArrowRight' ? 180 : -180, behavior: window.matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
 });
});
