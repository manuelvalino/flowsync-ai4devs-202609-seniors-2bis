import { expect } from 'storybook/test'

import preview from '../../.storybook/preview'
import { AssigneeAvatar } from './assignee-avatar'

// Los tres estados del avatar del responsable de una tarea: con nombre, sin
// nombre (solo iniciales) y sin responsable. El avatar es una imagen accesible
// (`role="img"`) y su nombre accesible es el contrato: el nombre completo,
// «Sin nombre» o «Sin asignar». Las iniciales se ven en los dos primeros.
const meta = preview.meta({
  component: AssigneeAvatar,
})

export const ConNombre = meta.story({
  args: {
    assignee: { id: 1, fullName: 'Ada Lovelace', initials: 'AL' },
  },
  play: async ({ canvas }) => {
    const avatar = canvas.getByRole('img', { name: 'Ada Lovelace' })
    await expect(avatar).toBeVisible()
    const iniciales = canvas.getByText('AL')
    await expect(iniciales).toBeVisible()
    await expect(avatar).toContainElement(iniciales)
  },
})

export const SinNombre = meta.story({
  args: {
    assignee: { id: 2, fullName: null, initials: 'MR' },
  },
  play: async ({ canvas }) => {
    const avatar = canvas.getByRole('img', { name: 'Sin nombre' })
    await expect(avatar).toBeVisible()
    const iniciales = canvas.getByText('MR')
    await expect(iniciales).toBeVisible()
    await expect(avatar).toContainElement(iniciales)
  },
})

export const SinAsignar = meta.story({
  args: {
    assignee: null,
  },
  play: async ({ canvas }) => {
    const avatar = canvas.getByRole('img', { name: 'Sin asignar' })
    await expect(avatar).toBeVisible()
    // Sin responsable no hay iniciales que enseñar: dentro del avatar no hay
    // ninguna letra (solo el icono decorativo; el nombre va en la etiqueta
    // accesible), y en el resto del lienzo tampoco hay nada con forma de
    // iniciales (de una a tres mayúsculas sueltas).
    await expect(avatar).not.toHaveTextContent(/\p{L}/u)
    await expect(canvas.queryByText(/^\p{Lu}{1,3}$/u)).toBeNull()
  },
})
