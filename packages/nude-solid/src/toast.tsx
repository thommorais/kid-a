import { isServer, type JSX } from '@solidjs/web'
import { createEffect, createMemo, createSignal, For, onSettled, Show } from 'solid-js'
import { part } from './part.jsx'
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
} from './toast-layout.js'
import {
	isAction,
	toastStore,
	type ToastClasses,
	type ToastContent,
	type ToastData,
	type ToastId,
	type ToastPosition,
	type ToastStore,
	type ToastType,
} from './toast-store.js'
import { createToastTimer } from './toast-timer.js'

const TOAST_LIFETIME = 4000
const TOAST_WIDTH = 356
const GAP = 14
const VISIBLE_TOASTS = 3
const TIME_BEFORE_UNMOUNT = 200

type ToastIcons = Partial<Record<Exclude<ToastType, 'default'> | 'close', ToastContent | null>>
type ToastTheme = 'light' | 'dark' | 'system'

type ToasterToastOptions = {
	class?: string
	classes?: ToastClasses
	style?: JSX.CSSProperties
	closeButton?: boolean
	duration?: number
	unstyled?: boolean
	closeButtonAriaLabel?: string
}

type ToasterProps = {
	id?: string
	store?: ToastStore
	invert?: boolean
	theme?: ToastTheme
	position?: ToastPosition
	hotkey?: readonly string[]
	richColors?: boolean
	expand?: boolean
	duration?: number
	gap?: number
	visibleToasts?: number
	closeButton?: boolean
	toastOptions?: ToasterToastOptions
	class?: string
	style?: JSX.CSSProperties
	offset?: Offset
	mobileOffset?: Offset
	dir?: 'rtl' | 'ltr' | 'auto'
	swipeDirections?: readonly SwipeDirection[]
	icons?: ToastIcons
	customAriaLabel?: string
	containerAriaLabel?: string
}

type ToastEntry = ToastData & { deleting?: boolean }
type PositionedHeight = ToastHeight & { position: ToastPosition }

const render = (content: ToastContent | undefined): JSX.Element =>
	typeof content === 'function' ? (content as () => JSX.Element)() : content

const media = (query: string, apply: (matches: boolean) => void): (() => void) => {
	if (typeof window === 'undefined' || !window.matchMedia) return () => undefined
	const list = window.matchMedia(query)
	apply(list.matches)
	const listener = (event: MediaQueryListEvent) => apply(event.matches)
	list.addEventListener('change', listener)
	return () => list.removeEventListener('change', listener)
}

const documentDirection = (): 'ltr' | 'rtl' => {
	if (typeof document === 'undefined') return 'ltr'
	const attribute = document.documentElement.getAttribute('dir')
	if (attribute === 'rtl' || attribute === 'ltr') return attribute
	return window.getComputedStyle(document.documentElement).direction === 'rtl' ? 'rtl' : 'ltr'
}

type ItemProps = {
	toast: ToastEntry
	index: number
	count: number
	position: ToastPosition
	heights: readonly PositionedHeight[]
	expanded: boolean
	expandByDefault: boolean
	interacting: boolean
	hidden: boolean
	mobile: boolean
	reducedMotion: boolean
	gap: number
	visibleToasts: number
	duration: number | undefined
	closeButton: boolean | undefined
	invert: boolean | undefined
	richColors: boolean | undefined
	icons: ToastIcons | undefined
	options: ToasterToastOptions | undefined
	swipeDirections: readonly SwipeDirection[] | undefined
	onHeight: (entry: PositionedHeight | undefined, id: ToastId) => void
	onRemove: (toast: ToastEntry) => void
}

