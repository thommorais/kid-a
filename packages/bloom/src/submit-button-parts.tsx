'use client'

import type { ReactNode } from 'react'
import * as Nude from '@journ/nude/submit-button-parts'
import type { ComponentPropsWithRef } from 'react'
import { AnimatedSize } from './animated-size'
import { button, type ButtonProps } from './button'
import { cn } from './lib/cn'
import { TextMorph } from './text-morph'
import { TouchTarget } from './touch-target'
const Provider: typeof Nude.Provider = Nude.Provider
const Root: typeof Nude.Root = Nude.Root
const useSubmitButton: typeof Nude.useSubmitButton = Nude.useSubmitButton
type FrameProps = ComponentPropsWithRef<typeof Nude.Frame> & Pick<ButtonProps, 'tone' | 'size'>
const Frame = ({ tone, size, className, children, ...props }: FrameProps): ReactNode => (
	<Nude.Frame {...props} className={button({ tone, size, class: cn('aria-busy:pointer-events-none', className) })}>
		<TouchTarget>
			<AnimatedSize width className='[&_[data-slot=submit-button-status]>svg]:size-4'>
				<span className='flex items-center gap-2'>{children}</span>
			</AnimatedSize>
		</TouchTarget>
	</Nude.Frame>
)
const Status = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Status>): ReactNode => (
	<Nude.Status {...props} className={cn('flex items-center gap-2', className)} />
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
