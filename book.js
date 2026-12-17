{
  const S = window.SHINE;
  const $ = (id) => document.getElementById(id);
  const money = (n) => "$" + Math.round(n).toLocaleString();
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  const wanted = new URLSearchParams(location.search).get("package");
  const fields = ["name", "phone", "email", "vehicle", "notes"];
  const state = { pack: S.packages.some((p) => p.id === wanted) ? wanted : "full", size: "car", add: [], day: "", time: "", f: {} };

  const days = [];
  const now = new Date();
  for (let i = 1; days.length < 12; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    if (d.getDay() !== 0) days.push(d);
  }

  const btn = (group, id, inner, on) => `<button type="button" class="opt" data-g="${group}" data-id="${id}" aria-pressed="${on}">${inner}</button>`;
  const price = () => {
    const p = S.packages.find((x) => x.id === state.pack);
    const m = S.sizes.find((x) => x.id === state.size).mult;
    const base = Math.round((p.price * m) / 5) * 5;
    const adds = S.addons.filter((a) => state.add.includes(a.id));
    return { p, base, adds, total: base + adds.reduce((s, a) => s + a.price, 0) };
  };

  const render = () => {
    const m = S.sizes.find((x) => x.id === state.size).mult;
    $("optPack").innerHTML = S.packages.map((p) => btn("pack", p.id, `<b>${p.name}</b><span class="amt">${p.from ? "from " : ""}${money(Math.round((p.price * m) / 5) * 5)}</span><small>${p.hours}</small>`, state.pack === p.id)).join("");
    $("optSize").innerHTML = S.sizes.map((s) => btn("size", s.id, `<b>${s.name}</b>`, state.size === s.id)).join("");
    $("optAdd").innerHTML = S.addons.map((a) => btn("add", a.id, `<b>${a.name}</b><small>+${money(a.price)}</small>`, state.add.includes(a.id))).join("");
    $("optDay").innerHTML = days.map((d) => btn("day", iso(d), `<small>${d.toLocaleDateString(undefined, { weekday: "short" })}</small><b>${d.getDate()}</b><small>${d.toLocaleDateString(undefined, { month: "short" })}</small>`, state.day === iso(d))).join("");
    $("optDay").querySelectorAll(".opt").forEach((b) => b.classList.add("day"));
    $("optTime").innerHTML = S.times.map((t) => btn("time", t, `<b>${t}</b>`, state.time === t)).join("");
    summary();
  };

  const summary = () => {
    const { p, base, adds, total } = price();
    const size = S.sizes.find((x) => x.id === state.size);
    const day = days.find((d) => iso(d) === state.day);
    const rows = [
      [p.name, money(base)],
      [size.name, ""],
      ...adds.map((a) => [a.name, "+" + money(a.price)]),
      [day ? day.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }) : "Pick a day", state.time || ""],
    ];
    $("sumRows").innerHTML = rows.map(([a, b]) => `<div class="sum-row"><span>${esc(a)}</span><span>${esc(b)}</span></div>`).join("");
    $("sumTotal").textContent = (p.from ? "from " : "") + money(total);
    const miss = [];
    if (!state.day) miss.push("a day");
    if (!state.time) miss.push("a time");
    ["name", "phone", "email", "vehicle"].forEach((k) => { if (!(state.f[k] || "").trim()) miss.push("your " + k); });
    if (state.f.email && !/^\S+@\S+\.\S+$/.test(state.f.email)) miss.push("a valid email");
    $("sumMiss").textContent = miss.length ? "Still needed: " + miss.join(", ") + "." : "Ready to send.";
  };

  const MSG = { name: "Enter your name.", phone: "Enter a phone number we can text.", email: "Enter an email like you@example.com.", vehicle: "Tell us the year, make and model." };
  const fieldError = (k) => {
    const v = (state.f[k] || "").trim();
    if (!v) return MSG[k];
    if (k === "email" && !/^\S+@\S+\.\S+$/.test(v)) return MSG.email;
    if (k === "phone" && v.replace(/\D/g, "").length < 7) return MSG.phone;
    return "";
  };
  const showError = (k, msg) => {
    const el = $("f-" + k);
    $("e-" + k).textContent = msg;
    el.setAttribute("aria-invalid", msg ? "true" : "false");
    if (msg) el.setAttribute("aria-describedby", "e-" + k); else el.removeAttribute("aria-describedby");
  };
  const validate = () => {
    let first = null;
    const when = !state.day ? "Pick a day." : !state.time ? "Pick a time." : "";
    $("e-when").textContent = when;
    if (when) first = (!state.day ? $("optDay") : $("optTime")).querySelector(".opt");
    ["name", "phone", "email", "vehicle"].forEach((k) => {
      const m = fieldError(k);
      showError(k, m);
      if (m && !first) first = $("f-" + k);
    });
    return first;
  };

  document.addEventListener("click", (e) => {
    const b = e.target.closest(".opt");
    if (!b) return;
    const { g, id } = b.dataset;
    if (g === "add") state.add = state.add.includes(id) ? state.add.filter((x) => x !== id) : [...state.add, id];
    else state[g] = id;
    if (g === "day" || g === "time") $("e-when").textContent = "";
    render();
    const again = document.querySelector(`.opt[data-g="${g}"][data-id="${CSS.escape(id)}"]`);
    if (again) again.focus();
  });
  fields.forEach((k) => {
    const el = $("f-" + k);
    el.addEventListener("input", () => { state.f[k] = el.value; summary(); if (el.getAttribute("aria-invalid") === "true" && !fieldError(k)) showError(k, ""); });
    if (k !== "notes") el.addEventListener("blur", () => { if (el.value.trim()) showError(k, fieldError(k)); });
  });

  $("form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const bad = validate();
    if (bad) { bad.focus(); bad.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); return; }
    const { p, total, adds } = price();
    const payload = {
      package: p.name, vehicle_size: S.sizes.find((x) => x.id === state.size).name, addons: adds.map((a) => a.name),
      date: state.day, time: state.time, estimated_total: total,
      name: state.f.name || "", phone: state.f.phone || "", email: state.f.email || "", vehicle: state.f.vehicle || "", notes: state.f.notes || "",
    };
    $("err").hidden = true;
    $("send").disabled = true;
    $("send").textContent = "Sending…";
    try {
      const body = new URLSearchParams({ "form-name": "booking", ...payload, addons: payload.addons.join(", "), estimated_total: String(payload.estimated_total) });
      const r = await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body.toString() });
      if (!r.ok) throw new Error();
    } catch {
      $("err").textContent = "Your request didn't send. Check your connection and press Request booking again.";
      $("err").hidden = false;
      $("send").textContent = "Request booking";
      $("send").disabled = false;
      return;
    }
    const day = days.find((d) => iso(d) === state.day);
    $("app").innerHTML = `<div class="done">
      <div class="check"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#f2f2ef" stroke-width="1.6"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></div>
      <h1 style="font-size:clamp(36px,5vw,64px)">Request received.</h1>
      <p>${esc(p.name)} for your ${esc(state.f.vehicle)}, ${esc(day.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }))} at ${esc(state.time)}.</p>
      <p>We'll be in touch to confirm your appointment.</p>
      <a class="big-cta" href="index.html">Back to the site</a></div>`;
    scrollTo(0, 0);
  });

  render();
}
