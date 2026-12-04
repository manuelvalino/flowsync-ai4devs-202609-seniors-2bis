> Cambio solo de frontend: no pasa por la skill `backend-feature`. El frontend no tiene runner de tests, así que cada tarea se verifica con `npm run build` (typecheck), `npm run lint` y una comprobación a mano del escenario de la spec que le toca, todo desde `frontend/`.

## 1. Las reglas de la cifra, como funciones puras

- [x] 1.1 Crear `src/lib/task-progress.ts` con `donePercent(done, total)`: redondeo al entero, como mucho 99 si `done < total` y como mínimo 1 si `done > 0` (decisión 4). Verificar que `npm run build` pasa y, con un script del scratchpad ejecutado con `node` que importe el fichero, que da 99 para 199/200, 1 para 1/200, 67 para 2/3, 100 para 1/1 y 0 para 0/1
- [x] 1.2 Añadir en ese mismo fichero `applyStatusChange(counts, from, to)`: suma o resta una hecha y una abierta solo cuando el cambio entra en `done` o sale de él (decisión 3). Verificar con `npm run build` y, con el mismo script, sus tres casos (entrar en hecho, salir de hecho, moverse entre abiertos), y que aplicar `to → from` deshace exactamente `from → to`

## 2. El componente que pinta la cifra

- [x] 2.1 Crear `src/components/task-progress.tsx` con props `{ done, total }`, que pinta «N de M tareas hechas · P %» usando `donePercent`, en singular cuando `total === 1` y con espacio de no separación antes de `%` (decisión 6). Verificar con `npm run build` y `npm run lint`
- [x] 2.2 Dibujarlo solo con tokens del sistema de diseño (`text-muted-foreground`, `text-foreground`, `font-medium`), sin región `aria-live`. Verificar que una búsqueda de hexadecimales y de clases de paleta cruda (`bg-blue-600` y similares) en `src/` sigue dando cero resultados
- [x] 2.3 Traer `Progress` al catálogo con `npx shadcn@latest add progress` y pintarlo bajo el texto con `value={donePercent(done, total)}` y `aria-labelledby` apuntando al texto (decisión 6). Verificar con `git status` que solo aparece `src/components/ui/progress.tsx`, sin cambios en `package.json`, `index.css` ni `components.json`, y que `npm run build` pasa
- [x] 2.4 Añadir `components/task-progress.tsx`, `components/ui/progress.tsx` y `lib/task-progress.ts` a la lista de ficheros del frontend en `docs/capabilities/tasks/README.md`. Verificar que los enlaces relativos del README apuntan a ficheros que existen

## 3. Cargar los recuentos sin tocar la llamada de la vista

- [x] 3.1 En `src/pages/tasks-page.tsx`, añadir el estado `{ open, done } | null` y, en el efecto que ya carga la lista, pedir `listTasks(token)` y `listTasks(token, 'done')` con `Promise.all`, en paralelo con la llamada de la vista, que no cambia (decisión 1). Ponerlo a `null` al empezar cada carga y respetar el `cancelled` del efecto. Verificar en la pestaña de red del navegador que cada carga y cada cambio de filtro hacen esas dos peticiones además de la de la vista (contra un build de producción: en desarrollo, el `StrictMode` de `main.tsx` ejecuta el efecto dos veces y salen seis)
- [x] 3.2 Si cualquiera de las dos peticiones falla, dejar el estado en `null`, sin `.catch(() => [])` ni aviso de error. Verificar a mano bloqueando `?status=done` en las herramientas del navegador: la lista se ve como siempre y el indicador no aparece (escenario *Falla uno de los recuentos*)
- [x] 3.3 Dejar sin tocar el `doneCount` del final «no queda nada abierto» (decisión 5). Verificar a mano que ese final sigue diciendo cuántas tareas terminadas hay y ofreciendo verlas

## 4. Pintar el indicador solo con filas a la vista

- [x] 4.1 Pintar `TaskProgress` dentro de la rama que pinta el `<ul>`, justo antes de él, y solo si los recuentos no son `null` (decisión 6). Verificar a mano *La cifra en la vista por defecto* y *El filtro no cambia la cifra*: la misma cifra en las cuatro opciones del filtro, con las hechas sin aparecer como filas en la vista por defecto
- [x] 4.2 Verificar a mano los escenarios de *El avance solo aparece con tareas a la vista*: mientras carga, espacio sin tareas, filtro válido sin resultados, no queda nada abierto, y filtro que no existe (`/tasks?status=foo`). En ninguno aparece el indicador y el mensaje de cada caso es el mismo que antes del cambio
- [x] 4.3 Verificar a mano *Una sola tarea* («1 de 1 tarea hecha · 100 %») y *Lo que está en la papelera no cuenta* (mandar una hecha a la papelera con `DELETE /api/v1/tasks/:id`, porque el frontend no tiene botón de borrar, y volver a la lista)

## 5. Seguir las acciones propias

- [x] 5.1 En `handleChangeStatus`, aplicar `applyStatusChange` junto al cambio optimista de la fila y la inversa en el `catch` que la revierte, sin hacer nada si los recuentos son `null`, y aplicar la inversa solo si se aplicó la ida y la carga de recuentos sigue siendo la misma (decisión 3). Verificar a mano *Marcar como hecha sube la cifra*, *Volver atrás desde hecho baja la cifra* y *Cambiar entre estados abiertos no mueve la cifra*
- [x] 5.2 Verificar a mano *El cambio no cuela*: con el backend parado o la petición `PATCH .../status` bloqueada, marcar una tarea como hecha devuelve la fila y la cifra a como estaban
- [x] 5.3 En `handleCreate`, sumar una abierta cuando la creación responde bien, solo si la carga de recuentos es la misma que al enviar. Verificar a mano *Crear suma al total*, también con el filtro en «Hecho», y *La primera fila llega* en un espacio vacío («0 de 1 tarea hecha · 0 %»)
- [x] 5.4 Verificar a mano *La última fila se va*: en la vista por defecto con una sola abierta, marcarla como hecha quita la fila y el indicador a la vez
- [x] 5.5 Verificar a mano que la cifra no se desfasa con un `PATCH` en vuelo: con la red ralentizada en las herramientas del navegador y el `PATCH` bloqueado para que falle, marcar una tarea como hecha y cambiar de filtro antes de que responda. Al fallar, la cifra es la que recargó el servidor, sin una tarea de menos

## 6. Cierre

- [x] 6.1 Pasar `npm run lint` y `npm run build` en `frontend/` sin errores ni avisos nuevos
- [x] 6.2 Recorrer una vez seguida todos los escenarios del delta de `specs/tasks/spec.md` con dos cuentas abiertas a la vez, y confirmar además *Lo de otras personas espera a recargar* y *Una cifra del equipo, no de cada uno*

## Workflow follow-up

- Commit de la petición con la skill `/commit`.
- Al terminar la unidad de trabajo: `gh pr create` con la descripción completa y el pase del subagente `adversarial-reviewer` sobre ese PR.
- Archivar el change con `/opsx:archive` cuando el PR esté aceptado.
