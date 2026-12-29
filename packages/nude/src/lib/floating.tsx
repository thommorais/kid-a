'use client'
import { createRequiredContext } from '@journ/lift/required-context'
import { useControllableState } from '@journ/lift/use-controllable-state'
import {
	createContext,
	useContext,
	useEffect,
	useLayoutEffect,
	useId,
	useRef,
	type JSX,
	type ReactNode,
	type ComponentPropsWithRef,
	type RefObject,
} from 'react'
import { useAnchor, LayerPortal, type PositionProps } from './anchor'
import { autoFocus, focusFirst, useLayer, useIsolation, type LayerProps } from './layer'
import { useMergedRef } from './merge-refs'
import { usePresence } from './presence'
import { Slot } from './slot'

type Kind = 'popover' | 'tooltip' | 'hover-card'
type Options = {
	delayDuration?: number
	skipDelayDuration?: number
	disableHoverableContent?: boolean
	closeDelay?: number
	children?: ReactNode
}
type RootProps = Options & {
	open?: boolean
	defaultOpen?: boolean
	onOpenChange?: (open: boolean) => void
	modal?: boolean
	openDelay?: number
}
type FloatState = {
	kind: Kind
	open: boolean
	change: (value: boolean, delay?: boolean) => void
	trigger: RefObject<HTMLElement | null>
	id: string
	modal: boolean
	keep: () => void
	hoverable: boolean
}
const [Context, useFloat] = createRequiredContext<FloatState>('Floating.Root')
const Delays = createContext<Options & { lastClose?: RefObject<number>; active?: RefObject<(() => void) | undefined> }>(
	{},
)
const Provider = ({ children, ...props }: Options): JSX.Element => {
	const lastClose = useRef(-Infinity)
	const active = useRef<(() => void) | undefined>(undefined)
	return <Delays value={{ ...props, lastClose, active }}>{children}</Delays>
}
const createRoot = (kind: Kind): ((props: RootProps) => JSX.Element) =>
	function Root({
		children,
		open,
		defaultOpen = false,
		onOpenChange,
		modal = false,
		delayDuration,
		openDelay,
		closeDelay,
		disableHoverableContent,
	}: RootProps): JSX.Element {
		const [value, setOpen] = useControllableState(open, defaultOpen, onOpenChange)
		const id = useId()
		const trigger = useRef<HTMLElement>(null)
		const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
		const keep = () => clearTimeout(timer.current)
		const { lastClose, active, skipDelayDuration = 300, ...shared } = useContext(Delays)
		const tooltip = kind === 'tooltip'
		const hoverable = !(disableHoverableContent ?? shared.disableHoverableContent)
		const change = (next: boolean, delay = false) => {
			keep()
			const fast = tooltip && (!!active?.current || (!!lastClose && Date.now() - lastClose.current < skipDelayDuration))
			const wait = next
				? tooltip
					? fast
						? 0
						: (delayDuration ?? shared.delayDuration ?? 300)
					: (openDelay ?? 700)
				: (closeDelay ?? shared.closeDelay ?? (tooltip ? (hoverable ? 80 : 0) : 300))
			const apply = () => {
				if (tooltip && active && next && !value) active.current?.()
				if (next !== !!value) setOpen(next)
			}
			if (delay && wait > 0) timer.current = setTimeout(apply, wait)
			else apply()
		}
		useEffect(() => keep, [])
		useEffect(() => {
			if (!value || !tooltip) return
			const close = () => {
				keep()
				setOpen(false)
			}
			if (active) active.current = close
			return () => {
				if (active?.current === close) active.current = undefined
				if (lastClose) lastClose.current = Date.now()
			}
		}, [value, active, lastClose, tooltip, setOpen])
		return <Context value={{ kind, open: !!value, change, trigger, id, modal, keep, hoverable }}>{children}</Context>
	}
