# Revisión final de /nuestradata

Solo correcciones de la lista. No se añaden secciones ni se cambian textos visibles ni cifras.

## Lo que ya está bien (no se toca)

- **1. Responsive**: medido a 375, 414, 768, 1024 y 1440 px. Sin desplazamiento horizontal, sin textos cortados, gráficos dentro de su tarjeta y MrMercado sin tapar texto.
- **3. Tipografía**: solo DM Serif Display (títulos y cifras) y DM Sans (todo lo demás); ambas cargan.
- **4. Colores**: solo tokens de la paleta y blanco; no hay grises ni azules por defecto.
- **5. «mercaditos»**: no aparece.
- **8. SEO**: título, descripción, etiquetas para compartir y dirección canónica presentes; la página carga con recarga directa.

## Correcciones

### 2. Datos
Números escritos a mano que encontré fuera del archivo de datos:

| Dónde | Número escrito a mano |
|---|---|
| Portada | «desde el 25 de mayo de 2026» |
| Redes, subtítulo | «del 25 de mayo al 7 de diciembre de 2026» |
| Redes, tarjeta de promedio | «(junio a noviembre)» |
| Redes, gráfico de tasa | línea de referencia de 10% y su etiqueta |
| Audiencia, dato clave | «entre 35 y 54 años» |
| Audiencia, nota de edad | «35 a 54 años» |
| Cálculos de audiencia | rangos destacados (35-44, 45-54) y lista de ciudades del área metro |

Corrección: cada uno saldrá del archivo de datos, y el texto que se ve quedará idéntico, letra por letra.
- Las fechas se arman desde el periodo que ya existe en los datos.
- «junio a noviembre» se deduce de los meses completos del histórico.
- «35 y 54» se deduce de los rangos destacados.
- Al archivo de datos se le añaden tres valores que hoy viven fuera: rangos destacados, ciudades del área metro y la referencia de 10%. Ninguna cifra existente cambia.

Los números de diseño (tamaños, duración de animaciones, escala de los ejes) no son datos y se quedan donde están.

### 6. Rendimiento
- Añadir ancho y alto explícitos a las dos imágenes de MrMercado (657×798 y 908×1071).
- La carga diferida ya está correcta: solo la de Audiencia la lleva; la de la portada no.

### 7. Accesibilidad
- **Textos alternativos**: cambiar a los exactos que pediste, «MrMercado, la mascota de RutaMercado, con el pulgar arriba» y «MrMercado señalando hacia abajo».
- **Foco**: anillo verde en todo. Hoy es dorado en «Quiero anunciarme», las pastillas de métrica y red y «Ver tabla de datos», y navy en las filas de ciudades.
- **Contraste**, con navy de la paleta como elegiste:
  - Texto navy en lugar de blanco sobre verde: pastilla activa de la barra, botón «Ver los números», pastillas «Redes sociales» y «Próximamente», y pastillas activas de métrica y red.
  - Navy en lugar de verde sobre fondo claro: «sigue», las cifras 83%, 58% y 62%, «rutamercadopr.com» y «newsletter».
  - Los textos navy atenuados que quedan justo por debajo de AA (número de posición de las ciudades y la línea de fuente) suben de 60% a 75% de opacidad.

### 9. Navegación
- Hoy la barra cambia de sección en un punto distinto según el alto de cada sección. Pasará a una regla fija: se marca la última sección cuyo inicio ya cruzó la línea bajo la barra, igual al subir que al bajar.
- Al llegar al final de la página se marca la última sección, para que «Correo» también se pueda marcar en escritorio, donde está al lado de «Web».

## Verificación
- Pruebas de cifras existentes más pruebas nuevas para los textos derivados (fechas, meses y rangos).
- Repetir las mediciones a 375, 414, 768, 1024 y 1440 px.
- Recorrer la página con teclado para confirmar el anillo verde.
- Subir y bajar la página comprobando la sección marcada en cada tramo.
- Cierre con la tabla: punto | estado | qué cambié.

## Detalles técnicos
- `src/data/nuestradata.ts`: añadir `rangosDestacados` y `areaMetro` dentro de `audiencia`, y `referenciaTasa: 0.1` en `resumen`.
- `src/lib/formato.ts`: `fechaLarga("25 may 2026")` → «25 de mayo de 2026» y nombre completo de mes desde su abreviatura.
- `audiencia-calculos.ts` y `redes-calculos.ts`: leer esos valores del archivo de datos; helpers para el intervalo de meses completos y de edades destacadas.
- `HeroNuestraData.tsx`, `SeccionRedes.tsx`, `SeccionAudiencia.tsx`, `ProximamenteNuestraData.tsx`, `NuestraDataNav.tsx`, `nuestradata.css`: textos derivados, `width`/`height`, `alt`, `focus-visible:outline-rm-green`, `text-rm-navy` sobre verde.
- `NuestraDataNav.tsx`: reemplazar la comparación por proporción visible por una lectura de posición en `scroll` con `requestAnimationFrame`, conservando la pausa de selección manual.
- No se tocan Header, Footer, la ruta ni otras páginas.
