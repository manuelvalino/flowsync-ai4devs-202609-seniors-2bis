---
name: frontend-feature
description: Procedimiento obligatorio para cualquier pieza de interfaz nueva del frontend de FlowSync, o un estado nuevo de una que ya existe. Explora el encargo y el catálogo, propone un plan con la pieza, de dónde sale cada parte (catálogo, CLI de shadcn o nueva y declarada) y los estados con su historia, y se para a esperar aprobación. Después escribe las historias con el subagente story-writer, comprueba el rojo con make test-ui, las congela por su huella, construye la pieza con el subagente ui-implementer hasta el verde, comprueba la huella y cierra con lint, build, commit en una rama feat/… y pull request. Usar siempre que se cree o cambie una pieza de interfaz, aunque nadie lo pida.
---
# Una pieza de interfaz, del encargo al verde

Este es el orden, y no se cambia: **explorar → plan → (aprobación) → historias → rojo → congelar → construir → verde → huella intacta → cierre**. Cada paso existe porque sin él algo salió mal, o solo salió bien porque alguien lo pidió entero y en orden.

Rutas: `make` desde la **raíz** del repo. `npm`, `npx shadcn` y `npx storybook` desde **`frontend/`**, o con `npm --prefix frontend …` desde la raíz.

## 0. Antes de empezar

- **Rama:** la de `CLAUDE.md` («Reglas de proceso»). Si estás en `main` o en una `sN/*`, crea `feat/<slug>`. Si ya es una rama de trabajo, sigues en ella.
- Mira `git status --short` y apunta lo que ya estaba sin commitear. No es de esta tarea, y los subagentes no deben tocarlo.
- Mira `git config --get core.hooksPath`. Si no dice `.githooks`, el `pre-push` que corre `make test-ui` no está activo en este clon: dilo y propón `make hooks`.
- Lanza `make test-ui` una vez. Si algo estaba en rojo antes de empezar, apúntalo para no atribuírselo a esta tarea.

## 1. Explorar

- **El encargo:** qué se ve, dónde vive, qué hace la persona con ello. Si viene de un change de OpenSpec, lee su `proposal.md`, su `design.md` y su delta de spec.
- **El catálogo:** lista `frontend/src/components/ui/` y compárala con la lista de `CLAUDE.md` («Lo que ya hay en el catálogo»). Desde `frontend/`, ejecuta `npx storybook skills component-docs` en una orden aparte y sigue lo que diga para ver props y ejemplos. Lee las historias del catálogo.
- **Lo que vive fuera del catálogo:** `frontend/src/components/*.tsx`, por si la pieza ya existe o casi.
- **Dónde se usará:** la pantalla de `src/pages/`, los tipos de `src/lib/types.ts` y, si hacen falta datos, lo que ya da `src/lib/api.ts`. **La pieza recibe los datos por props.** La llamada a la API se queda en la pantalla o en `api.ts`. Así sus historias no necesitan red, y el proyecto no tiene MSW.
- **El contrato de la pieza:** ruta del archivo, nombre que exporta, props con sus tipos y los nombres accesibles que el usuario verá (rótulos, textos de botón). Si no se fija ahora, quien escribe las historias y quien construye eligen nombres distintos.

## 2. Plan, y PARA

Presenta el plan con estas cuatro partes.

**La pieza y su contrato**

| Archivo | Exporta | Props | Historias |
|---|---|---|---|
| `frontend/src/components/<pieza>.tsx` | `<Pieza>` | `{ … }` con tipos | `frontend/src/components/<pieza>.stories.tsx` |

**De dónde sale cada parte**, una fila por parte visible, sin saltarte ninguna:

| Parte | Procedencia | Cómo | Por qué |
|---|---|---|---|
| p. ej. el botón | catálogo | `@/components/ui/button`, variante `outline`, tamaño `sm` | |
| p. ej. el selector | CLI | `npx shadcn@latest add select` | no está en el catálogo |
| p. ej. el contenedor | nueva y declarada | `div` con tokens | maquetación, el catálogo no la cubre |

Lo «nuevo y declarado» que el catálogo ya sabe hacer no se aprueba sin un porqué escrito, que luego va en un comentario junto al elemento y en el `design.md` (o en el PR).

**Estados → historias**

| Estado | Exportación | ¿Comportamiento? | Qué comprueba la interacción |
|---|---|---|---|
| p. ej. vacío | `Vacia` | no | solo cómo se ve |
| p. ej. escribir y enviar | `EscribirYEnviar` | sí | escribe, pulsa, `onSubmit` llamado con el texto |

