'use client'

import * as Nude from '@journ/nude/avatar-parts'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'

const Root = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Root>) => (
	<Nude.Root
		{...props}
		className={cn(
			'grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-journ-yellow text-journ-ink',
			className,
		)}
	/>
)

const Image = ({ className, alt, ...props }: ComponentPropsWithRef<typeof Nude.Image> & { alt: string }) => (
	<Nude.Image alt={alt} {...props} className={cn('size-full object-cover', className)} />
)

const Fallback = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Fallback>) => (
	<Nude.Fallback {...props} className={cn('text-sm font-semibold uppercase', className)} />
)

export { Root, Image, Fallback }
