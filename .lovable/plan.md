# Descargar la encuesta de interés de Mesas Aliadas en Excel

## Cambio solicitado
Añadir **«Descargar todas las respuestas (Excel)»** al encabezado de **Mesas Aliadas · Interés**, conservando el botón actual de contactos en CSV.

## Contenido del archivo
- Archivo real **.xlsx**, con una fila por respuesta, incluyendo respuestas anónimas y personas que contestaron «Por ahora no».
- Incluir todos los campos guardados: identificadores, categoría, frecuencia de mercados, compra promedio, descuento, beneficios seleccionados, interés, tipo de respuesta, nombre del negocio, Instagram, correo, teléfono, consentimiento, origen, dispositivo, indicador de prueba y fechas de inicio, finalización, creación y actualización.
- Encabezados en español y respuestas con sus nombres completos, no códigos internos; conservar todas las selecciones de preguntas múltiples y dejar vacíos los campos sin respuesta.
- Exportar las respuestas reales por defecto. Al activar **«Mostrar pruebas»**, incluir también las de prueba, identificadas en su propia columna y en el nombre del archivo.
- Ordenar por fecha, de más reciente a más antigua. Aplicar encabezados destacados, filtros, primera fila fija y anchos legibles; conservar teléfonos e identificadores como texto.

## Funcionamiento y alcance
- Mostrar estado de preparación y un aviso si no hay respuestas o si falla la descarga; no entregar archivos incompletos.
- Obtener todos los registros mediante lectura por lotes, evitando que los límites de consulta recorten el archivo.
- Mantener el acceso exclusivo del administrador; no modificar respuestas guardadas, encuesta pública, gráficas ni otros paneles.

## Detalles técnicos
- Generar el Excel en el navegador con una biblioteca compatible con .xlsx, cargada únicamente al solicitar la exportación.
- Consultar los campos completos mediante el cliente autenticado del panel, bajo los permisos existentes; sin crear tablas ni cambiar políticas de acceso.
- Separar la transformación de respuestas en un módulo comprobable y reutilizar las etiquetas de la encuesta.

## Verificación
- Probar inclusión de todos los campos, respuestas anónimas, selecciones múltiples, valores vacíos y exclusión/inclusión de pruebas.
- Entrar al panel con sesión de administrador, descargar el archivo y comprobar columnas, cantidad de filas y respuestas contra los datos consultados, sin crear ni borrar registros.
- Confirmar que el archivo abre correctamente y que no aparecen errores durante la descarga.