Una historia por estado, no una por componente: variantes y tamaños que la pieza declare, vacío, error, deshabilitado, texto largo… Los estados que necesitarían red se declaran aquí como «sin historia», con su porqué.

**Lo demás**
- La pantalla donde se engancha la pieza, si se engancha en este cambio.
- Si toca el recorrido de registro y primera tarea, que es lo único que cubre `make test-web`.
- La entrada que habrá que añadir a la lista del catálogo de `CLAUDE.md`, si viene una pieza por el CLI.
- Las decisiones abiertas: colores de estado sin token, textos, accesibilidad.

**Detente aquí y espera la aprobación explícita.** No lances ningún subagente, no ejecutes el CLI de shadcn y no crees ningún archivo antes. Si piden cambios, rehaz el plan y vuelve a parar.

## 3. Historias: subagente `story-writer`

Lánzalo en primer plano, porque lo siguiente depende de él. Pásale:
- el encargo;
- el contrato de la pieza;
- la tabla de estados con sus nombres de exportación;
- la ruta del archivo de historias.

No le pases el código de la pieza si ya existe fuera de `ui/`: no puede leerlo.

Al volver, lee el archivo tú:
- una historia por estado;
- los args como datos;
- nada de reloj ni de red;
- se localiza por papel, rótulo o texto, nunca por clase;
- ninguna espera fija;
- una función de interacción en cada estado con comportamiento.

Pasa también, desde `frontend/`, `npx prettier --check` y `npx oxlint` sobre él.

## 4. Comprueba el rojo

`make test-ui` desde la raíz. Guarda la salida para leerla:

```bash
make test-ui > <scratchpad>/rojo.txt 2>&1; grep -E 'FAIL|✓|×|Test Files|Tests ' <scratchpad>/rojo.txt
```

Para el detalle por historia, desde `frontend/`: `npx storybook tools test run <archivo de historias>`.

- **Pieza nueva:** el archivo entero falla al importar, con algo como `Failed to resolve import "./<pieza>"`. Es el rojo esperado. Enséñalo.
- **Estado nuevo de una pieza que ya existe:** cada historia nueva tiene que fallar por sí misma, y por el motivo esperado. Enseña por qué falla cada una.
- **Si alguna nace en verde, para y dilo.** No sigas. Pasa con las historias que solo pintan y no comprueban nada. Se arregla volviendo a `story-writer`, nunca dejándolo pasar.
- Las historias que ya existían siguen en verde.

## 5. Congela las historias

```bash
git add <archivos de historias>
shasum <archivos de historias> | tee <scratchpad>/congeladas.sha
```

Enseña la huella en el chat. Esa huella es la garantía: no hay hook ni script que la sustituya. Si la sesión no tiene scratchpad, guárdala donde puedas volver a leerla y no la commitees.

## 6. Construcción: subagente `ui-implementer`

Lánzalo en primer plano con:
- el encargo;
- el plan aprobado entero (contrato, procedencia de cada parte y estados);
- la ruta de las historias congeladas;
- la lista de cambios ajenos sin commitear del paso 0.

Trabaja hasta que `make test-ui` salga en verde.

**Disputas.** Si devuelve una, se la trasladas a quien aprobó el plan tal cual: historia, archivo, lo que dice el encargo, lo que exige la historia y la propuesta. No cambias la historia tú, y él tampoco. Si se acepta, la historia la corrige `story-writer`, se vuelve a comprobar su rojo y se vuelve a congelar (pasos 4 y 5) antes de seguir con `ui-implementer`.

## 7. Verde y huella intacta

```bash
shasum -c <scratchpad>/congeladas.sha
git diff --stat -- '*.stories.tsx'          # vacío: nada sin stagear encima de lo congelado
git status --short -- '*.stories.tsx'       # nada nuevo fuera de lo congelado
make test-ui                                # tú, no solo el subagente
```

Desde `frontend/`, `npx storybook tools test run <archivo de historias>` para leer los avisos de accesibilidad. `make test-ui` no falla por ellos. Los que cause la pieza se corrigen; los de diseño, como el contraste, se le preguntan a quien aprobó.

Si la huella no cuadra, la pieza no se da por buena aunque esté en verde: dilo y para.

## 8. Cierre

