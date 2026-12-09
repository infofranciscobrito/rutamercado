# Nuestra Data: sección Audiencia

## Qué se verá

La sección «Audiencia» de `/nuestradata` deja de ser un espacio vacío y pasa a ser una franja crema de borde a borde, con texto navy y el patrón de puntos en `rgba(28,30,55,0.06)`.

1. **Encabezado**
   - Pastilla navy con texto dorado: «NUESTRA AUDIENCIA».
   - Título: «¿Quién nos *sigue*?», con «sigue» en itálica verde oscuro.
   - Subtítulo: «Perfil de los 2,981 seguidores de @rutamercadopr en Instagram, al 7 dic 2026.»
   - MrMercado señalando hacia abajo, unos 260 px de alto, arriba a la derecha, con un círculo verde al 20% detrás. Oculto en celular.

2. **Tres datos clave** (tarjetas blancas, esquinas de 24 px, borde fino)
   - **83%** son mujeres.
   - **58%** tiene entre 35 y 54 años.
   - **62%** vive en el área metro: San Juan, Bayamón, Carolina, Guaynabo y Trujillo Alto.

3. **Género** (1/3 del ancho): donut con mujeres en verde oscuro y hombres en navy, «82.6%» y «mujeres» en el centro, y leyenda con 82.6% y 17.4%.

4. **Edad** (2/3 del ancho): barras horizontales apiladas de los 6 rangos, con el total al final de cada barra (2.2%, 18.1%, 27.5%, 30.8%, 15.6%, 5.8%), fondo dorado al 20% detrás de 35-44 y 45-54, y detalle con mujeres y hombres por separado.

5. **Ciudades** (ancho completo, lista en 2 columnas): las 9 ciudades con posición, nombre, barra proporcional (San Juan llena el ancho) y porcentaje. La barra se aclara al pasar el mouse o tocar la fila. Debajo, las pastillas «Puerto Rico 97.3%» (verde) y «Estados Unidos 2.2%» (navy).

6. **Nota final**: «Fuente: Meta Business Suite → Insights → Audiencia (Instagram).» en 13 px navy al 60%.

En celular todo va en una sola columna.

## Cifras ya comprobadas contra el archivo de datos

- 35-44 (21.9% + 5.6%) + 45-54 (26.0% + 4.8%) = 58.3% → 58%.
- San Juan 33.9 + Bayamón 11.4 + Carolina 7.8 + Guaynabo 6.0 + Trujillo Alto 3.1 = 62.2% → 62%.
- Los seis totales por edad coinciden con los que enviaste.

Los tres datos clave se calculan desde los datos; no se escriben a mano.

## Dos diferencias con tus instrucciones

- El import va en `NuestraDataPage.tsx`, que es el nombre real del archivo.
- Hay que quitar la línea del espacio vacío de «Audiencia» en `SeccionesNuestraData.tsx` para no duplicar la sección. «Por qué anunciarte» queda igual.

No se toca el Hero, la sección Redes, la barra fija, el archivo de datos ni nada fuera de `/nuestradata`.

## Un punto de contraste

El verde oscuro (`#3fae7a`) sobre blanco y crema tiene contraste bajo para texto. Lo uso solo donde lo pediste: las cifras grandes de 56 px y la palabra «sigue». Todo el texto de lectura va en navy, y el dorado no se usa como texto sobre crema.

## Detalles técnicos

- Nuevo `src/components/nuestradata/SeccionAudiencia.tsx` con `PieChart` y `BarChart` de Recharts, montados solo tras hidratación dentro de contenedores de altura fija, igual que Redes.
- Nuevo `src/components/nuestradata/audiencia-calculos.ts` (seguro para navegador): total 35-54, total área metro por nombre de ciudad, totales por rango y ancho relativo de cada ciudad.
- Nuevo `src/test/audiencia-calculos.test.ts`: 0.583, 0.622, los seis totales por edad y San Juan = 100%.
- Resaltado de 35-54 con `ReferenceArea` detrás de las dos filas; etiquetas de total con `LabelList`.
- Filas de ciudades enfocables con teclado; el aclarado funciona con hover, foco y toque.
- La sección lleva `id="audiencia"` y la clase `nd-section`, así la barra fija sigue marcándola sin cambios.
- Fondo y patrón de la sección se definen dentro del propio componente con los tokens `rm-*` existentes.
- Verificación: pruebas con `bun test src/test`, build, y revisión en navegador a 375, 768 y 1280 px (cifras, resaltado, detalle de edad, MrMercado sin tapar texto, sin desplazamiento horizontal).
