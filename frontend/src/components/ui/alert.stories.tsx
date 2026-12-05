import { AlertCircleIcon, InfoIcon } from 'lucide-react'
import { expect } from 'storybook/test'

import preview from '../../../.storybook/preview'
import { Alert, AlertDescription, AlertTitle } from './alert'

// Las dos variantes que declara `alertVariants` en alert.tsx, más una con un
// texto que no cabe en una línea. El ancho va acotado para que el salto de
// línea no dependa del tamaño de la ventana.
const meta = preview.meta({
  component: Alert,
  decorators: [
    (Story) => (
      <div className="max-w-md">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('alert')).toBeVisible()
  },
})

export const Default = meta.story({
  args: {
    variant: 'default',
    children: (
      <>
        <InfoIcon />
        <AlertTitle>Tarea creada</AlertTitle>
        <AlertDescription>
          Ya aparece en la lista de pendientes.
        </AlertDescription>
      </>
    ),
  },
})

export const Destructive = meta.story({
  args: {
    variant: 'destructive',
    children: (
      <>
        <AlertCircleIcon />
        <AlertTitle>No se ha podido guardar</AlertTitle>
        <AlertDescription>El título es obligatorio.</AlertDescription>
      </>
    ),
  },
})

export const TextoLargo = meta.story({
  args: {
    variant: 'default',
    children: (
      <>
        <AlertCircleIcon />
        <AlertTitle>No se ha podido cargar la lista</AlertTitle>
        <AlertDescription>
          El servidor no ha respondido a tiempo. Comprueba la conexión y vuelve
          a intentarlo dentro de un momento; si sigue sin cargar, avisa a quien
          administre el espacio de trabajo para que revise el estado del
          servicio.
        </AlertDescription>
      </>
    ),
  },
})
