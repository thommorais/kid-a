'use client'
import { moveFocus, type Orientation } from '@journ/fitter-happier/roving'
import { createRequiredContext } from '@journ/lift/required-context'
import { useControllableState } from '@journ/lift/use-controllable-state'
import {
	useEffect,
	useId,
	useLayoutEffect,
	useRef,
	useState,
	type ComponentPropsWithRef,
	type JSX,
	type RefObject,
} from 'react'
import { createPortal } from 'react-dom'
import { useLayer, focusFirst, type LayerProps } from './lib/layer'
import { useMergedRef } from './lib/merge-refs'
import { usePresence } from './lib/presence'
import { Slot } from './lib/slot'

type RootProps = Omit<ComponentPropsWithRef<'nav'>, 'defaultValue' | 'dir'> & {
	value?: string
	defaultValue?: string
	onValueChange?: (value: string) => void
	orientation?: Orientation
	dir?: 'rtl' | 'ltr'
	delayDuration?: number
	skipDelayDuration?: number
	classNames?: { viewportPosition?: string; viewport?: string }
}
type State = {
	value: string
	change: (next: string, delay?: boolean) => void
	cancel: () => void
	orientation: Orientation
	dir: 'rtl' | 'ltr'
	viewport: HTMLDivElement | null
	focus: RefObject<boolean>
	motion: RefObject<string | undefined>
}
const [Context, useNav] = createRequiredContext<State>('NavigationMenu.Root')
const [ItemContext, useItem] = createRequiredContext<{
	key: string
	id: string
	trigger: RefObject<HTMLButtonElement | null>
}>('NavigationMenu.Item')

