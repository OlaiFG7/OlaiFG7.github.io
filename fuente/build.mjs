// node fuente/build.mjs [--previa <carpeta>]
// Genera las dos webs: el portfolio en la raíz de este repo y las apps en ../apps. Con --previa, ambas juntas en una carpeta.
// Contacto por email: solo aparece si la variable de entorno CORREO existe al generar.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { paisaje, ola } from "./paisaje.mjs";

const aqui = dirname(fileURLToPath(import.meta.url)), raiz = dirname(aqui), k = process.argv.indexOf("--previa"), previa = k > 0 && process.argv[k + 1];
const DOMINIO = "https://olaifg7.github.io", CORREO = process.env.CORREO || "";
const SALIDA = previa ? { web: previa, apps: join(previa, "apps") } : { web: raiz, apps: join(raiz, "..", "apps") };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// Medida real de cada imagen, para que nada salte al cargar
function medida(f) {
  const b = readFileSync(f), t = b.toString("latin1", 12, 16);
  if (t === "VP8X") return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)]; if (t === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (t === "VP8L") { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; } throw new Error("medida desconocida: " + f);
}

const PRODUCTOS = [["docky", "Docky", "svg"], ["notchy", "Notchy", "svg"], ["economia", "EconomIA", "webp"], ["ownly", "Ownly", "webp"]];
const paginas = [];
for (const f of ["portfolio", "hub", "docky", "notchy", "economia", "ownly", "error"]) paginas.push(...(await import(`./paginas/${f}.mjs`)).default);

