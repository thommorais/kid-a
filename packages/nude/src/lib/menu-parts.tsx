'use client'
import { createRequiredContext } from '@journ/lift/required-context'
import { useControllableState } from '@journ/lift/use-controllable-state'
import { moveFocus, typeahead } from '@journ/fitter-happier/roving'
import type { Rect } from '@journ/fitter-happier/floating'
import {
	createContext,
	useContext,
	useEffect,
	useId,
	useLayoutEffect,
	useRef,
	useState,
	type ComponentPropsWithRef,
	type JSX,
	type ReactNode,
	type RefObject,
} from 'react'
import { LayerPortal, useAnchor, type PositionProps } from './anchor'
import { autoFocus, useLayer, useIsolation, type LayerProps } from './layer'
import { useMergedRef } from './merge-refs'
import { usePresence } from './presence'
import { Slot } from './slot'

type RootProps = {
	children?: ReactNode
	open?: boolean
	defaultOpen?: boolean
	onOpenChange?: (open: boolean) => void
	dir?: 'ltr' | 'rtl'
	modal?: boolean
}
type Kind = 'context-menu' | 'dropdown-menu' | 'select'
type State = {
	kind: Kind
	modal: boolean
	open: boolean
	change: (next: boolean) => void
	close: () => void
	dir: 'ltr' | 'rtl'
	id: string
	trigger: RefObject<HTMLElement | null>
	panel: RefObject<HTMLDivElement | null>
	last: RefObject<boolean>
	point?: Rect
	setPoint: (point: Rect) => void
	parent?: State
	cancelLeave: () => void
	leave: (x: number, y: number) => void
}
const [Context, readMenu] = createRequiredContext<State>('Menu.Root')
const useMenu = (): State => readMenu()
const MenuRoot = ({
	kind,
	open,
	defaultOpen = false,
	onOpenChange,
	dir = 'ltr',
	modal = true,
	parent,
	children,
}: RootProps & { kind: Kind; parent?: State }): JSX.Element => {
	const [value, change] = useControllableState(open, defaultOpen, onOpenChange)
	const [point, setPoint] = useState<Rect>()
	const trigger = useRef<HTMLElement>(null)
	const panel = useRef<HTMLDivElement>(null)
	const id = useId()
	const last = useRef(false)
	const cleanup = useRef<() => void>(() => {})
	const cancelLeave = () => cleanup.current()
	useEffect(() => cancelLeave, [])
	const leave = (x: number, y: number) => {
		cancelLeave()
		const rect = panel.current?.getBoundingClientRect()
		const edge = rect && x < rect.left ? rect.left : rect?.right
		const end = () => {
			cancelLeave()
			change(false)
		}
		const move = (event: PointerEvent) => {
			if (!rect || edge === undefined || panel.current?.contains(event.target as Node)) return
			const progress = (event.clientX - x) / (edge - x)
			if (
				progress < 0 ||
				progress > 1 ||
				event.clientY < y + (rect.top - y) * progress - 6 ||
				event.clientY > y + (rect.bottom - y) * progress + 6
			)
				end()
		}
		const timer = setTimeout(end, 400)
		document.addEventListener('pointermove', move)
		cleanup.current = () => {
			clearTimeout(timer)
			document.removeEventListener('pointermove', move)
		}
	}
	const close = () => {
		change(false)
		parent?.close()
	}
	return (
		<Context
			value={{
				open: !!value,
				modal,
				dir,
				id,
				kind,
				trigger,
				panel,
				point,
				setPoint,
				last,
				change,
				close,
				parent,
				leave,
				cancelLeave,
			}}
		>
			{children}
		</Context>
	)
}
const Root = (props: RootProps): JSX.Element => <MenuRoot {...props} kind='dropdown-menu' />
const ContextRoot = (props: RootProps): JSX.Element => <MenuRoot {...props} kind='context-menu' />
const Sub = (props: RootProps): JSX.Element => {
	const parent = useMenu()
	return <MenuRoot {...props} kind={parent.kind} dir={parent.dir} parent={parent} />
}
type TriggerProps = ComponentPropsWithRef<'button'> & { asChild?: boolean }
const Trigger = ({ ref, asChild, onClick, onKeyDown, ...props }: TriggerProps): JSX.Element => {
	const { open, change, trigger, last, id } = useMenu()
	const merged = useMergedRef<HTMLElement>(trigger, ref)
	const Tag = asChild ? Slot : 'button'
	return (
		<Tag
			ref={merged as React.Ref<HTMLButtonElement>}
			type='button'
			aria-controls={id}
			aria-expanded={open}
			aria-haspopup='menu'
			data-state={open ? 'open' : 'closed'}
			{...props}
			onClick={event => {
				onClick?.(event)
				if (!event.defaultPrevented) {
					last.current = false
					change(!open)
				}
			}}
			onKeyDown={event => {
				onKeyDown?.(event)
				if (!event.defaultPrevented && ['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
					event.preventDefault()
					last.current = event.key === 'ArrowUp'
					change(true)
				}
			}}
		/>
	)
}
const ContextTrigger = ({
	asChild,
	ref,
	onContextMenu,
	disabled,
	onKeyDown,
	...props
}: ComponentPropsWithRef<'span'> & { asChild?: boolean; disabled?: boolean }): JSX.Element => {
	const { open, change, trigger, setPoint } = useMenu()
	const merged = useMergedRef(trigger, ref)
	const show = (left: number, top: number) => {
		setPoint({ left, right: left, top, bottom: top })
		change(true)
	}
	const Tag = asChild ? Slot : 'span'
	return (
		<Tag
			ref={merged}
			data-state={open ? 'open' : 'closed'}
			{...props}
			onContextMenu={event => {
				onContextMenu?.(event)
				if (disabled || event.defaultPrevented) return
				event.preventDefault()
				show(event.clientX, event.clientY)
			}}
			onKeyDown={event => {
				onKeyDown?.(event)
				if (
					!disabled &&
					!event.defaultPrevented &&
					(event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10'))
				) {
					event.preventDefault()
					const rect = event.currentTarget.getBoundingClientRect()
					show(rect.left, rect.bottom)
				}
			}}
		/>
	)
}
const itemsOf = (node: HTMLElement) =>
	Array.from(node.querySelectorAll<HTMLElement>('[data-menu-option]')).filter(
		item => item.closest('[data-menu-panel]') === node,
	)
const useSearch = (): ((key: string, labels: string[], disabled: boolean[], current: number) => number | undefined) => {
	const search = useRef({ text: '', time: 0 })
	return (key, labels, disabled, current) => {
		const now = Date.now()
		const query = (now - search.current.time < 800 ? search.current.text : '') + key
		search.current = { text: query, time: now }
		return typeahead({ labels, disabled, current, query })
	}
}
type ContentProps = ComponentPropsWithRef<'div'> &
	PositionProps &
	LayerProps & { loop?: boolean; forceMount?: boolean; asChild?: boolean; itemAligned?: boolean }
const Panel = ({
	ref,
	loop = false,
	asChild,
	forceMount,
	side,
	align = 'start',
	sideOffset,
	alignOffset,
	avoidCollisions,
	collisionPadding,
	itemAligned,
	onKeyDown,
	onOpenAutoFocus,
	onCloseAutoFocus,
	onEscapeKeyDown,
	onPointerDownOutside,
	onInteractOutside,
	onFocusOutside,
	style,
	onPointerEnter,
	...props
}: ContentProps): ReactNode => {
	const { id, open, change, close, trigger, panel, point, kind, last, parent, dir, modal, cancelLeave } = useMenu()
	const select = kind === 'select'
	const merged = useMergedRef(panel, ref)
	const { present, state } = usePresence(open, panel)
	const search = useSearch()
	const forward = dir === 'ltr' ? 'ArrowRight' : 'ArrowLeft'
	const back = dir === 'ltr' ? 'ArrowLeft' : 'ArrowRight'
	useAnchor(
		present,
		trigger,
		panel,
		kind,
		{
			side: side ?? (point || parent ? (dir === 'ltr' ? 'right' : 'left') : 'bottom'),
			align,
			sideOffset,
			alignOffset,
			avoidCollisions,
			collisionPadding,
		},
		point,
	)
	useIsolation(open && modal && !parent, panel)
	useLayer(
		open,
		panel,
		trigger,
		{
			onEscapeKeyDown: event => {
				onEscapeKeyDown?.(event)
				if (!event.defaultPrevented && parent) trigger.current?.focus()
			},
			onPointerDownOutside,
			onFocusOutside,
			onInteractOutside: event => {
				onInteractOutside?.(event)
				const target = event.detail.originalEvent.target
				if (parent && !event.defaultPrevented && target instanceof Node && !parent.panel.current?.contains(target))
					parent.close()
			},
		},
		() => change(false),
	)
	const focus = useRef({ onOpenAutoFocus, onCloseAutoFocus })
	useLayoutEffect(() => {
		focus.current = { onOpenAutoFocus, onCloseAutoFocus }
	})
	useLayoutEffect(() => {
		const node = panel.current
		if (!open || !node) return
		const opener = trigger.current
		const enabled = itemsOf(node).filter(item => !item.hasAttribute('data-disabled'))
		const selected = select ? enabled.find(item => item.getAttribute('aria-selected') === 'true') : undefined
		const active = selected ?? enabled.at(last.current ? -1 : 0) ?? node
		if (autoFocus(focus.current.onOpenAutoFocus)) active.focus()
		if (itemAligned && opener && selected)
			node.style.top = Math.max(0, opener.getBoundingClientRect().top - selected.offsetTop) + 'px'
		return () => {
			const current = node.ownerDocument.activeElement
			if (autoFocus(focus.current.onCloseAutoFocus) && (node.contains(current) || current === node.ownerDocument.body))
				opener?.focus()
		}
	}, [open, panel, trigger, last, select, itemAligned])
	if (!present && !forceMount && !select) return null
	const Tag = asChild ? Slot : 'div'
	return (
		<Tag
			role={select ? 'listbox' : 'menu'}
			tabIndex={-1}
			data-slot={kind + '-content'}
			id={id}
			data-menu-panel=''
			data-state={state}
			dir={dir}
			hidden={!present}
			ref={merged}
			style={{ position: 'fixed', ...style }}
			{...props}
			onPointerEnter={event => {
				onPointerEnter?.(event)
				cancelLeave()
			}}
			onKeyDown={event => {
				onKeyDown?.(event)
				if (
					event.defaultPrevented ||
					(event.target instanceof Element && event.target.closest('[data-menu-panel]') !== event.currentTarget)
				)
					return
				const key = event.key
				if (key === 'Tab') {
					close()
					return
				}
				if (parent && key === back) {
					event.preventDefault()
					change(false)
					trigger.current?.focus()
					return
				}
				const items = itemsOf(event.currentTarget)
				const current = items.findIndex(item => item === event.target)
				const disabled = items.map(item => item.hasAttribute('data-disabled'))
				if (key === 'Enter' || key === ' ' || (key === forward && items[current]?.hasAttribute('aria-haspopup'))) {
					event.preventDefault()
					items[current]?.click()
					return
				}
				const next =
					key.length === 1 && !event.altKey && !event.ctrlKey && !event.metaKey
						? search(
								key,
								items.map(item => item.dataset.textValue ?? item.textContent ?? ''),
								disabled,
								current,
							)
						: moveFocus({ current, key, disabled, orientation: 'vertical', loop })
				if (next !== undefined) {
					event.preventDefault()
					items[next]?.focus()
				}
			}}
		/>
	)
}
const Content = (props: ContentProps): JSX.Element => (
	<LayerPortal>
		<Panel {...props} />
	</LayerPortal>
)
type Div = ComponentPropsWithRef<'div'> & { asChild?: boolean }
const Group = ({ asChild, ...props }: Div): JSX.Element => {
	const Tag = asChild ? Slot : 'div'
	return <Tag role='group' {...props} />
}
const Label = ({ asChild, ...props }: Div): JSX.Element => {
	const Tag = asChild ? Slot : 'div'
	return <Tag data-slot={useMenu().kind + '-label'} {...props} />
}
const Separator = ({ asChild, ...props }: Div): JSX.Element => {
	const Tag = asChild ? Slot : 'div'
	return <Tag role='separator' data-slot={useMenu().kind + '-separator'} {...props} />
}
type ItemProps = Omit<Div, 'onSelect'> & { disabled?: boolean; textValue?: string; onSelect?: (event: Event) => void }
const Item = ({
	asChild,
	disabled,
	textValue,
	onSelect,
	onClick,
	onFocus,
	onBlur,
	onPointerMove,
	...props
}: ItemProps): JSX.Element => {
	const { kind, close } = useMenu()
	const [highlight, setHighlight] = useState(false)
	const Tag = asChild ? Slot : 'div'
	return (
		<Tag
			role='menuitem'
			tabIndex={disabled ? undefined : -1}
			data-slot={kind + '-item'}
			data-menu-option=''
			data-text-value={textValue}
			data-highlighted={highlight ? '' : undefined}
			data-disabled={disabled ? '' : undefined}
			aria-disabled={disabled || undefined}
			{...props}
			onFocus={event => {
				onFocus?.(event)
				setHighlight(true)
			}}
			onBlur={event => {
				onBlur?.(event)
				setHighlight(false)
			}}
			onPointerMove={event => {
				onPointerMove?.(event)
				if (!event.defaultPrevented && !disabled && event.pointerType !== 'touch') event.currentTarget.focus()
			}}
			onClick={event => {
				if (disabled) return
				onClick?.(event)
				if (event.defaultPrevented) return
				const selection = new Event('select', { cancelable: true })
				onSelect?.(selection)
				if (!selection.defaultPrevented) close()
			}}
		/>
	)
}
const SubTrigger = ({ ref, onPointerEnter, onPointerLeave, onKeyDown, ...props }: ItemProps): JSX.Element => {
	const { trigger, open, change, dir, leave, cancelLeave } = useMenu()
	const merged = useMergedRef<HTMLElement>(trigger, ref)
	return (
		<Item
			{...props}
			ref={merged as React.Ref<HTMLDivElement>}
			aria-haspopup='menu'
			aria-expanded={open}
			data-state={open ? 'open' : 'closed'}
			onSelect={event => {
				event.preventDefault()
				change(true)
			}}
			onKeyDown={event => {
				onKeyDown?.(event)
				if (!event.defaultPrevented && event.key === (dir === 'ltr' ? 'ArrowRight' : 'ArrowLeft')) {
					event.preventDefault()
					change(true)
				}
			}}
			onPointerEnter={event => {
				onPointerEnter?.(event)
				cancelLeave()
				if (!props.disabled && event.pointerType !== 'touch') change(true)
			}}
			onPointerLeave={event => {
				onPointerLeave?.(event)
				if (open) leave(event.clientX, event.clientY)
			}}
		/>
	)
}
type RadioProps = Div & { value?: string; onValueChange?: (value: string) => void }
const [Radio, useRadio] = createRequiredContext<Pick<RadioProps, 'value' | 'onValueChange'>>('RadioGroup')
const Checked = createContext<boolean | 'indeterminate'>(false)
const RadioGroup = ({ value, onValueChange, ...props }: RadioProps): JSX.Element => (
	<Radio value={{ value, onValueChange }}>
		<Group data-slot={useMenu().kind + '-radio-group'} {...props} />
	</Radio>
)
const RadioItem = ({ value, onSelect, ...props }: ItemProps & { value: string }): JSX.Element => {
	const group = useRadio()
	const checked = group.value === value
	return (
		<Checked value={checked}>
			<Item
				role='menuitemradio'
				data-slot={useMenu().kind + '-radio-item'}
				data-state={checked ? 'checked' : 'unchecked'}
				aria-checked={checked}
				{...props}
				onSelect={event => {
					onSelect?.(event)
					group.onValueChange?.(value)
				}}
			/>
		</Checked>
	)
}
const CheckboxItem = ({
	checked = false,
	onCheckedChange,
	onSelect,
	...props
}: ItemProps & { checked?: boolean | 'indeterminate'; onCheckedChange?: (next: boolean) => void }): JSX.Element => (
	<Checked value={checked}>
		<Item
			role='menuitemcheckbox'
			data-slot={useMenu().kind + '-checkbox-item'}
			aria-checked={checked === 'indeterminate' ? 'mixed' : checked}
			data-state={checked === 'indeterminate' ? checked : checked ? 'checked' : 'unchecked'}
			{...props}
			onSelect={event => {
				onSelect?.(event)
				onCheckedChange?.(checked !== true)
			}}
		/>
	</Checked>
)
const ItemIndicator = ({
	forceMount,
	asChild,
	...props
}: ComponentPropsWithRef<'span'> & { forceMount?: boolean; asChild?: boolean }): ReactNode => {
	const checked = useContext(Checked)
	const { kind } = useMenu()
	const Tag = asChild ? Slot : 'span'
	return checked || forceMount ? <Tag data-slot={kind + '-item-indicator'} {...props} /> : null
}
export {
	Root,
	ContextRoot,
	MenuRoot,
	Trigger,
	ContextTrigger,
	Content,
	Item,
	Label,
	Separator,
	Group,
	RadioGroup,
	RadioItem,
	ItemIndicator,
	CheckboxItem,
	Sub,
	SubTrigger,
	useMenu,
	useSearch,
}
export type { RootProps, ItemProps, ContentProps, TriggerProps }
