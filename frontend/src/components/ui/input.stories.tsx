import { expect } from 'storybook/test'

import preview from '../../../.storybook/preview'
import { Input } from './input'

// Normal, deshabilitada e inválida. La inválida es la que marca `aria-invalid`,
// que es lo que pinta el borde de error en input.tsx. Sin `<Label>` al lado, el
// nombre accesible va en `aria-label`.
const meta = preview.meta({
  component: Input,
  args: {
    'aria-label': 'Título de la tarea',
    placeholder: 'Revisar el informe',
  },
})

export const Normal = meta.story({
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: 'Título de la tarea' })
    await userEvent.type(input, 'Preparar la demo')
    await expect(input).toHaveValue('Preparar la demo')
  },
})

export const EscribirYBorrar = meta.story({
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: 'Título de la tarea' })
    await userEvent.type(input, 'Preparar la demo')
    await expect(input).toHaveValue('Preparar la demo')
    await userEvent.clear(input)
    await expect(input).toHaveValue('')
  },
})

export const Deshabilitada = meta.story({
  args: { disabled: true, defaultValue: 'Preparar la demo' },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('textbox', { name: 'Título de la tarea' }),
    ).toBeDisabled()
  },
})

export const Invalida = meta.story({
  args: { 'aria-invalid': true },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('textbox', { name: 'Título de la tarea' }),
    ).toBeInvalid()
  },
})
