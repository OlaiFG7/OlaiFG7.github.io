# Webs de Olai: portfolio y apps

Una sola fuente genera las dos webs, sin dependencias:

| Web | Se escribe en | Dirección |
| --- | --- | --- |
| Portfolio | la raíz de este repo | https://olaifg7.github.io/ |
| Apps | el repo `apps`, clonado al lado de este | https://olaifg7.github.io/apps/ |

No edites los `index.html`: se sobrescriben al generar.

## Qué tocar

- **Textos**: `paginas/<página>.mjs`. Cada frase va como `T("español", "inglés")`.
- **Precios y condiciones**: `paginas/comun.mjs`, en `precio` y `condiciones`.
- **Demos dibujadas**: `paginas/demos.mjs`, `kit/demos.css` y `kit/demos.js`.
- **Logos**: `kit/iconos/*.svg`; en `logos/` están las copias a 1024 px (`*.png`), la versión con margen para macOS (`*-mac.png`) y el `*.icns`.
- **Colores**: las clases `.m-…` al principio de `kit/base.css`: un acento (día y noche) y el tono del panel. El resto son neutros comunes.
- **Imágenes**: `medios/`. Si falta una, el generador se para y dice cuál.
- **Un producto nuevo**: su fichero en `paginas/`, su paleta, su icono en `kit/iconos/` y una línea en `PRODUCTOS` y otra en la lista de páginas de `build.mjs`.

## Generar

El email de contacto no está escrito aquí: se pasa en la variable `CORREO`. Sin ella, la web sale sin email.

```bash
CORREO=tu@email node fuente/build.mjs --previa /tmp/previa
```

```bash
python3 -m http.server 8123 --directory /tmp/previa
```

Los CV y las imágenes para redes solo se rehacen si cambian sus textos (necesita Playwright). Después, vuelve a generar:

```bash
CORREO=tu@email node fuente/imprime.mjs http://localhost:8123
```

## Publicar

```bash
CORREO=tu@email node fuente/build.mjs
```

Revisa los cambios de los dos repos, haz commit y llévalos a `main`. GitHub Pages publica solo en uno o dos minutos. Publica primero `apps` y después el portfolio, para que ningún enlace quede colgando.

## Volver atrás

En el repo afectado, deshaz el commit de publicación y súbelo. No borra historial y Pages republica la versión anterior:

```bash
git revert --no-edit <commit>
```

```bash
git push origin main
```

La última versión antes del rediseño es `146271e` en el portfolio y `3e5cfef` en `apps`.

## Antes de publicar

- Capturas solo con datos inventados. Nada de rutas locales, IP, nombres de equipos ni cuentas.
- Lo dibujado se etiqueta como ilustración; lo capturado, como app real.
- Una función a medias se llama «experimental» o «pendiente».