const Root = ({
	value,
	defaultValue = '',
	onValueChange,
	orientation = 'horizontal',
	dir = 'ltr',
	children,
	ref,
	classNames,
	delayDuration = 200,
	skipDelayDuration = 300,
	onPointerLeave,
	onPointerEnter,
	...props
}: RootProps): JSX.Element => {
	const [active, setValue] = useControllableState(value, defaultValue, onValueChange)
	const [viewport, setViewport] = useState<HTMLDivElement | null>(null)
	const root = useRef<HTMLElement>(null)
	const merged = useMergedRef(root, ref)
	const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
	const last = useRef(-Infinity)
	const motion = useRef<string | undefined>(undefined)
	const focus = useRef(false)
	const cancel = () => clearTimeout(timer.current)
	useEffect(() => cancel, [])
	const change = (next: string, delay = false) => {
		cancel()
		const apply = () => {
			if (next === active) return
			const keys = Array.from(
				root.current?.querySelectorAll<HTMLElement>('[data-nav-key]') ?? [],
				item => item.dataset.navKey,
			)
			const later = keys.indexOf(next) > keys.indexOf(active ?? '')
			motion.current = next && active ? ((dir === 'rtl' ? !later : later) ? 'from-end' : 'from-start') : undefined
			last.current = Date.now()
			setValue(next)
		}
		if (delay && !next) timer.current = setTimeout(apply, 150)
		else if (delay && !active && Date.now() - last.current > skipDelayDuration)
			timer.current = setTimeout(apply, delayDuration)
		else apply()
	}
	return (
		<Context value={{ value: active ?? '', change, cancel, viewport, orientation, dir, focus, motion }}>
			<nav
				ref={merged}
				dir={dir}
				data-slot='navigation-menu'
				data-orientation={orientation}
				{...props}
				onPointerLeave={event => {
					onPointerLeave?.(event)
					if (!event.defaultPrevented && event.pointerType === 'mouse') change('', true)
				}}
				onPointerEnter={event => {
					onPointerEnter?.(event)
					cancel()
				}}
			>
				{children}
				<div data-slot='navigation-menu-viewport-position' className={classNames?.viewportPosition}>
					<div
						ref={setViewport}
						hidden={!active}
						data-slot='navigation-menu-viewport'
						data-state={active ? 'open' : 'closed'}
						className={classNames?.viewport}
					/>
				</div>
			</nav>
		</Context>
	)
}
const List = ({ onKeyDown, ...props }: ComponentPropsWithRef<'ul'>): JSX.Element => {
	const { orientation, dir } = useNav()
	return (
		<ul
			data-slot='navigation-menu-list'
			data-orientation={orientation}
			{...props}
			onKeyDown={event => {
				onKeyDown?.(event)
				if (event.defaultPrevented || !event.currentTarget.contains(event.target as Node)) return
				const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[data-nav-key],a[href]'))
				const next = moveFocus({
					orientation,
					dir,
					current: items.indexOf(event.target as HTMLElement),
					disabled: items.map(item => item.matches(':disabled')),
					key: event.key,
				})
				if (next !== undefined) {
					event.preventDefault()
					items[next]?.focus()
				}
			}}
		/>
	)
}
const Item = ({ value, ...props }: Omit<ComponentPropsWithRef<'li'>, 'value'> & { value?: string }): JSX.Element => {
	const id = useId()
	const trigger = useRef<HTMLButtonElement>(null)
	return (
		<ItemContext value={{ key: value ?? id, id, trigger }}>
			<li {...props} />
		</ItemContext>
	)
}
const Trigger = ({
	ref,
	asChild,
	onClick,
	onPointerEnter,
	onKeyDown,
	...props
}: ComponentPropsWithRef<'button'> & { asChild?: boolean }): JSX.Element => {
	const { key, id, trigger } = useItem()
	const { change, value, focus, orientation } = useNav()
	const merged = useMergedRef(trigger, ref)
	const open = value === key
	const Tag = asChild ? Slot : 'button'
	return (
		<Tag
			type='button'
			ref={merged}
			id={id + '-trigger'}
			aria-controls={id}
			aria-expanded={open}
			data-state={open ? 'open' : 'closed'}
			data-slot='navigation-menu-trigger'
			data-nav-key={key}
			{...props}
			onClick={event => {
				onClick?.(event)
				if (!event.defaultPrevented) change(open ? '' : key)
			}}
			onPointerEnter={event => {
				onPointerEnter?.(event)
				if (!props.disabled && !event.defaultPrevented && event.pointerType === 'mouse') change(key, true)
			}}
			onKeyDown={event => {
				onKeyDown?.(event)
				if (!event.defaultPrevented && event.key === (orientation === 'horizontal' ? 'ArrowDown' : 'ArrowRight')) {
					event.preventDefault()
					if (open) {
						const panel = document.getElementById(id)
						if (panel) focusFirst(panel)
					} else {
						focus.current = true
						change(key)
					}
				}
			}}
		/>
	)
}
const Content = ({
	ref,
	forceMount,
	asChild,
	onEscapeKeyDown,
	onInteractOutside,
	onPointerDownOutside,
	onFocusOutside,
	...props
}: ComponentPropsWithRef<'div'> & LayerProps & { forceMount?: boolean; asChild?: boolean }): JSX.Element | null => {
	const { key, id, trigger } = useItem()
	const { value, change, viewport, focus, motion } = useNav()
	const open = value === key
	const panel = useRef<HTMLDivElement>(null)
	const merged = useMergedRef(panel, ref)
	const { present, state } = usePresence(open, panel)
	useLayer(
		open && !!viewport,
		panel,
		trigger,
		{
			onEscapeKeyDown: event => {
				onEscapeKeyDown?.(event)
				if (!event.defaultPrevented) trigger.current?.focus()
			},
			onInteractOutside,
			onPointerDownOutside,
			onFocusOutside,
		},
		() => change(''),
	)
	useLayoutEffect(() => {
		const node = panel.current
		if (!viewport || !open || !node) return
		if (focus.current) {
			focusFirst(node)
			focus.current = false
		}
		const size = () => {
			viewport.style.setProperty('--radix-navigation-menu-viewport-width', node.offsetWidth + 'px')
			viewport.style.setProperty('--radix-navigation-menu-viewport-height', node.offsetHeight + 'px')
		}
		size()
		const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(size)
		observer?.observe(node)
		return () => observer?.disconnect()
	}, [open, viewport, focus])
	const Tag = asChild ? Slot : 'div'
	return viewport && (forceMount || present)
		? createPortal(
				<Tag
					ref={merged}
					tabIndex={-1}
					id={id}
					aria-labelledby={id + '-trigger'}
					hidden={!present}
					data-state={state}
					data-motion={motion.current}
					data-slot='navigation-menu-content'
					{...props}
				/>,
				viewport,
			)
		: null
}
const Link = ({
	active,
	asChild,
	onSelect,
	onClick,
	...props
}: Omit<ComponentPropsWithRef<'a'>, 'onSelect'> & {
	active?: boolean
	asChild?: boolean
	onSelect?: (event: Event) => void
}): JSX.Element => {
	const { change } = useNav()
	const Tag = asChild ? Slot : 'a'
	return (
		<Tag
			data-slot='navigation-menu-link'
			aria-current={active ? 'page' : undefined}
			data-active={active ? '' : undefined}
			{...props}
			onClick={event => {
				onClick?.(event)
				if (event.defaultPrevented) return
				const selection = new Event('select', { cancelable: true })
				onSelect?.(selection)
				if (!selection.defaultPrevented && !event.metaKey) change('')
			}}
		/>
	)
}
export { Root, List, Item, Trigger, Content, Link }
