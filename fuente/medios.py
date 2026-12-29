"""python3 fuente/medios.py <carpeta con ownly/ economia/ control/ garage/>   Convierte capturas a WebP sin metadatos en fuente/medios."""
import sys
from pathlib import Path
from PIL import Image
O, D = Path(sys.argv[1]), Path(__file__).parent / "medios"
def pon(src, dst, ancho, caja=None, q=80):
    i = Image.open(O / src).convert("RGB")
    if caja: i = i.crop([int(c * i.width) if k % 2 == 0 else int(c * i.height) for k, c in enumerate(caja)])
    if i.width > ancho: i = i.resize((ancho, round(i.height * ancho / i.width)), Image.LANCZOS)
    (D / dst).parent.mkdir(parents=True, exist_ok=True); i.save(D / dst, "WEBP", quality=q, method=6)
for n in ("home", "wishes", "wish", "inventory", "sales"): pon(f"ownly/{n}_phone.png", f"ownly/{n}.webp", 720)
for n in ("wish_desktop", "sales_desktop"): pon(f"ownly/{n}.png", f"ownly/{n}.webp", 1500)
for n in ("inicio", "inversiones", "planificacion", "informes"):
    for t in ("light", "dark"): pon(f"economia/desktop-{n}-{t}.png", f"economia/{n}-{t}.webp", 1500)
for n in ("inicio", "inversiones", "informes"): pon(f"economia/mobile-{n}-dark.png", f"economia/movil-{n}.webp", 640)
pon("control/occ-d.png", "control/casa.webp", 1500); pon("control/occ-m.png", "control/movil.webp", 640)
for n in ("garaje", "garaje-noche", "aparatos", "rascacielos-tarde"): pon(f"garage/{n}.jpg", f"garage/{n}.webp", 1280, q=78)
