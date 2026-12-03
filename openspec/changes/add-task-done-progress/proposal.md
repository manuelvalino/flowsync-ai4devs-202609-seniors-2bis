## Why

La lista del equipo responde «quién está en qué», pero no «cuánto llevamos». Además, la vista por defecto deja fuera las hechas a propósito, así que lo terminado no se ve nunca a menos que alguien acote por «Hecho», y entonces lo que desaparece es lo abierto. Falta una cifra que diga, de un vistazo y desde cualquier vista, qué parte del trabajo del equipo está ya hecha.

## What Changes

- **Un indicador de avance encima del listado** en la pantalla de tareas, con el recuento y el porcentaje de tareas en estado «done»: por ejemplo, «15 de 20 tareas hechas · 75 %».
- **Con una barra de progreso debajo del texto**, que se llena con el mismo porcentaje que se lee. Viene del catálogo (`Progress` de shadcn/ui, que se trae con la CLI y no se escribe a mano) y usa los tokens de color del tema, sin colores propios.
- **La cifra es del espacio entero, no de las filas visibles.** La API no tiene ningún alcance que mezcle las hechas con el resto (requisito *Una sola lista compartida del espacio*). Si el cálculo saliera de las filas en pantalla, daría siempre 0 % en la vista por defecto, en «Pendiente» y en «En curso», y 100 % en «Hecho». Por eso se calcula sobre todas las tareas del espacio (pendientes, en curso y hechas), y es la misma cifra con cualquier filtro. Esta interpretación la ha elegido quien encarga el cambio.
- **No aparece cuando no hay tareas a la vista.** Si la lista no enseña ninguna fila, sea cual sea la razón, el indicador no se muestra. Eso cubre la carga, el filtro inválido, el filtro válido sin resultados, «no queda nada abierto» y el espacio vacío.
- **Nunca miente.** Si no se puede saber alguno de los dos números, no se enseña nada; no se muestra una cifra parcial. Además, el porcentaje no dice «100 %» mientras quede algo abierto, ni «0 %» si hay alguna hecha.
- **Se mueve con lo que hace quien mira.** Marcar o desmarcar una tarea como hecha, o crear una nueva, actualiza la cifra al momento. Si el cambio de estado falla, la cifra vuelve atrás junto con la fila.
- **Solo frontend.** Los números salen de lo que la API ya devuelve (`GET /api/v1/tasks` sin acotar y con `?status=done`). No hay endpoints nuevos, ni parámetros nuevos, ni migraciones.

### Fuera de alcance, y a propósito

- **Ningún gráfico más allá de la barra.** Ni histórico, ni reparto por estado, ni nada que haya que leer como una gráfica.
- **Ningún desglose por persona ni por estado.** El estado es la única dimensión de la lista y no hay señales de actividad por persona (requisito *Una sola vista de tareas, sin señales de presencia*). El indicador es una sola cifra del equipo.
- **No es una lista viva.** Lo que hagan otras personas solo se refleja al volver a cargar la pantalla, igual que la propia lista.
- **No cambia ningún requisito existente.** Las hechas siguen fuera de la vista por defecto: el indicador las cuenta, no las enseña.
- **Sin tests automáticos.** El frontend no tiene runner de tests instalado. La verificación es `npm run build`, `npm run lint` y una comprobación manual de cada escenario.

## Capabilities

### New Capabilities

Ninguna. El indicador es comportamiento de la pantalla de la lista de tareas, no una capability aparte.

### Modified Capabilities

- `tasks`: se añade un requisito para el indicador de avance de la pantalla de la lista (qué cuenta, cuándo aparece, cómo redondea y cómo sigue a las acciones propias). Ningún requisito existente cambia de texto.

## Impact

**Frontend.** `src/pages/tasks-page.tsx` (cargar los dos recuentos, mantenerlos al día en `handleCreate` y `handleChangeStatus`, y pintar el indicador entre el filtro y la lista). También un componente nuevo en `src/components/` que solo pinta la cifra y la barra, compuesto con tokens del sistema de diseño y sin clases de paleta cruda. El catálogo `src/components/ui/` gana `progress.tsx`, generado con `npx shadcn@latest add progress`. No añade dependencias, porque `radix-ui` ya trae el primitivo. `src/lib/api.ts` no cambia: `listTasks` ya admite el estado.

**Backend.** Ninguno.

**Red.** Cada carga de la lista añade dos peticiones `GET /api/v1/tasks` (sin acotar y `?status=done`) a la que ya hace la vista. La lista llega entera y sin paginar, así que el total es exacto, pero cada respuesta trae las tareas completas para usar solo su número. En un espacio grande eso pesa. Hoy se acepta para no tocar el backend; si llega a notarse, el siguiente paso sería un recuento en la API, y eso sería otro change.

**Riesgos.**

- **La cifra y la lista se piden por separado** y pueden no coincidir si otra persona cambia algo entre una petición y otra. Es una foto de cuando se cargó la pantalla, no un recuento vivo.
- **El ajuste local de la cifra** repite la regla de qué cuenta como hecha. Si un día se añadiera un estado de cierre distinto de `done`, habría que revisarla. Hoy el catálogo de estados es fijo (requisito *Tres estados fijos*).
