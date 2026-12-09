# Sección «Redes» en /nuestradata

## Qué vas a ver

En la página Nuestra Data, el espacio vacío de «Redes» se sustituye por la sección completa, con los textos exactos de tu documento:

1. **Encabezado**: pastilla verde «REDES SOCIALES», título «Crecemos *mes a mes*» (48 px en escritorio, 34 px en celular) y el subtítulo con las fechas.
2. **Gráfico principal** (ancho completo): pastillas para escoger métrica (Visualizaciones, Cuentas alcanzadas, Interacciones, Nuevos seguidores) y red (Total, Instagram, Facebook). Área verde con degradado, puntos por mes, «May*» y «Dic*» como parciales, punto dorado «Mejor mes», detalle al pasar el cursor, nota «* Mes parcial.» y transición de 400 ms.
3. **Tres tarjetas de crecimiento**: «×3.8», «12.2%» y «50.9K», con sus textos.
4. **Tasa de interacción en Instagram**: línea dorada, referencia punteada en 10% y nota del promedio 10.8%.
5. **Visitas al perfil y clics al enlace**: barras agrupadas por mes, leyenda y los dos totales (8,458 y 1,766).
6. **Seguidores por red**: tarjeta crema con «3,479 seguidores», barra dividida Instagram 85.7% / Facebook 14.3% y la línea «+3,543 nuevos seguidores en el periodo».
7. **Accesibilidad**: cada gráfico con descripción y botón «Ver tabla de datos» que despliega sus valores; pastillas como botones con estado activo.

## Cifras que ya comprobé contra tus datos

- Total de visualizaciones de octubre: 82,700.
- Visitas al perfil: 8,458. Clics al enlace: 1,766.
- Instagram 2,981 de 3,479 = 85.7%; Facebook 498 = 14.3%.
- ×3.8 (81.6K ÷ 21.6K), 12.2% en diciembre, 5.7% en mayo, promedio 50.9K y 10.8%.

No se inventa ni se cambia ninguna cifra.

## Dos diferencias con tu documento que necesito que sepas

- Tu documento menciona `NuestraData.tsx`; en el proyecto ese archivo se llama `NuestraDataPage.tsx`. Ahí va el import.
- El espacio vacío de «Redes» vive hoy en `SeccionesNuestraData.tsx`, junto a «Audiencia» y «Anúnciate». Para no duplicar la sección tengo que quitar de ese archivo solo la entrada de «Redes» (una línea). El título provisional «Crecimiento en redes» desaparece y lo reemplaza «Crecemos mes a mes». «Audiencia» y «Anúnciate» quedan iguales.

## Lo que no se toca

Hero, barra fija, tarjetas «Próximamente», `src/data/nuestradata.ts`, estilos globales y cualquier página fuera de /nuestradata.

## Detalles técnicos

- Nuevo `src/components/nuestradata/SeccionRedes.tsx` con `<section id="redes" className="nd-section">`, para que la barra fija siga detectándola.
- Recharts 2.15 ya está instalado; no se añaden dependencias. `Collapsible` de shadcn ya existe.
- Gráficos: `AreaChart` (stroke `#54b578` 3 px, `linearGradient` 35% → 0%, `dot r=5`, `animationDuration={400}`, `ReferenceDot` dorado con etiqueta «Mejor mes»), `LineChart` con `ReferenceLine y={0.10}` punteada en mint, `BarChart` con `radius={[6,6,0,0]}`.
- Ejes con `compacto()` y `pct(x, 0)`; rejilla horizontal `rgba(201,205,227,0.08)`; tooltip propio con fondo `rm-deep`, borde `rm-green`, radio 12 px, `num()` y nota de mes parcial.
- Cálculos puros (serie por métrica y red, mejor mes, visitas y clics por mes, porcentajes de seguidores) en `src/components/nuestradata/redes-calculos.ts`, archivo nuevo, para poder probarlos. Regla: Visualizaciones + Total usa el campo `total`; el resto suma `ig + fb`.
- Prueba nueva `src/test/redes-calculos.test.ts`: octubre total = 82,700; visitas = 8,458; clics = 1,766; 85.7% / 14.3%; el mejor mes cambia según métrica y red.
- Gráficos renderizados solo en el navegador con altura fija para evitar saltos y errores de hidratación.
- Archivos existentes modificados: `NuestraDataPage.tsx` (import y uso) y `SeccionesNuestraData.tsx` (quitar la entrada «redes»). Nada más.

## Verificación

- Pruebas de cálculos y las 3 existentes.
- En la vista previa: las 12 combinaciones de métrica × red, tooltip de octubre, parciales, punto «Mejor mes», tablas desplegables, y anchos de 375, 768 y 1280 px sin desplazamiento horizontal ni errores de consola.
- Respuesta final con tu checklist punto por punto.
