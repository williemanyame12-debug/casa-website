(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const btn = $(".menu"), list = $("#menu");
  const setMenu = (open) => { list.classList.toggle("open", open); btn.setAttribute("aria-expanded", open); btn.textContent = open ? "Close" : "Menu"; };
  btn?.addEventListener("click", () => setMenu(!list.classList.contains("open")));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && list.classList.contains("open")) { setMenu(false); btn.focus(); } });
  list?.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.querySelectorAll("[data-year]").forEach((n) => (n.textContent = new Date().getFullYear()));
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) document.querySelectorAll("video[autoplay]").forEach((v) => { v.pause(); v.removeAttribute("autoplay"); });

  const tw = $("[data-type]");
  if (tw) {
    const full = tw.dataset.type;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) tw.textContent = full;
    else { let i = 0; (function t() { tw.textContent = full.slice(0, ++i); if (i < full.length) setTimeout(t, 40); })(); }
  }


  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const hd = $("header");
  const onScroll = () => hd.classList.toggle("solid", scrollY > 40);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---- home: full opening sequence (first visit and every reload) ---- */
  if (document.body.classList.contains("home")) {
    const hero = $(".stage-hero"), hc = $(".hc"), kick = $(".kick"), letters = $$(".ltr");
    const doors = $$(".door"), opening = $(".opening"), tilt = $(".tilt"), sky = $(".sky");
    const D = 7400, reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const anims = []; let started = false, rainReq = false, tiltOn = false;
    const play = (v) => { const r = v.play(); if (r && r.catch) r.catch(() => {}); };
    const track = (el, frames) => {
      const a = el.animate(frames.map((f) => ({ ...f.v, offset: f.at / D, easing: f.e || "linear" })), { duration: D, fill: "both", easing: "linear" });
      a.pause(); a.currentTime = 0; anims.push(a);
    };
    const range = (s, e, from, to, ease, prop = "opacity") => [
      { at: 0, v: { [prop]: from } }, { at: s, v: { [prop]: from }, e: ease }, { at: e, v: { [prop]: to } }, { at: D, v: { [prop]: to } }];
    const hold = (p, a, b, at1, at2, ease) => [
      { at: 0, v: a }, { at: at1, v: a, e: ease }, { at: at2, v: b }, { at: D, v: b }];

    function build() {
      track(doors[0], [{ at: 0, v: { transform: "translateX(0)" } }, { at: 20, v: { transform: "translateX(0)" }, e: "cubic-bezier(.1,.2,.8,1)" }, { at: 1130, v: { transform: "translateX(-101%)" } }, { at: D, v: { transform: "translateX(-101%)" } }]);
      track(doors[1], [{ at: 0, v: { transform: "translateX(0)" } }, { at: 20, v: { transform: "translateX(0)" }, e: "cubic-bezier(.4,.6,.9,1)" }, { at: 1240, v: { transform: "translateX(101%)" } }, { at: D, v: { transform: "translateX(101%)" } }]);
      track(tilt, range(1190, 1470, 0, 1, "ease-in-out"));
      track(opening, range(2450, 2950, 1, 0, "cubic-bezier(.45,0,.55,1)"));
      track(hd, hold(0, { opacity: 0, transform: "translateY(-6px)" }, { opacity: 1, transform: "translateY(0)" }, 2450, 2750, "ease-out"));
      track(kick, hold(0, { opacity: 0, transform: "translateY(.5em)" }, { opacity: 1, transform: "translateY(0)" }, 2450, 3100, "cubic-bezier(.2,.65,.3,1)"));
      letters.forEach((l, i) => { const s = 2450 + i * 54; track(l, hold(0, { opacity: 0, transform: "translateY(.14em)" }, { opacity: 1, transform: "translateY(0)" }, s, s + 700, "cubic-bezier(.2,.65,.3,1)")); });
      track($(".shade"), range(2900, 3700, 0, 1, "ease-in-out"));
      track($(".back"), range(2900, 4300, "translateY(0)", "translateY(-1.5%)", "cubic-bezier(.45,0,.35,1)", "transform"));
      track($(".mid"), [{ at: 0, v: { transform: "translateY(0)" } }, { at: 2900, v: { transform: "translateY(0)" }, e: "cubic-bezier(.45,0,.3,1)" }, { at: 4300, v: { transform: "translateY(-4%)" } }, { at: 4600, v: { transform: "translateY(-4%)" }, e: "cubic-bezier(.45,0,.55,1)" }, { at: 6900, v: { transform: "translateY(0)" } }, { at: D, v: { transform: "translateY(0)" } }]);
      track(hc, hold(0, { transform: "translateY(6%)" }, { transform: "translateY(0)" }, 3000, 4800, "cubic-bezier(.3,0,.4,1)"));
      track($(".front"), [{ at: 0, v: { transform: "translateY(66%)" } }, { at: 3350, v: { transform: "translateY(66%)" }, e: "cubic-bezier(.2,.5,.2,1)" }, { at: 6000, v: { transform: "translateY(-2.5%)" }, e: "cubic-bezier(.45,0,.55,1)" }, { at: 7300, v: { transform: "translateY(0)" } }, { at: D, v: { transform: "translateY(0)" } }]);
    }
    const ease = (p) => { const pts = [[0, 0], [0.5 / 5.04, 0.07], [3.5 / 5.04, 0.96], [1, 1]];
      for (let i = 1; i < pts.length; i++) { const [x1, y1] = pts[i - 1], [x2, y2] = pts[i]; if (p <= x2) { const s = Math.max(0, Math.min(1, (p - x1) / (x2 - x1))); return y1 + (y2 - y1) * s * s * (3 - 2 * s); } } return 1; };
    function updateTilt(t) {
      if (t < 1250 || t > 2850 || tilt.readyState < 1) return;
      if (!tiltOn) { tilt.currentTime = 0; tilt.playbackRate = tilt.duration / 1.6; play(tilt); tiltOn = true; }
      const p = Math.min(1, (t - 1250) / 1600), target = ease(p) * Math.min(tilt.duration, 5.04), base = tilt.duration / 1.6;
      tilt.playbackRate = Math.max(base * 0.85, Math.min(base * 1.2, base + (target - tilt.currentTime) * 0.35));
      if (p >= 1) { tilt.pause(); tilt.currentTime = Math.min(tilt.duration, 5.04); }
    }
    function beginRain() { // the rain is baked into one looping sky video, so the browser never has to blend it live
      if (rainReq) return; rainReq = true;
      const go = () => { sky.classList.add("on"); play(sky); };
      if (sky.readyState >= 2) go(); else sky.addEventListener("canplay", go, { once: true });
    }
    function finish() {
      anims.forEach((a) => a.cancel()); tilt.pause();
      hero.classList.remove("is-intro"); hero.classList.add("is-settled"); document.body.classList.remove("playing");
    }
    function start() {
      if (started || reduced.matches) return; started = true; build();
      const t0 = performance.now();
      anims.forEach((a) => a.play());                       // the browser runs these itself, so the page thread stays free
      (function tick(now) {
        const el = Math.min(D, now - t0);
        updateTilt(el);
        if (el >= 2400) beginRain();
        if (el >= D) return finish();
        requestAnimationFrame(tick);
      })(t0);
    }
    const nav = performance.getEntriesByType("navigation")[0];
    let seen = false; try { seen = sessionStorage.getItem("casa-intro-seen") === "true"; sessionStorage.setItem("casa-intro-seen", "true"); } catch {}
    if (reduced.matches) finish();
    else if (seen && !(nav && nav.type === "reload")) { finish(); beginRain(); }
    else {
      const imgs = $$(".stage img, .opening img");
      const loaded = (i) => new Promise((r) => { const done = () => (i.decode ? i.decode().then(r, r) : r()); if (i.complete) done(); else { i.addEventListener("load", done, { once: true }); i.addEventListener("error", r, { once: true }); } }); // decode up front so the first frames are not slowed down
      const tiltReady = new Promise((r) => { if (tilt.readyState >= 3) return r(); tilt.addEventListener("canplaythrough", r, { once: true }); tilt.addEventListener("error", r, { once: true }); });
      const fail = setTimeout(start, 3000);
      Promise.all([...imgs.map(loaded), Promise.race([tiltReady, new Promise((r) => setTimeout(r, 1500))]), document.fonts.ready]).then(() => setTimeout(() => { clearTimeout(fail); start(); }, 120));
    }
  }

  /* ---- gold shield (contact + services): drawn on one canvas, turns to face the pointer / finger ---- */
  const stages = $$(".c-stage, .s-stage");
  if (stages.length) {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, RAD = Math.PI / 180;
    const load = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
    Promise.all([load("assets/img/logo-mark.svg"), load("assets/img/logo-mark-dk.svg")]).then(([gold, dark]) => {
      if (!gold || !dark) return; // keep the plain <img> if anything fails to load
      const items = stages.map((st) => {
        const logo = $(".c-logo", st), size = Math.min(480, Math.round(st.clientWidth * Math.min(2, devicePixelRatio || 1) * 1.25));
        const W = size, H = Math.round(size * 356 / 346), pad = Math.round(W * 0.1);
        const bake = (img) => { const c = document.createElement("canvas"); c.width = W; c.height = H; c.getContext("2d").drawImage(img, pad, pad, W - pad * 2, H - pad * 2); return c; };
        const g = bake(gold), d = bake(dark), cv = document.createElement("canvas"); cv.width = W; cv.height = H;
        logo.replaceChildren(cv); // one element = one layer, so the layer order can never be wrong
        return { logo, cv, ctx: cv.getContext("2d"), g, d, W, H, cx: 0, cy: 0, x: 99, y: 99 };
      });
      const clamp = (v) => Math.max(-1, Math.min(1, v));
      let tx = 0, ty = 0, touched = false;
      const aim = (x, y) => { touched = true; tx = clamp((x / innerWidth - 0.5) * 2); ty = clamp((y / innerHeight - 0.5) * 2); };
      addEventListener("mousemove", (e) => aim(e.clientX, e.clientY), { passive: true });
      addEventListener("touchstart", (e) => aim(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
      addEventListener("touchmove", (e) => aim(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
      const draw = (it, rx, ry) => {
        const { ctx, W, H } = it, step = W * 0.015;
        const dx = -Math.sin(rx * RAD) * step, dy = Math.sin(-ry * RAD) * step;
        ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = "source-over";
        for (let i = 5; i >= 1; i--) ctx.drawImage(it.d, dx * i * 1.2, dy * i * 1.2);       // thickness, deepest first
        ctx.drawImage(it.g, 0, 0);                                             // gold face
        ctx.globalCompositeOperation = "source-atop";                          // glint that slides across the face
        const gx = W * (0.5 + it.cx * 0.45), gy = H * (0.3 + it.cy * 0.45), r = W * 0.5;
        const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, r);
        grad.addColorStop(0, "rgba(255,255,255,.55)"); grad.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
      };
      const t0 = performance.now();
      (function loop(now) {
        if (!touched && !reduce) { tx = Math.sin((now - t0) / 2600) * 0.5; ty = Math.cos((now - t0) / 3300) * 0.25; } // gentle idle sway
        items.forEach((it) => {
          it.cx += (tx - it.cx) * 0.09; it.cy += (ty - it.cy) * 0.09;
          const rx = Math.round(it.cx * 26 * 100) / 100, ry = Math.round(it.cy * 20 * 100) / 100;
          if (rx !== it.x || ry !== it.y) { it.x = rx; it.y = ry; it.logo.style.transform = `rotateY(${rx}deg) rotateX(${-ry}deg)`; draw(it, rx, ry); }
        });
        requestAnimationFrame(loop);
      })(t0);
    });
  }

  const form = $("form[data-form]");
  if (!form) return;
  const pick = new URLSearchParams(location.search).get("service");
  if (pick && form.service.querySelector(`[value="${CSS.escape(pick)}"]`)) form.service.value = pick;
  const status = $(".status", form);
  const help = () => {
    const a = (href, text) => Object.assign(document.createElement("a"), { href, textContent: text });
    status.append(" You can also email ", a("mailto:casademiamie@protonmail.com", "casademiamie@protonmail.com"), " or ", a("https://wa.me/263787810892", "message us on WhatsApp"), ".");
  };
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { status.className = "status err"; status.textContent = "Please fill in your name, a valid email, a service and a message."; form.reportValidity(); return; }
    const b = $("button", form);
    const data = new FormData(form);
    const subject = `Website enquiry: ${data.get("service")}`;
    const body = [
      `Name: ${data.get("name")}`,
      `Email: ${data.get("email")}`,
      `Service: ${data.get("service")}`,
      `Budget: ${data.get("budget") || "Not provided"}`,
      "",
      String(data.get("message") || "")
    ].join("\n");

    status.className = "status";
    status.textContent = "Opening your email app…";
    window.location.href = `mailto:casademiamie@protonmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    b.disabled = false;
  });
})();
