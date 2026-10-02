'use client'

import type { ComponentProps } from 'react'
import { Toaster, toast } from 'sonner'
import { part } from './lib/part'

/** Unstyled: sonner's own look is turned off. Pass `toastOptions.classNames` to style it. */
const Provider = ({ toastOptions, ...props }: ComponentProps<typeof Toaster>) => (
	<Toaster position='top-center' {...props} toastOptions={{ unstyled: true, ...toastOptions }} />
)

const show: typeof toast = toast

const Root = part('div', 'toast')
const Title = part('p', 'toast-title')
const Description = part('p', 'toast-description')
const Action = part('button', 'toast-action', { type: 'button' })

export { Provider, show, Root, Title, Description, Action }
