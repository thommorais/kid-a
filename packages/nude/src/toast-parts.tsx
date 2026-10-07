'use client'

import type { ComponentProps, JSX } from 'react'
import { Toaster, toast } from 'sonner'
import { part } from './lib/part'
import type { Styled } from './styled'

/** Unstyled: sonner's own look is turned off. Pass `toastOptions.classNames` to style it. */
const Provider = ({ toastOptions, ...props }: ComponentProps<typeof Toaster>): JSX.Element => (
	<Toaster position='top-center' {...props} toastOptions={{ unstyled: true, ...toastOptions }} />
)

const show: typeof toast = toast

const Root: Styled<'div'> = part('div', 'toast')
const Title: Styled<'p'> = part('p', 'toast-title')
const Description: Styled<'p'> = part('p', 'toast-description')
const Action: Styled<'button'> = part('button', 'toast-action', { type: 'button' })

export { Provider, show, Root, Title, Description, Action }
