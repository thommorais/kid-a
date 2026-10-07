'use client'

import * as Nude from '@journ/nude/dialog-parts'
import type { ComponentPropsWithRef, JSX } from 'react'
import { cn } from './lib/cn'
import { Actions, Body } from './lib/modal-parts'
import { ModalContent } from './lib/modal-content'
import { centeredPanel } from './lib/overlay'
import { displayTitle, mutedText } from './lib/text-styles'
import type { SurfaceTone } from './lib/tones'
import { modalPanelEnter } from './lib/use-enter'
import type { Styled } from '@journ/nude/styled'

const Root: typeof Nude.Root = Nude.Root
const Trigger: typeof Nude.Trigger = Nude.Trigger
const Close: typeof Nude.Close = Nude.Close

type ContentProps = Omit<ComponentPropsWithRef<typeof Nude.Content>, 'classNames' | 'overlayRef'> & {
	tone?: SurfaceTone
}

const Content = ({ tone, className, ...props }: ContentProps): JSX.Element => (
	<ModalContent
		content={Nude.Content}
		enter={modalPanelEnter}
		{...props}
		className={centeredPanel({ tone, class: cn('max-h-[85dvh]', className) })}
	/>
)

const Title: Styled<typeof Nude.Title> = ({ className, ...props }) => (
	<Nude.Title {...props} className={cn(displayTitle, className)} />
)

const Description: Styled<typeof Nude.Description> = ({ className, ...props }) => (
	<Nude.Description {...props} className={cn(mutedText, className)} />
)

export { Root, Trigger, Close, Content, Title, Description, Body, Actions }
export type { ContentProps as DialogContentProps }
