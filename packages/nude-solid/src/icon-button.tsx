import type { JSX } from '@solidjs/web'
import { part } from './part.jsx'

type IconButtonProps = JSX.ButtonHTMLAttributes<HTMLButtonElement>

const IconButton = part('button', 'icon-button', { type: 'button' })

export { IconButton }
export type { IconButtonProps }
