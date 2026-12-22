'use client'

import type { Styled } from '@journ/nude/styled'
import * as Nude from '@journ/ok-computer/subagent-parts'
import { cn } from '../lib/cn'
import { lineTrigger } from './lib/line-parts'
import { styledContent, styledRoot, type ContentPart, type TriggerPart } from './lib/shell'

const Root: typeof Nude.Root = styledRoot(Nude.Root)
const Trigger: TriggerPart = lineTrigger(Nude.Trigger, () => ({ status: Nude.useSubagent().state.status }))
const Content: ContentPart = styledContent(Nude.Content)

const Task: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Task {...props} className={cn('text-sm/6 opacity-70', className)} />
)

const Result: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Result {...props} className={cn('text-sm/6', className)} />
)

export { Content, Result, Root, Task, Trigger }
