"""Convierte un PDF en las páginas del libro que se lee en el sitio.

Uso (una sola vez: pip install pymupdf pillow):
  python tools/pdf-a-libro.py <curso> <archivo.pdf>

El nombre del PDF tiene que ser igual al campo `archivo` del curso.
El PDF original no se copia al sitio: guardalo fuera de esta carpeta.
"""
import io, json, pathlib, sys
import pymupdf
from PIL import Image

curso, pdf = sys.argv[1], pathlib.Path(sys.argv[2])
raiz = pathlib.Path(__file__).resolve().parent.parent
salida = raiz / 'assets/cursos' / curso / 'libros' / pdf.stem
salida.mkdir(parents=True, exist_ok=True)
doc = pymupdf.open(pdf)
r = doc[0].rect
ancho = 1600 if r.width > r.height else 1400
links = {}
for i, p in enumerate(doc, 1):
    z = ancho / p.rect.width
    img = p.get_pixmap(matrix=pymupdf.Matrix(z, z))
    Image.open(io.BytesIO(img.tobytes('png'))).convert('RGB').save(salida / f'{i}.webp', quality=80, method=6)
    ls = [[round(100 * v, 2) for v in (l['from'].x0 / p.rect.width, l['from'].y0 / p.rect.height, l['from'].width / p.rect.width, l['from'].height / p.rect.height)] + [l['uri']]
          for l in p.get_links() if l.get('uri', '').startswith('https://')]
    if ls:
        links[str(i)] = ls
datos = raiz / '_data/libros' / f'{pdf.stem}.json'
datos.parent.mkdir(exist_ok=True)
datos.write_text(json.dumps({'n': len(doc), 'w': round(r.width), 'h': round(r.height), 'links': links}, ensure_ascii=False), encoding='utf-8')
print(f'{pdf.stem}: {len(doc)} páginas, {sum(map(len, links.values()))} enlaces')
