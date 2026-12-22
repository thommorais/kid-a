'use client'

import type { Styled } from '@journ/nude/styled'
import * as Nude from '@journ/ok-computer/model-selector-parts'
import { cn } from '../lib/cn'
import { fieldRing } from '../lib/text-styles'
import { control } from '../lib/theme'

const Root: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Root {...props} className={cn('flex flex-wrap items-center gap-2', className)} />
)

const Select: typeof Nude.Select = ({ className, ...props }) => (
	<Nude.Select {...props} className={cn('rounded-bloom py-1 pr-6 pl-2 text-sm/6', control, fieldRing, className)} />
)

export { Root, Select }
