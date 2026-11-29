import type { JSX } from '@solidjs/web'
import { createContext, omit, useContext, type ParentProps } from 'solid-js'
import { Button, type ButtonProps } from './button.jsx'
import { createControllable } from './controllable.js'
import { composeEventHandlers } from './events.js'

type ChatDemoRailContextValue = {
	state: { readonly value: string | null }
	actions: { select: (value: string) => void }
	meta: { readonly orientation: 'horizontal' | 'vertical'; readonly dir: 'ltr' | 'rtl'; readonly disabled: boolean }
}
type ChatDemoRailProps = ParentProps<{
	value?: string | null
	defaultValue?: string | null
	onValueChange?: (value: string | null) => void
	orientation?: 'horizontal' | 'vertical'
	dir?: 'ltr' | 'rtl'
	disabled?: boolean
}>
const Context = createContext<ChatDemoRailContextValue>()
const useChatDemoRail = (): ChatDemoRailContextValue => useContext(Context)
const Provider = (props: ParentProps<ChatDemoRailContextValue>): JSX.Element => (
	<Context value={props}>{props.children}</Context>
)
const Root = (props: ChatDemoRailProps): JSX.Element => {
	const [value, select] = createControllable<string | null>({
		value: () => props.value,
		defaultValue: () => props.defaultValue ?? null,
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
				get orientation() {
					return props.orientation ?? 'horizontal'
				},
				get dir() {
					return props.dir ?? 'ltr'
				},
				get disabled() {
					return props.disabled ?? false
				},
			}}
		>
			{props.children}
		</Provider>
	)
}
type FrameProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, 'onKeyDown'> & {
	onKeyDown?: JSX.EventHandler<HTMLDivElement, KeyboardEvent>
}
const Frame = (props: FrameProps): JSX.Element => {
	const context = useChatDemoRail()
	return (
		<div
			{...omit(props, 'onKeyDown')}
			data-slot='chat-demo-rail'
			role='radiogroup'
			aria-orientation={context.meta.orientation}
			aria-disabled={context.meta.disabled ? 'true' : undefined}
			data-orientation={context.meta.orientation}
			dir={context.meta.dir}
			onKeyDown={event =>
				composeEventHandlers(props.onKeyDown, () => {
					if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return
					const forward =
						context.meta.orientation === 'vertical'
							? 'ArrowDown'
							: context.meta.dir === 'rtl'
								? 'ArrowLeft'
								: 'ArrowRight'
					const backward =
						context.meta.orientation === 'vertical'
							? 'ArrowUp'
							: context.meta.dir === 'rtl'
								? 'ArrowRight'
								: 'ArrowLeft'
					if (![forward, backward, 'Home', 'End'].includes(event.key)) return
					const items = Array.from(
						event.currentTarget.querySelectorAll<HTMLButtonElement>('[role=radio]:not(:disabled)'),
					).filter(item => item.closest('[role=radiogroup]') === event.currentTarget)
					const index = items.findIndex(item => item === event.target)
					if (index < 0 || !items.length) return
					const next =
						event.key === 'Home'
							? 0
							: event.key === 'End'
								? items.length - 1
								: (index + (event.key === forward ? 1 : -1) + items.length) % items.length
					event.preventDefault()
					items[next]?.focus()
					items[next]?.click()
				})(event)
			}
		/>
	)
}
const Item = (props: ButtonProps & { value: string }): JSX.Element => {
	const context = useChatDemoRail()
	return (
		<Button
			{...omit(props, 'value', 'onClick')}
			data-slot='chat-demo-rail-item'
			role='radio'
			tabindex={context.state.value === null || context.state.value === props.value ? 0 : -1}
			aria-checked={context.state.value === props.value ? 'true' : 'false'}
			data-state={context.state.value === props.value ? 'on' : 'off'}
			disabled={context.meta.disabled || props.disabled}
			onClick={event => composeEventHandlers(props.onClick, () => context.actions.select(props.value))(event)}
		/>
	)
}
const ChatDemoRail = { Root, Provider, Frame, Item }
export { ChatDemoRail, useChatDemoRail }
export type { ChatDemoRailProps, ChatDemoRailContextValue }