1. **Lint y build** desde `frontend/`: `npm run lint` y `npm run build`, los dos limpios. El build es donde vive el typecheck.
2. **Lo que el hook de colores no ve.** El CLI de shadcn escribe por Bash. Busca en lo que ha entrado: `git diff --cached -U0 -- frontend/src | grep -nE '#[0-9a-fA-F]{3,8}\b|-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-[0-9]{2,3}'`.
3. **El catálogo en `CLAUDE.md`.** Si ha entrado una pieza por el CLI, añádela a la lista «Lo que ya hay en el catálogo» en el mismo cambio. Cada retoque a mano de un fichero de `ui/` va con su porqué al `design.md` del change o, si no hay change, al cuerpo del PR.
4. **El recorrido**, solo si el plan dijo que la pieza toca registro o primera tarea: `make test-web`. Necesita `make start` en marcha, así que pregunta antes de darlo por hecho.
5. **Commit**, con la skill `/commit`, en la rama `feat/…` del paso 0. Si la sesión ya tenía una rama de trabajo, en esa.
6. **Pull request**, con `gh pr create` y una descripción completa:
   - el plan aprobado;
   - la tabla estado → historia;
   - la huella;
   - lo que tocó el CLI;
   - los avisos de accesibilidad;
   - las disputas.

   Al empujar, el `pre-push` corre `make test-ui`. No se salta con `--no-verify` para abrir el PR. El workflow `chromatic.yml` publica el Storybook del PR en Chromatic. Después, el subagente `adversarial-reviewer` sobre el PR, que va lo último. Según `CLAUDE.md`, en el chat se responde solo con la URL del PR.
7. Recuerda a quien pidió la pieza que puede verla con la skill `/ui-review`.

## Lo que ya se aprendió haciéndolo

- **El CLI de shadcn mete cosas por su cuenta.** La CLI 4.24.0, al traer `progress`, añadió la dependencia de npm `cn@0.5.2` e importó `cn` de ella, cuando el resto del catálogo lo importa de `@/lib/utils`. Se quitó con `npm uninstall` y se cambió el import. Después de cada `shadcn add`: `git status` y `git diff` de `package.json` y del lock.
- **El fichero que genera el CLI no es necesariamente accesible.** `progress.tsx` no pasaba `value` al `Root` de Radix, así que la barra no anunciaba su número (`aria-valuenow` vacío). Se añadió a mano y se documentó. La comprobación de accesibilidad de las historias es la que lo caza.
- **El CLI escribe por Bash**, y el hook `color-con-nombre.sh` solo mira Write y Edit. Los colores de lo que trae el CLI se revisan a mano (paso 8.2).
- **Una pieza pedida a trozos sale con colores a pelo.** Un `bg-blue-600` pedido «solo para esa barra» lo detectó el hook y se revirtió. Un color de estado sin token es una decisión del plan, no del implementador.
- **El preview tiene que cargar `src/index.css`.** Sin eso, el catálogo se pinta sin Tailwind y la comprobación de contraste mide colores que no son los de la app. Ya está en `.storybook/preview.tsx`; si alguien regenera el preview, hay que volver a ponerlo.
- **Las historias usan CSF Factories** (`preview.meta`, `meta.story`) porque el preview usa `definePreview`. `expect` y `fn` salen de `storybook/test`. `npx storybook skills write-stories` da las reglas al día.
- **`make test-ui` no falla por accesibilidad**, porque esos avisos no rompen la ejecución. Para verlos, `npx storybook tools test run <archivo>`. Ya hay uno ajeno: el texto del Alert `destructive` tiene un contraste de 4,49:1.
- **Un botón de solo icono y un `Input` sin `<Label>` necesitan `aria-label`**, también en las historias.
- **Un rótulo que es parte de otro** («Contraseña» dentro de «Repite la contraseña») se localiza con `exact: true`.
- **El texto largo depende del ancho.** Se acota con un decorator (`max-w-md`) para que el salto de línea no dependa de la ventana.
- **`npm install` va con `--legacy-peer-deps`** en este frontend, y el `postinstall` de `esbuild` no está aprobado en los `allowScripts` de npm. El binario llega igual, por su paquete opcional.
- **`make test-web` necesita la app levantada** y deja una cuenta y una tarea en la base de desarrollo en cada pase. Por eso no va en el `pre-push` ni se lanza sin preguntar.
- **Una historia que solo pinta no prueba nada del comportamiento.** El estado que hace algo (escribir y borrar, pulsar) lleva su función de interacción, que actúa y comprueba el resultado.
