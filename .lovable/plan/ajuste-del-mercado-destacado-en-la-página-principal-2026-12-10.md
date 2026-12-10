# Ajuste del mercado destacado en la página principal

## Cambios
- Quitar únicamente la píldora «Ver más información del mercado» de la ficha destacada de la página principal.
- Centrar mejor el arte dentro de su espacio, con un ajuste de presentación solo para esa ficha, sin modificar la imagen original ni su punto focal guardado.
- Reducir ligeramente el espacio entre el arte y el nombre del mercado.
- Conservar el distintivo «Destacado», el botón «Ver detalles», las fechas, la ubicación y el resto del diseño.

## Alcance técnico
La ficha usa `MarketCard.tsx`, que también se utiliza en otras páginas. Aplicar los ajustes mediante una opción explícita activada desde `CategoryRow.tsx` para los mercados destacados de la página principal; mantener intactas las fichas normales y las de otras páginas. No cambiar datos ni la selección de mercados.

## Verificación
Revisar la ficha en celular y escritorio: arte centrado, menor espacio sobre el nombre, ausencia de la píldora y acceso a los detalles funcionando. Confirmar que las demás fichas conservan su presentación.