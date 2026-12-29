'use client'

import type { Styled } from '@journ/nude/styled'
import * as Nude from '@journ/ok-computer/inline-citation-parts'
import { cn } from '../lib/cn'
import { interactive } from '../lib/interactive'
import { labelTones } from '../lib/tones'
import * as Popover from '../popover-parts'
import { TouchTarget } from '../touch-target'

const Root: typeof Nude.Root = Nude.Root

const Trigger: typeof Nude.Trigger = ({ className, children, ...props }) => {
	const { name } = Nude.useInlineCitation().state
	return (
		<Nude.Trigger
			{...props}
			className={cn(
				interactive,
				'inline-flex items-center rounded-full px-2 align-baseline font-mono text-xs/5',
				labelTones.neutral,
				className,
			)}
		>
			<TouchTarget>{children ?? name}</TouchTarget>
		</Nude.Trigger>
	)
}

const Content: Styled<typeof Popover.Content> = ({ className, ...props }) => (
	<Popover.Content {...props} className={cn('flex w-64 flex-col gap-1 text-sm/6', className)} />
)

const Link: typeof Nude.Link = ({ className, ...props }) => (
	<Nude.Link {...props} className={cn('font-medium underline-offset-2 hover:underline', className)} />
)

const Description: Styled<'span'> = ({ className, ...props }) => (
	<Nude.Description {...props} className={cn('opacity-60', className)} />
)

export { Content, Description, Link, Root, Trigger }
