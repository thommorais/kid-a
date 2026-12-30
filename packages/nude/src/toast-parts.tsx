'use client'

import {
	defaultSwipeDirections,
	listStyle,
	lockAxis,
	stackOffset,
	swipeAmount,
	swipeOutcome,
	toastStyle,
	viewportOffsets,
	type Axis,
	type Offset,
	type Point,
	type SwipeDirection,
	type SwipeOut,
	type ToastHeight,
} from '@journ/fitter-happier/toast-layout'
import type { ToastId, ToastPosition, ToastType, ToastClasses } from '@journ/fitter-happier/toast-store'
import { createToastTimer } from '@journ/fitter-happier/toast-timer'
import {
	useCallback,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
	type CSSProperties,
	type JSX,
	type ReactNode,
	type Ref,
} from 'react'
import { useMergedRef } from './lib/merge-refs'
import { part } from './lib/part'
import { show, store, type Notification, type ToastStyles } from './lib/toast-store'
import type { Styled } from './styled'

type ProviderProps = {
	id?: string
	ref?: Ref<HTMLElement>
	position?: ToastPosition
	theme?: 'light' | 'dark' | 'system'
	dir?: 'rtl' | 'ltr' | 'auto'
	hotkey?: readonly string[]
	expand?: boolean
	gap?: number
	visibleToasts?: number
	duration?: number
	closeButton?: boolean
	richColors?: boolean
	invert?: boolean
	toastOptions?: ToastStyles & {
		closeButton?: boolean
		closeButtonAriaLabel?: string
		duration?: number
		unstyled?: boolean
		toasterId?: string
	}
	className?: string
	style?: CSSProperties
	offset?: Offset
	mobileOffset?: Offset
	swipeDirections?: readonly SwipeDirection[]
	icons?: Partial<Record<Exclude<ToastType, 'default'> | 'close', ReactNode>>
	customAriaLabel?: string
	containerAriaLabel?: string
}
type Entry = Notification & { removed?: boolean }
const keys = ['altKey', 'KeyT']
const classes = (...names: (string | undefined)[]) => names.filter(Boolean).join(' ') || undefined
const render = (content: Notification['title']) => (typeof content === 'function' ? content() : content)

// The shared layout returns CSS property names. React expects camel case for non-custom properties.
const reactStyle = (style: Record<string, string>): CSSProperties =>
	Object.fromEntries(
		Object.entries(style).map(([key, value]) => [
			key.startsWith('--') ? key : key.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase()),
			value,
		]),
	)

const useMedia = (query: string) => {
	const [matches, setMatches] = useState(false)
	useEffect(() => {
		const media = window.matchMedia?.(query)
		if (!media) return
		const update = () => setMatches(media.matches)
		update()
		media.addEventListener('change', update)
		return () => media.removeEventListener('change', update)
	}, [query])
	return matches
}

const useEntries = () => {
	const [entries, setEntries] = useState<Entry[]>([])
	useEffect(() => {
		const exits = new Map<ToastId, ReturnType<typeof setTimeout>>()
		const unsubscribe = store.subscribe(event => {
			const id = event.type === 'show' ? event.toast.id : event.id
			clearTimeout(exits.get(id))
			exits.delete(id)
			if (event.type === 'show') {
				setEntries(current =>
					current.some(item => item.id === id)
						? current.map(item => (item.id === id ? event.toast : item))
						: [event.toast, ...current],
				)
				return
			}
			setEntries(current => current.map(item => (item.id === id ? { ...item, removed: true } : item)))
			exits.set(
				id,
				setTimeout(() => {
					exits.delete(id)
					setEntries(current => current.filter(item => item.id !== id))
				}, 200),
			)
		})
		return () => {
			unsubscribe()
			for (const timeout of exits.values()) clearTimeout(timeout)
		}
	}, [])
	return entries
}

const useExpiry = (toast: Entry, duration: number, paused: boolean) => {
	const timer = useMemo(
		() =>
			createToastTimer(duration, () => {
				if (!store.getToasts().includes(toast)) return
				store.dismiss(toast.id)
				toast.onAutoClose?.(toast)
			}),
		[toast, duration],
	)
	useEffect(() => {
		if (!paused && !toast.removed && toast.type !== 'loading') timer.resume()
		return timer.pause
	}, [paused, timer, toast])
}

