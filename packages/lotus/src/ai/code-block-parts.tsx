'use client'

import type { Styled } from '@journ/nude/styled'
import * as Nude from '@journ/ok-computer/code-block-parts'
import { cn } from '../lib/cn'
import { faintBorder } from '../lib/theme'
import { TouchTarget } from '../touch-target'
import { codeFrame, smallAction } from './lib/classes'

const copyLabels: Record<Nude.CopyStatus, string> = { idle: 'Copy', copied: 'Copied', failed: 'Copy failed' }
const CopyLabel = (): string => copyLabels[Nude.useCopyButton().state.status]

const CopyButton: typeof Nude.CopyButton = ({ className, children, ...props }) => (
	<Nude.CopyButton {...props} className={cn(smallAction, className)}>
		<TouchTarget>{children ?? <CopyLabel />}</TouchTarget>
	</Nude.CopyButton>
)

const Root: typeof Nude.Root = ({ className, ...props }) => (
	<Nude.Root {...props} className={cn(codeFrame, className)} />
)

const Header: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Header
		{...props}
		className={cn('flex items-center justify-between gap-2 border-b py-1 pr-1 pl-3', faintBorder, className)}
	/>
)

const Language: Styled<'span'> = ({ className, ...props }) => (
	<Nude.Language {...props} className={cn('font-mono text-xs/5 opacity-70', className)} />
)

const Copy: typeof Nude.Copy = ({ className, children, ...props }) => (
	<Nude.Copy {...props} className={cn(smallAction, className)}>
		<TouchTarget>{children ?? <CopyLabel />}</TouchTarget>
	</Nude.Copy>
)

const numbers =
	'[&_[data-slot=code-block-line-number]]:mr-4 [&_[data-slot=code-block-line-number]]:inline-block [&_[data-slot=code-block-line-number]]:w-6 [&_[data-slot=code-block-line-number]]:text-right [&_[data-slot=code-block-line-number]]:opacity-40 [&_[data-slot=code-block-line-number]]:select-none'

const Code: typeof Nude.Code = ({ className, ...props }) => (
	<Nude.Code
		{...props}
		className={cn('scrollbar-journ overflow-x-auto px-3 py-2 font-mono text-xs/5', numbers, className)}
	/>
)

export { Code, Copy, CopyButton, CopyLabel, Header, Language, Root }
