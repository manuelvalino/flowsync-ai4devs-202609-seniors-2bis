import { PlusIcon } from 'lucide-react'
import { expect, fn } from 'storybook/test'

import preview from '../../../.storybook/preview'
import { Button } from './button'

// Una historia por cada combinación de `variant` (6) y `size` (8) que declara
// `buttonVariants` en button.tsx. Los tamaños `icon*` llevan solo un icono, así
// que llevan también su nombre accesible.
const icono = { children: <PlusIcon />, 'aria-label': 'Añadir tarea' }

const meta = preview.meta({
  component: Button,
  args: { children: 'Guardar', onClick: fn() },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button'))
    await expect(args.onClick).toHaveBeenCalledOnce()
  },
})

export const DefaultDefault = meta.story({
  args: { variant: 'default', size: 'default' },
})
export const DefaultXs = meta.story({
  args: { variant: 'default', size: 'xs' },
})
export const DefaultSm = meta.story({
  args: { variant: 'default', size: 'sm' },
})
export const DefaultLg = meta.story({
  args: { variant: 'default', size: 'lg' },
})
export const DefaultIcon = meta.story({
  args: { variant: 'default', size: 'icon', ...icono },
})
export const DefaultIconXs = meta.story({
  args: { variant: 'default', size: 'icon-xs', ...icono },
})
export const DefaultIconSm = meta.story({
  args: { variant: 'default', size: 'icon-sm', ...icono },
})
export const DefaultIconLg = meta.story({
  args: { variant: 'default', size: 'icon-lg', ...icono },
})

export const DestructiveDefault = meta.story({
  args: { variant: 'destructive', size: 'default' },
})
export const DestructiveXs = meta.story({
  args: { variant: 'destructive', size: 'xs' },
})
export const DestructiveSm = meta.story({
  args: { variant: 'destructive', size: 'sm' },
})
export const DestructiveLg = meta.story({
  args: { variant: 'destructive', size: 'lg' },
})
export const DestructiveIcon = meta.story({
  args: { variant: 'destructive', size: 'icon', ...icono },
})
export const DestructiveIconXs = meta.story({
  args: { variant: 'destructive', size: 'icon-xs', ...icono },
})
export const DestructiveIconSm = meta.story({
  args: { variant: 'destructive', size: 'icon-sm', ...icono },
})
export const DestructiveIconLg = meta.story({
  args: { variant: 'destructive', size: 'icon-lg', ...icono },
})

export const OutlineDefault = meta.story({
  args: { variant: 'outline', size: 'default' },
})
export const OutlineXs = meta.story({
  args: { variant: 'outline', size: 'xs' },
})
export const OutlineSm = meta.story({
  args: { variant: 'outline', size: 'sm' },
})
export const OutlineLg = meta.story({
  args: { variant: 'outline', size: 'lg' },
})
export const OutlineIcon = meta.story({
  args: { variant: 'outline', size: 'icon', ...icono },
})
export const OutlineIconXs = meta.story({
  args: { variant: 'outline', size: 'icon-xs', ...icono },
})
export const OutlineIconSm = meta.story({
  args: { variant: 'outline', size: 'icon-sm', ...icono },
})
export const OutlineIconLg = meta.story({
  args: { variant: 'outline', size: 'icon-lg', ...icono },
})

export const SecondaryDefault = meta.story({
  args: { variant: 'secondary', size: 'default' },
})
export const SecondaryXs = meta.story({
  args: { variant: 'secondary', size: 'xs' },
})
export const SecondarySm = meta.story({
  args: { variant: 'secondary', size: 'sm' },
})
export const SecondaryLg = meta.story({
  args: { variant: 'secondary', size: 'lg' },
})
export const SecondaryIcon = meta.story({
  args: { variant: 'secondary', size: 'icon', ...icono },
})
export const SecondaryIconXs = meta.story({
  args: { variant: 'secondary', size: 'icon-xs', ...icono },
})
export const SecondaryIconSm = meta.story({
  args: { variant: 'secondary', size: 'icon-sm', ...icono },
})
export const SecondaryIconLg = meta.story({
  args: { variant: 'secondary', size: 'icon-lg', ...icono },
})

export const GhostDefault = meta.story({
  args: { variant: 'ghost', size: 'default' },
})
export const GhostXs = meta.story({
  args: { variant: 'ghost', size: 'xs' },
})
export const GhostSm = meta.story({
  args: { variant: 'ghost', size: 'sm' },
})
export const GhostLg = meta.story({
  args: { variant: 'ghost', size: 'lg' },
})
export const GhostIcon = meta.story({
  args: { variant: 'ghost', size: 'icon', ...icono },
})
export const GhostIconXs = meta.story({
  args: { variant: 'ghost', size: 'icon-xs', ...icono },
})
export const GhostIconSm = meta.story({
  args: { variant: 'ghost', size: 'icon-sm', ...icono },
})
export const GhostIconLg = meta.story({
  args: { variant: 'ghost', size: 'icon-lg', ...icono },
})

export const LinkDefault = meta.story({
  args: { variant: 'link', size: 'default' },
})
export const LinkXs = meta.story({
  args: { variant: 'link', size: 'xs' },
})
export const LinkSm = meta.story({
  args: { variant: 'link', size: 'sm' },
})
export const LinkLg = meta.story({
  args: { variant: 'link', size: 'lg' },
})
export const LinkIcon = meta.story({
  args: { variant: 'link', size: 'icon', ...icono },
})
export const LinkIconXs = meta.story({
  args: { variant: 'link', size: 'icon-xs', ...icono },
})
export const LinkIconSm = meta.story({
  args: { variant: 'link', size: 'icon-sm', ...icono },
})
export const LinkIconLg = meta.story({
  args: { variant: 'link', size: 'icon-lg', ...icono },
})