const useSwipe = (toast: Entry, directions: readonly SwipeDirection[]) => {
	const start = useRef<{ x: number; y: number; time: number; pointer: number; axis?: Axis } | null>(null)
	const [swipe, setSwipe] = useState<Point>({ x: 0, y: 0 })
	const [swiping, setSwiping] = useState(false)
	const [swipeOut, setSwipeOut] = useState<SwipeOut>()
	const reset = () => {
		start.current = null
		setSwiping(false)
		setSwipe({ x: 0, y: 0 })
	}
	const handlers: JSX.IntrinsicElements['li'] = {
		onPointerDown(event) {
			if (
				event.button !== 0 ||
				!toast.dismissible ||
				toast.type === 'loading' ||
				(event.target as Element).closest('button,a,input')
			)
				return
			event.currentTarget.setPointerCapture?.(event.pointerId)
			start.current = { x: event.clientX, y: event.clientY, time: Date.now(), pointer: event.pointerId }
			setSwiping(true)
		},
		onPointerMove(event) {
			const origin = start.current
			if (!origin || origin.pointer !== event.pointerId) return
			const delta = { x: event.clientX - origin.x, y: event.clientY - origin.y }
			origin.axis ??= lockAxis(delta)
			setSwipe(swipeAmount(delta, origin.axis, directions))
		},
		onPointerUp(event) {
			const origin = start.current
			if (!origin || origin.pointer !== event.pointerId) return
			const delta = { x: event.clientX - origin.x, y: event.clientY - origin.y }
			const axis = origin.axis ?? lockAxis(delta)
			const amount = swipeAmount(delta, axis, directions)
			const outcome = swipeOutcome({ axis, amount, elapsed: Date.now() - origin.time, directions })
			if (!outcome) return reset()
			start.current = null
			setSwiping(false)
			setSwipe(amount)
			setSwipeOut(outcome)
			show.dismiss(toast.id)
		},
		onPointerCancel: reset,
		onLostPointerCapture() {
			if (start.current) reset()
		},
	}
	return { swipe, swiping, swipeOut, handlers }
}

type StackProps = {
	provider: ProviderProps
	position: ToastPosition
	items: Entry[]
	paused: boolean
	mobile: boolean
	reducedMotion: boolean
	theme: string
}
type ItemProps = StackProps & {
	toast: Entry
	index: number
	expanded: boolean
	heights: ToastHeight[]
	measure: (id: ToastId, height?: number) => void
}
const edges = (position: ToastPosition) => position.split('-') as ['top' | 'bottom', 'left' | 'center' | 'right']

