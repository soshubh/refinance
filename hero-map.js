(function () {
  /* ---------- edit stories here ---------- */
  var ORIGINS = [
    { label: "India", lat: 28.61, lon: 77.21 },
    { label: "South Africa", lat: -26.20, lon: 28.04 },
    { label: "Bangladesh", lat: 23.81, lon: 90.41 },
    { label: "UK", lat: 51.52, lon: -0.13 },
    { label: "Sri Lanka", lat: 6.93, lon: 79.86 }
  ];
  var ORIGIN = ORIGINS[0];
  var STORIES = [
    { name: "Shubh", uni: "Harvard University", degree: "BSc", city: "Boston", country: "USA", lat: 42.37, lon: -71.12,
      photo: "assets/hero-insight-outcome-portrait.png", colors: ["#5b3df5", "#b06cff"], saved: 50000,
      oldRate: "11.5%", newRate: "9.1%",
      items: [ { icon: "car", label: "new Tesla", unit: 42000 },
               { icon: "plane", label: "flights home", unit: 1200 },
               { icon: "coffee", label: "lattes", unit: 5 } ] },
    { name: "Ananya", uni: "University of Toronto", degree: "MSc", city: "Toronto", country: "Canada", lat: 43.66, lon: -79.40,
      photo: "assets/hero-insight-outcome-portrait.png", colors: ["#ff7a59", "#ffb547"], saved: 15000,
      oldRate: "12.0%", newRate: "9.8%",
      items: [ { icon: "globe", label: "world trip with family", unit: 12000 },
               { icon: "pizza", label: "pizza nights", unit: 20 },
               { icon: "headphones", label: "premium headphones", unit: 300 } ] },
    { name: "Arjun", uni: "University of London", degree: "MSc", city: "London", country: "UK", lat: 51.52, lon: -0.13,
      photo: "assets/hero-insight-outcome-portrait.png", colors: ["#12a150", "#5bd6a0"], saved: 30000,
      oldRate: "11.8%", newRate: "9.4%",
      items: [ { icon: "home", label: "head start on a home deposit", unit: 30000 },
               { icon: "ticket", label: "concert tickets", unit: 150 },
               { icon: "book", label: "books", unit: 20 } ] }
  ];
  var CURRENCY = "USD";
  /* --------------------------------------- */

  var MAP = {"cols": 180, "rows": 69, "step": 2, "latTop": 80, "b64": "AAAAAAIe8P///wAA8AAAAAA8AAAAAAAAAAAwAjw////4AAIAAAAAAHAAAAAAAAAAAKgvwAf//wAAAAADAAP/wAHIAAAAAADoj38AP/+gAAAAAEAH///MAAAAgBgAAfw3/gD/+gAAAAAEHe///+/9gBAP/6/nbcrwD/+AAAH/Ah7H////////4H//////g8H/gAAAf/6//f////////Mf/////9H4D4AeAA+ev///////////AP/////4A0B4AAAD5/////////////Af3////gHgA4AAAD5///////////LwAHgH///gHkAAAACG4/////////+AIAABAC///4D+AAAAGAx/////////4A4AAAABf///n/gAAAOCB/////////4A4AAAAAf///3/wAAAbH//////////9AgAAAAAP/////wAAAD///////////9AAAAAAAB////8YAAAB///////////8AAAAAAAD////8EAAAB///vv//////5AAAAAAAD////2AAAAB/f5fP//////wAAAAAAAD////gAAAAfxnwPP//////jAAAAAAAD///+AAAAAPCb3/n/////+AAAAAAAAD///8AAAAAfAJf/H////+ECAAAAAAAB///8AAAAAGDRf/n/////mMAAAAAAAA///8AAAAAH+Ai///////E8AAAAAAAAf//wAAAAAP/AA///////BgAAAAAAAAP//gAAAAAf/73///////gAAAAAAAAAD/AQAAAAAf//9/f/////gAAAAAAAAAF+AQAAAAB///+/n/////AAAAAAAAAAC+AAAAAAB///+fwH///+AAAAAAAAAAAeAwAAAAD////f/D///8gAAAAAAAAAAeGEAAAAD////v+B/j/AAAAAAAAAAAAPMAwAAAD////n+AfB+gAAAAAAAAAAAD8AAAAAD////34AeBfAgAAAAAAAAAAAPAAAAAH////3gAcAfAgAAAAAAAAAAADAAAAAD////6AAcAfggAAAAAAAAAAABBwAAAD////8wAMATAIAAAAAAAAAAAAr/AAAB/////gAIASAAAAAAAAAAAAAAH/gAAA/////gACAAAIAAAAAAAAAAAAH/8AAAYH///AAAAsGAAAAAAAAAAAAAH/+AAAAB//+AAAAUOAAAAAAAAAAAAAP/+AAAAB//8AAAAc+gAAAAAAAAAAAAP//gAAAD//4AAAAMeBgAAAAAAAAAAAP//8AAAB//wAAAAGdCuAAAAAAAAAAAf///AAAA//wAAAACAAHgAAAAAAAAAAP///gAAA//wAAAAB4AHwgAAAAAAAAAH///AAAA//wAAAAACIDQIAAAAAAAAAH//+AAAAf/wAAAAAAAAAAAAAAAAAAAD//+AAAA//wgAAAAABxAAAAAAAAAAAD//8AAAA//wgAAAAAHxgBAAAAAAAAAA//8AAAA//jgAAAAAf/gAAAAAAAAAAAf/8AAAA//DgAAAAAf/gAAAAAAAAAAAf/8AAAAf/DAAAAAD//4CAAAAAAAAAAf/wAAAAf/DAAAAAH//4AAAAAAAAAAAf/AAAAAf+DAAAAAH//8AAAAAAAAAAAf/AAAAAP8AAAAAAH//+AAAAAAAAAAA/+AAAAAP8AAAAAAH//+AAAAAAAAAAA/8AAAAAH4AAAAAAD//+AAAAAAAAAAA/8AAAAAHwAAAAAADwf8AAAAAAAAAAA/gAAAAAAAAAAAAACAP4AAAAAAAAAAB/wAAAAAAAAAAAAAAAD4AEAAAAAAAAB+AAAAAAAAAAAAAAAAAAAGAAAAAAAAB6AAAAAAAAAAAAAAAAAwAMAAAAAAAAA8AAAAAAAAAAAAAAAAAQAYAAAAAAAAB4AAAAAAAAAAAAAAAAAAAwAAAAAAAAB4AAAAAAAAAAAAAAAAAAAAAAAAAAAADwAAAAAAAAAACAAAAAAAAAAAAAAAAABgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA="};
  var root = document.getElementById("grHeroMap");
  if (!root) return;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var S = reduce ? 0.01 : 1; // speed factor
  var fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: CURRENCY, maximumFractionDigits: 0 });
  var num = new Intl.NumberFormat("en-US");
  var VBW = 1000, VBH = 1000 * MAP.rows / MAP.cols;

  root.innerHTML =
    '<div class="grm-stage"><div class="grm-plane">' +
      '<div class="grm-floor"></div><canvas class="grm-dots"></canvas>' +
      '<svg class="grm-arcs" viewBox="0 0 ' + VBW + ' ' + VBH + '" preserveAspectRatio="none"></svg>' +
      '<div class="grm-pins"></div>' +
    '</div></div>' +
    '<svg class="grm-connector"><path/></svg>' +
    '<div class="grm-card" aria-live="polite"></div>';

  var plane = root.querySelector(".grm-plane"), canvas = root.querySelector(".grm-dots"),
      arcs = root.querySelector(".grm-arcs"), pins = root.querySelector(".grm-pins"),
      card = root.querySelector(".grm-card"), conn = root.querySelector(".grm-connector path");

  var pausedAt = null, pausedTime = 0;
  function timelineNow() { return (pausedAt === null ? performance.now() : pausedAt) - pausedTime; }
  function setPaused(paused) {
    if (paused === (pausedAt !== null)) return;
    if (paused) pausedAt = performance.now();
    else { pausedTime += performance.now() - pausedAt; pausedAt = null; }
    root.getAnimations({ subtree: true }).forEach(function (animation) {
      if (card.contains(animation.effect && animation.effect.target)) return;
      if (paused && animation.playState === "running") { animation.pause(); animation._mapPaused = true; }
      else if (!paused && animation._mapPaused) { animation.play(); animation._mapPaused = false; }
    });
  }
  var mobileLayout = window.matchMedia("(max-width:700px)");
  var hoverInput = window.matchMedia("(hover:hover) and (pointer:fine)");
  var tappedPause = false, hoveredPause = false, offscreenPause = mobileLayout.matches;
  function syncPause() { setPaused(tappedPause || hoveredPause || offscreenPause); }
  card.addEventListener("mouseenter", function () {
    if (hoverInput.matches) { hoveredPause = true; syncPause(); }
  });
  card.addEventListener("mouseleave", function () { hoveredPause = false; syncPause(); });
  card.addEventListener("click", function () {
    if (mobileLayout.matches || !hoverInput.matches) {
      tappedPause = !tappedPause;
      card.setAttribute("aria-pressed", String(tappedPause));
      syncPause();
    }
  });
  card.setAttribute("tabindex", "0");
  card.setAttribute("role", "button");
  card.setAttribute("aria-label", "Refinancing story. Tap to pause or resume stories.");
  card.setAttribute("aria-pressed", "false");
  card.addEventListener("keydown", function (event) {
    if (event.key === "Enter" || event.key === " ") { event.preventDefault(); tappedPause = !tappedPause; card.setAttribute("aria-pressed", String(tappedPause)); syncPause(); }
  });
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (entries) {
      offscreenPause = mobileLayout.matches && !entries[0].isIntersecting;
      syncPause();
    }, { threshold: 0.15 }).observe(root);
  } else { offscreenPause = false; }
  mobileLayout.addEventListener("change", function () { tappedPause = false; offscreenPause = false; syncPause(); });
  syncPause();

  // ---- map dots ----
  var bits = (function () {
    var bin = atob(MAP.b64), out = new Uint8Array(MAP.cols * MAP.rows);
    for (var i = 0; i < out.length; i++) out[i] = (bin.charCodeAt(i >> 3) >> (7 - (i & 7))) & 1;
    return out;
  })();
  var dotRGB = getComputedStyle(root).getPropertyValue("--grm-dot").trim() || "91,61,245";
  function drawMap() {
    var w = plane.offsetWidth, h = plane.offsetHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr; canvas.height = h * dpr;
    var ctx = canvas.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    var cw = w / MAP.cols, ch = h / MAP.rows, r = Math.min(cw, ch) * 0.34;
    for (var y = 0; y < MAP.rows; y++) for (var x = 0; x < MAP.cols; x++) {
      if (!bits[y * MAP.cols + x]) continue;
      ctx.fillStyle = "rgba(" + dotRGB + "," + (0.30 + 0.25 * (y / MAP.rows)) + ")";
      ctx.beginPath(); ctx.arc((x + .5) * cw, (y + .5) * ch, r, 0, 6.2832); ctx.fill();
    }
  }
  if (window.ResizeObserver) new ResizeObserver(drawMap).observe(plane); else drawMap();

  function pos(lat, lon) {
    return { x: (lon + 180) / 360, y: (MAP.latTop - lat) / (MAP.rows * MAP.step) };
  }
  function place(el, p) { el.style.left = (p.x * 100) + "%"; el.style.top = (p.y * 100) + "%"; }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function wait(ms) {
    var started = performance.now();
    return new Promise(function (resolve) {
      (function tick() {
        if (performance.now() - started >= ms * S) resolve();
        else requestAnimationFrame(tick);
      })();
    });
  }
  function anim(node, kf, o) { o.duration = (o.duration || 400) * S; o.fill = o.fill || "forwards"; var animation = node.animate(kf, o); if (pausedAt !== null && !card.contains(node)) { animation.pause(); animation._mapPaused = true; } return animation.finished; }
  function avatarHTML(s) {
    return s.photo ? '<img src="' + s.photo + '" alt="">' : s.name.charAt(0);
  }
  function grad(s) { return "linear-gradient(135deg," + s.colors[0] + "," + s.colors[1] + ")"; }

  // home marker
  var home = el("div", "grm-home", '<div class="grm-home-dot"></div><div class="grm-home-label">' + ORIGIN.label + "</div>");
  place(home, pos(ORIGIN.lat, ORIGIN.lon)); pins.appendChild(home);

  // ---- pieces ----
  function arcPath(a, b) {
    var x0 = a.x * VBW, y0 = a.y * VBH, x1 = b.x * VBW, y1 = b.y * VBH;
    var d = Math.hypot(x1 - x0, y1 - y0), cx = (x0 + x1) / 2, cy = Math.min(y0, y1) - d * 0.28;
    return "M" + x0 + "," + y0 + " Q" + cx + "," + cy + " " + x1 + "," + y1;
  }
  var destinationLabel = null;
  async function flyArc(s) {
    if (destinationLabel) destinationLabel.remove();
    destinationLabel = el("div", "grm-destination-label");
    destinationLabel.textContent = s.country;
    place(destinationLabel, pos(s.lat, s.lon));
    pins.appendChild(destinationLabel);
    var NS = "http://www.w3.org/2000/svg";
    var p = document.createElementNS(NS, "path"); p.setAttribute("class", "grm-arc");
    p.setAttribute("d", arcPath(pos(ORIGIN.lat, ORIGIN.lon), pos(s.lat, s.lon)));
    arcs.appendChild(p);
    var L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
    var comet = document.createElementNS(NS, "circle"); comet.setAttribute("r", 5); comet.setAttribute("class", "grm-comet");
    arcs.appendChild(comet);
    var dur = 1100 * S, t0 = timelineNow();
    p._startedAt = t0;
    await new Promise(function (done) {
      (function step(t) {
        t = timelineNow();
        var k = Math.min(1, (t - t0) / dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        p.style.strokeDashoffset = L * (1 - e);
        var pt = p.getPointAtLength(L * e); comet.setAttribute("cx", pt.x); comet.setAttribute("cy", pt.y);
        k < 1 ? requestAnimationFrame(step) : done();
      })(t0);
    });
    comet.remove();
    return p;
  }
  var pinEls = {};
  async function dropPin(s) {
    if (pinEls[s.city]) pinEls[s.city].remove();
    var pin = el("div", "grm-pin",
      '<div class="grm-ripple"></div><div class="grm-shadow"></div>' +
      '<div class="grm-stand"><div class="grm-drop"><img class="grm-thumb-pin" src="assets/map-location-pin.png" alt=""></div></div>');
    place(pin, pos(s.lat, s.lon)); pins.appendChild(pin); pinEls[s.city] = pin;
    var drop = pin.querySelector(".grm-drop"), sh = pin.querySelector(".grm-shadow"), rip = pin.querySelector(".grm-ripple");
    tracking = pin;
    requestAnimationFrame(track);
    anim(sh, [{ opacity: 0 }, { opacity: 1 }], { duration: 450 });
    await anim(drop, [
      { transform: "translateY(-32px) scale(.85)", opacity: 0 },
      { transform: "translateY(2px) scale(1.03)", opacity: 1, offset: .75 },
      { transform: "translateY(0) scale(1)", opacity: 1 }
    ], { duration: 550, easing: "cubic-bezier(.22,1,.36,1)" });
    anim(rip, [{ opacity: .65, transform: "translate(-50%,-50%) scale(.1)" }, { opacity: 0, transform: "translate(-50%,-50%) scale(1)" }], { duration: 750 });
    return pin;
  }
  async function settlePin(pin) {
    var stand = pin.querySelector(".grm-stand");
    await anim(stand, [{ opacity: 1, transform: getComputedStyle(stand).transform }, { opacity: 0, transform: getComputedStyle(stand).transform + " scale(.3)" }], { duration: 350, easing: "ease-in" });
    pin.innerHTML = '<div class="grm-spot"></div>';
    anim(pin.firstChild, [{ transform: "translate(-50%,-50%) scale(0)" }, { transform: "translate(-50%,-50%) scale(1)" }], { duration: 300, easing: "cubic-bezier(.3,1.6,.5,1)" });
  }

  // connector line from pin head to card
  var tracking = null;
  function track() {
    if (!tracking) { conn.setAttribute("d", ""); return; }
    var R = root.getBoundingClientRect(), h = tracking.querySelector(".grm-thumb-pin");
    if (h) {
      var a = h.getBoundingClientRect(), c = card.getBoundingClientRect();
      var x0 = a.left + a.width / 2 - R.left, y0 = a.bottom + 12 - R.top;
      var x1 = Math.max(c.left + 30, Math.min(c.right - 30, x0)) - R.left, y1 = c.top - R.top;
      conn.setAttribute("d", "M" + x0 + "," + y0 + " C" + x0 + "," + (y0 + y1) / 2 + " " + x1 + "," + (y0 + y1) / 2 + " " + x1 + "," + y1);
    }
    requestAnimationFrame(track);
  }

  function countUp(node, to, ms, format) {
    var t0 = performance.now(), d = ms * S;
    return new Promise(function (done) {
      (function step(t) {
        t = performance.now();
        var k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 3);
        node.textContent = format(Math.round(to * e));
        k < 1 ? requestAnimationFrame(step) : done();
      })(t0);
    });
  }
  var comparisonPositions = { car: [0,0], plane: [50,0], coffee: [100,0], globe: [0,50], pizza: [50,50], headphones: [100,50], home: [0,100], ticket: [50,100], book: [100,100] };
  function comparisonIcon(key) {
    var position = comparisonPositions[key];
    return '<span class="grm-comparison-photo" style="background-position:' + position[0] + '% ' + position[1] + '%" aria-hidden="true"></span>';
  }
  function fillCard(s) {
    var comparisonItems = s.items.slice(0, 1);
    var items = comparisonItems.map(function (it) {
      var n = Math.max(1, Math.floor(s.saved / it.unit));
      return '<div class="grm-item">' + comparisonIcon(it.icon) + '<div class="grm-count" data-n="' + n + '">' + (n === 1 ? "×1" : "×0") + "</div>" +
        '<div class="grm-label">' + it.label + "</div></div>";
    }).join("");
    card.innerHTML =
      '<div class="grm-top"><div class="grm-avatar" style="background:' + grad(s) + '">' + avatarHTML(s) + "</div>" +
        '<div><div class="grm-name">' + s.name + '</div><div class="grm-uni">' + s.uni + " · " + s.degree + "</div>" +
        "</div>" +
      "</div>" +
      '<div class="grm-metrics">' +
      (s.oldRate ? '<div class="grm-rate-row"><span>Interest rate</span><div><s>' + s.oldRate + '</s><strong>' + s.newRate + '</strong></div></div>' : "") +
      '<div class="grm-save"><small>Saved by refinancing</small><span class="grm-amt">' + fmt.format(0) + "</span></div></div>" +
      '<div class="grm-comparisons"><div><div class="grm-enough">That\'s enough for…</div><div class="grm-items">' + items + "</div></div></div>" +
      '<div class="grm-progress"><i></i></div>';
    if (mobileLayout.matches) {
      card.querySelector(".grm-comparisons").classList.add("is-visible");
      card.querySelectorAll(".grm-item").forEach(function (item) {
        item.style.opacity = "1";
        item.style.transform = "none";
      });
    }
  }

  async function prepareRoute(s, origin) {
    ORIGIN = origin;
    place(home, pos(origin.lat, origin.lon));
    home.querySelector(".grm-home-label").textContent = origin.label;
    arcs.querySelectorAll(".grm-arc.faint").forEach(function (a) { a.remove(); });
    var arc = await flyArc(s);
    var pin = await dropPin(s);
    return { arc: arc, pin: pin };
  }

  async function story(s, total, routePromise) {
    // card follows the pin horizontally, clamped
    var px = pos(s.lat, s.lon).x * 100;
    card.style.left = window.matchMedia("(max-width:700px)").matches ? "50%" : Math.max(36, Math.min(64, px)) + "%";
    fillCard(s);
    tracking = null;
    conn.setAttribute("d", "");
    var bar = card.querySelector(".grm-progress i");
    anim(bar, [{ width: "0%" }, { width: "100%" }], { duration: total, easing: "linear" });
    await anim(card, [{ opacity: 0, transform: mobileLayout.matches ? "translateX(-50%)" : "translate(-50%,12px) scale(.99)" }, { opacity: 1, transform: "translate(-50%,0) scale(1)" }], { duration: 750, easing: "cubic-bezier(.22,1,.36,1)" });
    var amt = card.querySelector(".grm-amt");
    await countUp(amt, s.saved, 1100, function (v) { return fmt.format(v); });
    anim(amt, [{ transform: "scale(1)" }, { transform: "scale(1.12)" }, { transform: "scale(1)" }], { duration: 350 });
    var comparisons = card.querySelector(".grm-comparisons");
    comparisons.classList.add("is-visible");
    var items = card.querySelectorAll(".grm-item");
    for (var i = 0; i < items.length; i++) {
      await wait(420);
      var it = items[i], cnt = it.querySelector(".grm-count"), n = +cnt.dataset.n;
      if (!mobileLayout.matches) anim(it, [{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, transform: "scale(1.08)", offset: .7 }, { opacity: 1, transform: "scale(1)" }], { duration: 420, easing: "ease-out" });
      if (n > 1) countUp(cnt, n, 700, function (v) { return "×" + num.format(v); }); else cnt.textContent = "×1";
      await wait(380);
    }
    // The card and route belong to the same person and enter together.
    var route = await routePromise, arc = route.arc, pin = route.pin;
    await wait(2600);
    await new Promise(function (resolve) {
      (function holdCard() {
        if (pausedAt === null) resolve(); else requestAnimationFrame(holdCard);
      })();
    });
    tracking = null;
    await anim(card, [{ opacity: 1, transform: "translate(-50%,0) scale(1)" }, { opacity: 0, transform: mobileLayout.matches ? "translateX(-50%)" : "translate(-50%,8px) scale(.99)" }], { duration: 500, easing: "cubic-bezier(.4,0,.2,1)" });
    pin.remove();
    arc.remove();
    if (destinationLabel) { destinationLabel.remove(); destinationLabel = null; }
    conn.setAttribute("d", "");

  }

  function nextJourney(index, originIndex) {
    var origin = ORIGINS[originIndex % ORIGINS.length];
    var storyIndex = index % STORIES.length;
    if (STORIES[storyIndex].country === origin.label) storyIndex = (storyIndex + 1) % STORIES.length;
    return { index: storyIndex, originIndex: originIndex, origin: origin, person: STORIES[storyIndex] };
  }
  async function loop() {
    var current = nextJourney(0, 0);

    while (true) {
      if (document.hidden) await new Promise(function (r) { document.addEventListener("visibilitychange", r, { once: true }); });
      await new Promise(function (resolve) {
        (function waitUntilVisible() { if (!offscreenPause) resolve(); else requestAnimationFrame(waitUntilVisible); })();
      });
      var next = nextJourney(current.index + 1, current.originIndex + 1);
      var routePromise = prepareRoute(current.person, current.origin);
      await story(current.person, 6850, routePromise);
      current = next;
    }
  }
  if (reduce) {
    fillCard(STORIES[0]);
    card.style.opacity = '1'; card.style.transform = 'translate(-50%,0)';
    card.querySelector('.grm-amt').textContent = fmt.format(STORIES[0].saved);
    card.querySelector('.grm-comparisons').classList.add('is-visible');
    card.querySelectorAll('.grm-item').forEach(function(item) {
      item.style.opacity = '1'; item.style.transform = 'none';
      item.querySelector('.grm-count').textContent = '×' + num.format(+item.querySelector('.grm-count').dataset.n);
    });
  } else { loop(); }
})();