const usados = { web: new Set(), apps: new Set() }, urls = { web: [], apps: [] };
for (const p of paginas) for (const lang of p.idiomas || ["es", "en"]) {
  const T = (es, en) => (lang === "es" ? es : en), ruta = p.ruta[lang], sitio = p.sitio, hondo = ruta.split("/").filter(Boolean).length, base = p.absoluta ? (sitio === "apps" ? "/apps/" : "/") : "../".repeat(hondo);
  // Rutas relativas: valen en GitHub Pages, en local y en la vista previa
  const bonita = (u) => (previa && /(^|\/)(#.*)?$/.test(u) ? u.replace(/(#.*)?$/, "index.html$1") : u || "./");
  const web = (r = "") => bonita((sitio === "apps" ? (p.absoluta ? "/" : base + "../") : base) + r), apps = (r = "") => bonita((sitio === "apps" ? base : base + "apps/") + r), pagina = (d) => (d ? apps(T(`${d}/`, `${d}/en/`)) : web(T("", "en/")));
  const medio = (m) => { if (!existsSync(join(aqui, "medios", m))) throw new Error(`Falta fuente/medios/${m} (lo pide ${p.id})`); usados[sitio].add(m); return `${base}medios/${m}`; };
  const img = (m, alt, o = {}) => { const [w, h] = medida(join(aqui, "medios", m)); return `<img src="${medio(m)}" width="${w}" height="${h}" alt="${esc(alt)}" ${o.ya ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"${o.c ? ` class="${o.c}"` : ""}>`; };
  const video = (m, alt) => { const [w, h] = medida(join(aqui, "medios", m + ".webp")); return `<div class="marco video"><video data-src="${medio(m + ".mp4")}" poster="${medio(m + ".webp")}" width="${w}" height="${h}" muted loop playsinline preload="none" aria-label="${esc(alt)}"></video><button class="pausa" type="button" aria-pressed="false" aria-label="${T("Pausar vídeo", "Pause video")}" hidden><svg class="stop" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h4v12H3zM9 2h4v12H9z"/></svg><svg class="play" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2l10 6-10 6z"/></svg></button></div>`; };
  const c = { T, lang, web, apps, pagina, medio, img, video, ola, esc, base, correo: CORREO, github: "https://github.com/OlaiFG7", linkedin: "https://www.linkedin.com/in/olai-fernandez-garcia-a12897222/" };
  const r = p.pinta(c), otro = lang === "es" ? "en" : "es", canon = (l) => `${DOMINIO}${sitio === "apps" ? "/apps" : ""}/${p.ruta[l]}`, icono = (f) => `${base}kit/iconos/${f}`;
  const suyo = PRODUCTOS.find(([i]) => i === p.producto), marca = icono(suyo ? `${suyo[0]}.${suyo[2]}` : "olai.svg");
  const alterna = p.absoluta ? "" : bonita((relative("/" + ruta, "/" + p.ruta[otro]) || ".") + "/");
  const enlaces = [["", "Olai", "olai.svg"], ...PRODUCTOS.map(([i, n, e]) => [i, n, `${i}.${e}`])], ico = (href, f, n, extra = "") => `<li><a href="${href}"${extra}><img src="${icono(f)}" alt="" width="52" height="52"><span>${n}</span></a></li>`;
  const dock = `<nav class="dock" aria-label="${T("Productos y perfiles", "Products and profiles")}"><ul>${enlaces.map(([i, n, f]) => ico(pagina(i), f, n, (p.producto || "") === i && p.id !== "hub" && !p.absoluta ? ' aria-current="page"' : "")).join("")}<li class="raya" aria-hidden="true"></li>${ico(c.github, "github.svg", "GitHub", ' rel="me"')}${ico(c.linkedin, "linkedin.svg", "LinkedIn", ' rel="me"')}</ul></nav>`;
  const social = p.absoluta ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canon(lang)}">
<link rel="alternate" hreflang="es" href="${canon("es")}"><link rel="alternate" hreflang="en" href="${canon("en")}"><link rel="alternate" hreflang="x-default" href="${canon("es")}">
<meta property="og:type" content="website"><meta property="og:locale" content="${T("es_ES", "en_GB")}"><meta property="og:site_name" content="Olai Fernández García"><meta property="og:url" content="${canon(lang)}"><meta property="og:title" content="${esc(r.titulo)}"><meta property="og:description" content="${esc(r.descripcion)}"><meta property="og:image" content="${DOMINIO}${sitio === "apps" ? "/apps" : ""}/medios/og/${p.id}-${lang}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">`;
  const col = (t, x) => `<nav aria-label="${t}"><h2>${t}</h2><ul>${x.map(([h, n]) => `<li><a href="${h}">${n}</a></li>`).join("")}</ul></nav>`;
  const html = `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<title>${esc(r.titulo)}</title>
<meta name="description" content="${esc(r.descripcion)}">${previa ? `\n<meta name="claude:search" content="${esc(r.descripcion)}">` : ""}
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light dark">
${social}
<link rel="icon" href="${marca}"><link rel="preload" href="${base}kit/mona.woff2" as="font" type="font/woff2" crossorigin>
<script>try{var t=localStorage.getItem("tema");if(t)document.documentElement.dataset.tema=t}catch(e){}</script>
<link rel="stylesheet" href="${base}kit/base.css">${p.demo ? `<link rel="stylesheet" href="${base}kit/demos.css">` : ""}
<script type="module" src="${base}kit/kit.js"></script>${p.demo ? `<script type="module" src="${base}kit/demos.js"></script>` : ""}${r.datos ? `<script type="application/ld+json">${JSON.stringify(r.datos)}</script>` : ""}
</head>
<body class="m-${p.producto || "olai"}">
<a class="salta" href="#contenido">${T("Saltar al contenido", "Skip to content")}</a>
<nav class="isla" aria-label="${T("Navegación principal", "Main navigation")}"><button type="button" aria-expanded="false" aria-controls="hoja"><img src="${marca}" alt="" width="36" height="36"><span>${r.nombre}<span class="donde">${r.donde}</span></span><span class="rayas" aria-hidden="true"></span><span class="oculto">${T("Menú", "Menu")}</span></button><div class="hoja" id="hoja"><div><ul>${r.secciones.map(([id, n]) => `<li><a href="#${id}">${n}</a></li>`).join("")}</ul><div class="pie">${alterna ? `<a href="${alterna}" hreflang="${otro}" lang="${otro}">${T("English", "Español")}</a>` : ""}<button type="button" data-tema-boton data-claro="${T("Hacer de día", "Make it day")}" data-oscuro="${T("Hacer de noche", "Make it night")}">${T("Cambiar luz", "Change light")}</button></div></div></div></nav>
<main id="contenido">
<header class="portada">${paisaje()}<h1>${r.h1}</h1>${r.portada}</header>
${r.cuerpo}
</main>
<footer class="pie-web">${ola(1)}<div class="caja"><div><strong>Olai Fernández García</strong><p>${T("Todo lo que ves aquí lo diseño y lo programo por mi cuenta. Sin cookies ni rastreadores.", "I design and build everything you see here on my own. No cookies, no trackers.")}</p></div>${col(T("Productos", "Products"), PRODUCTOS.map(([i, n]) => [pagina(i), n]))}${col("Olai", [[web(T("", "en/")), "Portfolio"], [apps(T("", "en/")), T("Apps y precios", "Apps and pricing")], [web(`cv/olai-fernandez-garcia-cv-${lang}.pdf`), "CV (PDF)"]])}${col(T("Contacto", "Contact"), [...(CORREO ? [["mailto:" + CORREO, "Email"]] : []), [c.linkedin, "LinkedIn"], [c.github, "GitHub"]])}</div></footer>
${dock}
</body>
</html>
`;
  const f = join(SALIDA[sitio], p.archivo || join(ruta, "index.html")); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, html); if (!p.absoluta) urls[sitio].push([canon(lang), canon("es"), canon("en")]);
}

for (const s of ["web", "apps"]) {
  const d = SALIDA[s]; for (const x of ["kit", "medios"]) rmSync(join(d, x), { recursive: true, force: true }); cpSync(join(aqui, "kit"), join(d, "kit"), { recursive: true });
  for (const m of usados[s]) { mkdirSync(dirname(join(d, "medios", m)), { recursive: true }); cpSync(join(aqui, "medios", m), join(d, "medios", m)); }
  if (existsSync(join(aqui, "og"))) for (const f of readdirSync(join(aqui, "og"))) if (f.startsWith("portfolio") === (s === "web")) { mkdirSync(join(d, "medios/og"), { recursive: true }); cpSync(join(aqui, "og", f), join(d, "medios/og", f)); }
  writeFileSync(join(d, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls[s].map(([u, es, en]) => `<url><loc>${u}</loc><xhtml:link rel="alternate" hreflang="es" href="${es}"/><xhtml:link rel="alternate" hreflang="en" href="${en}"/></url>`).join("\n")}\n</urlset>\n`);
}
writeFileSync(join(SALIDA.web, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /fuente/\nSitemap: ${DOMINIO}/sitemap.xml\nSitemap: ${DOMINIO}/apps/sitemap.xml\n`);
if (previa && existsSync(join(raiz, "cv"))) cpSync(join(raiz, "cv"), join(previa, "cv"), { recursive: true });
const peso = (d) => readdirSync(d, { withFileTypes: true, recursive: true }).filter((x) => x.isFile()).reduce((a, x) => a + statSync(join(x.parentPath, x.name)).size, 0);
console.log(`${paginas.length} páginas. Medios: web ${(peso(join(SALIDA.web, "medios")) / 1e6).toFixed(1)} MB, apps ${(peso(join(SALIDA.apps, "medios")) / 1e6).toFixed(1)} MB${CORREO ? "" : ". Sin email: falta CORREO"}`);