const Item = ({
	toast,
	index,
	items,
	heights,
	expanded,
	position,
	provider,
	paused,
	mobile,
	reducedMotion,
	measure,
}: ItemProps) => {
	const element = useRef<HTMLLIElement>(null)
	const [mounted, setMounted] = useState(false)
	const { toastOptions: defaults, icons, gap = 14, visibleToasts = 3 } = provider
	const { swipe, swiping, swipeOut, handlers } = useSwipe(
		toast,
		provider.swipeDirections ?? defaultSwipeDirections(position),
	)
	useExpiry(toast, toast.duration ?? defaults?.duration ?? provider.duration ?? 4000, paused || swiping)
	useLayoutEffect(() => {
		const node = element.current
		if (!node) return
		const update = () => {
			const previous = node.style.height
			node.style.height = 'auto'
			measure(toast.id, node.offsetHeight)
			node.style.height = previous
		}
		update()
		const observer = new ResizeObserver(update)
		observer.observe(node)
		return () => {
			observer.disconnect()
			measure(toast.id)
		}
	}, [toast.id, measure])
	useEffect(() => {
		const frame = requestAnimationFrame(() => setMounted(true))
		return () => cancelAnimationFrame(frame)
	}, [])

	const [y, x] = edges(position)
	const visible = index < visibleToasts
	const type = toast.type ?? 'default'
	const icon = toast.icon !== undefined ? toast.icon : type === 'default' ? undefined : icons?.[type]
	const slot = (key: keyof ToastClasses) => classes(defaults?.classNames?.[key], toast.classNames?.[key])
	const control = (key: 'action' | 'cancel') => {
		const value = toast[key]
		if (!value || typeof value !== 'object' || !('label' in value) || !('onClick' in value)) return value
		const button = key === 'action' ? 'actionButton' : 'cancelButton'
		const style = key === 'action' ? 'actionButtonStyle' : 'cancelButtonStyle'
		return (
			<button
				type='button'
				data-slot={`toast-${key}`}
				className={slot(button)}
				style={{ ...defaults?.[style], ...toast[style], ...value.actionButtonStyle }}
				disabled={key === 'cancel' && !toast.dismissible}
				onClick={event => {
					value.onClick(event)
					if (!event.defaultPrevented && store.getToasts().includes(toast)) store.dismiss(toast.id)
				}}
			>
				{value.label}
			</button>
		)
	}
	const close = toast.closeButton ?? defaults?.closeButton ?? provider.closeButton
	const layout = toastStyle({
		y,
		x: mobile ? 'center' : x,
		index,
		count: items.length,
		gap,
		offset: stackOffset(heights, toast.id, gap),
		initialHeight: 'auto',
		frontHeight: heights[0]?.height ?? 0,
		visible,
		mounted,
		expanded,
		removed: !!toast.removed,
		swiping,
		swipe,
		swipeOut: toast.removed ? swipeOut : undefined,
		reducedMotion,
	})
	return (
		<li
			{...handlers}
			ref={element}
			data-slot='toast-item'
			data-type={type}
			data-testid={toast.testId}
			tabIndex={0}
			inert={!visible || toast.removed}
			data-styled={!(toast.unstyled ?? defaults?.unstyled ?? true)}
			data-rich-colors={toast.richColors ?? provider.richColors ?? false}
			data-invert={toast.invert ?? provider.invert ?? false}
			data-visible={visible}
			data-front={index === 0}
			data-expanded={expanded}
			data-removed={!!toast.removed}
			data-dismissible={toast.dismissible}
			data-swiping={swiping}
			data-index={index}
			className={classes(defaults?.className, toast.className, slot('toast'), slot(type))}
			style={{ width: '100%', ...reactStyle(layout), ...defaults?.style, ...toast.style }}
		>
			{expanded && (
				<span
					aria-hidden='true'
					style={{
						position: 'absolute',
						left: 0,
						width: '100%',
						height: gap + 1,
						[y === 'top' ? 'bottom' : 'top']: '100%',
					}}
				/>
			)}
			{close && !toast.jsx && type !== 'loading' && toast.dismissible && (
				<button
					type='button'
					data-slot='toast-close'
					aria-label={defaults?.closeButtonAriaLabel ?? 'Close toast'}
					className={slot('closeButton')}
					onClick={() => show.dismiss(toast.id)}
				>
					{icons?.close ?? '×'}
				</button>
			)}
			{icon !== undefined && icon !== null && (
				<div data-slot='toast-icon' className={slot('icon')}>
					{icon}
				</div>
			)}
			{type === 'loading' && icon === undefined && <span data-slot='toast-loader' className={slot('loader')} />}
			<div data-slot='toast-content' className={slot('content')}>
				<div data-slot='toast-title' className={slot('title')}>
					{toast.jsx ? toast.jsx() : render(toast.title)}
				</div>
				{toast.description != null && (
					<div
						data-slot='toast-description'
						className={classes(defaults?.descriptionClassName, toast.descriptionClassName, slot('description'))}
					>
						{render(toast.description)}
					</div>
				)}
			</div>
			{control('cancel')}
			{control('action')}
		</li>
	)
}

