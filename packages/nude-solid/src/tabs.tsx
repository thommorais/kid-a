import type { JSX } from '@solidjs/web'
import { createContext, createUniqueId, omit, useContext, type ParentProps } from 'solid-js'
import { Button, type ButtonProps } from './button.jsx'
import { createControllable } from './controllable.js'
import { composeEventHandlers } from './events.js'

type TabsContextValue = {
	state: { readonly value: string }
	actions: { select: (value: string) => void }
	meta: {
		readonly id: string
		readonly orientation: 'horizontal' | 'vertical'
		readonly activationMode: 'automatic' | 'manual'
		readonly dir: 'ltr' | 'rtl'
	}
}

const Context = createContext<TabsContextValue>()
const useTabs = (): TabsContextValue => useContext(Context)
const Provider = (props: ParentProps<TabsContextValue>): JSX.Element => (
	<Context value={props}>{props.children}</Context>
)

type TabsProps = ParentProps<{
	value?: string
	defaultValue: string
	onValueChange?: (value: string) => void
	orientation?: 'horizontal' | 'vertical'
	activationMode?: 'automatic' | 'manual'
	dir?: 'ltr' | 'rtl'
}>

const Root = (props: TabsProps): JSX.Element => {
	const id = createUniqueId()
	const [value, select] = createControllable({
		value: () => props.value,
		defaultValue: () => props.defaultValue,
		onChange: next => props.onValueChange?.(next),
	})
	return (
		<Provider
			state={{
				get value() {
					return value()
				},
			}}
			actions={{ select }}
			meta={{
				id,
				get orientation() {
					return props.orientation ?? 'horizontal'
				},
				get activationMode() {
					return props.activationMode ?? 'automatic'
				},
				get dir() {
					return props.dir ?? 'ltr'
				},
			}}
		>
			{props.children}
		</Provider>
	)
}

type ListProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, 'onKeyDown'> & {
	onKeyDown?: JSX.EventHandler<HTMLDivElement, KeyboardEvent>
}

const List = (props: ListProps): JSX.Element => {
	const context = useTabs()
	return (
		<div
			{...omit(props, 'onKeyDown')}
			data-slot='tabs-list'
			role='tablist'
			aria-orientation={context.meta.orientation}
			dir={context.meta.dir}
			onKeyDown={event =>
				composeEventHandlers(props.onKeyDown, () => {
					if (event.altKey || event.ctrlKey || event.metaKey) return
					const vertical = context.meta.orientation === 'vertical'
					const forward = vertical ? 'ArrowDown' : context.meta.dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
					const backward = vertical ? 'ArrowUp' : context.meta.dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft'
					if (![forward, backward, 'Home', 'End'].includes(event.key)) return
					const tabs = Array.from(
						event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)'),
					).filter(tab => tab.closest('[role="tablist"]') === event.currentTarget)
					const index = tabs.findIndex(tab => tab === event.target)
					if (index < 0 || tabs.length === 0) return
					const next =
						event.key === 'Home'
							? 0
							: event.key === 'End'
								? tabs.length - 1
								: (index + (event.key === forward ? 1 : -1) + tabs.length) % tabs.length
					event.preventDefault()
					tabs[next]?.focus()
					if (context.meta.activationMode === 'automatic') tabs[next]?.click()
				})(event)
			}
		/>
	)
}

type TriggerProps = ButtonProps & { value: string }

const Trigger = (props: TriggerProps): JSX.Element => {
	const context = useTabs()
	return (
		<Button
			{...omit(props, 'value', 'onClick')}
			data-slot='tabs-trigger'
			role='tab'
			id={`${context.meta.id}-tab-${encodeURIComponent(props.value)}`}
			aria-controls={`${context.meta.id}-panel-${encodeURIComponent(props.value)}`}
			aria-selected={context.state.value === props.value ? 'true' : 'false'}
			tabindex={context.state.value === props.value ? 0 : -1}
			data-state={context.state.value === props.value ? 'active' : 'inactive'}
			onClick={event => composeEventHandlers(props.onClick, () => context.actions.select(props.value))(event)}
		/>
	)
}

type ContentProps = JSX.HTMLAttributes<HTMLDivElement> & { value: string }

const Content = (props: ContentProps): JSX.Element => {
	const context = useTabs()
	return (
		<div
			{...omit(props, 'value')}
			data-slot='tabs-content'
			role='tabpanel'
			tabindex={0}
			id={`${context.meta.id}-panel-${encodeURIComponent(props.value)}`}
			aria-labelledby={`${context.meta.id}-tab-${encodeURIComponent(props.value)}`}
			data-state={context.state.value === props.value ? 'active' : 'inactive'}
			hidden={context.state.value !== props.value}
		/>
	)
}

const Tabs = { Root, Provider, List, Trigger, Content }

export { Tabs, useTabs }
export type { TabsContextValue, TabsProps, TriggerProps as TabsTriggerProps, ContentProps as TabsContentProps }
