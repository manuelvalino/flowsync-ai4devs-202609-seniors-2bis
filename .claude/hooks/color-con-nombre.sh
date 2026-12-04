#!/usr/bin/env bash
# PostToolUse (Write|Edit): AVISA (exit 2) cuando lo que se acaba de escribir en
# frontend/src/ trae un valor de color a pelo en vez de uno con nombre:
#   - un hexadecimal literal: #1d4ed8, #fff, #ffffff80, bg-[#1d4ed8]...
#   - una clase de paleta cruda de Tailwind, familia de color más número:
#     bg-blue-600, text-red-500, hover:border-x-slate-200/50, ring-offset-sky-50...
# El valor con nombre vive en frontend/src/index.css, que queda EXCEPTUADO: es
# la capa donde el literal sí se escribe, y una sola vez.
#
# AVISA, NO BLOQUEA. En PostToolUse el archivo ya está escrito cuando el hook
# corre; el exit 2 solo le enseña el aviso al agente. Hay casos legítimos, y lo
# que se busca es que la desviación se vea, no que sea imposible.
#
# Mira el texto que la herramienta acaba de escribir (`content` de Write,
# `new_string` de Edit), no el archivo en disco: eso es lo que «introduce» el
# cambio, y el hook de Prettier está reescribiendo ese mismo archivo a la vez.
#
# ESTO ES UNA RED, NO UN CANDADO. Lo que NO ve:
#   - Todo lo que se escriba sin pasar por Write o Edit: sed, heredoc, python o
#     cualquier otra orden de Bash, y también `npx shadcn add`, que es como
#     entran las piezas del catálogo.
#   - Colores sin número: `text-white`, `bg-black` (hay un `text-white` en
#     components/ui/button.tsx).
#   - `rgb()`, `hsl()`, `oklch()` o colores por nombre (`red`) en un .tsx o en
#     un `style={{ ... }}`, y `var(--color-blue-600)`.
#   - Clases armadas en tiempo de ejecución, como `bg-${familia}-600`.
# Y da un falso positivo conocido: un número de incidencia en un comentario
# (`#142`) tiene forma de hexadecimal de tres cifras.
# Lo que ningún script puede comprobar —de dónde sale una pieza de interfaz
# nueva— está escrito como regla en CLAUDE.md, sección Frontend.
set -uo pipefail

input=$(cat)

file=$(printf '%s' "$input" | jq -r '.tool_response.filePath // .tool_input.file_path // empty')
[ -n "$file" ] || exit 0

root="${CLAUDE_PROJECT_DIR:-$PWD}"
case "$file" in
  "$root"/frontend/src/index.css) exit 0 ;;
  "$root"/frontend/src/*) ;;
  *) exit 0 ;;
esac

text=$(printf '%s' "$input" | jq -r '.tool_input.content // .tool_input.new_string // empty')
[ -n "$text" ] || exit 0

# Hexadecimal de 3, 4, 6 u 8 cifras con un límite detrás. Un `#` precedido de
# `&` es una entidad HTML (`&#123;`), no un color.
hex=$(printf '%s' "$text" \
  | grep -oE '(^|[^&[:alnum:]_])#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})([^[:alnum:]_-]|$)' \
  | grep -oE '#[0-9a-fA-F]+' | sort -u)

# Cualquier utilidad que acabe en -<familia>-<tono>, con opacidad opcional. Las
# familias son las del theme.css de Tailwind 4 instalado. Así entran solos los
# prefijos (bg, text, border-x, ring-offset, decoration, fill...) y las
# variantes (hover:, md:, dark:).
familias='slate|gray|zinc|neutral|stone|taupe|mauve|mist|olive|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose'
paleta=$(printf '%s' "$text" \
  | grep -oE "(^|[^[:alnum:]_-])[a-z][a-z0-9-]*-($familias)-(50|[1-9]00|950)(/[0-9]+)?([^[:alnum:]_-]|$)" \
  | grep -oE "[a-z][a-z0-9-]*-($familias)-(50|[1-9]00|950)(/[0-9]+)?" | sort -u)

[ -n "$hex$paleta" ] || exit 0

encontrados=$(printf '%s\n%s\n' "$hex" "$paleta" | grep -v '^$' | head -n 10 | paste -sd ' ' -)
total=$(printf '%s\n%s\n' "$hex" "$paleta" | grep -vc '^$')
[ "$total" -gt 10 ] && encontrados="$encontrados (y $((total - 10)) más)"

{
  echo "AVISO de color-con-nombre.sh (no bloquea): ${file#"$root"/} trae valores de color a pelo: $encontrados"
  echo "El valor con nombre está en frontend/src/index.css: usa sus tokens (bg-primary, text-muted-foreground, text-destructive...) o añade ahí uno nuevo."
  echo "Si el literal es legítimo, déjalo y explica el porqué al lado."
} >&2
exit 2
