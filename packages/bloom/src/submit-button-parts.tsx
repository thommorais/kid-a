'use client'

import type { ReactNode } from 'react'
import * as Nude from '@journ/nude/submit-button-parts'
import type { ComponentPropsWithRef } from 'react'
import { AnimatedSize } from './animated-size'
import { button } from './button'
import { cn } from './lib/cn'
import { TextMorph } from './text-morph'
import { TouchTarget } from './touch-target'
const Provider: typeof Nude.Provider = Nude.Provider
const Root: typeof Nude.Root = Nude.Root
const useSubmitButton: typeof Nude.useSubmitButton = Nude.useSubmitButton
const Frame = ({ className, children, ...props }: ComponentPropsWithRef<typeof Nude.Frame>): ReactNode => (
	<Nude.Frame {...props} className={button({ class: className })}>
		<TouchTarget>
			<AnimatedSize width>{children}</AnimatedSize>
		</TouchTarget>
	</Nude.Frame>
)
const Status = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Status>): ReactNode => (
	<Nude.Status {...props} className={cn('inline-flex items-center gap-2', className)} />
)
const Label = ({
	children,
	...props
}: Omit<ComponentPropsWithRef<typeof Nude.Label>, 'children'> & { children: string }): ReactNode => (
	<Nude.Label {...props}>
		<TextMorph as='span'>{children}</TextMorph>
	</Nude.Label>
)
export { Provider, Root, Frame, Status, Label, useSubmitButton }