const Item = (props: ItemProps): JSX.Element => {
	let element: HTMLLIElement | undefined
	const [mounted, setMounted] = createSignal(false)
	const [removed, setRemoved] = createSignal(false)
	const [swiping, setSwiping] = createSignal(false)
	const [swiped, setSwiped] = createSignal(false)
	const [swipeOut, setSwipeOut] = createSignal<SwipeOut | undefined>(undefined)
	const [swipe, setSwipe] = createSignal<Point>({ x: 0, y: 0 })
	const [initialHeight, setInitialHeight] = createSignal(0)
	const [offsetBeforeRemove, setOffsetBeforeRemove] = createSignal(0)
	let axis: Axis | undefined
	let pointerStart: Point | undefined
	let dragStartedAt = 0

	const edges = createMemo(() => props.position.split('-') as ['top' | 'bottom', 'left' | 'center' | 'right'])
	const type = createMemo(() => props.toast.type)
	const dismissible = createMemo(() => props.toast.dismissible !== false)
	const disabled = createMemo(() => type() === 'loading')
	const offset = createMemo(() => stackOffset(props.heights, props.toast.id, props.gap))
	const directions = createMemo(() => props.swipeDirections ?? defaultSwipeDirections(props.position))
	const duration = createMemo(() => props.toast.duration || props.duration || TOAST_LIFETIME)
	const closeButton = createMemo(() => props.toast.closeButton ?? props.closeButton ?? false)
	const styled = createMemo(() => !(props.toast.jsx || props.toast.unstyled || props.options?.unstyled))
	const classes = (slot: keyof ToastClasses) => [props.options?.classes?.[slot], props.toast.classes?.[slot]]

	type Snapshot = {
		toast: ToastEntry
		position: ToastPosition
		offset: number
		onHeight: ItemProps['onHeight']
		onRemove: ItemProps['onRemove']
	}

	const snapshot = (): Snapshot => ({
		toast: props.toast,
		position: props.position,
		offset: offset(),
		onHeight: props.onHeight,
		onRemove: props.onRemove,
	})

	let isRemoved = false

	const measure = (current: Snapshot) => {
		if (!element) return
		const previous = element.style.height
		element.style.height = 'auto'
		const height = element.getBoundingClientRect().height
		element.style.height = previous
		setInitialHeight(height)
		current.onHeight({ id: current.toast.id, height, position: current.position }, current.toast.id)
	}

	const deleteToast = (current: Snapshot) => {
		if (isRemoved) return
		isRemoved = true
		setRemoved(true)
		setOffsetBeforeRemove(current.offset)
		current.onHeight(undefined, current.toast.id)
		setTimeout(() => current.onRemove(current.toast), TIME_BEFORE_UNMOUNT)
	}

	const dismiss = (current: Snapshot) => {
		if (isRemoved) return
		deleteToast(current)
		current.toast.onDismiss?.(current.toast)
	}

	const timer = createToastTimer(Number.POSITIVE_INFINITY, () => {
		const current = snapshot()
		current.toast.onAutoClose?.(current.toast)
		deleteToast(current)
	})

	onSettled(() => {
		const current = snapshot()
		measure(current)
		const frame = requestAnimationFrame(() => setMounted(true))
		return () => {
			cancelAnimationFrame(frame)
			timer.stop()
			current.onHeight(undefined, current.toast.id)
		}
	})

	createEffect(
		() => {
			const content = [
				props.toast.title,
				props.toast.description,
				props.toast.jsx,
				props.toast.action,
				props.toast.cancel,
			]
			return mounted() ? { current: snapshot(), content } : undefined
		},
		state => {
			if (state) measure(state.current)
		},
		{ defer: true },
	)

	createEffect(
		() => duration(),
		next => timer.restart(next),
	)

	createEffect(
		() => ({
			frozen: type() === 'loading' || duration() === Number.POSITIVE_INFINITY || removed(),
			paused: props.expanded || props.interacting || props.hidden,
		}),
		state => {
			if (state.frozen || state.paused) timer.pause()
			else timer.resume()
		},
	)

	createEffect(
		() => (props.toast.deleting === true ? snapshot() : undefined),
		current => {
			if (current) dismiss(current)
		},
	)

	const style = createMemo(() => ({
		width: '100%',
		...(props.mobile ? { left: '0', right: '0' } : {}),
		...toastStyle({
			y: edges()[0],
			x: props.mobile ? 'center' : edges()[1],
			index: props.index,
			count: props.count,
			gap: props.gap,
			offset: removed() ? offsetBeforeRemove() : offset(),
			initialHeight: props.expandByDefault ? 'auto' : initialHeight(),
			frontHeight: props.heights[0]?.height ?? 0,
			visible: props.index + 1 <= props.visibleToasts,
			mounted: mounted(),
			expanded: props.expanded || (props.expandByDefault && mounted()),
			removed: removed(),
			swiping: swiping(),
			swipeOut: swipeOut(),
			swipe: swipe(),
			reducedMotion: props.reducedMotion,
		}),
		...(props.options?.style as Record<string, string> | undefined),
		...(props.toast.style as Record<string, string> | undefined),
	}))

	const icon = createMemo(() => {
		const kind = type()
		if (props.toast.icon !== undefined) return props.toast.icon
		return kind && kind !== 'default' ? props.icons?.[kind] : undefined
	})
	const showIcon = createMemo(
		() =>
			(type() !== undefined || props.toast.icon !== undefined || props.toast.promise === true) &&
			props.toast.icon !== null &&
			icon() !== null,
	)

	const onPointerDown = (event: PointerEvent) => {
		if (event.button === 2 || disabled() || !dismissible()) return
		dragStartedAt = Date.now()
		setOffsetBeforeRemove(offset())
		const target = event.target as HTMLElement
		target.setPointerCapture?.(event.pointerId)
		if (target.tagName === 'BUTTON') return
		setSwiping(true)
		pointerStart = { x: event.clientX, y: event.clientY }
	}

	const onPointerMove = (event: PointerEvent) => {
		if (!pointerStart || !dismissible()) return
		if ((window.getSelection()?.toString().length ?? 0) > 0) return
		const delta = { x: event.clientX - pointerStart.x, y: event.clientY - pointerStart.y }
		axis ??= lockAxis(delta)
		const amount = swipeAmount(delta, axis, directions())
		if (amount.x !== 0 || amount.y !== 0) setSwiped(true)
		setSwipe(amount)
	}

	const onPointerUp = () => {
		if (swipeOut() || !dismissible()) return
		pointerStart = undefined
		const outcome = swipeOutcome({
			axis,
			amount: swipe(),
			elapsed: Date.now() - dragStartedAt,
			directions: directions(),
		})
		if (outcome) {
			setSwipeOut(outcome)
			dismiss(snapshot())
			return
		}
		axis = undefined
		setSwipe({ x: 0, y: 0 })
		setSwiped(false)
		setSwiping(false)
	}

	const button = (control: 'action' | 'cancel') => {
		const value = props.toast[control]
		if (!isAction(value)) return value
		return (
			<button
				type='button'
				data-slot={control === 'action' ? 'toast-action' : 'toast-cancel'}
				data-button=''
				class={classes(control === 'action' ? 'actionButton' : 'cancelButton')}
				onClick={event => {
					const current = props.toast[control]
					if (!isAction(current)) return
					if (control === 'cancel' && !dismissible()) return
					current.onClick(event)
					if (control === 'action' && event.defaultPrevented) return
					deleteToast(snapshot())
				}}
			>
				{value.label}
			</button>
		)
	}

	return (
		<li
			ref={next => {
				element = next
			}}
			tabindex={0}
			data-slot='toast-item'
			class={[props.options?.class, props.toast.class, ...classes('toast'), ...classes(type() ?? 'default')]}
			style={style()}
			data-testid={props.toast.testId}
			data-styled={styled() ? 'true' : 'false'}
			data-type={type() ?? 'default'}
			data-rich-colors={(props.toast.richColors ?? props.richColors) ? 'true' : 'false'}
			data-invert={props.toast.invert || props.invert ? 'true' : 'false'}
			data-mounted={mounted() ? 'true' : 'false'}
			data-promise={props.toast.promise ? 'true' : 'false'}
			data-removed={removed() ? 'true' : 'false'}
			data-visible={props.index + 1 <= props.visibleToasts ? 'true' : 'false'}
			data-front={props.index === 0 ? 'true' : 'false'}
			data-expanded={props.expanded || (props.expandByDefault && mounted()) ? 'true' : 'false'}
			data-swiping={swiping() ? 'true' : 'false'}
			data-swiped={swiped() ? 'true' : 'false'}
			data-swipe-out={swipeOut() ? 'true' : 'false'}
			data-swipe-direction={swipeOut()}
			data-dismissible={dismissible() ? 'true' : 'false'}
			data-y-position={edges()[0]}
			data-x-position={edges()[1]}
			data-index={props.index}
			onPointerDown={onPointerDown}
			onPointerMove={onPointerMove}
			onPointerUp={onPointerUp}
		>
			<Show when={props.expanded}>
				<span
					aria-hidden='true'
					data-slot='toast-gap'
					style={{
						position: 'absolute',
						left: '0',
						width: '100%',
						height: `${props.gap + 1}px`,
						[edges()[0] === 'bottom' ? 'bottom' : 'top']: '100%',
					}}
				/>
			</Show>
			<Show when={closeButton() && !props.toast.jsx && type() !== 'loading'}>
				<button
					type='button'
					data-slot='toast-close'
					aria-label={props.options?.closeButtonAriaLabel ?? 'Close toast'}
					data-disabled={disabled() ? 'true' : 'false'}
					class={classes('closeButton')}
					onClick={() => {
						if (!disabled() && dismissible()) dismiss(snapshot())
					}}
				>
					{render(props.icons?.close ?? undefined)}
				</button>
			</Show>
			<Show when={showIcon()}>
				<div data-slot='toast-icon' class={classes('icon')}>
					<Show when={type() === 'loading' || props.toast.promise}>
						<Show
							when={type() === 'loading' ? (props.toast.icon ?? props.icons?.loading) : props.icons?.loading}
							fallback={
								<span
									data-slot='toast-loader'
									data-visible={type() === 'loading' ? 'true' : 'false'}
									class={classes('loader')}
								/>
							}
						>
							{loader => (
								<span
									data-slot='toast-loader'
									data-visible={type() === 'loading' ? 'true' : 'false'}
									class={classes('loader')}
								>
									{render(loader())}
								</span>
							)}
						</Show>
					</Show>
					<Show when={type() !== 'loading'}>{render(icon() ?? undefined)}</Show>
				</div>
			</Show>
			<div data-slot='toast-content' class={classes('content')}>
				<div data-slot='toast-title' class={classes('title')}>
					{props.toast.jsx ? props.toast.jsx() : render(props.toast.title)}
				</div>
				<Show when={props.toast.description}>
					<div data-slot='toast-description' class={classes('description')}>
						{render(props.toast.description)}
					</div>
				</Show>
			</div>
			{button('cancel')}
			{button('action')}
		</li>
	)
}

