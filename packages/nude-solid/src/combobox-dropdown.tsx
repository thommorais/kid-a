import type { JSX } from '@solidjs/web'
import {
	Show,
	createContext,
	createEffect,
	createSignal,
	createUniqueId,
	omit,
	onCleanup,
	onSettled,
	untrack,
	useContext,
	type ParentProps,
} from 'solid-js'
import { Button, type ButtonProps } from './button.jsx'
import { createControllable } from './controllable.js'
import { composeEventHandlers } from './events.js'
import { part } from './part.jsx'
import { makeEventListener } from './lib/event-listener.js'
import { createDismissLayer } from './lib/dismiss.js'
import { createPresence } from './lib/presence.js'
import { mergeRefs } from './lib/refs.js'

type ComboboxDropdownContextValue = {
	state: {
		readonly value: string | null
		readonly open: boolean
		readonly query: string
		readonly activeId: string | null
		readonly matches: number
	}
	actions: {
		select: (value: string) => void
		setOpen: (open: boolean) => void
		search: (query: string) => void
		activate: (id: string | null) => void
		register: (key: string, value: string, keywords: readonly string[]) => () => void
		setTrigger: (element: HTMLButtonElement) => void
	}
	meta: { readonly id: string; readonly disabled: boolean; readonly trigger?: HTMLButtonElement }
}
type ComboboxDropdownProps = ParentProps<{
	value?: string | null
	defaultValue?: string | null
	onValueChange?: (value: string) => void
	open?: boolean
	defaultOpen?: boolean
	onOpenChange?: (open: boolean) => void
	disabled?: boolean
}>
const matches = (value: string, keywords: readonly string[], query: string) =>
	[value, ...keywords].some(text => text.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()))
