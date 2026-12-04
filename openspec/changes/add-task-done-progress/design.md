## Context

El porqué está en `proposal.md` y los requisitos en `specs/tasks/spec.md`. Lo que condiciona el cómo:

- `src/pages/tasks-page.tsx` pide **solo el alcance de la vista**: `listTasks(token, statusParam)`. Ese alcance es pendientes y en curso sin filtro, o un único estado con filtro, y nunca trae las hechas mezcladas con el resto. Con lo que ya hay en memoria no se puede calcular el avance del espacio.
- Esa llamada es por donde la spec exige que un estado inventado vuelva como `422` del servidor (*Un estado que no existe se rechaza, no se responde vacío*), y la pantalla tiene un final propio para ese caso. **Hoy el backend no lo cumple**: `listTasksValidator` declara `status: vine.string().optional()` y un estado inventado sale como `200` con una lista vacía (lo recoge `docs/capabilities/tasks/README.md`, «Sin cumplir hoy»). No es cosa de este change, que es solo de frontend, pero el indicador no puede depender de cuál de los dos finales se pinte: en ambos no hay filas.
- La pantalla ya hace actualizaciones optimistas. `handleChangeStatus` pinta el estado nuevo antes de que conteste el servidor y lo revierte si falla, y `handleCreate` mete la tarea creada sin recargar. El indicador tiene que seguir a ambas.
- Ya existe un estado `doneCount`, pero solo para el final «no queda nada abierto». Se pide únicamente en ese caso y trata un fallo como cero (`.catch(() => [])`). Para el indicador, ese criterio sería justo la cifra falsa que la spec prohíbe.
- `GET /api/v1/tasks` llega entera y sin paginar (*La lista llega entera*) y no incluye la papelera (*Lo borrado no sale por ningún otro camino*). La longitud de cada respuesta es, por tanto, un recuento exacto.
- El frontend no tiene runner de tests.
- El inventario del sistema de diseño no encontró ningún color literal fuera de los tokens. Este cambio no debe ser el primero.

No toca el esquema ni los datos: no hay migraciones ni sección de reversibilidad.

## Goals / Non-Goals

**Goals:**

- Que la llamada que pinta la lista no cambie en nada, para que el camino del `422` siga intacto.
- Que el indicador no pueda enseñar un cero inventado: o tiene los dos números, o no se pinta.
- Que la regla «nunca 100 % con algo abierto, nunca 0 % con algo hecho» viva en una función pura y no repartida por el JSX.
- Que el componente que pinta la cifra no sepa nada de la API ni del filtro.

**Non-Goals:**

- Unificar el `doneCount` del final «no queda nada abierto» con los recuentos nuevos (decisión 5).
- Ahorrar peticiones reutilizando la respuesta de la vista cuando coincide con uno de los recuentos (decisión 2).
- Cualquier cambio en `src/lib/api.ts` o en el backend.

## Decisions

### 1. Dos recuentos aparte, sin tocar la llamada de la vista

En el mismo efecto que carga la lista, y en paralelo con ella, se piden `listTasks(token)` (abiertas) y `listTasks(token, 'done')` (hechas) con un `Promise.all`. De cada respuesta se guarda solo la longitud, en un estado `{ open: number; done: number } | null`. El total es `open + done`.

Si cualquiera de las dos falla, el estado se queda en `null` y el indicador no se pinta. No se avisa del fallo: la lista es lo principal, y un aviso de error por un dato secundario estorbaría más que su ausencia.

El efecto conserva sus dependencias (`token`, `statusParam`). Cambiar de filtro vuelve a pedir la lista, así que también vuelve a pedir los recuentos. Así la cifra nunca es más vieja que las filas que hay debajo, y «volver a cargar la lista» significa lo mismo para las dos cosas.

**Alternativa descartada:** pedir abiertas y hechas, y filtrar la vista en el cliente. Se ahorraría la tercera petición, pero un estado inventado dejaría de llegar al servidor. Decidir si un estado existe pasaría al cliente, y arreglar el validador del backend para que devuelva el `422` que pide la spec dejaría de tener efecto en la pantalla. Ese es justo el camino que el diseño de `add-task-status-filter` quería dejar en el servidor.

