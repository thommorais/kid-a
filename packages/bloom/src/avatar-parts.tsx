'use client'

import * as Nude from '@journ/nude/avatar-parts'
import type { ComponentPropsWithRef, JSX } from 'react'
import { cn } from './lib/cn'
import { stackedFill, stackedRing } from './lib/theme'
import type { Styled } from '@journ/nude/styled'

const Root: Styled<typeof Nude.Root> = ({ className, ...props }) => (
	<Nude.Root
		{...props}
		className={cn('grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-current/10', className)}
	/>
)

const Image = ({
	className,
	alt,
	...props
}: ComponentPropsWithRef<typeof Nude.Image> & { alt: string }): JSX.Element => (
	<Nude.Image alt={alt} {...props} className={cn('size-full object-cover', className)} />
)

const Fallback: Styled<typeof Nude.Fallback> = ({ className, ...props }) => (
	<Nude.Fallback {...props} className={cn('text-xs font-medium uppercase', className)} />
)

const Group: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Group
		{...props}
		className={cn(
			'flex items-center [&>*+*]:-ml-2.5 [&>*]:bg-linear-to-b [&>*]:from-current/10 [&>*]:to-current/10',
			stackedFill,
			stackedRing,
			className,
		)}
	/>
)

export { Root, Image, Fallback, Group }
