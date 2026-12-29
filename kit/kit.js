// Comportamiento común. Sin dependencias, sin cookies y sin peticiones a terceros.
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const raiz = document.documentElement, quieto = matchMedia("(prefers-reduced-motion: reduce)");
const guarda = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };
const oscuro = () => (raiz.dataset.tema || (matchMedia("(prefers-color-scheme: dark)").matches ? "oscuro" : "claro")) === "oscuro";

// Tema
const avisaTema = () => { $$("[data-tema-boton]").forEach((b) => (b.textContent = oscuro() ? b.dataset.claro : b.dataset.oscuro)); dispatchEvent(new Event("tema")); };
$$("[data-tema-boton]").forEach((b) => b.addEventListener("click", () => { raiz.dataset.tema = oscuro() ? "claro" : "oscuro"; guarda("tema", raiz.dataset.tema); avisaTema(); }));
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", avisaTema); avisaTema();

// Isla: dice dónde estás y se abre con el índice
const isla = $(".isla"), boton = $(".isla>button"), donde = $(".isla .donde");
const abre = (si) => { isla.classList.toggle("abierta", si); boton.setAttribute("aria-expanded", si); };
boton.addEventListener("click", () => abre(!isla.classList.contains("abierta")));
addEventListener("keydown", (e) => { if (e.key === "Escape" && isla.classList.contains("abierta")) { abre(false); boton.focus(); } });
document.addEventListener("click", (e) => { if (!isla.contains(e.target) || e.target.closest(".isla a")) abre(false); });
isla.addEventListener("focusout", (e) => { if (e.relatedTarget && !isla.contains(e.relatedTarget)) abre(false); });
const secciones = $$("main [data-nombre]"), inicial = donde.textContent;
const mira = new IntersectionObserver((v) => { for (const x of v) if (x.isIntersecting) donde.textContent = x.target.dataset.nombre || inicial; }, { rootMargin: "-45% 0px -54%" });
secciones.forEach((s) => mira.observe(s));

// Dock: lupa por distancia al cursor y ocultación al bajar
const dock = $(".dock"), lista = $(".dock ul"), iconos = $$(".dock a");
if (matchMedia("(hover:hover) and (min-width:821px)").matches && !quieto.matches) {
  let centros = [];
  lista.addEventListener("pointerenter", () => { centros = iconos.map((a) => { const r = a.getBoundingClientRect(); return r.left + r.width / 2; }); setTimeout(() => lista.classList.add("vivo"), 160); });
  lista.addEventListener("pointermove", (e) => iconos.forEach((a, i) => a.style.setProperty("--s", 1 + 0.62 * Math.exp(-(((e.clientX - centros[i]) / 78) ** 2)))));
  lista.addEventListener("pointerleave", () => { lista.classList.remove("vivo"); iconos.forEach((a) => a.style.removeProperty("--s")); });
}
let antes = scrollY;
addEventListener("scroll", () => { const y = scrollY, fin = innerHeight + y > document.body.scrollHeight - 90; if (Math.abs(y - antes) < 8 && !fin) return; dock.classList.toggle("baja", y > antes && y > innerHeight * 0.5 && !fin); antes = y; }, { passive: true });

// Vídeos: solo se cargan y reproducen a la vista, y siempre se pueden parar
const cine = new IntersectionObserver((v) => { for (const { target: t, isIntersecting: si } of v) { if (si && !t.dataset.parado) { if (!t.src) t.src = t.dataset.src; t.play().catch(() => {}); } else t.pause(); } }, { threshold: 0.25 });
$$("video[data-src]").forEach((v) => {
  const b = v.parentElement.querySelector(".pausa"), pon = (p) => { b.setAttribute("aria-pressed", p); p ? (v.dataset.parado = 1) : delete v.dataset.parado; };
  pon(quieto.matches); b.hidden = false; cine.observe(v);
  b.addEventListener("click", () => { const p = !v.dataset.parado; pon(p); if (p) v.pause(); else { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } });
});

// Selector de temas: el nuevo tema se abre desde el botón que lo pide
$$(".temas").forEach((t) => {
  const T = $$("[role=tab]", t), I = $$(".pila>img", t), nota = $(".nota", t);
  const pon = (i, foco) => {
    T.forEach((b, k) => { b.setAttribute("aria-selected", k === i); b.tabIndex = k === i ? 0 : -1; }); const p = $(".pila", t).getBoundingClientRect(), r = T[i].getBoundingClientRect(), x = ((r.left + r.width / 2 - p.left) / p.width) * 100;
    I[i].loading = "eager"; const sale = I.find((m) => m.classList.contains("va"));
    I[i].decode().catch(() => {}).then(() => { if (sale && sale !== I[i]) { $(".pila", t).style.background = `center/100% 100% url("${sale.currentSrc}")`; sale.classList.remove("va"); } I[i].style.setProperty("--x", x + "%"); I[i].style.setProperty("--y", "0%"); I[i].classList.add("va"); });
    if (nota) nota.textContent = T[i].dataset.nota; if (foco) T[i].focus();
  };
  T.forEach((b, i) => { b.addEventListener("click", () => pon(i)); b.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pon((i + d + T.length) % T.length, true); } }); });
});

// Comparador claro y oscuro
$$(".compara input").forEach((i) => i.addEventListener("input", () => i.parentElement.style.setProperty("--p", i.value + "%")));

// Calculadora de venta: trabaja en céntimos para no arrastrar decimales
$$(".calc").forEach((c) => {
  const cent = (n) => Math.max(0, Math.round((parseFloat($(`[name=${n}]`, c).value.replace(",", ".")) || 0) * 100)), euro = (v) => new Intl.NumberFormat(raiz.lang, { style: "currency", currency: "EUR" }).format(v / 100);
  const calcula = () => { const venta = cent("venta"), comision = Math.round((venta * cent("comision")) / 10000), neto = venta - comision - cent("envio") - cent("coste"); $("output", c).textContent = euro(neto); $(".detalle", c).textContent = $(".detalle", c).dataset.t.replace("{c}", euro(comision)).replace("{m}", venta ? new Intl.NumberFormat(raiz.lang, { style: "percent", maximumFractionDigits: 1 }).format(neto / venta) : "0 %"); $(".sello", c).classList.toggle("pierde", neto < 0); };
  c.addEventListener("input", calcula); $("form", c).addEventListener("submit", (e) => e.preventDefault()); calcula();
});

// Copiar
$$("[data-copia]").forEach((b) => b.addEventListener("click", async () => { const t = b.textContent; try { await navigator.clipboard.writeText(b.dataset.copia); b.textContent = b.dataset.hecho; } catch { b.textContent = b.dataset.copia; } setTimeout(() => (b.textContent = t), 2200); }));

// Huella SHA-256 calculada en el navegador: el archivo no sale del equipo
$$("[data-huella]").forEach((i) => i.addEventListener("change", async () => { const f = i.files[0], o = $(i.dataset.huella); if (!f) return; o.textContent = "…"; const h = new Uint8Array(await crypto.subtle.digest("SHA-256", await f.arrayBuffer())); o.textContent = `${f.name}: ${[...h].map((x) => x.toString(16).padStart(2, "0")).join("")}`; }));

// Cristal: mejora opcional cuando la página ya está pintada
const portada = $(".portada");
if (portada && !quieto.matches) { const va = () => import("./escena.js").then((m) => m.monta(portada, oscuro)).catch(() => {}); document.readyState === "complete" ? setTimeout(va, 60) : addEventListener("load", () => setTimeout(va, 60)); }
