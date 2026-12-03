## ADDED Requirements

### Requirement: El avance del equipo encima de la lista

La interfaz SHALL mostrar en la pantalla de la lista, encima del listado, cuántas tareas del espacio están hechas, de cuántas en total, y qué porcentaje supone. El total SHALL ser todas las tareas del espacio en los tres estados, sin las que están en la papelera, y la cifra SHALL ser la misma con cualquier filtro aplicado. El indicador SHALL ser un número del equipo: NO SHALL mostrar filas, ni desglose por persona ni por estado.

#### Scenario: La cifra en la vista por defecto

- **WHEN** se mira la vista por defecto de un espacio con 3 tareas pendientes, 2 en curso y 15 hechas
- **THEN** encima del listado se lee «15 de 20 tareas hechas» y «75 %»

#### Scenario: El filtro no cambia la cifra

- **WHEN** en ese mismo espacio se acota la lista por «Pendiente», por «En curso» o por «Hecho»
- **THEN** el indicador sigue diciendo «15 de 20 tareas hechas · 75 %», y lo único que cambia son las filas

#### Scenario: Contar no es enseñar

- **WHEN** se mira la vista por defecto con el indicador a la vista
- **THEN** ninguna tarea hecha aparece como fila, y no existe ninguna opción que muestre las hechas mezcladas con el resto

#### Scenario: Lo que está en la papelera no cuenta

- **WHEN** una tarea hecha se manda a la papelera y se vuelve a la lista
- **THEN** el indicador ya no la cuenta ni entre las hechas ni en el total

#### Scenario: Una sola tarea

- **WHEN** el espacio tiene una única tarea y está hecha, y se acota por «Hecho»
- **THEN** se lee «1 de 1 tarea hecha · 100 %», en singular

#### Scenario: Una cifra del equipo, no de cada uno

- **WHEN** se recorre el indicador buscando cuánto ha hecho cada persona
- **THEN** no hay ninguna cifra por persona ni por estado: solo la del espacio entero

### Requirement: El avance solo aparece con tareas a la vista

La interfaz SHALL mostrar el indicador de avance únicamente cuando la lista tenga al menos una fila en pantalla. Cuando no haya ninguna, sea cual sea la razón, el indicador NO SHALL aparecer, y el mensaje que corresponda a esa lista sin filas SHALL seguir siendo el mismo que hoy.

#### Scenario: Mientras carga

- **WHEN** se entra en la lista y las tareas todavía no han llegado
- **THEN** no se muestra el indicador

#### Scenario: Espacio sin tareas

- **WHEN** se entra en la lista de un espacio en el que no se ha creado ninguna tarea
- **THEN** no se muestra el indicador, solo la explicación de la lista vacía

#### Scenario: Filtro válido sin resultados

- **WHEN** se acota por «En curso» y no hay ninguna tarea en ese estado, aunque sí las haya en otros
- **THEN** no se muestra el indicador, solo el mensaje de que no hay ninguna tarea en ese estado

#### Scenario: No queda nada abierto

- **WHEN** se mira la vista por defecto en un espacio donde todas las tareas están hechas
- **THEN** no se muestra el indicador, y el mensaje de ese caso sigue diciendo cuántas tareas terminadas hay y ofreciendo verlas

#### Scenario: Filtro que no existe

- **WHEN** se llega a la lista pidiendo un estado que no es ninguno de los tres
- **THEN** no se muestra el indicador, porque no hay ninguna fila a la vista

#### Scenario: La última fila se va

- **WHEN** en la vista por defecto queda una sola tarea abierta y se marca como «Hecho»
- **THEN** la fila sale de la vista y, con ella, el indicador

#### Scenario: La primera fila llega

- **WHEN** se crea la primera tarea de un espacio vacío
- **THEN** aparece la fila y, encima de ella, «0 de 1 tarea hecha · 0 %»

### Requirement: El avance no enseña una cifra falsa

