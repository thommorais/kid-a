'use client'

import * as Nude from '@journ/nude/date-input-parts'
import type { ComponentPropsWithRef } from 'react'
import { input } from './input'

const Root = Nude.Root

const Field = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Field>) => (
	<Nude.Field {...props} className={input(className)} />
)

export { Root, Field }