type TriggerProps<T extends 'a' | 'button'> = ComponentPropsWithRef<T> & { asChild?: boolean }
const createTrigger = <T extends 'a' | 'button'>(tag: T): ((props: TriggerProps<T>) => JSX.Element) =>
	function Trigger({
		asChild,
		ref,
		onClick,
		onFocus,
		onBlur,
		onPointerEnter,
		onPointerLeave,
		onPointerMove,
		...props
	}: TriggerProps<T>): JSX.Element {
		const { kind, open, change, trigger, id, keep } = useFloat()
		const merged = useMergedRef<HTMLElement>(trigger, ref as React.Ref<HTMLElement>)
		const interactive = kind === 'popover'
		const Tag: React.ElementType = asChild ? Slot : tag
		const enter = (event: React.PointerEvent<HTMLElement>) => {
			if (interactive || event.defaultPrevented || event.pointerType === 'touch') return
			if (open) keep()
			else change(true, true)
		}
		const handlers: React.HTMLAttributes<HTMLButtonElement & HTMLAnchorElement> = {
			onPointerEnter: event => {
				onPointerEnter?.(event)
				enter(event)
			},
			onPointerLeave: event => {
				onPointerLeave?.(event)
				if (!interactive && !event.defaultPrevented) change(false, open)
			},
			onFocus: event => {
				onFocus?.(event)
				if (!interactive && !event.defaultPrevented) change(true, kind === 'hover-card')
			},
			onBlur: event => {
				onBlur?.(event)
				if (!interactive && !event.defaultPrevented) change(false, kind === 'hover-card')
			},
			onClick: event => {
				onClick?.(event)
				if (!event.defaultPrevented && kind !== 'hover-card') change(interactive && !open)
			},
		}
		return (
			<Tag
				ref={merged}
				type={tag === 'button' ? 'button' : undefined}
				aria-haspopup={interactive ? 'dialog' : undefined}
				aria-expanded={interactive ? open : undefined}
				aria-controls={interactive ? id : undefined}
				aria-describedby={kind === 'tooltip' && open ? id : undefined}
				data-state={open ? 'open' : 'closed'}
				{...props}
				onPointerMove={onPointerMove}
				{...handlers}
			/>
		)
	}

type ContentProps = ComponentPropsWithRef<'div'> &
	PositionProps &
	LayerProps & { forceMount?: boolean; asChild?: boolean }
const Panel = ({
	asChild,
	ref,
	forceMount,
	side,
	align,
	sideOffset,
	alignOffset,
	collisionPadding,
	avoidCollisions,
	onOpenAutoFocus,
	onCloseAutoFocus,
	onFocusOutside,
	onPointerDownOutside,
	onInteractOutside,
	onEscapeKeyDown,
	onPointerEnter,
	onPointerLeave,
	style,
	...props
}: ContentProps): ReactNode => {
	const { open, kind, trigger, change, id, modal, keep, hoverable } = useFloat()
	const panel = useRef<HTMLDivElement>(null)
	const merged = useMergedRef(panel, ref)
	const { present, state } = usePresence(open, panel)
	const interactive = kind === 'popover'
	useAnchor(present, trigger, panel, kind, {
		side: side ?? (kind === 'tooltip' ? 'top' : 'bottom'),
		align,
		sideOffset,
		alignOffset,
		collisionPadding,
		avoidCollisions,
	})
	useIsolation(open && interactive && modal, panel)
	useLayer(
		open,
		panel,
		trigger,
		{ onEscapeKeyDown, onInteractOutside, onFocusOutside, onPointerDownOutside },
		() => change(false),
		{ modal },
	)
	const callbacks = useRef({ onOpenAutoFocus, onCloseAutoFocus })
	useLayoutEffect(() => {
		callbacks.current = { onOpenAutoFocus, onCloseAutoFocus }
	})
	useLayoutEffect(() => {
		const node = panel.current
		if (open && interactive && node && autoFocus(callbacks.current.onOpenAutoFocus)) focusFirst(node)
	}, [open, interactive])
	useEffect(() => {
		const node = panel.current
		const opener = trigger.current
		if (!open || !interactive || !node) return
		return () => {
			const { activeElement, body } = node.ownerDocument
			if (autoFocus(callbacks.current.onCloseAutoFocus) && (activeElement === body || node.contains(activeElement)))
				opener?.focus()
		}
	}, [open, interactive, trigger])
	if (!forceMount && !present) return null
	const Tag = asChild ? Slot : 'div'
	return (
		<Tag
			data-slot={kind + '-content'}
			hidden={!present}
			data-state={state}
			id={id}
			tabIndex={interactive ? -1 : undefined}
			role={interactive ? 'dialog' : kind === 'tooltip' ? 'tooltip' : undefined}
			aria-modal={modal || undefined}
			ref={merged}
			style={{ position: 'fixed', ...style }}
			{...props}
			onPointerEnter={event => {
				onPointerEnter?.(event)
				if (hoverable && !interactive) keep()
			}}
			onPointerLeave={event => {
				onPointerLeave?.(event)
				if (!interactive) change(false, true)
			}}
		/>
	)
}
const Content = (props: ContentProps): JSX.Element => (
	<LayerPortal>
		<Panel {...props} />
	</LayerPortal>
)
const Close = ({ asChild, onClick, ...props }: TriggerProps<'button'>): JSX.Element => {
	const { change } = useFloat()
	const Tag = asChild ? Slot : 'button'
	return (
		<Tag
			type='button'
			{...props}
			onClick={event => {
				onClick?.(event)
				if (!event.defaultPrevented) change(false)
			}}
		/>
	)
}
export { createRoot, createTrigger, Provider, Content, Close }
export type { RootProps, TriggerProps }
