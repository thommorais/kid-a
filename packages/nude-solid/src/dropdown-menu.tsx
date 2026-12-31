import type { JSX } from '@solidjs/web'
import {
	Show,
	createContext,
	createSignal,
	createUniqueId,
	omit,
	untrack,
	useContext,
	type Accessor,
	type ParentProps,
} from 'solid-js'
import { Button, type ButtonProps } from './button.jsx'
import { createControllable } from './controllable.js'
import { composeEventHandlers } from './events.js'
import { createAnchored, type AnchoredOptions } from './lib/anchored.js'
import { mergeRefs } from './lib/refs.js'
import { moveFocus, typeahead } from '@journ/fitter-happier/roving'
import { part } from './part.jsx'

type Edge = 'first' | 'last'

type DropdownMenuContextValue = {
	state: { readonly open: boolean }
	actions: {
		setOpen: (open: boolean) => void
		openAt: (edge: Edge) => void
		close: () => void
		setTrigger: (element: HTMLElement) => void
	}
	meta: {
		readonly id: string
		readonly dir: 'ltr' | 'rtl'
		readonly loop: boolean
		readonly entry: Edge
		readonly trigger: Accessor<HTMLElement | undefined>
	}
}

const Context = createContext<DropdownMenuContextValue>()
const useDropdownMenu = (): DropdownMenuContextValue => useContext(Context)
const Provider = (props: ParentProps<DropdownMenuContextValue>): JSX.Element => (
	<Context value={props}>{props.children}</Context>
)

type DropdownMenuProps = ParentProps<{
	open?: boolean
	defaultOpen?: boolean
	onOpenChange?: (open: boolean) => void
	dir?: 'ltr' | 'rtl'
	loop?: boolean
}>

const Root = (props: DropdownMenuProps): JSX.Element => {
	const id = createUniqueId()
	const [trigger, setTrigger] = createSignal<HTMLElement>()
	const [entry, setEntry] = createSignal<Edge>('first')
	const [open, setOpen] = createControllable({
		value: () => props.open,
		defaultValue: () => props.defaultOpen ?? false,
		onChange: next => props.onOpenChange?.(next),
	})
	return (
		<Provider
			state={{
				get open() {
					return open()
				},
			}}
			actions={{
				setOpen: next => {
					setEntry('first')
					setOpen(next)
				},
				openAt: edge => {
					setEntry(edge)
					setOpen(true)
				},
				close: () => {
					setOpen(false)
					trigger()?.focus()
				},
				setTrigger: element => setTrigger(() => element),
			}}
			meta={{
				id,
				get dir() {
					return props.dir ?? 'ltr'
				},
				get loop() {
					return props.loop ?? false
				},
				get entry() {
					return entry()
				},
				trigger,
			}}
		>
			{props.children}
		</Provider>
	)
}

type TriggerProps<E extends HTMLElement> = {
	ref: (element: E) => void
	id: string
	'aria-haspopup': 'menu'
	'aria-controls': string
	readonly 'aria-expanded': 'true' | 'false'
	readonly 'data-state': 'open' | 'closed'
	onClick: (event: MouseEvent) => void
	onKeyDown: (event: KeyboardEvent) => void
}

const useDropdownMenuTrigger = <E extends HTMLElement = HTMLElement>(): TriggerProps<E> => {
	const context = useDropdownMenu()
	return {
		ref: element => context.actions.setTrigger(element),
		id: `${context.meta.id}-trigger`,
		'aria-haspopup': 'menu',
		'aria-controls': context.meta.id,
		get 'aria-expanded'() {
			return context.state.open ? 'true' : 'false'
		},
		get 'data-state'() {
			return context.state.open ? 'open' : 'closed'
		},
		onClick: () => context.actions.setOpen(!context.state.open),
		onKeyDown: event => {
			if (event.key === 'ArrowDown') context.actions.openAt('first')
			else if (event.key === 'ArrowUp') context.actions.openAt('last')
			else return
			event.preventDefault()
		},
	}
}

