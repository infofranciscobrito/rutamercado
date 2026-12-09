# Sección Correo en /nuestradata

## Qué se va a ver

La tarjeta «Próximamente» de Correo se reemplaza por una sección completa, con el mismo estilo de Redes (fondo navy con puntos):

1. Encabezado: pastilla «CORREO ELECTRÓNICO», título «Directo al *buzón*», subtítulo con el número de campañas y el periodo, y MrMercado señalando hacia abajo a la derecha (oculto en celular).
2. Cuatro cifras animadas: correos entregados, tasa de apertura, tasa de clic y contactos por semana. Debajo, tres pastillas: entregados, quejas de spam y bajas.
3. Dos tarjetas de lista: Suscriptores («VISITANTES») y Comerciantes («VENDORS Y NEGOCIOS»), con contactos, medidores de apertura y clic, y la etiqueta «Mayor apertura» en la que corresponda.
4. Gráfico de campañas: barras de entregados y línea de la tasa elegida (Apertura · Clic · Clic sobre apertura), puntos de color por lista, rombo para campañas especiales, detalle al pasar el cursor, leyenda y «Ver tabla de datos».
5. Dos tarjetas destacadas: «Mejor apertura» y «Más clics», con el asunto tal como viene de Brevo.
6. Tabla de campañas en tarjeta crema: Fecha · Asunto · Lista · Entregados · Apertura · Clic, ordenable por columna (fecha descendente al abrir); en celular, tarjetas apiladas. Sin nombre interno, remitente ni correo del remitente.
7. Nota metodológica al final, con las aperturas de Apple MPP y la tasa que resultaría con ellas.

La tarjeta «Próximamente» de Web queda igual, a todo el ancho. Mientras cargan los datos se ven siluetas con la forma de las tarjetas; si fallan, una tarjeta discreta: «No pudimos cargar los datos de correo.»

## Cifras esperadas (ya las calculé a mano desde el CSV y coinciden con tu checklist)

- 1,398 entregados · 32.1% apertura · 2.4% clic · 331 contactos por semana
- 99.4% entregados · 0 quejas · 0.14% de bajas
- Suscriptores: 109 contactos, 37.0% / 2.8%. Comerciantes: 222 contactos, 28.2% / 0.2%
- Mejor apertura: «🚨Ruta de mercados del 12 al 15 de noviembre» (37.4%). Más clics: «¿Quieres vender más en los mercados?» (5.2%)
- 276 aperturas de Apple MPP; 52% con ellas

## Diferencias con tus instrucciones (para que las apruebes)

1. **La tarjeta NEWSLETTER de «Anúnciate» no existe.** Esa sección todavía es un espacio vacío con solo el título; no hay archivo `SeccionAnunciate` ni tarjetas. No voy a inventarla: ese cambio queda pendiente hasta que se construya la sección. Los valores (`alcanceSemanal` y tasa de apertura) quedarán disponibles para usarlos entonces.
2. **El archivo de la página se llama `NuestraDataPage.tsx`**, no `NuestraData.tsx`. El cambio va ahí.
3. **La imagen de MrMercado** no está en `public/nuestradata/`; uso la misma que ya está en Audiencia (misma figura, sin cambios).
4. **Barra de secciones:** las instrucciones dicen «salvo lo indicado abajo», pero no indican ningún cambio. No la toco. El orden queda como está en la barra: Web y luego Correo.
5. **Impresión:** la página no tiene hoy reglas de impresión. Añado solo las necesarias para que las tablas de Correo salgan expandidas al imprimir.
6. **Contraste:** sigo tu regla guardada: texto navy sobre pastillas verdes y doradas, y navy sobre la tarjeta crema.
7. Para quitar la tarjeta de Correo tengo que editar `ProximamenteNuestraData.tsx` (queda solo Web, a todo el ancho, mismo texto).

## Detalles técnicos

Archivos nuevos:
- `public/data/brevo-campanas.csv`: contenido exacto, separador `;`, verificado byte a byte contra tu mensaje.
- `src/data/brevoConfig.ts`: `listaPorId`, `tipoPorId` y las reglas por nombre para campañas nuevas.
- `src/lib/brevo.ts`: lectura con `fetch` + `Papa.parse` (`header`, `delimiter ";"`, `skipEmptyLines`, sin BOM); tipo `Campana`; solo usa conteos y recalcula tasas. Exporta `parsearCampanas`, `totales`, `porLista`, `alcanceSemanal`, `periodo`, `mejorApertura`, `mejorClic` y el hook `useBrevo()`. La fecha se arma por componentes para conservar la hora de Puerto Rico en cualquier dispositivo. Divisiones entre cero devuelven 0.
- `src/components/nuestradata/SeccionCorreo.tsx`: la sección; gráficos Recharts solo tras hidratación y en contenedores de alto fijo, como Redes.
- `src/test/brevo.test.ts`: lee el CSV real y comprueba cada cifra de la lista de arriba, la asignación de lista/tipo, el orden cronológico y que al quitar una fila cambian los totales.

Archivos editados:
- `NuestraDataPage.tsx`: añade `SeccionCorreo` después de Web.
- `ProximamenteNuestraData.tsx`: quita la tarjeta de Correo; Web a todo el ancho.
- `nuestradata.css`: regla de impresión para tablas de Correo.
- `package.json`: `papaparse` y `@types/papaparse`.
- `AGENTS.md`: la regla de «todas las cifras en `nuestradata.ts`» pasa a exceptuar Correo, cuya fuente es el CSV.

No se toca: Hero, Redes, Audiencia, barra de secciones, `src/data/nuestradata.ts`, encabezado, pie ni otras páginas. Sin API de Brevo, sin base de datos y sin claves.

## Verificación

- Pruebas de cifras y build.
- En el navegador: cada punto del checklist con el valor en pantalla, las tres tasas del gráfico, el orden por columnas, 375 / 768 / 1280 px sin desplazamiento horizontal, y vista de impresión.
- Prueba de dinamismo: quitar temporalmente una fila del CSV, confirmar que cambian todas las cifras y restaurar el archivo idéntico.
