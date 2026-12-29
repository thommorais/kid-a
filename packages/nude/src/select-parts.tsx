'use client'
import { createRequiredContext } from '@journ/lift/required-context'
import { useControllableState } from '@journ/lift/use-controllable-state'
import {
	useCallback,
	useLayoutEffect,
	useRef,
	useState,
	type ComponentPropsWithRef,
	type JSX,
	type ReactNode,
} from 'react'
import * as Menu from './lib/menu-parts'
import { Slot } from './lib/slot'
import { visuallyHidden } from './lib/visually-hidden'

type Option = { value: string; label: ReactNode; text: string; disabled: boolean }
type Props = Menu.RootProps & {
	value?: string
	defaultValue?: string
	onValueChange?: (value: string) => void
	name?: string
	autoComplete?: string
	required?: boolean
	disabled?: boolean
	form?: string
}
type State = {
	value: string
	select: (value: string) => void
	options: Option[]
	register: (option: Option) => () => void
	disabled?: boolean
	required?: boolean
}
const [Context, useSelect] = createRequiredContext<State>('Select.Root')
const Root = ({
	value,
	defaultValue = '',
	onValueChange,
	disabled,
	required,
	form,
	name,
	autoComplete,
	children,
	...props
}: Props): JSX.Element => {
	const [selected, select] = useControllableState(value, defaultValue, onValueChange)
	const [options, setOptions] = useState<Option[]>([])
	const field = useRef<HTMLSelectElement>(null)
	const register = useCallback((option: Option) => {
		setOptions(previous => [...previous, option])
		return () => setOptions(previous => previous.filter(item => item !== option))
	}, [])
	useLayoutEffect(() => {
		const owner = field.current?.form
		const reset = () => select(defaultValue)
		owner?.addEventListener('reset', reset)
		return () => owner?.removeEventListener('reset', reset)
	}, [defaultValue, form, select])
	return (
		<Context value={{ value: selected ?? '', select, options, register, disabled, required }}>
			<Menu.MenuRoot kind='select' {...props}>
				{children}
			</Menu.MenuRoot>
			<select
				aria-hidden
				tabIndex={-1}
				style={visuallyHidden}
				ref={field}
				value={selected ?? ''}
				onChange={event => select(event.currentTarget.value)}
				disabled={disabled}
				required={required}
				form={form}
				name={name}
				autoComplete={autoComplete}
			>
				<option value='' />
				{options.map(option => (
					<option key={option.value} value={option.value} disabled={option.disabled}>
						{option.text}
					</option>
				))}
			</select>
		</Context>
	)
}
const Trigger = ({
	icon,
	children,
	disabled,
	onKeyDown,
	asChild,
	...props
}: Menu.TriggerProps & { icon?: ReactNode }): JSX.Element => {
	const state = useSelect()
	const search = Menu.useSearch()
	const off = disabled || state.disabled
	return (
		<Menu.Trigger
			role='combobox'
			aria-haspopup='listbox'
			aria-required={state.required}
			data-slot='select-trigger'
			data-disabled={off ? '' : undefined}
			disabled={off}
			data-placeholder={!state.value ? '' : undefined}
			asChild={asChild}
			{...props}
			onKeyDown={event => {
				onKeyDown?.(event)
				if (
					event.defaultPrevented ||
					event.key.length !== 1 ||
					event.key === ' ' ||
					event.ctrlKey ||
					event.metaKey ||
					event.altKey
				)
					return
				const { options, value, select } = state
				const index = search(
					event.key,
					options.map(item => item.text),
					options.map(item => item.disabled),
					options.findIndex(item => item.value === value),
				)
				if (index !== undefined && options[index]) select(options[index].value)
			}}
		>
			{asChild ? (
				children
			) : (
				<>
					{children}
					{icon && (
						<span data-slot='select-icon' aria-hidden>
							{icon}
						</span>
					)}
				</>
			)}
		</Menu.Trigger>
	)
}
const Value = ({
	children,
	placeholder,
	asChild,
	...props
}: ComponentPropsWithRef<'span'> & { placeholder?: ReactNode; asChild?: boolean }): JSX.Element => {
	const { options, value } = useSelect()
	const Tag = asChild ? Slot : 'span'
	return <Tag {...props}>{value ? (children ?? options.find(item => item.value === value)?.label) : placeholder}</Tag>
}
const Content = ({
	classNames,
	children,
	position = 'popper',
	...props
}: Menu.ContentProps & { classNames?: { viewport?: string }; position?: 'popper' | 'item-aligned' }): JSX.Element => (
	<Menu.Content itemAligned={position === 'item-aligned'} {...props}>
		<div data-slot='select-viewport' className={classNames?.viewport}>
			{children}
		</div>
	</Menu.Content>
)
const Item = ({
	value,
	disabled = false,
	children,
	indicator,
	textValue,
	asChild,
	onSelect,
	...props
}: Menu.ItemProps & { value: string; indicator?: ReactNode }): JSX.Element => {
	const { value: current, register, select } = useSelect()
	const label = useRef<HTMLSpanElement>(null)
	const checked = current === value
	useLayoutEffect(
		() =>
			register({
				value,
				disabled,
				label: children,
				text: textValue ?? label.current?.textContent ?? (typeof children === 'string' ? children : value),
			}),
		[value, disabled, register, children, textValue],
	)
	return (
		<Menu.Item
			role='option'
			asChild={asChild}
			aria-selected={checked}
			data-state={checked ? 'checked' : 'unchecked'}
			textValue={textValue}
			disabled={disabled}
			{...props}
			onSelect={event => {
				onSelect?.(event)
				if (!event.defaultPrevented && current !== value) select(value)
			}}
		>
			{asChild ? (
				children
			) : (
				<>
					<span ref={label}>{children}</span>
					{checked && indicator && (
						<span data-slot='select-item-indicator' aria-hidden>
							{indicator}
						</span>
					)}
				</>
			)}
		</Menu.Item>
	)
}
export { Root, Value, Trigger, Content, Item }
export { Group, Label, Separator } from './lib/menu-parts'