const Trigger = (props: ButtonProps & { onKeyDown?: JSX.EventHandler<HTMLButtonElement, KeyboardEvent> }) => {
	const trigger = useDropdownMenuTrigger<HTMLButtonElement>()
	return (
		<Button
			{...omit(props, 'onClick', 'onKeyDown', 'ref')}
			ref={mergeRefs(props.ref, trigger.ref)}
			data-slot='dropdown-menu-trigger'
			id={trigger.id}
			aria-haspopup={trigger['aria-haspopup']}
			aria-controls={trigger['aria-controls']}
			aria-expanded={trigger['aria-expanded']}
			data-state={trigger['data-state']}
			onClick={event => composeEventHandlers(props.onClick, trigger.onClick)(event)}
			onKeyDown={event => composeEventHandlers(props.onKeyDown, trigger.onKeyDown)(event)}
		/>
	)
}

const items = (root: HTMLElement): HTMLElement[] => [...root.querySelectorAll<HTMLElement>('[data-menu-item]')]
const isDisabled = (item: HTMLElement) => item.getAttribute('aria-disabled') === 'true'
const labelOf = (item: HTMLElement) => item.dataset.textValue ?? item.textContent ?? ''

type DropdownMenuContentProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, 'style' | 'onKeyDown'> &
	AnchoredOptions & {
		style?: JSX.CSSProperties
		onKeyDown?: JSX.EventHandler<HTMLDivElement, KeyboardEvent>
	}

const TYPEAHEAD_RESET = 1000

const Content = (props: DropdownMenuContentProps): JSX.Element => {
	const context = useDropdownMenu()
	let element: HTMLElement | undefined
	let query = ''
	let queryTimer: ReturnType<typeof setTimeout> | undefined

	const focusAt = (index: number | undefined) => {
		if (!element || index === undefined) return
		items(element)[index]?.focus()
	}

	const anchored = createAnchored({
		open: () => context.state.open,
		anchor: context.meta.trigger,
		options: () => ({
			side: props.side,
			align: props.align,
			sideOffset: props.sideOffset,
			alignOffset: props.alignOffset,
			avoidCollisions: props.avoidCollisions,
			collisionPadding: props.collisionPadding,
		}),
		onOpened: root => {
			const list = items(root)
			const disabled = list.map(isDisabled)
			const entry = untrack(() => context.meta.entry)
			const index = moveFocus({ current: -1, key: entry === 'last' ? 'End' : 'Home', disabled })
			if (index === undefined || index < 0 || disabled[index]) root.focus({ preventScroll: true })
			else list[index]?.focus({ preventScroll: true })
		},
		onDismiss: () => context.actions.setOpen(false),
	})

	const onKeyDown = (event: KeyboardEvent) => {
		if (!element) return
		if (event.key === 'Tab') {
			event.preventDefault()
			context.actions.close()
			return
		}
		const list = items(element)
		const disabled = list.map(isDisabled)
		const current = list.indexOf(document.activeElement as HTMLElement)
		const next = moveFocus({
			current,
			key: event.key,
			disabled,
			orientation: 'vertical',
			loop: context.meta.loop,
		})
		if (next !== undefined) {
			event.preventDefault()
			focusAt(next)
			return
		}
		if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return
		if (event.key === ' ' && query === '') return
		clearTimeout(queryTimer)
		query += event.key
		queryTimer = setTimeout(() => {
			query = ''
		}, TYPEAHEAD_RESET)
		focusAt(typeahead({ labels: list.map(labelOf), disabled, query, current }))
	}

	return (
		<div
			{...omit(
				props,
				'ref',
				'style',
				'onKeyDown',
				'side',
				'align',
				'sideOffset',
				'alignOffset',
				'avoidCollisions',
				'collisionPadding',
			)}
			ref={mergeRefs(props.ref, anchored.ref, next => {
				element = next
			})}
			data-slot='dropdown-menu-content'
			id={context.meta.id}
			role='menu'
			aria-labelledby={`${context.meta.id}-trigger`}
			aria-orientation='vertical'
			dir={context.meta.dir}
			tabindex={-1}
			popover='manual'
			data-state={anchored.state()}
			inert={props.inert || anchored.exiting()}
			data-starting-style={anchored.starting() ? '' : undefined}
			data-ending-style={anchored.exiting() ? '' : undefined}
			data-side={anchored.placement().side}
			data-align={anchored.placement().align}
			style={{ ...anchored.style(), ...props.style }}
			onKeyDown={event => composeEventHandlers(props.onKeyDown, onKeyDown)(event)}
		/>
	)
}

type ItemProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, 'onSelect'> & {
	disabled?: boolean
	textValue?: string
	onSelect?: (event: Event) => void
}

const ITEM_PROPS = [
	'onSelect',
	'disabled',
	'textValue',
	'onClick',
	'onKeyDown',
	'onPointerMove',
	'onPointerLeave',
] as const

type ItemHandlerProps = Pick<ItemProps, 'disabled' | 'onSelect'> & {
	onClick?: unknown
	onKeyDown?: unknown
	onPointerMove?: unknown
	onPointerLeave?: unknown
}

const createItemHandlers = (
	props: ItemHandlerProps,
	role: 'menuitem' | 'menuitemradio',
	select: () => void,
	link = false,
) => {
	const context = useDropdownMenu()
	const choose = (target: HTMLElement) => {
		if (props.disabled) return
		select()
		const event = new CustomEvent('menu.select', { bubbles: true, cancelable: true })
		target.dispatchEvent(event)
		props.onSelect?.(event)
		if (!event.defaultPrevented) context.actions.close()
	}
	return {
		role,
		tabindex: -1,
		'data-menu-item': '',
		onClick: (event: MouseEvent & { currentTarget: HTMLElement }) => {
			const cancelledBefore = event.defaultPrevented
			;(props.onClick as ((event: MouseEvent) => void) | undefined)?.(event)
			if (props.disabled) {
				event.preventDefault()
				return
			}
			const cancelledByConsumer = !cancelledBefore && event.defaultPrevented
			if (link ? !cancelledByConsumer : !event.defaultPrevented) choose(event.currentTarget)
		},
		onKeyDown: (event: KeyboardEvent & { currentTarget: HTMLElement }) =>
			composeEventHandlers(props.onKeyDown as ((event: KeyboardEvent) => void) | undefined, () => {
				if (event.key !== 'Enter' && event.key !== ' ') return
				event.preventDefault()
				if (link && !props.disabled) event.currentTarget.click()
				else choose(event.currentTarget)
			})(event),
		onPointerMove: (event: PointerEvent & { currentTarget: HTMLElement }) =>
			composeEventHandlers(props.onPointerMove as ((event: PointerEvent) => void) | undefined, () => {
				if (!props.disabled && document.activeElement !== event.currentTarget)
					event.currentTarget.focus({ preventScroll: true })
			})(event),
		onPointerLeave: (event: PointerEvent & { currentTarget: HTMLElement }) =>
			composeEventHandlers(props.onPointerLeave as ((event: PointerEvent) => void) | undefined, () => {
				const content = event.currentTarget.closest<HTMLElement>('[role=menu]')
				if (document.activeElement === event.currentTarget) content?.focus({ preventScroll: true })
			})(event),
	}
}

const Item = (props: ItemProps): JSX.Element => {
	const handlers = createItemHandlers(props, 'menuitem', () => undefined)
	return (
		<div
			{...omit(props, ...ITEM_PROPS)}
			{...handlers}
			data-slot='dropdown-menu-item'
			data-text-value={props.textValue}
			aria-disabled={props.disabled ? 'true' : undefined}
			data-disabled={props.disabled ? '' : undefined}
		/>
	)
}

