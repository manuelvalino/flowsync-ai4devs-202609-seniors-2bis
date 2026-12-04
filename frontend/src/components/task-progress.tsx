import { useId } from 'react'
import { Progress } from '@/components/ui/progress'
import { donePercent } from '@/lib/task-progress'

type TaskProgressProps = {
  done: number
  /** Todas las tareas del espacio en los tres estados. Siempre mayor que cero. */
  total: number
}

/**
 * Cuánto del trabajo del equipo está ya hecho: una sola cifra del espacio
 * entero, no de las filas que hay debajo ni de nadie en concreto.
 *
 * Solo pinta: de dónde salen los números y cuándo se enseña lo decide la
 * pantalla. La barra recibe el mismo porcentaje acotado que el texto, para que
 * nunca aparezca llena con algo todavía abierto.
 *
 * No es una región `aria-live`: cambia con cada clic de estado, y el aviso de
 * «ha pasado a Hecho» ya se anuncia por su cuenta.
 */
export function TaskProgress({ done, total }: TaskProgressProps) {
  const labelId = useId()
  const percent = donePercent(done, total)

  return (
    <div className="mb-3 grid gap-2">
      <p id={labelId} className="text-muted-foreground text-sm">
        <span className="text-foreground font-medium">{done}</span> de{' '}
        <span className="text-foreground font-medium">{total}</span>{' '}
        {total === 1 ? 'tarea hecha' : 'tareas hechas'} ·{' '}
        <span className="text-foreground font-medium">{percent}&nbsp;%</span>
      </p>
      {/* Azul a pelo a propósito, pedido de forma explícita: no sale de los
          tokens de index.css. Se aplica solo a esta barra, sobre el indicador,
          sin tocar el `Progress` del catálogo. */}
      <Progress
        value={percent}
        aria-labelledby={labelId}
        className="*:data-[slot=progress-indicator]:bg-blue-600"
      />
    </div>
  )
}
