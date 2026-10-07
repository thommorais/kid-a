'use client'

import * as Nude from '@journ/nude/date-input-parts'
import { input } from './input'
import type { Styled } from '@journ/nude/styled'

const Root: typeof Nude.Root = Nude.Root

const Field: Styled<typeof Nude.Field> = ({ className, ...props }) => (
	<Nude.Field {...props} className={input(className)} />
)

export { Root, Field }