const Toaster = (props: ToasterProps): JSX.Element => {
	const store = () => props.store ?? toastStore
	const [toasts, setToasts] = createSignal<readonly ToastEntry[]>([], { ownedWrite: true })
	const [heights, setHeights] = createSignal<readonly PositionedHeight[]>([], { ownedWrite: true })
	const [expanded, setExpanded] = createSignal(false, { ownedWrite: true })
	const [interacting, setInteracting] = createSignal(false)
	const [hidden, setHidden] = createSignal(false)
	const [mobile, setMobile] = createSignal(false)
	const [reducedMotion, setReducedMotion] = createSignal(false)
	const [prefersDark, setPrefersDark] = createSignal(false)
	let list: HTMLOListElement | undefined
	let lastFocused: HTMLElement | undefined
	let focusWithin = false

	const hotkey = () => props.hotkey ?? ['altKey', 'KeyT']
	const hotkeyLabel = () => hotkey().join('+').replace(/Key/g, '').replace(/Digit/g, '')
	const position = () => props.position ?? 'bottom-right'
	const gap = () => props.gap ?? GAP
	const theme = () => {
		const chosen = props.theme ?? 'light'
		if (chosen !== 'system') return chosen
		return prefersDark() ? 'dark' : 'light'
	}

	const own = createMemo(() => toasts().filter(toast => (props.id ? toast.toasterId === props.id : !toast.toasterId)))
	const positions = createMemo(() => [
		...new Set([position(), ...own().flatMap(toast => (toast.position ? [toast.position] : []))]),
	])
	const toastsAt = (at: ToastPosition, first: boolean) =>
		own().filter(toast => (toast.position ? toast.position === at : first))

	const upsert = (toast: ToastData) =>
		setToasts(current => {
			const index = current.findIndex(entry => entry.id === toast.id)
			if (index === -1) return [toast, ...current]
			return current.map((entry, at) => (at === index ? { ...entry, ...toast, deleting: false } : entry))
		})

	const remove = (toast: ToastEntry) =>
		setToasts(current => {
			if (!current.find(entry => entry.id === toast.id)?.deleting) store().dismiss(toast.id)
			return current.filter(entry => entry.id !== toast.id)
		})

	const updateHeight = (entry: PositionedHeight | undefined, id: ToastId) =>
		setHeights(current => {
			if (!entry) return current.filter(height => height.id !== id)
			const exists = current.some(height => height.id === id)
			return exists ? current.map(height => (height.id === id ? entry : height)) : [entry, ...current]
		})

	onSettled(() => {
		const controller = new AbortController()
		const unsubscribe = store().subscribe(event => {
			if (event.type === 'show') upsert(event.toast)
			else setToasts(current => current.map(toast => (toast.id === event.id ? { ...toast, deleting: true } : toast)))
		})
		setHidden(document.hidden)
		document.addEventListener('visibilitychange', () => setHidden(document.hidden), { signal: controller.signal })
		document.addEventListener(
			'keydown',
			event => {
				const keys = hotkey()
				const pressed =
					keys.length > 0 &&
					keys.every(key => (event as unknown as Record<string, unknown>)[key] === true || event.code === key)
				if (pressed) {
					setExpanded(true)
					list?.focus()
				}
				const active = document.activeElement
				if (event.code === 'Escape' && list && (active === list || list.contains(active))) setExpanded(false)
			},
			{ signal: controller.signal },
		)
		const stopMobile = media('(max-width: 600px)', setMobile)
		const stopMotion = media('(prefers-reduced-motion: reduce)', setReducedMotion)
		const stopDark = media('(prefers-color-scheme: dark)', setPrefersDark)
		return () => {
			controller.abort()
			unsubscribe()
			stopMobile()
			stopMotion()
			stopDark()
			if (lastFocused) {
				lastFocused.focus({ preventScroll: true })
				lastFocused = undefined
			}
		}
	})

	createEffect(
		() => own().length <= 1,
		few => {
			if (few) setExpanded(false)
		},
	)

	const isNotDismissible = (target: EventTarget | null) =>
		target instanceof HTMLElement && target.dataset.dismissible === 'false'

	return (
		<Show when={!isServer}>
			<section
				data-slot='toaster'
				aria-label={props.customAriaLabel ?? `${props.containerAriaLabel ?? 'Notifications'} ${hotkeyLabel()}`}
				tabindex={-1}
				aria-live='polite'
				aria-relevant='additions text'
				aria-atomic='false'
			>
				<Show when={own().length > 0}>
					<For each={positions()}>
						{(at, index) => {
							const edges = () => at.split('-') as ['top' | 'bottom', 'left' | 'center' | 'right']
							const items = createMemo(() => toastsAt(at, index() === 0))
							const placedHeights = createMemo(() => heights().filter(height => height.position === at))
							return (
								<ol
									ref={next => {
										list = next
									}}
									data-slot='toast-list'
									dir={props.dir === 'auto' || !props.dir ? documentDirection() : props.dir}
									tabindex={-1}
									class={props.class}
									data-theme={theme()}
									data-y-position={edges()[0]}
									data-x-position={edges()[1]}
									style={{
										...listStyle({
											y: edges()[0],
											x: edges()[1],
											mobile: mobile(),
											width: TOAST_WIDTH,
											gap: gap(),
											frontHeight: placedHeights()[0]?.height ?? 0,
										}),
										...viewportOffsets(props.offset, props.mobileOffset),
										...(props.style as Record<string, string> | undefined),
									}}
									onFocusIn={event => {
										if (isNotDismissible(event.target)) return
										if (!focusWithin) {
											focusWithin = true
											lastFocused = (event.relatedTarget as HTMLElement | null) ?? undefined
										}
									}}
									onFocusOut={event => {
										if (!focusWithin || event.currentTarget.contains(event.relatedTarget as Node | null)) return
										focusWithin = false
										lastFocused?.focus({ preventScroll: true })
										lastFocused = undefined
									}}
									onMouseEnter={() => setExpanded(true)}
									onMouseMove={() => setExpanded(true)}
									onMouseLeave={() => {
										if (!interacting()) setExpanded(false)
									}}
									onPointerDown={event => {
										if (!isNotDismissible(event.target)) setInteracting(true)
									}}
									onPointerUp={() => setInteracting(false)}
								>
									<For each={items()} keyed={toast => toast.id}>
										{(toast, at) => (
											<Item
												toast={toast()}
												index={at()}
												count={items().length}
												position={toast().position ?? position()}
												heights={placedHeights()}
												expanded={expanded()}
												expandByDefault={props.expand ?? false}
												interacting={interacting()}
												hidden={hidden()}
												mobile={mobile()}
												reducedMotion={reducedMotion()}
												gap={gap()}
												visibleToasts={props.visibleToasts ?? VISIBLE_TOASTS}
												duration={props.toastOptions?.duration ?? props.duration}
												closeButton={props.toastOptions?.closeButton ?? props.closeButton}
												invert={props.invert}
												richColors={props.richColors}
												icons={props.icons}
												options={props.toastOptions}
												swipeDirections={props.swipeDirections}
												onHeight={updateHeight}
												onRemove={remove}
											/>
										)}
									</For>
								</ol>
							)
						}}
					</For>
				</Show>
			</section>
		</Show>
	)
}

const show = toastStore.toast

const Root = part('div', 'toast')
const Title = part('p', 'toast-title')
const Description = part('p', 'toast-description')
const Action = part('button', 'toast-action', { type: 'button' })

const Toast = { Provider: Toaster, Toaster, show, Root, Title, Description, Action }

export { Toast, Toaster, show as toast }
export type { ToasterProps, ToasterToastOptions, ToastIcons, ToastTheme }
export type {
	PromiseHandle,
	PromiseOptions,
	ToastAction,
	ToastClasses,
	ToastContent,
	ToastData,
	ToastId,
	ToastOptions,
	ToastPosition,
	ToastType,
} from './toast-store.js'
export { createToastStore } from './toast-store.js'
export type { Offset as ToastOffset, SwipeDirection } from './toast-layout.js'
