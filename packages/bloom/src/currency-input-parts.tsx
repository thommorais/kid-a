'use client'

import * as Nude from '@journ/nude/currency-input-parts'
import type { ComponentPropsWithRef } from 'react'
import { input } from './input'
import { cn } from './lib/cn'

const Root = Nude.Root

const Field = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Field>) => (
	<Nude.Field {...props} className={input(cn('tabular-nums', className))} />
)

export { Root, Field }
export type { RootProps } from '@journ/nude/currency-input-parts'
