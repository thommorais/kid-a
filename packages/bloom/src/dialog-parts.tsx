'use client'

import * as Nude from '@journ/nude/dialog-parts'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { Actions, Body } from './lib/modal-parts'
import { ModalContent } from './lib/modal-content'
import { centeredPanel } from './lib/overlay'
import { displayTitle, mutedText } from './lib/text-styles'
import type { VariantProps } from './lib/tv'
import { modalPanelEnter } from './lib/use-enter'

const Root = Nude.Root
const Trigger = Nude.Trigger
const Close = Nude.Close

type ContentProps = Omit<ComponentPropsWithRef<typeof Nude.Content>, 'classNames' | 'overlayRef'> &
	VariantProps<typeof centeredPanel>

const Content = ({ tone, className, ...props }: ContentProps) => (
	<ModalContent
		content={Nude.Content}
		enter={modalPanelEnter}
		{...props}
		className={centeredPanel({ tone, class: cn('max-h-[85dvh]', className) })}
	/>
)

const Title = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Title>) => (
	<Nude.Title {...props} className={cn(displayTitle, className)} />
)

const Description = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Description>) => (
	<Nude.Description {...props} className={cn(mutedText, className)} />
)

export { Root, Trigger, Close, Content, Title, Description, Body, Actions }
export type { ContentProps as DialogContentProps }
