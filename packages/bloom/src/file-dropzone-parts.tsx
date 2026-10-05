'use client'

import * as Nude from '@journ/nude/file-dropzone-parts'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { iconTile } from './lib/icon-tile'
import { mutedText } from './lib/text-styles'

const { matchesAccept, sortFiles } = Nude

/** A drop target that is also a button: click or press Enter to open the file picker. */
const Root = ({ className, ...props }: Nude.RootProps) => (
	<Nude.Root
		{...props}
		className={cn(
			'flex cursor-default flex-col items-center gap-2 rounded-bloom border-2 border-dashed border-current/25 p-8 text-center outline-none transition-colors',
			'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bloom-sky',
			'data-dragging:border-bloom-sky data-dragging:bg-bloom-sky/15 data-disabled:pointer-events-none data-disabled:opacity-50',
			className,
		)}
	/>
)

const Icon = ({ className, ...props }: ComponentPropsWithRef<'span'>) => (
	<Nude.Icon aria-hidden {...props} className={iconTile({ size: 'md', tone: 'soft', class: className })} />
)

const Title = ({ className, ...props }: ComponentPropsWithRef<'p'>) => (
	<Nude.Title {...props} className={cn('text-sm/6 font-medium', className)} />
)

const Description = ({ className, ...props }: ComponentPropsWithRef<'p'>) => (
	<Nude.Description {...props} className={cn(mutedText, className)} />
)

export type { FileRejection, RejectionReason } from '@journ/nude/file-dropzone-parts'
export { Description, Icon, matchesAccept, Root, sortFiles, Title }
