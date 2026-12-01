# Planificador de carga de camiones

Aplicación web en español para organizar palés en un remolque de 13 × 2,40 m, consultar el espacio libre y compartir el plano de carga como imagen.

- Colocación de palés europeos, americanos y sencillos, con colores por destino y representación de apilados.
- Registro local de cargas, fotos, tractoras, remolques y chóferes.
- Lectura de matrículas desde fotos y selección de matrículas guardadas.
- Exportación del plano, listado de chóferes y copias de seguridad.

Cada navegador empieza con sus propios datos. Las cargas, fotos y contactos se guardan en el navegador. Evita subir copias de seguridad reales al repositorio.

## Ejemplo de plano de carga

Plano exportado por la aplicación con 20 palés de ejemplo. Los colores distinguen los destinos y la diagonal señala los palés apilados.

![Plano de ejemplo con palés por destino, resumen y cinco metros libres](docs/plano-de-carga.webp)

## Arrancar en el ordenador

Necesitas Node.js con npm y Python 3. Abre una terminal en la carpeta del proyecto:

```sh
npm ci --ignore-scripts
npm run build
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Abre [http://localhost:8000](http://localhost:8000). El paso de compilación prepara los archivos del lector de matrículas.

Para usarlo en el móvil, publica el contenido de `dist/` en un alojamiento estático con HTTPS. Abre esa dirección en el móvil y usa la opción del navegador para instalar la aplicación o añadirla a la pantalla de inicio.

El código está en `dist/`. `geometry.mjs` contiene las medidas y la lógica de colocación. `ocr.mjs` contiene el reconocimiento de matrículas. Las dependencias del lector se instalan con npm y tienen sus propias licencias.

Creado por Javier Frío. Consulta [LICENSE](LICENSE) para las condiciones del código de la aplicación.
