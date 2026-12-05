import { UserRoundIcon } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import type { TaskAssignee } from '@/lib/types'

type AssigneeAvatarProps = {
  assignee: TaskAssignee | null
}

/**
 * El avatar del responsable de una tarea: sus iniciales en un círculo, con su
 * nombre completo como etiqueta accesible. Sin responsable, el círculo enseña
 * un icono y su nombre accesible dice «Sin asignar».
 */
export function AssigneeAvatar({ assignee }: AssigneeAvatarProps) {
  const label = assignee ? (assignee.fullName ?? 'Sin nombre') : 'Sin asignar'

  return (
    // `role="img"` y `aria-label` van a mano: el `Avatar` de Radix es un
    // `span` sin rol ni nombre accesible, y el catálogo no trae otra forma de
    // dárselo. El nombre va solo en la etiqueta (nada de texto `sr-only`
    // dentro), para que sin responsable no haya ninguna letra en el círculo.
    <Avatar role="img" aria-label={label}>
      {/* `bg-muted`, `text-muted-foreground` y `size-8` ya los pone el
          catálogo; aquí solo se ajusta el texto al aspecto de la fila. */}
      <AvatarFallback className="text-xs font-medium">
        {assignee ? (
          assignee.initials
        ) : (
          <UserRoundIcon className="size-4" aria-hidden="true" />
        )}
      </AvatarFallback>
    </Avatar>
  )
}
