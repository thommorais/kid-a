import type { JSX } from '@solidjs/web'
import { createContext, createSignal, omit, useContext, type Accessor, type ParentProps } from 'solid-js'
import { Button, type ButtonProps } from './button.jsx'
import { createControllable } from './controllable.js'
import { Drawer, useDrawer } from './drawer.jsx'
import { composeEventHandlers } from './events.js'

type PickerState<V> = { readonly value: V | null; readonly open: boolean }
type PickerActions<V> = { select: (value: V) => void; setOpen: (open: boolean) => void }
type PickerContextValue<V, M> = { state: PickerState<V>; actions: PickerActions<V>; meta: M }
type PickerProviderProps<V, M> = ParentProps<Omit<PickerContextValue<V, M>, 'meta'> & { meta?: M }>

type PickerOptions<V> = {
	closeOnSelect?: boolean
	isEmpty?: (value: V | null) => boolean
}

type PickerValueProps = JSX.HTMLAttributes<HTMLSpanElement> & { placeholder?: string }

type PickerStateOptions<V> = {
	value: Accessor<V | null | undefined>
	defaultValue: Accessor<V | null>
	onValueChange?: (value: V) => void
}

type Picker<V, M extends object = object> = {
	ContextProvider: (props: PickerProviderProps<V, M>) => JSX.Element
	Provider: (props: PickerProviderProps<V, M>) => JSX.Element
	Trigger: (props: ButtonProps) => JSX.Element
	Value: (props: PickerValueProps) => JSX.Element
	usePicker: () => PickerContextValue<V, M>
	createPickerState: (options: PickerStateOptions<V>) => { state: PickerState<V>; actions: PickerActions<V> }
}

const createPicker = <V, M extends object = object>(
	name: string,
	slot: string,
	options: PickerOptions<V> = {},
): Picker<V, M> => {
	const closeOnSelect = options.closeOnSelect ?? true
	const isEmpty = options.isEmpty ?? ((value: V | null) => value === null)
	const Context = createContext<PickerContextValue<V, M> | null>(null, { name: `${name}.Provider or ${name}.Root` })

	const usePicker = (): PickerContextValue<V, M> => {
		const value = useContext(Context)
		if (value === null) throw new Error(`Must be rendered inside ${name}.Provider or ${name}.Root`)
		return value
	}

	const ContextProvider: Picker<V, M>['ContextProvider'] = props => (
		<Context
			value={{
				state: props.state,
				actions: props.actions,
				get meta() {
					return props.meta ?? ({} as M)
				},
			}}
		>
			{props.children}
		</Context>
	)

	const Provider: Picker<V, M>['Provider'] = props => (
		<ContextProvider {...props}>
			<Drawer.Root open={props.state.open} onOpenChange={open => props.actions.setOpen(open)}>
				{props.children}
			</Drawer.Root>
		</ContextProvider>
	)

	const createPickerState: Picker<V, M>['createPickerState'] = stateOptions => {
		const [current, setCurrent] = createControllable<V | null>({
			value: stateOptions.value,
			defaultValue: stateOptions.defaultValue,
			onChange: next => {
				if (next !== null) stateOptions.onValueChange?.(next)
			},
		})
		const [open, setOpen] = createSignal(false)

		return {
			state: {
				get value() {
					return current()
				},
				get open() {
					return open()
				},
			},
			actions: {
				select: next => {
					setCurrent(next)
					if (closeOnSelect) setOpen(false)
				},
				setOpen: next => setOpen(next),
			},
		}
	}

	const Trigger: Picker<V, M>['Trigger'] = props => {
		const drawer = useDrawer()
		return (
			<Button
				{...omit(props, 'onClick')}
				data-slot={`${slot}-trigger`}
				aria-haspopup='dialog'
				aria-expanded={drawer.state.open ? 'true' : 'false'}
				aria-controls={drawer.meta.id}
				onClick={event => composeEventHandlers(props.onClick, () => drawer.actions.setOpen(true))(event)}
			/>
		)
	}

	const Value: Picker<V, M>['Value'] = props => {
		const context = usePicker()
		const empty = () => isEmpty(context.state.value)
		return (
			<span
				{...omit(props, 'placeholder', 'children')}
				data-slot={`${slot}-value`}
				data-placeholder={empty() ? 'true' : 'false'}
			>
				{empty() ? props.placeholder : props.children}
			</span>
		)
	}

	return { ContextProvider, Provider, Trigger, Value, usePicker, createPickerState }
}

export { createPicker }
export type {
	Picker,
	PickerActions,
	PickerContextValue,
	PickerOptions,
	PickerProviderProps,
	PickerState,
	PickerStateOptions,
	PickerValueProps,
}
