'use client'

import * as Nude from '@journ/nude/file-dropzone-parts'
import type { JSX } from 'react'
import { cn } from './lib/cn'
import { iconTile } from './lib/icon-tile'
import { mutedText } from './lib/text-styles'

const matchesAccept: typeof Nude.matchesAccept = Nude.matchesAccept
const sortFiles: typeof Nude.sortFiles = Nude.sortFiles

/** A drop target that is also a button: click or press Enter to open the file picker. */
const Root = ({ className, ...props }: Nude.RootProps): JSX.Element => (
	<Nude.Root
		{...props}
		className={cn(
			'flex cursor-default flex-col items-center gap-2 rounded-journ border-2 border-dashed border-current/25 p-8 text-center outline-none transition-colors',
			'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-journ-sky',
			'data-dragging:border-journ-sky data-dragging:bg-journ-sky/15 data-disabled:pointer-events-none data-disabled:opacity-50',
			className,
		)}
	/>
)

const Icon: Styled<'span'> = ({ className, ...props }) => (
	<Nude.Icon aria-hidden {...props} className={iconTile({ size: 'md', tone: 'soft', class: className })} />
)

const Title: Styled<'p'> = ({ className, ...props }) => (
	<Nude.Title {...props} className={cn('text-sm/6 font-medium', className)} />
)

const Description: Styled<'p'> = ({ className, ...props }) => (
	<Nude.Description {...props} className={cn(mutedText, className)} />
)

export type { FileRejection, RejectionReason } from '@journ/nude/file-dropzone-parts'
import type { Styled } from '@journ/nude/styled'
export { Description, Icon, matchesAccept, Root, sortFiles, Title }
