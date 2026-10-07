'use client'

import * as Nude from '@journ/nude/drawer-parts'
import type { ComponentPropsWithRef, JSX } from 'react'
import { cn } from './lib/cn'
import { Actions, Body } from './lib/modal-parts'
import { modalOverlay } from './lib/overlay'
import { displayTitle, mutedText } from './lib/text-styles'
import { dim, faintBorder, surfaceFill } from './lib/theme'
import type { Styled } from '@journ/nude/styled'

const Root: typeof Nude.Root = Nude.Root
const Trigger: typeof Nude.Trigger = Nude.Trigger
const Close: typeof Nude.Close = Nude.Close

type ContentProps = Omit<ComponentPropsWithRef<typeof Nude.Content>, 'classNames' | 'overlayRef'>

const Content = ({ className, children, ...props }: ContentProps): JSX.Element => (
	<Nude.Content
		{...props}
		classNames={{ overlay: modalOverlay }}
		className={cn(
			surfaceFill,
			faintBorder,
			'fixed inset-x-0 bottom-0 mx-auto flex max-h-[90dvh] w-full max-w-sm flex-col gap-4 rounded-t-xl border-x border-t p-6 outline-none',
			className,
		)}
	>
		<div data-slot='drawer-handle' className={cn(dim, 'mx-auto h-2 w-24 shrink-0 rounded-full')} />
		{children}
	</Nude.Content>
)

const Title: Styled<typeof Nude.Title> = ({ className, ...props }) => (
	<Nude.Title {...props} className={cn(displayTitle, className)} />
)

const Description: Styled<typeof Nude.Description> = ({ className, ...props }) => (
	<Nude.Description {...props} className={cn(mutedText, className)} />
)

export { Root, Trigger, Close, Content, Title, Description, Body, Actions }
