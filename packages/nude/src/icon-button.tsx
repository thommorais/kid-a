import type { ComponentPropsWithRef } from 'react'
import { part } from './lib/part'

type IconButtonProps = ComponentPropsWithRef<'button'>

const IconButton = part('button', 'icon-button', { type: 'button' })

export { IconButton }
export type { IconButtonProps }
