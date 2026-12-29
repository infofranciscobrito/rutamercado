# Eliminar los favoritos del encabezado

## Alcance confirmado
- Quitar del encabezado el botón de corazón, su contador y el acceso al panel de favoritos, tanto en escritorio como en móvil.
- Mantener intactos los corazones de las tarjetas de mercado y la función de guardar favoritos desde esas tarjetas.
- No cambiar otras páginas, textos, estilos, datos ni funciones.

## Cambios
1. Editar `src/components/rutamercado/Header.tsx` para eliminar:
   - Las importaciones de `FavoritesTrigger` y `FavoritesDrawer`.
   - El estado que controla la apertura del panel de favoritos.
   - Los dos botones de favoritos del encabezado: escritorio y móvil.
   - La renderización del panel `FavoritesDrawer`.
2. Conservar sin cambios `MarketCard`, `FavoriteButton`, `useFavorites` y los datos que los visitantes ya puedan tener guardados en sus navegadores. No borrar los componentes de favoritos en este cambio, ya que solo se retira su acceso desde el encabezado.

## Verificación
- Comprobar en la vista previa, a 375 px y 1280 px, que el encabezado ya no muestra el corazón ni abre el panel de favoritos.
- Confirmar que el menú móvil, los enlaces del encabezado y los corazones de las tarjetas siguen funcionando.
- Revisar el resultado de la compilación y corregir cualquier error relacionado con el cambio.
