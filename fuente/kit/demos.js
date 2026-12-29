// Demos interactivas dibujadas para la web. No conectan con las apps ni guardan nada.
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
const elige = (grupo, b) => $$("button", grupo).forEach((x) => x.setAttribute("aria-pressed", x === b));
// Mandos comunes: <fieldset data-pon="tema"> escribe data-tema en la mesa
$$(".mandos").forEach((m) => { const mesa = $(".mesa", m.parentElement); $$("[data-pon]", m).forEach((g) => g.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; elige(g, b); mesa.dataset[g.dataset.pon] = b.value; mesa.dispatchEvent(new CustomEvent("cambia", { detail: g.dataset.pon })); })); });

$$(".dk").forEach((d) => {
  const cierra = () => { $$(".hojita", d).forEach((h) => h.classList.remove("va")); $$(".wid", d).forEach((w) => w.setAttribute("aria-expanded", false)); };
  $$(".barra", d).forEach((b) => {
    b.addEventListener("pointermove", (e) => { if (e.pointerType === "touch" || quieto) return; for (const a of $$(".app", b)) { const r = a.getBoundingClientRect(); a.style.setProperty("--s", 1 + 0.55 * Math.exp(-(((e.clientX - r.left - r.width / 2) / 70) ** 2))); } });
    b.addEventListener("pointerleave", () => $$(".app", b).forEach((a) => a.style.removeProperty("--s")));
    $$(".app", b).forEach((a) => a.addEventListener("click", () => !quieto && a.animate([{ translate: "0 0" }, { translate: "0 -1.5rem" }, { translate: "0 0" }, { translate: "0 -.7rem" }, { translate: "0 0" }], { duration: 850, easing: "ease-out" })));
    $$(".wid", b).forEach((w) => w.addEventListener("click", () => { const ya = w.getAttribute("aria-expanded") === "true"; cierra(); if (!ya) { $(`[data-hoja=${w.dataset.abre}]`, d).classList.add("va"); w.setAttribute("aria-expanded", true); } }));
  });
  d.addEventListener("cambia", (e) => { if (e.detail !== "espacio") return; cierra(); $$(".barra", d).forEach((b) => b.classList.toggle("va", b.dataset.es === d.dataset.espacio)); });
  let q = 1500, reloj; const pinta = () => $$("[data-reloj]", d).forEach((x) => (x.textContent = `${String((q / 60) | 0).padStart(2, "0")}:${String(q % 60).padStart(2, "0")}`)), ir = $("[data-foco]", d);
  ir?.addEventListener("click", () => { if (reloj) { clearInterval(reloj); reloj = 0; } else reloj = setInterval(() => { q = q ? q - 1 : 1500; pinta(); }, 1000); ir.textContent = reloj ? ir.dataset.para : ir.dataset.va; });
  const n = $("[data-bases]", d); n?.addEventListener("input", () => { const v = Math.min(999999, Math.max(0, parseInt(n.value, 10) || 0)); for (const b of [16, 8, 2]) $(`[data-b="${b}"]`, d).textContent = v.toString(b).toUpperCase(); });
});

$$(".nt").forEach((d) => {
  const m = $(".muesca", d), abre = $(".cab", d), fuera = $("[data-abre]", d.parentElement), mira = (si) => { d.classList.toggle("abierto", si); abre.setAttribute("aria-expanded", si); fuera.textContent = si ? fuera.dataset.si : fuera.dataset.no; };
  fuera.addEventListener("click", () => { tocada = true; mira(!d.classList.contains("abierto")); }); let tocada = false; const entra = new IntersectionObserver(([x]) => { if (!x.isIntersecting) return; entra.disconnect(); setTimeout(() => tocada || mira(true), quieto ? 0 : 900); }, { threshold: 0.35 }); entra.observe(d);
  abre.addEventListener("click", () => { tocada = true; mira(!d.classList.contains("abierto")); }); d.addEventListener("keydown", (e) => { if (e.key === "Escape") { mira(false); abre.focus(); } });
  const T = $$(".lengua button", d); T.forEach((b, i) => { b.addEventListener("click", () => { T.forEach((x, k) => { x.setAttribute("aria-selected", x === b); x.tabIndex = x === b ? 0 : -1; $$(".panel>div", d)[k].classList.toggle("va", x === b); }); }); b.addEventListener("keydown", (e) => { const v = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (v) { const o = T[(i + v + T.length) % T.length]; o.click(); o.focus(); } }); });
  const L = JSON.parse($(".letra", d).dataset.l), P = $(".progreso i", d), B = $(".tocar", d); let t = 0, suena = !quieto, vista = false;
  const pon = () => { d.classList.toggle("parada", !suena); B.setAttribute("aria-pressed", !suena); B.innerHTML = suena ? '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h4v12H3zM9 2h4v12H9z"/></svg>' : '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2l10 6-10 6z"/></svg>'; }; pon();
  B.addEventListener("click", () => { suena = !suena; pon(); }); new IntersectionObserver(([x]) => (vista = x.isIntersecting)).observe(d);
  setInterval(() => { if (!suena || !vista) return; t = (t + 0.25) % 16; P.style.width = (t / 16) * 100 + "%"; $(".letra", d).textContent = L[(t / 4) | 0]; }, 250);
  let vol = 40, fin; const base = abre.innerHTML; $$("[data-vol]", d.parentElement).forEach((b) => b.addEventListener("click", () => { vol = Math.min(100, Math.max(0, vol + +b.dataset.vol)); mira(false); m.classList.add("hud"); abre.innerHTML = `<span>${b.dataset.n}</span><span class="nivel"><i style="--n:${vol}%"></i></span>`; clearTimeout(fin); fin = setTimeout(() => { m.classList.remove("hud"); abre.innerHTML = base; }, 1700); }));
});

