# Página "Nuestra data" (/nuestradata) — Parte 1 de 4

## Qué se va a hacer
Una página pública nueva en `/nuestradata` para anunciantes, con el encabezado y el pie de página del sitio tal como están. En esta parte solo: la página, sus colores, el archivo de datos, la portada con las 4 cifras y las secciones vacías. Las gráficas quedan para las próximas partes.

## Pendiente antes de construir
Las dos imágenes de MrMercado (pulgar arriba y señalando hacia abajo) no llegaron con el mensaje; solo llegó el archivo de instrucciones. Entre los archivos subidos antes hay otras poses (saludo, feliz, celebrando, pensando, etc.), pero ninguna de esas dos. No se usará otra pose ni se creará una imagen sustituta: la página se construye cuando lleguen las dos imágenes.

## Pasos
1. Guardar las dos imágenes sin recortes ni filtros en `public/nuestradata/mrmercado-pulgar.png` y `public/nuestradata/mrmercado-senalando.png`.
2. Añadir los ocho colores con prefijo `rm-` (navy, deep, green, green-dark, mint, gold, cream, muted) sin cambiar ni borrar ninguno existente.
3. Crear el archivo de datos con los números exactos del documento, y las tres funciones de formato (`num`, `compacto`, `pct`).
4. Crear la página con:
   - Barra pegajosa bajo el encabezado con las pastillas Resumen, Redes, Audiencia, Anúnciate, Web y Correo; marca en verde la sección visible, hace scroll suave y se desliza de lado en celular.
   - Portada (#inicio): pastilla "NUESTRA DATA", título "Los números detrás de la *Ruta*", párrafo, línea de fuente con la fecha de actualización, botones "Ver los números" y "Quiero anunciarme", MrMercado con el resplandor verde, y las 4 tarjetas (340.9K, 93.5K, 9.5K y 3,479) que cuentan desde 0 al entrar en pantalla, sin animación si la persona tiene el movimiento reducido activado.
   - Secciones #redes, #audiencia y #anunciate solo con su título y un contenedor vacío.
   - Tarjetas crema "PRÓXIMAMENTE" para #web y #correo, con la itálica en verde oscuro.
5. Título, descripción e imagen para compartir según el documento.
6. Verificar en la vista previa a 375, 768 y 1280 px, y responder con el checklist punto por punto.

## Lo que no se toca
Ninguna otra página, el encabezado, el pie de página, los colores existentes ni la base de datos. Tampoco se añade la página al sitemap ni al menú, porque el documento no lo pide.

## Detalles técnicos
- Este proyecto usa rutas por archivo, así que la página va en `src/routes/nuestradata.tsx` en lugar de `src/pages/NuestraData.tsx`; las secciones sí van en `src/components/nuestradata/`. El acceso directo y el refresh a `/nuestradata` funcionan sin configuración adicional.
- No existe `tailwind.config` ni `index.css`: los tokens van en el bloque `@theme` de `src/styles.css`.
- Los nombres `navy`, `gold` y `cream` ya existen con otros valores (`#18253f`, `#54b678`, `#fff8ec`), por eso se usa el prefijo `rm-` en los ocho. `rm-green` queda como `#54b578`, tal como pide el documento, aunque el verde del sitio es `#54b678`.
- DM Serif Display y DM Sans (400/500/700) ya se cargan en todo el sitio; no hay que añadir fuentes.
- `src/data/nuestradata.ts` se copia literal del documento. Verificado: los totales mensuales suman 340,850 y el promedio jun–nov da 50,872.
- `src/lib/formato.ts` nuevo, con una prueba pequeña en `src/test/` para `num`, `compacto` y `pct` (340,850 → "340.9K", 0.1076 → "10.8%").
- `og:image`: `https://rutamercadopr.com/og-image.png`, la misma que usa el sitio; `og:url`: `https://www.rutamercadopr.com/nuestradata`.
- La posición de la barra pegajosa se ajusta a la altura real del encabezado al construir.
- Sección activa con IntersectionObserver; conteo de cifras con requestAnimationFrame dentro de un efecto, para que el servidor entregue la cifra final y no haya diferencias al cargar.

## Optional ideas
- Añadir `/nuestradata` al sitemap y un enlace en el pie de página, una vez la página esté completa.
