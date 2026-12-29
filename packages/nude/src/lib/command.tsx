'use client'
import { moveFocus } from '@journ/fitter-happier/roving'
import { createRequiredContext } from '@journ/lift/required-context'
import { useControllableState } from '@journ/lift/use-controllable-state'
import { useId, useLayoutEffect, useRef, useState, type ComponentPropsWithRef, type JSX, type ReactNode } from 'react'
import { useMergedRef } from './merge-refs'
import { Slot } from './slot'

type Filter = (value: string, search: string, keywords?: string[]) => number
type State = {
	label: string
	id: string
	search: string
	setSearch: (search: string) => void
	active?: string
	highlight: (element: HTMLElement) => void
	count: number
	filter?: Filter
}
const [Context, readState] = createRequiredContext<State>('Combobox.Frame')
const useCommand = (): State => readState()
type Div = ComponentPropsWithRef<'div'> & { asChild?: boolean }
type Props = Omit<Div, 'defaultValue'> & {
	label?: string
	value?: string
	defaultValue?: string
	onValueChange?: (value: string) => void
	filter?: Filter
	shouldFilter?: boolean
	loop?: boolean
	disablePointerSelection?: boolean
	vimBindings?: boolean
}
const itemsOf = (root: HTMLElement) =>
	Array.from(root.querySelectorAll<HTMLElement>('[data-command-item]')).filter(
		item => item.closest('[data-command-frame]') === root,
	)
const Frame = ({
	asChild,
	label = 'Search',
	ref,
	filter,
	shouldFilter = true,
	loop,
	disablePointerSelection,
	vimBindings = true,
	value,
	defaultValue,
	onValueChange,
	onKeyDown,
	children,
	...props
}: Props): JSX.Element => {
	const id = useId()
	const frame = useRef<HTMLDivElement>(null)
	const merged = useMergedRef(frame, ref)
	const [search, setSearch] = useState('')
	const [selected, select] = useControllableState(value, defaultValue ?? '', onValueChange)
	const [count, setCount] = useState(0)
	const [active, setActive] = useState<string>()
	const highlight = (item: HTMLElement) => {
		if (item.dataset.disabled === 'true') return
		if (selected !== item.dataset.value) select(item.dataset.value ?? '')
		setActive(item.id)
	}
	useLayoutEffect(() => {
		const root = frame.current
		if (!root) return
		const items = itemsOf(root)
		setCount(items.filter(item => !item.hasAttribute('data-force-mount')).length)
		const enabled = items.filter(item => item.dataset.disabled !== 'true')
		const current = enabled.find(item => item.dataset.value === selected) ?? enabled[0]
		setActive(current?.id)
		for (const group of root.querySelectorAll<HTMLElement>('[data-command-group]'))
			group.hidden = !group.querySelector('[data-command-item]') && !group.hasAttribute('data-force-mount')
	})
	const Tag = asChild ? Slot : 'div'
	return (
		<Context
			value={{ label, id, active, search, setSearch, highlight, count, filter: shouldFilter ? filter : undefined }}
		>
			<Tag
				ref={merged}
				data-command-frame=''
				data-no-pointer={disablePointerSelection ? '' : undefined}
				{...props}
				onKeyDown={event => {
					onKeyDown?.(event)
					if (event.defaultPrevented || event.nativeEvent.isComposing) return
					const items = itemsOf(event.currentTarget)
					const current = items.findIndex(item => item.id === active)
					if (event.key === 'Enter' && current >= 0) {
						event.preventDefault()
						items[current]?.click()
						return
					}
					const key =
						vimBindings && event.ctrlKey
							? (({ j: 'ArrowDown', n: 'ArrowDown', k: 'ArrowUp', p: 'ArrowUp' } as Record<string, string>)[
									event.key
								] ?? event.key)
							: event.key
					const next = moveFocus({
						key,
						current,
						disabled: items.map(item => item.dataset.disabled === 'true'),
						orientation: 'vertical',
						loop,
					})
					if (next !== undefined && items[next]) {
						event.preventDefault()
						highlight(items[next])
						items[next].scrollIntoView?.({ block: 'nearest' })
					}
				}}
			>
				{children}
			</Tag>
		</Context>
	)
}
type InputProps = Omit<ComponentPropsWithRef<'input'>, 'value' | 'onChange'> & {
	value?: string
	onValueChange?: (value: string) => void
}
const Input = ({ value, onValueChange, ...props }: InputProps): JSX.Element => {
	const { search, setSearch, label, id, active } = useCommand()
	useLayoutEffect(() => {
		if (value !== undefined) setSearch(value)
	}, [value, setSearch])
	return (
		<input
			role='combobox'
			aria-label={label}
			aria-autocomplete='list'
			aria-expanded
			aria-controls={id}
			aria-activedescendant={active}
			autoComplete='off'
			{...props}
			value={value ?? search}
			onChange={event => {
				const query = event.currentTarget.value
				if (value === undefined) setSearch(query)
				onValueChange?.(query)
			}}
		/>
	)
}
const List = ({ asChild, label, ...props }: Div & { label?: string }): JSX.Element => {
	const state = useCommand()
	const Tag = asChild ? Slot : 'div'
	return <Tag role='listbox' id={state.id} aria-label={label ?? state.label} {...props} />
}
const Empty = ({ asChild, ...props }: Div): ReactNode => {
	const Tag = asChild ? Slot : 'div'
	return useCommand().count ? null : <Tag role='status' {...props} />
}
const Group = ({
	heading,
	forceMount,
	value,
	asChild,
	children,
	...props
}: Div & { heading?: ReactNode; forceMount?: boolean; value?: string }): JSX.Element => {
	const Tag = asChild ? Slot : 'div'
	const id = useId()
	return (
		<Tag
			role='group'
			data-command-group={value ?? ''}
			data-force-mount={forceMount ? '' : undefined}
			aria-labelledby={heading ? id : undefined}
			{...props}
		>
			{asChild ? (
				children
			) : (
				<>
					{heading && (
						<div id={id} data-command-heading=''>
							{heading}
						</div>
					)}
					{children}
				</>
			)}
		</Tag>
	)
}
type ItemProps = Omit<Div, 'onSelect'> & {
	value: string
	keywords?: string[]
	forceMount?: boolean
	disabled?: boolean
	onSelect?: (value: string) => void
}
const Item = ({
	asChild,
	value,
	keywords,
	disabled = false,
	forceMount,
	onSelect,
	onPointerMove,
	onClick,
	...props
}: ItemProps): ReactNode => {
	const { search, filter, active, highlight } = useCommand()
	const uid = useId()
	const id = props.id ?? uid
	if (!forceMount && search && filter && filter(value, search, keywords) <= 0) return null
	const Tag = asChild ? Slot : 'div'
	return (
		<Tag
			id={id}
			role='option'
			data-command-item=''
			aria-disabled={disabled}
			aria-selected={active === id}
			data-selected={active === id}
			data-disabled={disabled}
			data-force-mount={forceMount ? '' : undefined}
			data-value={value}
			{...props}
			onPointerMove={event => {
				onPointerMove?.(event)
				if (!event.defaultPrevented && !event.currentTarget.closest('[data-no-pointer]')) highlight(event.currentTarget)
			}}
			onClick={event => {
				if (disabled) return
				onClick?.(event)
				if (!event.defaultPrevented) {
					highlight(event.currentTarget)
					onSelect?.(value)
				}
			}}
		/>
	)
}
export { Frame, Input, List, Empty, Group, Item, useCommand }
