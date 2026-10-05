'use client'

import * as Nude from '@journ/nude/sheet-parts'
import type { ComponentPropsWithRef } from 'react'
import { Actions, Body, Close, Description, Root, Title, Trigger } from './dialog-parts'
import { ModalContent } from './lib/modal-content'
import { surfaceFill } from './lib/theme'
import { tv, type VariantProps } from './lib/tv'

type Side = Nude.SheetSide

const sheetContent = tv({
	base: [surfaceFill, 'fixed flex flex-col gap-4 p-5 outline-none'],
	variants: {
		side: {
			right: 'rounded-l-bloom inset-y-0 right-0 w-[calc(100%-2rem)] max-w-sm',
			left: 'rounded-r-bloom inset-y-0 left-0 w-[calc(100%-2rem)] max-w-sm',
			top: 'rounded-b-bloom inset-x-0 top-0 max-h-[85dvh]',
			bottom: 'rounded-t-bloom inset-x-0 bottom-0 max-h-[85dvh]',
		},
	},
	defaultVariants: { side: 'right' },
})

const slideFrom: Record<Side, { translateX?: string[]; translateY?: string[] }> = {
	right: { translateX: ['100%', '0%'] },
	left: { translateX: ['-100%', '0%'] },
	top: { translateY: ['-100%', '0%'] },
	bottom: { translateY: ['100%', '0%'] },
}

type ContentProps = Omit<ComponentPropsWithRef<typeof Nude.Content>, 'classNames' | 'overlayRef' | 'side'> &
	VariantProps<typeof sheetContent>

const Content = ({ side = 'right', className, ...props }: ContentProps) => (
	<ModalContent
		content={Nude.Content}
		enter={{ ...slideFrom[side ?? 'right'], duration: 300, ease: 'outExpo' }}
		side={side ?? 'right'}
		{...props}
		className={sheetContent({ side, class: className })}
	/>
)

export { Actions, Body, Close, Content, Description, Root, Title, Trigger }
export type { ContentProps as SheetContentProps, Side as SheetSide }
