'use client'

import type { Styled } from '@journ/nude/styled'
import * as Nude from '@journ/ok-computer/reasoning-parts'
import type { JSX } from 'react'
import { cn } from '../lib/cn'
import * as Trace from './trace-parts'

const Root: typeof Nude.Root = ({ className, ...props }) => (
	<Nude.Root {...props} className={cn('flex min-w-0 flex-col gap-1', className)} />
)

const Label = (): JSX.Element => {
	const { streaming, duration } = Nude.useReasoning().state
	return (
		<Trace.Line status={streaming ? 'running' : 'done'}>
			<Trace.Mark />
			<Trace.Title>{streaming ? 'Thinking' : 'Thought'}</Trace.Title>
			{duration !== undefined && <Trace.Description>{duration}s</Trace.Description>}
		</Trace.Line>
	)
}

const Trigger: Styled<typeof Nude.Trigger> = ({ children, ...props }) => {
	const { streaming } = Nude.useReasoning().state
	return (
		<Trace.Trigger data-streaming={streaming ? '' : undefined} {...props}>
			{children ?? <Label />}
		</Trace.Trigger>
	)
}

const Content: Styled<typeof Nude.Content> = ({ className, ...props }) => {
	const { streaming } = Nude.useReasoning().state
	return (
		<Trace.Content
			data-streaming={streaming ? '' : undefined}
			{...props}
			className={cn('text-sm/6 whitespace-pre-wrap opacity-70', className)}
		/>
	)
}

export { Content, Label, Root, Trigger }
