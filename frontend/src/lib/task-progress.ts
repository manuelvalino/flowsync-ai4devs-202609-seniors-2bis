import type { TaskStatus } from './types'

/**
 * Cuántas tareas del espacio hay abiertas (pendientes y en curso) y cuántas
 * hechas. El total es la suma: la lista llega entera y sin la papelera, así que
 * no hay tareas que se queden fuera de las dos.
 */
export type TaskCounts = {
  open: number
  done: number
}

/**
 * El porcentaje de hechas, redondeado al entero pero sin mentir en los
 * extremos: con algo todavía abierto no dice 100, y con algo hecho no dice 0.
 * 199 de 200 es 99 y 1 de 200 es 1, porque «todo hecho» y «nada hecho» son
 * afirmaciones, no aproximaciones.
 *
 * Solo tiene sentido con `total > 0`: sin tareas el indicador no se pinta.
 */
export function donePercent(done: number, total: number): number {
  const rounded = Math.round((done * 100) / total)

  if (done < total && rounded > 99) return 99
  if (done > 0 && rounded < 1) return 1
  return rounded
}

/**
 * Los recuentos después de que una tarea pase de `from` a `to`. Solo se mueven
 * al entrar en `done` o al salir de él; entre los dos estados abiertos el
 * avance es el mismo. Aplicar `to → from` deshace exactamente `from → to`.
 */
export function applyStatusChange(
  counts: TaskCounts,
  from: TaskStatus,
  to: TaskStatus,
): TaskCounts {
  if (from !== 'done' && to === 'done') {
    return { open: counts.open - 1, done: counts.done + 1 }
  }
  if (from === 'done' && to !== 'done') {
    return { open: counts.open + 1, done: counts.done - 1 }
  }
  return counts
}
