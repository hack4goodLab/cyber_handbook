# HACK4GOOD, material para la comunidad

Sitio hecho con Jekyll y el tema [Chirpy](https://github.com/cotes2020/jekyll-theme-chirpy).

## Sumar material a un curso

1. Si es un PDF, convertilo en libro con `python tools/pdf-a-libro.py <curso> <archivo.pdf>` (la primera vez: `pip install pymupdf pillow`). Crea las páginas en `assets/cursos/<curso>/libros/`. No subas el PDF: los originales van fuera del repositorio. Si alguno tiene que poder descargarse, como una plantilla, poné el PDF en `assets/cursos/<curso>/descargas/` y agregá `descarga: true` en su bloque. Si es una infografía, subila en `.webp` a `assets/cursos/<curso>/infografias/`.
2. Subí una portada con el mismo nombre, en `.webp`, a `assets/cursos/<curso>/portadas/` (16:9 para documentos, 4:5 para infografías).
3. Agregá un bloque en `_data/cursos/<curso>.yml`, con sus `etiquetas`. La página, el inicio, los filtros y el buscador se actualizan solos.

Usá etiquetas que ya existan siempre que puedas: si escribís una nueva, se crea su filtro sin tocar nada más.

## Sumar un curso nuevo

1. Copiá `_data/cursos/ibm-skillsbuild.yml` con otro nombre y cambiá los datos. El `orden` más alto aparece primero en el inicio.
2. Copiá `_tabs/ibm-skillsbuild.md`, y cambiá `title`, `order` y `curso`. El valor de `curso` es el nombre del archivo del paso 1.
3. Creá la carpeta `assets/cursos/<curso>/` con `infografias`, `portadas` e `img/banner.webp`.

## Diseño

- Imágenes de marca (logos, íconos y los ocho elementos del manual en cuatro colores): `assets/img/marca/`.
- Tipografías, en `assets/fonts/`: Atyp Text (títulos), Roboto (subtítulos), Anuphan (texto) y Roboto Mono (etiquetas y código; en cursiva, los resaltados). Atyp Text es comercial y se usa con la licencia de HACK4GOOD.
- Colores y estilos: `assets/css/jekyll-theme-chirpy.scss`. Movimiento y filtros: `assets/js/h4g.js`.
- Lector tipo libro: `assets/js/libro/`. La animación usa [page-flip](https://github.com/Nodlik/StPageFlip) (licencia MIT).
- El encabezado de una página cambia con `bajada`, `tono` (`lila` o `verde`; sin `tono` queda crema).

## Probarlo en tu computadora

Con Ruby 3.3 o superior instalado:

    bundle install
    bundle exec jekyll serve

Abrí http://127.0.0.1:4000/cyber_handbook/

## Publicarlo

En GitHub, entrá a Settings, Pages y elegí **GitHub Actions** en "Source". Cada cambio en `main` publica el sitio en https://hack4goodlab.github.io/cyber_handbook/.

La dirección se toma de esa misma pantalla. Si cambiás el dominio, volvé a ejecutar la publicación desde la pestaña Actions.
