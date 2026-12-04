# Mi Aula
App educativa (5–6 años). React + Vite.

    npm install
    npm run dev      # desarrollo
    npm run build    # versión final en dist/

## Publicar en GitHub Pages
1. Crea un repositorio y sube todo el contenido de esta carpeta a la rama `main` (incluida `.github`).
2. En Settings > Pages > Source elige **GitHub Actions**.
3. En la pestaña Actions espera a que termine "Publicar Mi Aula".

## Contenido
`src/data/library.js` es la biblioteca educativa. Para añadir lecciones nuevas, añade actividades a su unidad.
Las vocales y las palabras de ejemplo de Lengua son material de la app, no de los libros.
El progreso se guarda en LocalStorage, en cada dispositivo.
