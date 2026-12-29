import type { TraceStatus } from '@journ/ok-computer-solid/trace'
import type { ComponentProps, JSX, ValidComponent } from '@solidjs/web'
import { omit, Show, type Component } from 'solid-js'
import { Trace } from '../trace.jsx'
import { traceLine } from './ai-classes.js'
import { cn } from './cn.js'
import { styledTrigger } from './trace-parts.jsx'

type LineFacts = {
	status: () => TraceStatus | undefined
	title?: () => JSX.Element
	description?: () => JSX.Element
}

const LineBody = (props: { facts: LineFacts; children?: JSX.Element }): JSX.Element => (
	<>
		<Trace.Mark />
		<Trace.Title>
			<Show when={props.children} fallback={props.facts.title?.()}>
				{props.children}
			</Show>
		</Trace.Title>
		<Show when={props.facts.description?.()}>{text => <Trace.Description>{text()}</Trace.Description>}</Show>
	</>
)

const lineTrigger = <T extends ValidComponent>(Trigger: T, useFacts: () => LineFacts) => {
	const Shell = styledTrigger(Trigger) as unknown as Component<Record<string, unknown>>
	return (props: ComponentProps<T>): JSX.Element => {
		const facts = useFacts()
		const own = props as { children?: JSX.Element }
		return (
			<Shell {...omit(props as Record<string, unknown>, 'children')}>
				<Trace.Line status={facts.status()}>
					<LineBody facts={facts}>{own.children}</LineBody>
				</Trace.Line>
			</Shell>
		)
	}
}

const lineItem = <T extends ValidComponent>(Line: T, title: (props: ComponentProps<T>) => JSX.Element) => {
	const Primitive = Line as unknown as Component<Record<string, unknown>>
	return (props: ComponentProps<T>): JSX.Element => {
		const own = props as { class?: JSX.ClassValue; children?: JSX.Element }
		return (
			<Primitive {...omit(props as Record<string, unknown>, 'class', 'children')} class={cn(traceLine, own.class)}>
				<LineBody facts={{ status: () => undefined, title: () => title(props) }}>{own.children}</LineBody>
			</Primitive>
		)
	}
}

export { lineItem, lineTrigger }
export type { LineFacts }
