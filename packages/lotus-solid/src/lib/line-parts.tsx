import type { TraceStatus } from '@journ/ok-computer-solid/trace'
import type { ComponentProps, JSX, ValidComponent } from '@solidjs/web'
import { omit, Show, type Component } from 'solid-js'
import { Trace } from '../trace.jsx'
import { traceLine } from './ai-classes.js'
import { cn } from './cn.js'

const displayTitle = 'font-journ-display text-lg/6 font-semibold tracking-wide uppercase'
const codeTitle = 'font-mono text-sm/6'
import { styledTrigger } from './trace-parts.jsx'

type LineFacts = {
	status: () => TraceStatus | undefined
	title?: () => JSX.Element
	description?: () => JSX.Element
	/** Titles that hold code keep their case and use monospace. */
	code?: boolean
}

const LineBody = (props: { facts: LineFacts; titleClass?: string; children?: JSX.Element }): JSX.Element => (
	<>
		<Trace.Mark />
		<Trace.Title class={props.titleClass}>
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
					<LineBody facts={facts} titleClass={facts.code ? codeTitle : displayTitle}>
						{own.children}
					</LineBody>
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