$$(".ec").forEach((d) => {
  const D = JSON.parse(d.dataset.d), i = $("input", d), e = (v) => new Intl.NumberFormat(document.documentElement.lang, { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(v);
  const pon = () => { const k = +i.value, f = D[k], x = (k / (D.length - 1)) * 800; $(".cifra", d).textContent = e(f[1]); $(".sube", d).textContent = `${f[1] >= D[0][1] ? "+" : ""}${e(f[1] - D[0][1])} ${d.dataset.desde}`; $("[data-mes]", d).textContent = f[0]; $("[data-inv]", d).textContent = e(f[2]); $("[data-liq]", d).textContent = e(f[1] - f[2]); $(".punto", d).setAttribute("cx", x); $(".punto", d).setAttribute("cy", 300 - f[1] / 100); $(".aguja", d).setAttribute("x1", x); $(".aguja", d).setAttribute("x2", x); i.setAttribute("aria-valuetext", d.classList.contains("tapado") ? f[0] : `${f[0]}: ${e(f[1])}`); };
  i.addEventListener("input", pon); pon(); $("[data-tapa]", d.parentElement).addEventListener("click", (x) => { const si = d.classList.toggle("tapado"); x.currentTarget.setAttribute("aria-pressed", si); for (const q of $$(".cifra,.sube,dd", d)) q.setAttribute("aria-hidden", si); pon(); });
});

$$(".ow").forEach((d) => {
  d.addEventListener("cambia", () => $$(".album", d).forEach((a) => a.classList.toggle("va", a.dataset.a === d.dataset.pag)));
  $$(".est", d).forEach((s) => s.addEventListener("click", () => s.setAttribute("aria-pressed", s.getAttribute("aria-pressed") !== "true")));
});

// Docky: widgets vivos
const vivos = $(".vivos");
if (vivos) {
  const reloj = $("[data-vivo=reloj]", vivos), hora = () => { const h = new Date(), s = h.getSeconds(), m = h.getMinutes() + s / 60, g = [(h.getHours() % 12) * 30 + m / 2, m * 6, s * 6]; $$(".giro", reloj).forEach((x, i) => x.setAttribute("transform", `rotate(${g[i]} 100 112)`)); }; hora(); if (!quieto) setInterval(hora, 1000);
  const cara = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }, dado = $("[data-vivo=dado]", vivos), pon = (n) => $$("circle", dado).forEach((c, i) => (c.style.opacity = +cara[n].includes(i))); pon(5); let vuelta = 0, vasos = 2;
  vivos.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; const v = b.dataset.vivo;
    if (v === "tiempo" || v === "gato") b.dataset.on = b.dataset.on === "1" ? 0 : 1;
    if (v === "agua") { vasos = vasos >= 8 ? 0 : vasos + 1; $("[data-vasos]", b).textContent = vasos; $("svg", b).style.setProperty("--n", vasos / 8); }
    if (v === "dado") { vuelta += 360 + 90 * ((Math.random() * 4) | 0); $(".dado", b).style.transform = `rotate(${vuelta}deg)`; setTimeout(() => pon(1 + ((Math.random() * 6) | 0)), quieto ? 0 : 220); }
    if (v === "mac") $$(".anillo", b).forEach((a) => a.style.setProperty("--n", 15 + ((Math.random() * 70) | 0)));
    if (v === "reloj" && !quieto) $("svg", b).animate([{ rotate: "0deg" }, { rotate: "-9deg" }, { rotate: "8deg" }, { rotate: "-5deg" }, { rotate: "0deg" }], { duration: 600 }); });
}
// Notchy: estados con la isla cerrada
$$("[data-cerrada]").forEach((d) => { const S = $$(".pieza span", d), B = $$("button", d.nextElementSibling); let i = 0, solo = !quieto, vista = false; const ve = (n) => { i = n; S.forEach((s, k) => s.classList.toggle("va", k === n)); B.forEach((b, k) => b.setAttribute("aria-pressed", k === n)); $(".pieza", d).style.setProperty("--w", S[n].dataset.w + "rem"); }; ve(0); B.forEach((b, k) => b.addEventListener("click", () => { solo = false; ve(k); })); new IntersectionObserver(([x]) => (vista = x.isIntersecting)).observe(d); setInterval(() => solo && vista && ve((i + 1) % S.length), 2600); });
// EconomIA: reservas virtuales. Si no cabe, la última que mueves se queda en el tope
$$("[data-reservas]").forEach((d) => { const total = +d.dataset.reservas, I = $$("input", d), O = $$("output", d), M = $$(".montes path", d), e = (v) => new Intl.NumberFormat(document.documentElement.lang, { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(v), pon = (yo) => { const otros = I.reduce((a, x) => a + (x === yo ? 0 : +x.value), 0); if (yo) yo.value = Math.min(+yo.value, total - otros); const v = I.map((x) => +x.value); O.forEach((o, i) => (o.textContent = e(v[i]))); $(".libre", d).textContent = e(total - v.reduce((a, b) => a + b, 0)); M.forEach((m, i) => { const x = [150, 330, 480][i], h = 30 + v[i] * 0.16, w = 230 - i * 20; m.style.d = `path("M${x - w} 340C${x - w / 2} 340 ${x - w / 3} ${330 - h} ${x} ${330 - h}S${x + w / 2} 340 ${x + w} 340Z")`; m.setAttribute("d", `M${x - w} 340C${x - w / 2} 340 ${x - w / 3} ${330 - h} ${x} ${330 - h}S${x + w / 2} 340 ${x + w} 340Z`); }); }; I.forEach((x) => x.addEventListener("input", () => pon(x))); pon(); });
