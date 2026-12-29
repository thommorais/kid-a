import type { JSX } from '@solidjs/web'
import { createContext, createMemo, createSignal, omit, useContext } from 'solid-js'
import { Button, type ButtonProps } from './button.jsx'
import { createControllable } from './controllable.js'
import { composeEventHandlers } from './events.js'
import { mergeRefs } from './lib/refs.js'
import { moveFocus, type Orientation } from '@journ/fitter-happier/roving'
import { RovingContext, createRovingGroup, useRovingItem } from './lib/roving-group.js'

type ToggleGroupContextValue = {
	state: { readonly values: readonly string[]; readonly tabStop: string | undefined }
	actions: { toggle: (value: string) => void; focus: (value: string) => void }
	meta: {
		readonly type: 'single' | 'multiple'
		readonly disabled: boolean
		readonly rovingFocus: boolean
		readonly loop: boolean
		readonly orientation: Orientation | undefined
		readonly dir: 'ltr' | 'rtl'
	}
}

const Context = createContext<ToggleGroupContextValue>()
const useToggleGroup = (): ToggleGroupContextValue => useContext(Context)

type SharedProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, 'onKeyDown'> & {
	disabled?: boolean
	rovingFocus?: boolean
	loop?: boolean
	orientation?: Orientation
	dir?: 'ltr' | 'rtl'
	onKeyDown?: JSX.EventHandler<HTMLDivElement, KeyboardEvent>
}

type SingleProps = SharedProps & {
	type: 'single'
	value?: string
	defaultValue?: string
	onValueChange?: (value: string) => void
}

type MultipleProps = SharedProps & {
	type: 'multiple'
	value?: string[]
	defaultValue?: string[]
	onValueChange?: (value: string[]) => void
}

type ToggleGroupProps = SingleProps | MultipleProps

const toList = (value: string | readonly string[] | undefined): readonly string[] | undefined => {
	if (value === undefined) return undefined
	if (typeof value === 'string') return value === '' ? [] : [value]
	return value
}

const items = (root: HTMLElement): HTMLButtonElement[] => [
	...root.querySelectorAll<HTMLButtonElement>('[data-slot=toggle-group-item]'),
]

const Root = (props: ToggleGroupProps): JSX.Element => {
	let element: HTMLDivElement | undefined
	const [focused, setFocused] = createSignal<string>()
	const [values, setValues] = createControllable<readonly string[]>({
		value: () => toList(props.value),
		defaultValue: () => toList(props.defaultValue) ?? [],
		equals: (a, b) => a.length === b.length && a.every((value, index) => value === b[index]),
		onChange: next => {
			if (props.type === 'single') props.onValueChange?.(next[0] ?? '')
			else props.onValueChange?.([...next])
		},
	})
	const group = createRovingGroup({ remember: true })
	const tabStop = createMemo(() => (group.ready() ? (group.stop() ?? undefined) : (focused() ?? values()[0])))

	const toggle = (value: string) => {
		if (props.disabled) return
		setValues(current => {
			const on = current.includes(value)
			if (props.type === 'single') return on ? [] : [value]
			return on ? current.filter(entry => entry !== value) : [...current, value]
		})
	}

	const onKeyDown = (event: KeyboardEvent) => {
		if (!element || props.rovingFocus === false) return
		const list = items(element)
		const next = moveFocus({
			current: list.indexOf(document.activeElement as HTMLButtonElement),
			key: event.key,
			disabled: list.map(item => item.disabled),
			orientation: props.orientation,
			dir: props.dir,
			loop: props.loop ?? true,
		})
		if (next === undefined) return
		event.preventDefault()
		list[next]?.focus()
	}

	return (
		<Context
			value={{
				state: {
					get values() {
						return values()
					},
					get tabStop() {
						return tabStop()
					},
				},
				actions: { toggle, focus: value => setFocused(value) },
				meta: {
					get type() {
						return props.type
					},
					get disabled() {
						return props.disabled ?? false
					},
					get rovingFocus() {
						return props.rovingFocus ?? true
					},
					get loop() {
						return props.loop ?? true
					},
					get orientation() {
						return props.orientation
					},
					get dir() {
						return props.dir ?? 'ltr'
					},
				},
			}}
		>
			<div
				{...omit(
					props,
					'type',
					'value',
					'defaultValue',
					'onValueChange',
					'disabled',
					'rovingFocus',
					'loop',
					'orientation',
					'dir',
					'onKeyDown',
					'children',
				)}
				ref={next => {
					element = next
				}}
				data-slot='toggle-group'
				role='group'
				dir={props.dir ?? 'ltr'}
				data-orientation={props.orientation}
				data-disabled={props.disabled ? '' : undefined}
				onKeyDown={event => composeEventHandlers(props.onKeyDown, onKeyDown)(event)}
			>
				<RovingContext value={group}>{props.children}</RovingContext>
			</div>
		</Context>
	)
}

type ToggleGroupItemProps = ButtonProps & {
	value: string
	onFocus?: JSX.EventHandler<HTMLButtonElement, FocusEvent>
}

const Item = (props: ToggleGroupItemProps): JSX.Element => {
	const context = useToggleGroup()
	const on = () => context.state.values.includes(props.value)
	const disabled = () => context.meta.disabled || props.disabled
	const single = () => context.meta.type === 'single'
	let element: HTMLButtonElement | undefined
	const roving = useRovingItem({
		key: () => props.value,
		element: () => element,
		disabled: () => !!disabled(),
		preferred: on,
	})
	const tabindex = () => {
		if (!context.meta.rovingFocus) return undefined
		return roving.tabindex(() => {
			const stop = context.state.tabStop
			if (stop === undefined) return undefined
			return stop === props.value ? 0 : -1
		})
	}
	return (
		<Button
			{...omit(props, 'value', 'onClick', 'onFocus', 'ref')}
			ref={mergeRefs(props.ref, next => {
				element = next
			})}
			data-slot='toggle-group-item'
			role={single() ? 'radio' : undefined}
			aria-checked={single() ? (on() ? 'true' : 'false') : undefined}
			aria-pressed={single() ? undefined : on() ? 'true' : 'false'}
			data-state={on() ? 'on' : 'off'}
			data-disabled={disabled() ? '' : undefined}
			disabled={disabled()}
			tabindex={tabindex()}
			onFocus={event =>
				composeEventHandlers(props.onFocus, () => {
					context.actions.focus(props.value)
					roving.remember()
				})(event)
			}
			onClick={event => composeEventHandlers(props.onClick, () => context.actions.toggle(props.value))(event)}
		/>
	)
}

const ToggleGroup = { Root, Item }

export { ToggleGroup, useToggleGroup }
export type { ToggleGroupContextValue, ToggleGroupItemProps, ToggleGroupProps }