type RadioGroupContextValue = {
	state: { readonly value: string | undefined }
	actions: { select: (value: string) => void }
}

type LinkItemProps = Omit<JSX.AnchorHTMLAttributes<HTMLAnchorElement>, 'onSelect'> & {
	disabled?: boolean
	textValue?: string
	onSelect?: (event: Event) => void
}

const LinkItem = (props: LinkItemProps): JSX.Element => {
	const handlers = createItemHandlers(props, 'menuitem', () => undefined, true)
	return (
		<a
			{...omit(props, ...ITEM_PROPS)}
			{...handlers}
			data-slot='dropdown-menu-link-item'
			data-text-value={props.textValue}
			aria-disabled={props.disabled ? 'true' : undefined}
			data-disabled={props.disabled ? '' : undefined}
		/>
	)
}

const RadioContext = createContext<RadioGroupContextValue>()

type RadioGroupProps = JSX.HTMLAttributes<HTMLDivElement> & {
	value?: string
	defaultValue?: string
	onValueChange?: (value: string) => void
}

const RadioGroup = (props: RadioGroupProps): JSX.Element => {
	const [value, setValue] = createControllable<string | undefined>({
		value: () => props.value,
		defaultValue: () => props.defaultValue,
		onChange: next => {
			if (next !== undefined) props.onValueChange?.(next)
		},
	})
	return (
		<RadioContext
			value={{
				state: {
					get value() {
						return value()
					},
				},
				actions: { select: setValue },
			}}
		>
			<div
				{...omit(props, 'value', 'defaultValue', 'onValueChange')}
				data-slot='dropdown-menu-radio-group'
				role='group'
			/>
		</RadioContext>
	)
}

const IndicatorContext = createContext<{ readonly checked: boolean }>()

type RadioItemProps = ItemProps & { value: string }

const RadioItem = (props: RadioItemProps): JSX.Element => {
	const group = useContext(RadioContext)
	const checked = () => group?.state.value === props.value
	const handlers = createItemHandlers(props, 'menuitemradio', () => group?.actions.select(props.value))
	return (
		<IndicatorContext
			value={{
				get checked() {
					return checked()
				},
			}}
		>
			<div
				{...omit(props, 'value', ...ITEM_PROPS)}
				{...handlers}
				data-slot='dropdown-menu-radio-item'
				data-text-value={props.textValue}
				aria-checked={checked() ? 'true' : 'false'}
				data-state={checked() ? 'checked' : 'unchecked'}
				aria-disabled={props.disabled ? 'true' : undefined}
				data-disabled={props.disabled ? '' : undefined}
			/>
		</IndicatorContext>
	)
}

const ItemIndicator = (props: JSX.HTMLAttributes<HTMLSpanElement>): JSX.Element => {
	const item = useContext(IndicatorContext)
	return (
		<Show when={item?.checked}>
			<span {...props} data-slot='dropdown-menu-item-indicator' />
		</Show>
	)
}

const Group = part('div', 'dropdown-menu-group', { role: 'group' })
const Label = part('div', 'dropdown-menu-label')
const Separator = part('div', 'dropdown-menu-separator', { role: 'separator', 'aria-orientation': 'horizontal' })

const DropdownMenu = {
	Root,
	Provider,
	Trigger,
	Content,
	Item,
	LinkItem,
	Group,
	Label,
	Separator,
	RadioGroup,
	RadioItem,
	ItemIndicator,
}

export { DropdownMenu, useDropdownMenu, useDropdownMenuTrigger }
export type {
	DropdownMenuContentProps,
	DropdownMenuContextValue,
	DropdownMenuProps,
	ItemProps as DropdownMenuItemProps,
	LinkItemProps as DropdownMenuLinkItemProps,
	RadioGroupProps as DropdownMenuRadioGroupProps,
	RadioItemProps as DropdownMenuRadioItemProps,
}