### 2. Se acepta pedir dos veces lo mismo

Sin filtro, la vista y el recuento de abiertas son la misma petición, y con `?status=done` lo son la vista y el recuento de hechas. Reutilizar la respuesta en esos casos ahorraría una petición, a cambio de una ramificación por filtro en el efecto que es fácil de romper. Hoy se prefiere que el efecto sea uno y obvio. Si las peticiones de más llegaran a notarse, la respuesta de verdad es un recuento en la API, no ahorrar peticiones en el cliente.

### 3. La cifra sigue a las acciones propias con la misma regla que la fila

Una función pura, `applyStatusChange(counts, from, to)`, devuelve los recuentos nuevos. Si `to === 'done'` y `from !== 'done'`, suma uno a hechas y resta uno a abiertas, y a la inversa en el caso contrario. Entre estados abiertos no cambia nada.

- `handleChangeStatus` la aplica junto al cambio optimista de la fila. Si el servidor falla, aplica la inversa (`to → from`) en el mismo `catch` que revierte la fila.
- `handleCreate` suma una abierta cuando la creación responde bien. Toda tarea nace pendiente (*La tarea nace pendiente*).
- Si los recuentos son `null` (aún no han llegado o han fallado), las dos funciones no hacen nada sobre ellos. No se inventa una base desde la que sumar.
- **Cada ajuste va atado a la carga de recuentos sobre la que se aplicó.** La fila se revierte a un valor absoluto (`previousStatus`), pero la cifra se revierte con un delta inverso, y eso solo es correcto sobre los mismos números que recibieron el delta de ida. Cada carga de recuentos lleva un identificador (un `useRef` que se incrementa). `handleChangeStatus` guarda el de la carga a la que aplicó la ida, y el `catch` aplica la inversa solo si se aplicó la ida y esa carga sigue siendo la vigente. `handleCreate` suma solo si la carga vigente es la misma que al enviar. Hay dos casos en los que, sin esto, la cifra se quedaría desfasada en una tarea: marcar algo con los recuentos aún en `null` y que el `PATCH` falle cuando ya han llegado, y cambiar de filtro con un `PATCH` en vuelo, que recarga los recuentos del servidor y deja que el `catch` reste de números que nunca tuvieron el cambio.

**Alternativa descartada:** volver a pedir los recuentos tras cada acción. Es más simple de razonar, pero hace esperar a la red donde la fila ya se ha movido al instante, y la cifra iría por detrás de lo que se ve.

### 4. El porcentaje honrado, en una función pura

`donePercent(done, total)` hace `Math.round(done * 100 / total)` y luego lo acota: si `done < total`, como mucho 99, y si `done > 0`, como mínimo 1. Solo se la llama con `total > 0`, porque sin filas el indicador no se pinta y, si hay filas, el total es al menos uno.

Las dos funciones puras viven en `src/lib/task-progress.ts`. No hay runner, pero quedan listas para el día que lo haya, y la regla se lee en un solo sitio.

### 5. El `doneCount` del final «no queda nada abierto» se queda como está

Podría salir de los recuentos nuevos, pero hoy trata un fallo como cero. Unificarlo obligaría a decidir qué enseña ese final cuando el recuento falla, que es otra conversación y otro requisito. Este change no cambia ningún requisito existente, así que no lo toca. En ese caso concreto (vista por defecto vacía) se piden las hechas dos veces, y queda anotado.

### 6. Dónde y cómo se pinta