const mountedContents = new WeakMap<ComboboxDropdownContextValue['actions'], number>()
const Context = createContext<ComboboxDropdownContextValue>()
const useCombobox = (): ComboboxDropdownContextValue => useContext(Context)
const Provider = (props: ParentProps<ComboboxDropdownContextValue>): JSX.Element => (
	<Context value={props}>{props.children}</Context>
)
const Root = (props: ComboboxDropdownProps): JSX.Element => {
	const id = createUniqueId()
	let trigger: HTMLButtonElement | undefined
	const [value, setValue] = createControllable<string | null>({
		value: () => props.value,
		defaultValue: () => props.defaultValue ?? null,
		onChange: next => {
			if (next !== null) props.onValueChange?.(next)
		},
	})
	const [open, setOpen] = createControllable({
		value: () => props.open,
		defaultValue: () => props.defaultOpen ?? false,
		onChange: next => props.onOpenChange?.(next),
	})
	const [query, search] = createSignal('')
	const [activeId, activate] = createSignal<string | null>(null)
	const [options, setOptions] = createSignal<Record<string, { value: string; keywords: readonly string[] }>>({})
	const changeOpen = (next: boolean) => {
		if (next && props.disabled) return
		setOpen(next)
		if (!next && !mountedContents.get(actions)) {
			search('')
			activate(null)
		}
	}
	const actions: ComboboxDropdownContextValue['actions'] = {
		select: next => {
			if (props.disabled) return
			setValue(next)
			changeOpen(false)
			trigger?.focus()
		},
		setOpen: changeOpen,
		search: next => {
			search(next)
			activate(null)
		},
		activate,
		register: (key, value, keywords) => {
			setOptions(current => ({ ...current, [key]: { value, keywords } }))
			return () => setOptions(current => Object.fromEntries(Object.entries(current).filter(([id]) => id !== key)))
		},
		setTrigger: element => {
			trigger = element
		},
	}
	return (
		<Provider
			state={{
				get value() {
					return value()
				},
				get open() {
					return open()
				},
				get query() {
					return query()
				},
				get activeId() {
					return activeId()
				},
				get matches() {
					return Object.values(options()).filter(option => matches(option.value, option.keywords, query())).length
				},
			}}
			actions={actions}
			meta={{
				id,
				get disabled() {
					return props.disabled ?? false
				},
				get trigger() {
					return trigger
				},
			}}
		>
			{props.children}
		</Provider>
	)
}
const Trigger = (props: ButtonProps): JSX.Element => {
	const context = useCombobox()
	return (
		<Button
			{...omit(props, 'onClick', 'ref')}
			ref={mergeRefs(props.ref, context.actions.setTrigger)}
			data-slot='combobox-dropdown-trigger'
			aria-haspopup='listbox'
			aria-expanded={context.state.open ? 'true' : 'false'}
			aria-controls={`${context.meta.id}-list`}
			disabled={context.meta.disabled || props.disabled}
			onClick={event => composeEventHandlers(props.onClick, () => context.actions.setOpen(!context.state.open))(event)}
		/>
	)
}
type ContentProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, 'onToggle'> & {
	onToggle?: JSX.EventHandler<HTMLDivElement, ToggleEvent>
}
const Content = (props: ContentProps): JSX.Element => {
	const context = useCombobox()
	let element: HTMLDivElement | undefined
	const [position, setPosition] = createSignal({ top: '0px', left: '0px', width: '0px' })
	const [side, setSide] = createSignal<'top' | 'bottom'>('bottom')
	const positionContent = () => {
		const rect = context.meta.trigger?.getBoundingClientRect()
		if (!rect || !element) return
		const width = Math.min(Math.max(rect.width, 224), window.innerWidth - 32)
		const left = Math.max(16, Math.min(rect.left, window.innerWidth - width - 16))
		const height = element.getBoundingClientRect().height
		const below = rect.bottom + 8 + height <= window.innerHeight - 16
		const top = below ? rect.bottom + 8 : Math.max(16, rect.top - height - 8)
		setSide(below ? 'bottom' : 'top')
		setPosition({ top: `${top}px`, left: `${left}px`, width: `${width}px` })
	}
	mountedContents.set(context.actions, (mountedContents.get(context.actions) ?? 0) + 1)
	onCleanup(() => {
		mountedContents.set(context.actions, (mountedContents.get(context.actions) ?? 1) - 1)
		if (!untrack(() => context.state.open)) context.actions.search('')
	})
	const presence = createPresence({
		open: () => context.state.open,
		element: () => element,
		returnFocus: () => context.meta.trigger,
		onExited: () => context.actions.search(''),
	})
	createDismissLayer({
		open: () => context.state.open,
		present: presence.present,
		exiting: presence.exiting,
		element: () => element,
		anchor: () => context.meta.trigger,
		onDismiss: () => context.actions.setOpen(false),
	})
	createEffect(
		() => ({ open: context.state.open, present: presence.present() }),
		state => {
			if (!element?.isConnected) return
			if (state.open) {
				if (!element.matches(':popover-open')) element.showPopover()
				positionContent()
				element.querySelector<HTMLInputElement>('[role=combobox]')?.focus()
			} else if (!state.present && element.matches(':popover-open')) element.hidePopover()
		},
	)
	onSettled(() => {
		const update = () => {
			if (context.state.open) positionContent()
		}
		const stopResize = makeEventListener(window, 'resize', update)
		const stopScroll = makeEventListener(document, 'scroll', update, { capture: true })
		return () => {
			stopResize()
			stopScroll()
		}
	})
	return (
		<div
			{...omit(props, 'ref', 'onToggle', 'style')}
			ref={mergeRefs(props.ref, next => {
				element = next
			})}
			data-slot='combobox-dropdown-content'
			data-state={presence.state()}
			inert={props.inert || presence.exiting()}
			data-starting-style={presence.starting() ? '' : undefined}
			data-ending-style={presence.exiting() ? '' : undefined}
			data-side={side()}
			popover='manual'
			style={
				typeof props.style === 'string'
					? `position:fixed;margin:0;inset:auto;top:${position().top};left:${position().left};width:${position().width};${props.style}`
					: { position: 'fixed', margin: '0', inset: 'auto', ...position(), ...props.style }
			}
			onToggle={event => props.onToggle?.(event)}
		/>
	)
}
type InputProps = Omit<JSX.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onInput' | 'onKeyDown'> & {
	onInput?: JSX.EventHandler<HTMLInputElement, InputEvent>
	onKeyDown?: JSX.EventHandler<HTMLInputElement, KeyboardEvent>
}
const Input = (props: InputProps): JSX.Element => {
	const context = useCombobox()
	return (
		<input
			{...omit(props, 'onInput', 'onKeyDown')}
			data-slot='combobox-dropdown-input'
			role='combobox'
			autocomplete='off'
			aria-autocomplete='list'
			aria-expanded={context.state.open ? 'true' : 'false'}
			aria-controls={`${context.meta.id}-list`}
			aria-activedescendant={context.state.activeId ?? undefined}
			value={context.state.query}
			disabled={context.meta.disabled || props.disabled}
			onInput={event =>
				composeEventHandlers(props.onInput, () => context.actions.search(event.currentTarget.value))(event)
			}
			onKeyDown={event =>
				composeEventHandlers(props.onKeyDown, () => {
					if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return
					const list = document.getElementById(`${context.meta.id}-list`)
					const items = Array.from(
						list?.querySelectorAll<HTMLButtonElement>('[role=option]:not(:disabled)') ?? [],
					).filter(item => item.closest('[role=listbox]') === list)
					if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
						event.preventDefault()
						if (!items.length) return
						const index = items.findIndex(item => item.id === context.state.activeId)
						const next =
							event.key === 'Home'
								? 0
								: event.key === 'End'
									? items.length - 1
									: index < 0
										? event.key === 'ArrowUp'
											? items.length - 1
											: 0
										: (index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length
						context.actions.activate(items[next]!.id)
						items[next]?.scrollIntoView?.({ block: 'nearest' })
					}
					if (event.key === 'Enter') {
						event.preventDefault()
						;(items.find(item => item.id === context.state.activeId) ?? items[0])?.click()
					}
					if (event.key === 'Escape') {
						event.preventDefault()
						context.actions.setOpen(false)
						context.meta.trigger?.focus()
					}
				})(event)
			}
		/>
	)
}
const List = (props: JSX.HTMLAttributes<HTMLDivElement>): JSX.Element => {
	const context = useCombobox()
	return <div {...props} data-slot='combobox-dropdown-list' id={`${context.meta.id}-list`} role='listbox' />
}
type ItemProps = ButtonProps & { value: string; keywords?: readonly string[] }
const Item = (props: ItemProps): JSX.Element => {
	const context = useCombobox()
	const id = createUniqueId()
	createEffect(
		() => ({ value: props.value, keywords: props.keywords ?? [] }),
		option => context.actions.register(id, option.value, option.keywords),
	)
	return (
		<Show when={matches(props.value, props.keywords ?? [], context.state.query)}>
			<Button
				{...omit(props, 'value', 'keywords', 'onClick')}
				data-slot='combobox-dropdown-item'
				id={id}
				role='option'
				tabindex={-1}
				aria-selected={context.state.value === props.value ? 'true' : 'false'}
				data-highlighted={context.state.activeId === id || undefined}
				data-checked={context.state.value === props.value || undefined}
				disabled={context.meta.disabled || props.disabled}
				onPointerMove={() => context.actions.activate(id)}
				onClick={event => composeEventHandlers(props.onClick, () => context.actions.select(props.value))(event)}
			/>
		</Show>
	)
}
const Create = (props: ButtonProps & { onCreate: (value: string) => void }): JSX.Element => {
	const context = useCombobox()
	const id = createUniqueId()
	return (
		<Show when={context.state.query.trim() && context.state.matches === 0}>
			<Button
				{...omit(props, 'onCreate', 'onClick')}
				data-slot='combobox-dropdown-create'
				id={id}
				role='option'
				tabindex={-1}
				aria-selected='false'
				data-highlighted={context.state.activeId === id || undefined}
				disabled={context.meta.disabled || props.disabled}
				onPointerMove={() => context.actions.activate(id)}
				onClick={event =>
					composeEventHandlers(props.onClick, () => {
						const value = context.state.query.trim()
						props.onCreate(value)
						context.actions.select(value)
					})(event)
				}
			/>
		</Show>
	)
}
const Value = (props: JSX.HTMLAttributes<HTMLSpanElement> & { placeholder?: JSX.Element }): JSX.Element => {
	const context = useCombobox()
	return (
		<span
			{...omit(props, 'placeholder')}
			data-slot='combobox-dropdown-value'
			data-placeholder={context.state.value === null || undefined}
		>
			{props.children ?? context.state.value ?? props.placeholder}
		</span>
	)
}
const Empty = (props: JSX.HTMLAttributes<HTMLDivElement>): JSX.Element => {
	const context = useCombobox()
	return (
		<Show when={context.state.matches === 0}>
			<div {...props} data-slot='combobox-dropdown-empty' role='status' />
		</Show>
	)
}
const Frame = part('div', 'combobox-dropdown')
const Group = part('div', 'combobox-dropdown-group', { role: 'group' })
const ComboboxDropdown = { Root, Provider, Trigger, Content, Frame, Input, List, Group, Item, Create, Value, Empty }
export { ComboboxDropdown, useCombobox }
export type { ComboboxDropdownProps, ComboboxDropdownContextValue, ItemProps as ComboboxDropdownItemProps }
