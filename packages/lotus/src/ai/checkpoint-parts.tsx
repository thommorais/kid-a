'use client'

import type { Styled } from '@journ/nude/styled'
import * as Nude from '@journ/ok-computer/checkpoint-parts'
import { button } from '../button'
import { cn } from '../lib/cn'
import { faintBorder } from '../lib/theme'
import { labelledButton } from './lib/labelled-button'

const Root: typeof Nude.Root = ({ className, ...props }) => (
	<Nude.Root {...props} className={cn('flex min-w-0 items-center gap-3 border-t pt-2', faintBorder, className)} />
)

const Label: Styled<'span'> = ({ className, ...props }) => (
	<Nude.Label {...props} className={cn('min-w-0 flex-1 truncate font-mono text-xs/5 opacity-70', className)} />
)

const Restore: typeof Nude.Restore = labelledButton(Nude.Restore, button({ tone: 'ghost' }), 'Restore')

export { Label, Restore, Root }
