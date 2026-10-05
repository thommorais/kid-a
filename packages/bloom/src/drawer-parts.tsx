'use client'

import * as Nude from '@journ/nude/drawer-parts'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { Actions, Body } from './lib/modal-parts'
import { modalOverlay } from './lib/overlay'
import { displayTitle, mutedText } from './lib/text-styles'
import { dim, faintBorder, surfaceFill } from './lib/theme'

const Root = Nude.Root
const Trigger = Nude.Trigger
const Close = Nude.Close

type ContentProps = Omit<ComponentPropsWithRef<typeof Nude.Content>, 'classNames' | 'overlayRef'>

const Content = ({ className, children, ...props }: ContentProps) => (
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

const Title = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Title>) => (
	<Nude.Title {...props} className={cn(displayTitle, className)} />
)

const Description = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Description>) => (
	<Nude.Description {...props} className={cn(mutedText, className)} />
)

export { Root, Trigger, Close, Content, Title, Description, Body, Actions }
