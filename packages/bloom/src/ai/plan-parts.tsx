'use client'

import type { Styled } from '@journ/nude/styled'
import * as Nude from '@journ/ok-computer/plan-parts'
import { cn } from '../lib/cn'
import { traceLine } from './lib/classes'
import { LineBody, lineTrigger } from './lib/line-parts'
import { styledContent, styledRoot, type ContentPart, type TriggerPart } from './lib/shell'

const Root: typeof Nude.Root = styledRoot(Nude.Root)
const Trigger: TriggerPart = lineTrigger(Nude.Trigger, () => {
	const { status, done, total } = Nude.usePlan().state
	return { status, description: `${done} of ${total}` }
})
const Content: ContentPart = styledContent(Nude.Content)

const Description: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Description {...props} className={cn('text-sm/6 opacity-60', className)} />
)

const Step: typeof Nude.Step = ({ className, children, ...props }) => (
	<Nude.Step {...props} className={cn(traceLine, className)}>
		<LineBody title={children ?? props.step.title} />
	</Nude.Step>
)

export { Content, Description, Root, Step, Trigger }
