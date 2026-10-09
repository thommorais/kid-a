import { createRequiredContext } from '@journ/lift/required-context'
import { useControllableState } from '@journ/lift/use-controllable-state'
import { useState, type ComponentPropsWithRef, type JSX, type ReactNode } from 'react'
import { Button } from '../button'
import { Root as DrawerRoot, Trigger as DrawerTrigger } from '../drawer-parts'
import type { Styled } from '../styled'

type PickerState<V> = { value: V | null; open: boolean }
type PickerActions<V> = { select: (value: V) => void; setOpen: (open: boolean) => void }
type PickerContextValue<V, M> = { state: PickerState<V>; actions: PickerActions<V>; meta: M }
type PickerProviderProps<V, M> = Omit<PickerContextValue<V, M>, 'meta'> & { meta?: M; children?: ReactNode }

type PickerOptions<V> = {
	/** Keep the drawer open after a pick, for pickers that choose several values. */
	closeOnSelect?: boolean
	/** When the value counts as empty and `Value` shows its placeholder. */
	isEmpty?: (value: V | null) => boolean
}

type PickerValueProps = ComponentPropsWithRef<'span'> & { placeholder?: string }

type Picker<V, M extends object = object> = {
	ContextProvider: (props: PickerProviderProps<V, M>) => JSX.Element
	Provider: (props: PickerProviderProps<V, M>) => JSX.Element
	Trigger: Styled<'button'>
	Value: (props: PickerValueProps) => JSX.Element
	usePicker: () => PickerContextValue<V, M>
	usePickerState: (
		value: V | null | undefined,
		defaultValue: V | null,
		onValueChange?: (value: V) => void,
	) => { state: PickerState<V>; actions: PickerActions<V> }
}

/**
 * The state, trigger and value shared by every picker that opens in a drawer
 * (combobox, date picker, date range picker). `slot` prefixes each `data-slot`.
 */
const createPicker = <V, M extends object = object>(
	name: string,
	slot: string,
	{ closeOnSelect = true, isEmpty = value => value === null }: PickerOptions<V> = {},
): Picker<V, M> => {
	const [Context, usePicker] = createRequiredContext<PickerContextValue<V, M>>(`${name}.Provider or ${name}.Root`)

	/** Shares state and actions without opening a drawer, for pickers hosted elsewhere. */
	const ContextProvider: Picker<V, M>['ContextProvider'] = ({ state, actions, meta = {} as M, children }) => (
		<Context value={{ state, actions, meta }}>{children}</Context>
	)

	const Provider: Picker<V, M>['Provider'] = ({ children, ...props }) => (
		<ContextProvider {...props}>
			<DrawerRoot open={props.state.open} onOpenChange={props.actions.setOpen}>
				{children}
			</DrawerRoot>
		</ContextProvider>
	)

	/** Controllable value plus open state. Picking a value closes the drawer. */
	const usePickerState: Picker<V, M>['usePickerState'] = (value, defaultValue, onValueChange) => {
		const [current, setCurrent] = useControllableState(value, defaultValue, onValueChange)
		const [open, setOpen] = useState(false)

		const state: PickerState<V> = { value: current, open }
		const actions: PickerActions<V> = {
			select: next => {
				setCurrent(next)
				if (closeOnSelect) setOpen(false)
			},
			setOpen,
		}

		return { state, actions }
	}

	const Trigger: Styled<'button'> = props => (
		<DrawerTrigger asChild>
			<Button data-slot={`${slot}-trigger`} {...props} />
		</DrawerTrigger>
	)

	/** Shows `placeholder` until a value exists, then its children. */
	const Value: Picker<V, M>['Value'] = ({ placeholder, children, ...props }) => {
		const { state } = usePicker()

		return (
			<span data-slot={`${slot}-value`} data-placeholder={isEmpty(state.value)} {...props}>
				{isEmpty(state.value) ? placeholder : children}
			</span>
		)
	}

	return { ContextProvider, Provider, Trigger, Value, usePicker, usePickerState }
}

export { createPicker }
export type { Picker, PickerActions, PickerContextValue, PickerProviderProps, PickerState, PickerValueProps }
