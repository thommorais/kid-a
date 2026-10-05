'use client'

import * as Nude from '@journ/nude/sheet-parts'
import type { ComponentPropsWithRef } from 'react'
import { Actions, Body, Close, Description, Root, Title, Trigger } from './dialog-parts'
import { ModalContent } from './lib/modal-content'
import { surface } from './lib/theme'
import { tv, type VariantProps } from './lib/tv'

type Side = Nude.SheetSide

const sheetContent = tv({
	base: [surface, 'rounded-bloom fixed flex flex-col gap-4 p-6 outline-none'],
	variants: {
		side: {
			right: 'inset-y-0 right-0 w-full max-w-lg md:inset-y-4 md:right-4',
			left: 'inset-y-0 left-0 w-full max-w-lg md:inset-y-4 md:left-4',
			top: 'inset-x-0 top-0 max-h-[85dvh] md:inset-x-4 md:top-4',
			bottom: 'inset-x-0 bottom-0 max-h-[85dvh] md:inset-x-4 md:bottom-4',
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
