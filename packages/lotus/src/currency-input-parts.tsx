'use client'

import * as Nude from '@journ/nude/currency-input-parts'
import { input } from './input'
import { cn } from './lib/cn'

const Root: typeof Nude.Root = Nude.Root

const Field: Styled<typeof Nude.Field> = ({ className, ...props }) => (
	<Nude.Field {...props} className={input(cn('tabular-nums', className))} />
)

export { Root, Field }
export type { RootProps } from '@journ/nude/currency-input-parts'
import type { Styled } from '@journ/nude/styled'
