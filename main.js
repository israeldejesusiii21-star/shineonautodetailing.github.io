{
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) document.documentElement.classList.add("reduced");
  document.getElementById("yr").textContent = new Date().getFullYear();
  const nav = document.getElementById("nav");

  const S = window.SHINE;
  const money = (n) => "$" + Math.round(n).toLocaleString();
  document.getElementById("packs").innerHTML = S.packages.map((p) => `
    <div class="pack">
      <h3>${p.name}</h3>
      <div class="price">${p.from ? "<small>from</small>" : ""}${money(p.price)}</div>
      <p class="mute">${p.blurb} ${p.hours}.</p>
      <ul>${p.items.map((i) => `<li>${i}</li>`).join("")}</ul>
      <a class="pack-go" href="book.html?package=${p.id}">Book the ${p.name}</a>
    </div>`).join("");

  // ---------- scroll-scrubbed film ----------
  const film = document.getElementById("film");
  const video = document.getElementById("filmVideo");
  const bar = document.getElementById("filmBar");
  const cue = document.getElementById("cue");
  const chs = [...document.querySelectorAll(".ch")];
  let target = 0, shown = 0, dur = 0, raf = 0;
  const START = 1.2; // seconds: skip the near-black opening so the car shows on load

  const progress = () => {
    const r = film.getBoundingClientRect();
    const total = film.offsetHeight - innerHeight;
    return Math.min(1, Math.max(0, -r.top / Math.max(1, total)));
  };
  const onScroll = () => {
    const p = progress();
    nav.classList.toggle("solid", film.getBoundingClientRect().bottom < 80 || p > 0.02);
    if (reduce) return;
    target = p;
    bar.style.height = (p * 100).toFixed(1) + "%";
    cue.style.opacity = p > 0.02 ? 0 : 1;
    let on = 0;
    chs.forEach((c, i) => { if (p >= parseFloat(c.dataset.at)) on = i; });
    chs.forEach((c, i) => c.classList.toggle("on", i === on));
    if (!raf) raf = requestAnimationFrame(tick);
  };
  const tick = () => {
    raf = 0;
    if (!dur) return;
    shown += (target - shown) * 0.14;
    if (Math.abs(target - shown) < 0.0005) shown = target;
    if (!video.seeking) {
      const t = START + shown * (dur - START - 0.05);
      if (Math.abs(video.currentTime - t) > 0.01) video.currentTime = t;
    }
    if (shown !== target) raf = requestAnimationFrame(tick);
  };

  if (!reduce) {
    const small = innerWidth < 760;
    const src = small ? "assets/film-mobile.mp4?v7" : "assets/film.mp4?v7";
    fetch(src).then((r) => (r.ok ? r.blob() : Promise.reject())).then((b) => { video.src = URL.createObjectURL(b); })
      .catch(() => { video.src = src; });
    video.addEventListener("loadedmetadata", () => {
      dur = video.duration;
      video.pause();
      video.currentTime = START;
      document.querySelector(".stage .poster").style.display = "none";
      onScroll();
    });
    const prime = () => { video.play().then(() => video.pause()).catch(() => {}); removeEventListener("touchstart", prime); };
    addEventListener("touchstart", prime, { passive: true });
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();

  // ---------- drag to wash ----------
  const wrap = document.getElementById("wash");
  const cv = document.getElementById("washCanvas");
  const ctx = cv.getContext("2d");
  const fill = document.getElementById("washFill");
  const pctEl = document.getElementById("washPct");
  const hint = document.getElementById("washHint");
  const tag = document.getElementById("washTag");
  const dirty = new Image();
  let ready = false, drawing = false, last = null, lastW = 0, lastM = 0, anim = 0;

  const setPct = (v) => { fill.style.width = v + "%"; pctEl.textContent = v + "%"; tag.classList.toggle("on", v === 100); };
  const paint = (force) => {
    if (!ready) return;
    const r = wrap.getBoundingClientRect();
    if (!force && Math.round(r.width) === lastW) return;
    lastW = Math.round(r.width);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    ctx.globalCompositeOperation = "source-over";
    ctx.drawImage(dirty, 0, 0, cv.width, cv.height);
    setPct(0);
  };
  dirty.onload = () => { ready = true; paint(true); document.getElementById("washFallback").style.display = "none"; };
  dirty.src = "assets/car-dirty.jpg";
  let rt = 0;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => paint(false), 150); });

  const wipe = (x, y) => {
    const rad = cv.width * 0.065;
    ctx.globalCompositeOperation = "destination-out";
    const p = last || { x, y };
    const steps = Math.max(1, Math.ceil(Math.hypot(x - p.x, y - p.y) / (rad * 0.3)));
    for (let i = 1; i <= steps; i++) {
      const px = p.x + ((x - p.x) * i) / steps, py = p.y + ((y - p.y) * i) / steps;
      const g = ctx.createRadialGradient(px, py, 0, px, py, rad);
      g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(0.55, "rgba(0,0,0,.9)"); g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, rad, 0, Math.PI * 2); ctx.fill();
    }
    last = { x, y };
  };
  const measure = () => {
    const d = ctx.getImageData(0, 0, cv.width, cv.height).data;
    let c = 0, n = 0;
    for (let i = 3; i < d.length; i += 4 * 23) { n++; if (d[i] < 70) c++; }
    const v = Math.round((c / Math.max(1, n)) * 100);
    if (v >= 96) { ctx.clearRect(0, 0, cv.width, cv.height); setPct(100); } else setPct(v);
  };
  const at = (e) => { const r = cv.getBoundingClientRect(); return { x: ((e.clientX - r.left) * cv.width) / r.width, y: ((e.clientY - r.top) * cv.height) / r.height }; };
  cv.addEventListener("pointerdown", (e) => { if (!ready) return; cancelAnimationFrame(anim); drawing = true; last = null; hint.style.opacity = 0; cv.setPointerCapture(e.pointerId); const p = at(e); wipe(p.x, p.y); });
  cv.addEventListener("pointermove", (e) => { if (!drawing) return; const p = at(e); wipe(p.x, p.y); const n = performance.now(); if (n - lastM > 250) { lastM = n; measure(); } });
  const up = () => { if (!drawing) return; drawing = false; last = null; measure(); };
  ["pointerup", "pointercancel", "lostpointercapture"].forEach((t) => cv.addEventListener(t, up));

  document.getElementById("washAuto").addEventListener("click", () => {
    if (!ready) return;
    cancelAnimationFrame(anim); hint.style.opacity = 0;
    if (reduce) { ctx.clearRect(0, 0, cv.width, cv.height); setPct(100); return; }
    const rows = 6, t0 = performance.now(), D = 2400; last = null;
    const step = (now) => {
      const k = Math.min(1, (now - t0) / D), pos = k * rows, row = Math.min(rows - 1, Math.floor(pos)), f = pos - row;
      const dir = row % 2 ? 1 - f : f;
      wipe((0.03 + 0.94 * dir) * cv.width, ((row + 0.5) / rows) * cv.height);
      if (k < 1) { if (now - lastM > 200) { lastM = now; measure(); } anim = requestAnimationFrame(step); }
      else { last = null; ctx.clearRect(0, 0, cv.width, cv.height); setPct(100); }
    };
    anim = requestAnimationFrame(step);
  });
  document.getElementById("washReset").addEventListener("click", () => { cancelAnimationFrame(anim); paint(true); hint.style.opacity = 1; });
}