- **Dónde:** dentro de la rama de la pantalla que pinta el `<ul>`, justo antes de él. Es decir, solo cuando `visibleTasks.length > 0` (lo que deja fuera la carga y los cuatro finales sin filas) y solo si los recuentos no son `null`. El indicador sale y entra con la lista sin necesidad de una condición propia que pueda desincronizarse.
- **Qué:** un componente nuevo, `src/components/task-progress.tsx`, con props `{ done: number; total: number }`, que solo pinta. Arriba, el texto «N de M tareas hechas · P %», en singular («tarea hecha») cuando `total === 1` y con un espacio de no separación antes de `%`. Debajo, la barra.
- **Cómo se ve:** con tokens del sistema de diseño (`text-sm text-muted-foreground`, y los números en `font-medium text-foreground`). Sin clases de paleta cruda ni colores literales.
- **La barra es la del catálogo.** Se trae `Progress` con `npx shadcn@latest add progress`, que no añade dependencias porque `radix-ui` ya incluye el primitivo, y no se retoca a mano. Sus colores son `bg-primary` sobre `bg-primary/20`, los del tema neutro con el que ya se pintan el resto de la pantalla y el botón del estado actual. Se le pasa `value={donePercent(done, total)}` y no la razón en bruto, para que la barra y su `aria-valuenow` digan el mismo número que el texto, con el mismo acotado de la decisión 4.
  - **Dos líneas retocadas del fichero generado.** La primera: el componente que genera la CLI saca `value` de las props para calcular el ancho de la barra y no se lo pasa al `Root` de Radix. Radix solo pone `aria-valuenow` cuando recibe `value`, así que la barra se anunciaba como indeterminada, sin número (lo detectó la verificación con el navegador). Se añade `value={value}` al `Root`.
  - La segunda: la CLI 4.24.0 genera `progress.tsx` importando `cn` de un paquete de npm del mismo nombre (`cn@0.5.2`), y lo añade a `package.json`. Los otros cinco componentes del catálogo lo importan de `@/lib/utils` (clsx + tailwind-merge). Se decidió no meter esa dependencia: `package.json` y el lock quedan como estaban, y el import de `progress.tsx` pasa a `@/lib/utils`, como en sus hermanos. Si un día se vuelve a traer el componente con la CLI, hay que repetir el retoque o decidir de una vez qué `cn` usa todo el catálogo.
  - **Alternativa descartada:** un `div` con un ancho en línea. Es un elemento de interfaz que el catálogo ya sabe hacer, y escribirlo a mano es justo lo que el inventario del sistema de diseño cuenta como «por su cuenta».
  - **Alternativa descartada:** colorear la barra (verde, por ejemplo). Ningún otro elemento de la pantalla usa un color de estado, y no hay token para él.
- **Accesibilidad:** la barra es un `progressbar` con nombre accesible: `aria-labelledby` apunta al texto. No es una región `aria-live`. Cambia con cada clic de estado y lo anunciaría todo dos veces, porque los avisos de «ha pasado a Hecho» ya se anuncian. Es texto que se lee al recorrer la pantalla.

## Risks / Trade-offs

- **Tres peticiones por carga de la lista, donde antes había una.** Cada respuesta trae tareas completas para usar solo su número. → Aceptado mientras el espacio sea pequeño. Si se nota, el paso siguiente es un recuento en la API, en otro change con su propio requisito.
- **El indicador puede aparecer un instante después que la lista**, si los recuentos tardan más que la vista, y empujar el listado unos píxeles hacia abajo. → Aceptado. Esperar a las tres peticiones para pintar la lista retrasaría lo importante por lo secundario.
- **La regla de qué cuenta como hecha queda escrita en el cliente** (`'done'` en `applyStatusChange`). → El catálogo de estados es fijo por requisito (*Tres estados fijos*). Si alguna vez cambiara, esta función es uno de los sitios que habría que revisar, junto con `DEFAULT_LIST_STATUSES`.
- **Cifra y filas pueden discrepar** si otra persona cambia algo entre las peticiones. → Es una foto de la carga, igual que la lista. La spec lo declara (*Lo de otras personas espera a recargar*).
- **Sin tests automáticos.** → Verificación manual escenario por escenario, más `npm run build` (typecheck) y `npm run lint`. Las funciones puras se pueden comprobar con valores fijos desde un script de fuera del repo que importe `src/lib/task-progress.ts`: Node 24 ejecuta TypeScript quitando los tipos, siempre que el fichero use solo `import type` y nada propio de TS como `enum`.

## Migration Plan

Nada que migrar. Es un cambio de frontend sin datos nuevos. Volver atrás es revertir el commit.
