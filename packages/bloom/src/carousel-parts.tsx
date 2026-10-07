'use client'

import * as Nude from '@journ/nude/carousel-parts'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { JSX } from 'react'
import type { IconButtonProps } from './icon-button'
import { cn } from './lib/cn'
import { stepButton } from './step-button'
import type { Styled } from '@journ/nude/styled'

const useCarousel: typeof Nude.useCarousel = Nude.useCarousel

type RootProps = Nude.RootProps

const Root = ({ className, ...props }: RootProps): JSX.Element => (
	<Nude.Root {...props} className={cn('relative', className)} />
)

const Content: Styled<'div'> = ({ className, ...props }) => {
	const { orientation } = useCarousel()

	return (
		<Nude.Content
			{...props}
			classNames={{ viewport: 'overflow-hidden' }}
			className={cn('flex', orientation === 'horizontal' ? '-ml-4' : '-mt-4 flex-col', className)}
		/>
	)
}

const Item: Styled<'div'> = ({ className, ...props }) => {
	const { orientation } = useCarousel()

	return (
		<Nude.Item
			{...props}
			className={cn('min-w-0 shrink-0 grow-0 basis-full', orientation === 'horizontal' ? 'pl-4' : 'pt-4', className)}
		/>
	)
}

const Previous = ({ tone, size, className, children, ...props }: IconButtonProps): JSX.Element => {
	const { orientation } = useCarousel()

	return (
		<Nude.Previous
			{...props}
			{...stepButton(ChevronLeft, {
				tone: tone ?? 'outline',
				size,
				className: cn('rounded-full', orientation === 'vertical' && 'rotate-90', className),
				children,
			})}
		/>
	)
}

const Next = ({ tone, size, className, children, ...props }: IconButtonProps): JSX.Element => {
	const { orientation } = useCarousel()

	return (
		<Nude.Next
			{...props}
			{...stepButton(ChevronRight, {
				tone: tone ?? 'outline',
				size,
				className: cn('rounded-full', orientation === 'vertical' && 'rotate-90', className),
				children,
			})}
		/>
	)
}

export { Content, Item, Next, Previous, Root, useCarousel }
export type { RootProps }