const Stack = (props: StackProps) => {
	const { items, provider, position, mobile, theme } = props
	const [y, x] = edges(position)
	const [hovered, setHovered] = useState(false)
	const [focused, setFocused] = useState(false)
	const [sizes, setSizes] = useState(() => new Map<ToastId, number>())
	const measure = useCallback((id: ToastId, height?: number) => {
		setSizes(current => {
			if (current.get(id) === height) return current
			const next = new Map(current)
			if (height === undefined) next.delete(id)
			else next.set(id, height)
			return next
		})
	}, [])
	const heights = items.map(({ id }) => ({ id, height: sizes.get(id) ?? 0 }))
	const expanded = hovered || focused || !!provider.expand
	const layout = listStyle({ y, x, mobile, width: 356, gap: provider.gap ?? 14, frontHeight: heights[0]?.height ?? 0 })
	return (
		<ol
			data-slot='toast-list'
			tabIndex={-1}
			dir={provider.dir}
			className={provider.className}
			data-theme={theme}
			data-y-position={y}
			data-x-position={x}
			style={{ ...reactStyle(layout), ...viewportOffsets(provider.offset, provider.mobileOffset), ...provider.style }}
			onMouseEnter={() => setHovered(true)}
			onMouseLeave={() => setHovered(false)}
			onFocus={() => setFocused(true)}
			onBlur={event => {
				if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
			}}
		>
			{items.map((toast, index) => (
				<Item
					key={`${typeof toast.id}:${toast.id}`}
					{...props}
					toast={toast}
					index={index}
					measure={measure}
					heights={heights}
					expanded={expanded}
					paused={props.paused || hovered || focused}
				/>
			))}
		</ol>
	)
}

const Provider = (props: ProviderProps): JSX.Element => {
	const { hotkey = keys, position = 'top-center', ref, customAriaLabel, containerAriaLabel = 'Notifications' } = props
	const region = useRef<HTMLElement>(null)
	const merged = useMergedRef(region, ref)
	const entries = useEntries()
	const mobile = useMedia('(max-width: 600px)')
	const reducedMotion = useMedia('(prefers-reduced-motion: reduce)')
	const dark = useMedia('(prefers-color-scheme: dark)')
	const theme = props.theme === 'system' ? (dark ? 'dark' : 'light') : (props.theme ?? 'light')
	const [hidden, setHidden] = useState(false)
	useEffect(() => {
		const visibility = () => setHidden(document.hidden)
		visibility()
		document.addEventListener('visibilitychange', visibility)
		return () => document.removeEventListener('visibilitychange', visibility)
	}, [])
	useEffect(() => {
		let previous: HTMLElement | null = null
		const onKey = (event: KeyboardEvent) => {
			const active = document.activeElement
			if (hotkey.length && hotkey.every(key => event.code === key || Reflect.get(event, key) === true)) {
				if (active instanceof HTMLElement && !region.current?.contains(active)) previous = active
				region.current?.querySelector('ol')?.focus()
			} else if (event.key === 'Escape' && region.current?.contains(active)) {
				previous?.focus({ preventScroll: true })
				if (active instanceof HTMLElement && region.current.contains(document.activeElement)) active.blur()
				previous = null
			}
		}
		document.addEventListener('keydown', onKey)
		return () => document.removeEventListener('keydown', onKey)
	}, [hotkey])
	const groups = new Map<ToastPosition, Entry[]>()
	for (const entry of entries) {
		if (entry.toasterId !== (props.id ?? props.toastOptions?.toasterId)) continue
		const at = entry.position ?? position
		const items = groups.get(at) ?? []
		items.push(entry)
		groups.set(at, items)
	}
	const label = hotkey.join('+').replace(/Key|Digit/g, '')
	return (
		<section
			ref={merged}
			data-slot='toaster'
			tabIndex={-1}
			aria-live='polite'
			aria-relevant='additions text'
			aria-atomic='false'
			aria-label={customAriaLabel ?? `${containerAriaLabel} ${label}`.trim()}
		>
			{Array.from(groups, ([at, items]) => (
				<Stack
					key={at}
					provider={props}
					position={at}
					items={items}
					paused={hidden}
					mobile={mobile}
					reducedMotion={reducedMotion}
					theme={theme}
				/>
			))}
		</section>
	)
}

const Root: Styled<'div'> = part('div', 'toast')
const Title: Styled<'p'> = part('p', 'toast-title')
const Description: Styled<'p'> = part('p', 'toast-description')
const Action: Styled<'button'> = part('button', 'toast-action', { type: 'button' })

export { Provider, show, Root, Title, Description, Action }
export type { ProviderProps }