La interfaz NO SHALL mostrar una cifra de avance que no se corresponda con el espacio: si no se ha podido saber cuántas tareas hay hechas o cuántas abiertas, el indicador NO SHALL aparecer, en lugar de suponer cero. El porcentaje SHALL redondearse a un entero, pero NO SHALL decir 100 % mientras quede alguna tarea sin hacer, ni 0 % si hay alguna hecha.

#### Scenario: Falla uno de los recuentos

- **WHEN** la lista se carga bien pero no se puede obtener cuántas tareas hay hechas
- **THEN** la lista se muestra como siempre y el indicador no aparece, en lugar de decir «0 de N tareas hechas»

#### Scenario: Casi todo hecho

- **WHEN** el espacio tiene 199 tareas hechas de 200
- **THEN** el porcentaje que se muestra es 99 %, no 100 %

#### Scenario: Casi nada hecho

- **WHEN** el espacio tiene 1 tarea hecha de 200
- **THEN** el porcentaje que se muestra es 1 %, no 0 %

#### Scenario: Redondeo normal

- **WHEN** el espacio tiene 2 tareas hechas de 3
- **THEN** el porcentaje que se muestra es 67 %

### Requirement: El avance sigue a las acciones propias

La interfaz SHALL actualizar el indicador en el acto cuando quien mira cambie el estado de una tarea desde su fila o cree una tarea nueva, sin volver a cargar la pantalla. Si el cambio de estado no se llega a guardar, el indicador SHALL volver a la cifra anterior junto con la fila. Lo que hagan otras personas NO SHALL reflejarse hasta que se vuelva a cargar la lista.

#### Scenario: Marcar como hecha sube la cifra

- **WHEN** con «15 de 20 tareas hechas · 75 %» se marca como «Hecho» una tarea pendiente
- **THEN** el indicador pasa al momento a «16 de 20 tareas hechas · 80 %»

#### Scenario: Volver atrás desde hecho baja la cifra

- **WHEN** acotando por «Hecho» se devuelve una tarea a «Pendiente»
- **THEN** el indicador baja una tarea hecha al momento y el total no cambia

#### Scenario: Cambiar entre estados abiertos no mueve la cifra

- **WHEN** se pasa una tarea de «Pendiente» a «En curso»
- **THEN** el indicador no cambia

#### Scenario: El cambio no cuela

- **WHEN** se marca una tarea como «Hecho» y el servidor rechaza el cambio o no responde
- **THEN** la fila vuelve a su estado real y el indicador vuelve a la cifra que tenía antes

#### Scenario: Crear suma al total

- **WHEN** con «15 de 20 tareas hechas · 75 %» se crea una tarea nueva, haya o no un filtro puesto
- **THEN** el indicador pasa a «15 de 21 tareas hechas · 71 %»

#### Scenario: Lo de otras personas espera a recargar

- **WHEN** otra persona marca una tarea como hecha mientras se tiene la lista abierta
- **THEN** el indicador no cambia hasta que se vuelve a cargar la lista

### Requirement: La barra dice lo mismo que la cifra

La interfaz SHALL acompañar el texto del indicador de avance con una barra de progreso que se llene con el mismo porcentaje que se lee, con su mismo redondeo. La barra SHALL aparecer y desaparecer a la vez que el texto, y SHALL anunciarse a las tecnologías de asistencia como una barra de progreso con nombre y con ese mismo valor.

#### Scenario: Barra y texto coinciden

- **WHEN** el indicador dice «15 de 20 tareas hechas · 75 %»
- **THEN** la barra está llena en sus tres cuartas partes

#### Scenario: La barra tampoco se llena antes de tiempo

- **WHEN** el espacio tiene 199 tareas hechas de 200
- **THEN** la barra marca 99 %, no aparece llena, y su valor anunciado es 99

#### Scenario: Sin texto no hay barra

- **WHEN** la lista no muestra ninguna fila, sea cual sea la razón
- **THEN** no aparece ni el texto del indicador ni la barra

#### Scenario: La barra se oye

- **WHEN** se recorre la pantalla con un lector de pantalla
- **THEN** la barra se anuncia como barra de progreso, con el nombre del indicador y el mismo porcentaje que el texto
