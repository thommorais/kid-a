'use client'

import { clamp } from '@journ/fitter-happier/clamp'
import { createRequiredContext } from '@journ/lift/required-context'
import { useCallbackRef } from '@journ/lift/use-callback-ref'
import * as React from 'react'
import { useMergedRef } from './merge-refs'
import { usePresence } from './presence'
import { Slot } from './slot'

type AreaStyle = React.CSSProperties & { [key: `--radix-scroll-area-${string}`]: string | undefined }

const Div = ({ asChild, ...props }: PrimitiveDivProps & React.RefAttributes<HTMLDivElement>) => {
	const Component = asChild ? Slot : 'div'
	return <Component {...props} />
}

const Presence = ({
	present,
	children,
}: {
	present: boolean
	children: React.ReactElement<React.RefAttributes<HTMLDivElement>>
}) => {
	const element = React.useRef<HTMLDivElement>(null)
	const ref = useMergedRef(element, children.props.ref)
	const state = usePresence(present, element)
	return state.present ? React.cloneElement(children, { ref }) : null
}

function composeEventHandlers<E extends React.SyntheticEvent>(
	handler: ((event: E) => void) | undefined,
	next: (event: E) => void,
) {
	return (event: E) => {
		handler?.(event)
		if (!event.defaultPrevented) next(event)
	}
}

type State = 'hidden' | 'scrolling' | 'interacting' | 'idle'
type Action = 'SCROLL' | 'SCROLL_END' | 'POINTER_ENTER' | 'POINTER_LEAVE' | 'HIDE'

function useStateMachine(machine: Record<State, Partial<Record<Action, State>>>) {
	return React.useReducer((state: State, event: Action) => machine[state][event] ?? state, 'hidden' as State)
}

type Direction = 'ltr' | 'rtl'
type Sizes = {
	content: number
	viewport: number
	scrollbar: {
		size: number
		paddingStart: number
		paddingEnd: number
	}
}

type ScrollAreaContextValue = {
	type: 'auto' | 'always' | 'scroll' | 'hover'
	dir: Direction
	scrollHideDelay: number
	scrollArea: ScrollAreaElement | null
	viewport: ScrollAreaViewportElement | null
	onViewportChange(viewport: ScrollAreaViewportElement | null): void
	content: HTMLDivElement | null
	onContentChange(content: HTMLDivElement | null): void
	scrollbarX: ScrollAreaScrollbarElement | null
	onScrollbarXChange(scrollbar: ScrollAreaScrollbarElement | null): void
	scrollbarXEnabled: boolean
	onScrollbarXEnabledChange(rendered: boolean): void
	scrollbarY: ScrollAreaScrollbarElement | null
	onScrollbarYChange(scrollbar: ScrollAreaScrollbarElement | null): void
	scrollbarYEnabled: boolean
	onScrollbarYEnabledChange(rendered: boolean): void
	onCornerWidthChange(width: number): void
	onCornerHeightChange(height: number): void
}

const [ScrollAreaProvider, useScrollAreaContext] = createRequiredContext<ScrollAreaContextValue>('ScrollArea.Root')

type ScrollAreaElement = HTMLDivElement
type PrimitiveDivProps = React.ComponentPropsWithoutRef<'div'> & { asChild?: boolean; style?: AreaStyle }
interface ScrollAreaProps extends PrimitiveDivProps {
	type?: ScrollAreaContextValue['type']
	dir?: ScrollAreaContextValue['dir']
	scrollHideDelay?: number
}

const ScrollArea = React.forwardRef<ScrollAreaElement, ScrollAreaProps>(function ScrollArea(
	props: ScrollAreaProps,
	forwardedRef,
) {
	const { type = 'hover', dir, scrollHideDelay = 600, ...scrollAreaProps } = props
	const [scrollArea, setScrollArea] = React.useState<ScrollAreaElement | null>(null)
	const [viewport, setViewport] = React.useState<ScrollAreaViewportElement | null>(null)
	const [content, setContent] = React.useState<HTMLDivElement | null>(null)
	const [scrollbarX, setScrollbarX] = React.useState<ScrollAreaScrollbarElement | null>(null)
	const [scrollbarY, setScrollbarY] = React.useState<ScrollAreaScrollbarElement | null>(null)
	const [cornerWidth, setCornerWidth] = React.useState(0)
	const [cornerHeight, setCornerHeight] = React.useState(0)
	const [scrollbarXEnabled, setScrollbarXEnabled] = React.useState(false)
	const [scrollbarYEnabled, setScrollbarYEnabled] = React.useState(false)
	const composedRefs = useMergedRef(forwardedRef, setScrollArea)
	const direction = dir ?? 'ltr'

	return (
		<ScrollAreaProvider
			value={{
				type,
				dir: direction,
				scrollHideDelay,
				scrollArea,
				viewport,
				onViewportChange: setViewport,
				content,
				onContentChange: setContent,
				scrollbarX,
				onScrollbarXChange: setScrollbarX,
				scrollbarXEnabled,
				onScrollbarXEnabledChange: setScrollbarXEnabled,
				scrollbarY,
				onScrollbarYChange: setScrollbarY,
				scrollbarYEnabled,
				onScrollbarYEnabledChange: setScrollbarYEnabled,
				onCornerWidthChange: setCornerWidth,
				onCornerHeightChange: setCornerHeight,
			}}
		>
			<Div
				dir={direction}
				{...scrollAreaProps}
				ref={composedRefs}
				style={{
					position: 'relative',
					'--radix-scroll-area-corner-width': cornerWidth + 'px',
					'--radix-scroll-area-corner-height': cornerHeight + 'px',
					...props.style,
				}}
			/>
		</ScrollAreaProvider>
	)
})

type ScrollAreaViewportElement = HTMLDivElement
interface ScrollAreaViewportProps extends PrimitiveDivProps {
	nonce?: string
}

const ScrollAreaViewport = React.forwardRef<ScrollAreaViewportElement, ScrollAreaViewportProps>(
	function ScrollAreaViewport(props: ScrollAreaViewportProps, forwardedRef) {
		const { children, nonce, ...viewportProps } = props
		const context = useScrollAreaContext()
		const composedRefs = useMergedRef(forwardedRef, context.onViewportChange)
		return (
			<>
				<ScrollAreaViewportStyle nonce={nonce} />
				<Div
					data-radix-scroll-area-viewport=''
					{...viewportProps}
					ref={composedRefs}
					style={{
						overflowX: context.scrollbarXEnabled ? 'scroll' : 'hidden',
						overflowY: context.scrollbarYEnabled ? 'scroll' : 'hidden',
						...props.style,
					}}
				>
					<div ref={context.onContentChange} style={{ minWidth: '100%', display: 'table' }}>
						{children}
					</div>
				</Div>
			</>
		)
	},
)

const ScrollAreaViewportStyle = React.memo(
	function ScrollAreaViewportStyle({ nonce }: { nonce?: string }) {
		return (
			<style
				dangerouslySetInnerHTML={{
					__html: `[data-radix-scroll-area-viewport]{scrollbar-width:none;-ms-overflow-style:none;-webkit-overflow-scrolling:touch;}[data-radix-scroll-area-viewport]::-webkit-scrollbar{display:none}`,
				}}
				nonce={nonce}
			/>
		)
	},
	(prevProps, nextProps) => prevProps.nonce === nextProps.nonce,
)

type ScrollAreaScrollbarElement = ScrollAreaScrollbarVisibleElement
interface ScrollAreaScrollbarProps extends ScrollAreaScrollbarVisibleProps {
	forceMount?: true
}

const ScrollAreaScrollbar = React.forwardRef<ScrollAreaScrollbarElement, ScrollAreaScrollbarProps>(
	function ScrollAreaScrollbar(props: ScrollAreaScrollbarProps, forwardedRef) {
		const { forceMount, ...scrollbarProps } = props
		const context = useScrollAreaContext()
		const { onScrollbarXEnabledChange, onScrollbarYEnabledChange } = context
		const isHorizontal = props.orientation === 'horizontal'

		React.useEffect(() => {
			isHorizontal ? onScrollbarXEnabledChange(true) : onScrollbarYEnabledChange(true)
			return () => {
				isHorizontal ? onScrollbarXEnabledChange(false) : onScrollbarYEnabledChange(false)
			}
		}, [isHorizontal, onScrollbarXEnabledChange, onScrollbarYEnabledChange])

		return context.type === 'hover' ? (
			<ScrollAreaScrollbarHover {...scrollbarProps} ref={forwardedRef} forceMount={forceMount} />
		) : context.type === 'scroll' ? (
			<ScrollAreaScrollbarScroll {...scrollbarProps} ref={forwardedRef} forceMount={forceMount} />
		) : context.type === 'auto' ? (
			<ScrollAreaScrollbarAuto {...scrollbarProps} ref={forwardedRef} forceMount={forceMount} />
		) : context.type === 'always' ? (
			<ScrollAreaScrollbarVisible {...scrollbarProps} ref={forwardedRef} data-state='visible' />
		) : null
	},
)

type ScrollAreaScrollbarHoverElement = ScrollAreaScrollbarAutoElement
interface ScrollAreaScrollbarHoverProps extends ScrollAreaScrollbarAutoProps {
	forceMount?: true
}

const ScrollAreaScrollbarHover = React.forwardRef<ScrollAreaScrollbarHoverElement, ScrollAreaScrollbarHoverProps>(
	function ScrollAreaScrollbarHover(props: ScrollAreaScrollbarHoverProps, forwardedRef) {
		const { forceMount, ...scrollbarProps } = props
		const context = useScrollAreaContext()
		const [visible, setVisible] = React.useState(false)

		React.useEffect(() => {
			const scrollArea = context.scrollArea
			let hideTimer = 0
			if (scrollArea) {
				const handlePointerEnter = () => {
					window.clearTimeout(hideTimer)
					setVisible(true)
				}
				const handlePointerLeave = () => {
					hideTimer = window.setTimeout(() => setVisible(false), context.scrollHideDelay)
				}
				scrollArea.addEventListener('pointerenter', handlePointerEnter)
				scrollArea.addEventListener('pointerleave', handlePointerLeave)
				return () => {
					window.clearTimeout(hideTimer)
					scrollArea.removeEventListener('pointerenter', handlePointerEnter)
					scrollArea.removeEventListener('pointerleave', handlePointerLeave)
				}
			}
		}, [context.scrollArea, context.scrollHideDelay])

		return (
			<Presence present={forceMount || visible}>
				<ScrollAreaScrollbarAuto
					forceMount={forceMount}
					data-state={visible ? 'visible' : 'hidden'}
					{...scrollbarProps}
					ref={forwardedRef}
				/>
			</Presence>
		)
	},
)

type ScrollAreaScrollbarScrollElement = ScrollAreaScrollbarVisibleElement
interface ScrollAreaScrollbarScrollProps extends ScrollAreaScrollbarVisibleProps {
	forceMount?: true
}

const ScrollAreaScrollbarScroll = React.forwardRef<ScrollAreaScrollbarScrollElement, ScrollAreaScrollbarScrollProps>(
	function ScrollAreaScrollbarScroll(props: ScrollAreaScrollbarScrollProps, forwardedRef) {
		const { forceMount, ...scrollbarProps } = props
		const context = useScrollAreaContext()
		const isHorizontal = props.orientation === 'horizontal'
		const debounceScrollEnd = useDebounceCallback(() => send('SCROLL_END'), 100)
		const [state, send] = useStateMachine({
			hidden: {
				SCROLL: 'scrolling',
			},
			scrolling: {
				SCROLL_END: 'idle',
				POINTER_ENTER: 'interacting',
			},
			interacting: {
				SCROLL: 'interacting',
				POINTER_LEAVE: 'idle',
			},
			idle: {
				HIDE: 'hidden',
				SCROLL: 'scrolling',
				POINTER_ENTER: 'interacting',
			},
		})

		React.useEffect(() => {
			if (state === 'idle') {
				const hideTimer = window.setTimeout(() => send('HIDE'), context.scrollHideDelay)
				return () => window.clearTimeout(hideTimer)
			}
		}, [state, context.scrollHideDelay, send])

		React.useEffect(() => {
			const viewport = context.viewport
			const scrollDirection = isHorizontal ? 'scrollLeft' : 'scrollTop'

			if (viewport) {
				let prevScrollPos = viewport[scrollDirection]
				const handleScroll = () => {
					const scrollPos = viewport[scrollDirection]
					const hasScrollInDirectionChanged = prevScrollPos !== scrollPos
					if (hasScrollInDirectionChanged) {
						send('SCROLL')
						debounceScrollEnd()
					}
					prevScrollPos = scrollPos
				}
				viewport.addEventListener('scroll', handleScroll)
				return () => viewport.removeEventListener('scroll', handleScroll)
			}
		}, [context.viewport, isHorizontal, send, debounceScrollEnd])

		return (
			<Presence present={forceMount || state !== 'hidden'}>
				<ScrollAreaScrollbarVisible
					data-state={state === 'hidden' ? 'hidden' : 'visible'}
					{...scrollbarProps}
					ref={forwardedRef}
					onPointerEnter={composeEventHandlers(props.onPointerEnter, () => send('POINTER_ENTER'))}
					onPointerLeave={composeEventHandlers(props.onPointerLeave, () => send('POINTER_LEAVE'))}
				/>
			</Presence>
		)
	},
)

type ScrollAreaScrollbarAutoElement = ScrollAreaScrollbarVisibleElement
interface ScrollAreaScrollbarAutoProps extends ScrollAreaScrollbarVisibleProps {
	forceMount?: true
}

const ScrollAreaScrollbarAuto = React.forwardRef<ScrollAreaScrollbarAutoElement, ScrollAreaScrollbarAutoProps>(
	function ScrollAreaScrollbarAuto(props: ScrollAreaScrollbarAutoProps, forwardedRef) {
		const context = useScrollAreaContext()
		const { forceMount, ...scrollbarProps } = props
		const [visible, setVisible] = React.useState(false)
		const isHorizontal = props.orientation === 'horizontal'
		const handleResize = useDebounceCallback(() => {
			if (context.viewport) {
				const isOverflowX = context.viewport.offsetWidth < context.viewport.scrollWidth
				const isOverflowY = context.viewport.offsetHeight < context.viewport.scrollHeight
				setVisible(isHorizontal ? isOverflowX : isOverflowY)
			}
		}, 10)

		useResizeObserver(context.viewport, handleResize)
		useResizeObserver(context.content, handleResize)

		return (
			<Presence present={forceMount || visible}>
				<ScrollAreaScrollbarVisible
					data-state={visible ? 'visible' : 'hidden'}
					{...scrollbarProps}
					ref={forwardedRef}
				/>
			</Presence>
		)
	},
)

type ScrollAreaScrollbarVisibleElement = ScrollAreaScrollbarAxisElement
interface ScrollAreaScrollbarVisibleProps extends Omit<
	ScrollAreaScrollbarAxisProps,
	keyof ScrollAreaScrollbarAxisPrivateProps
> {
	orientation?: 'horizontal' | 'vertical'
}

const ScrollAreaScrollbarVisible = React.forwardRef<ScrollAreaScrollbarVisibleElement, ScrollAreaScrollbarVisibleProps>(
	function ScrollAreaScrollbarVisible(props: ScrollAreaScrollbarVisibleProps, forwardedRef) {
		const { orientation = 'vertical', ...scrollbarProps } = props
		const context = useScrollAreaContext()
		const thumbRef = React.useRef<ScrollAreaThumbElement | null>(null)
		const pointerOffsetRef = React.useRef(0)
		const [sizes, setSizes] = React.useState<Sizes>({
			content: 0,
			viewport: 0,
			scrollbar: { size: 0, paddingStart: 0, paddingEnd: 0 },
		})
		const thumbRatio = getThumbRatio(sizes.viewport, sizes.content)

		type UncommonProps = 'onThumbPositionChange' | 'onDragScroll' | 'onWheelScroll'
		const commonProps: Omit<ScrollAreaScrollbarAxisPrivateProps, UncommonProps> = {
			...scrollbarProps,
			sizes,
			onSizesChange: setSizes,
			hasThumb: Boolean(thumbRatio > 0 && thumbRatio < 1),
			onThumbChange: thumb => (thumbRef.current = thumb),
			onThumbPointerUp: () => (pointerOffsetRef.current = 0),
			onThumbPointerDown: pointerPos => (pointerOffsetRef.current = pointerPos),
		}

		function getScrollPosition(pointerPos: number, dir?: Direction) {
			return getScrollPositionFromPointer(pointerPos, pointerOffsetRef.current, sizes, dir)
		}

		if (orientation === 'horizontal') {
			return (
				<ScrollAreaScrollbarX
					{...commonProps}
					ref={forwardedRef}
					onThumbPositionChange={() => {
						if (context.viewport && thumbRef.current) {
							const scrollPos = context.viewport.scrollLeft
							const offset = getThumbOffsetFromScroll(scrollPos, sizes, context.dir)
							thumbRef.current.style.transform = `translate3d(${offset}px, 0, 0)`
						}
					}}
					onWheelScroll={scrollPos => {
						if (context.viewport) context.viewport.scrollLeft = scrollPos
					}}
					onDragScroll={pointerPos => {
						if (context.viewport) {
							context.viewport.scrollLeft = getScrollPosition(pointerPos, context.dir)
						}
					}}
				/>
			)
		}

		if (orientation === 'vertical') {
			return (
				<ScrollAreaScrollbarY
					{...commonProps}
					ref={forwardedRef}
					onThumbPositionChange={() => {
						if (context.viewport && thumbRef.current) {
							const scrollPos = context.viewport.scrollTop
							const offset = getThumbOffsetFromScroll(scrollPos, sizes)
							thumbRef.current.style.transform = `translate3d(0, ${offset}px, 0)`
						}
					}}
					onWheelScroll={scrollPos => {
						if (context.viewport) context.viewport.scrollTop = scrollPos
					}}
					onDragScroll={pointerPos => {
						if (context.viewport) context.viewport.scrollTop = getScrollPosition(pointerPos)
					}}
				/>
			)
		}

		return null
	},
)

type ScrollAreaScrollbarAxisPrivateProps = {
	hasThumb: boolean
	sizes: Sizes
	onSizesChange(sizes: Sizes): void
	onThumbChange(thumb: ScrollAreaThumbElement | null): void
	onThumbPointerDown(pointerPos: number): void
	onThumbPointerUp(): void
	onThumbPositionChange(): void
	onWheelScroll(scrollPos: number): void
	onDragScroll(pointerPos: number): void
}

type ScrollAreaScrollbarAxisElement = ScrollAreaScrollbarImplElement
interface ScrollAreaScrollbarAxisProps
	extends
		Omit<ScrollAreaScrollbarImplProps, keyof ScrollAreaScrollbarImplPrivateProps>,
		ScrollAreaScrollbarAxisPrivateProps {}

const ScrollAreaScrollbarX = React.forwardRef<ScrollAreaScrollbarAxisElement, ScrollAreaScrollbarAxisProps>(
	function ScrollAreaScrollbarX(props: ScrollAreaScrollbarAxisProps, forwardedRef) {
		const { sizes, onSizesChange, ...scrollbarProps } = props
		const context = useScrollAreaContext()
		const [computedStyle, setComputedStyle] = React.useState<CSSStyleDeclaration>()
		const ref = React.useRef<ScrollAreaScrollbarAxisElement>(null)
		const composeRefs = useMergedRef(useMergedRef(forwardedRef, ref), context.onScrollbarXChange)

		React.useEffect(() => {
			if (ref.current) setComputedStyle(getComputedStyle(ref.current))
		}, [ref])

		return (
			<ScrollAreaScrollbarImpl
				data-orientation='horizontal'
				{...scrollbarProps}
				ref={composeRefs}
				sizes={sizes}
				style={{
					bottom: 0,
					left: context.dir === 'rtl' ? 'var(--radix-scroll-area-corner-width)' : 0,
					right: context.dir === 'ltr' ? 'var(--radix-scroll-area-corner-width)' : 0,
					'--radix-scroll-area-thumb-width': getThumbSize(sizes) + 'px',
					...props.style,
				}}
				onThumbPointerDown={pointerPos => props.onThumbPointerDown(pointerPos.x)}
				onDragScroll={pointerPos => props.onDragScroll(pointerPos.x)}
				onWheelScroll={(event, maxScrollPos) => {
					if (context.viewport) {
						const scrollPos = context.viewport.scrollLeft + event.deltaX
						props.onWheelScroll(scrollPos)

						if (isScrollingWithinScrollbarBounds(scrollPos, maxScrollPos)) {
							event.preventDefault()
						}
					}
				}}
				onResize={() => {
					if (ref.current && context.viewport && computedStyle) {
						onSizesChange({
							content: context.viewport.scrollWidth,
							viewport: context.viewport.offsetWidth,
							scrollbar: {
								size: ref.current.clientWidth,
								paddingStart: toInt(computedStyle.paddingLeft),
								paddingEnd: toInt(computedStyle.paddingRight),
							},
						})
					}
				}}
			/>
		)
	},
)

const ScrollAreaScrollbarY = React.forwardRef<ScrollAreaScrollbarAxisElement, ScrollAreaScrollbarAxisProps>(
	function ScrollAreaScrollbarY(props: ScrollAreaScrollbarAxisProps, forwardedRef) {
		const { sizes, onSizesChange, ...scrollbarProps } = props
		const context = useScrollAreaContext()
		const [computedStyle, setComputedStyle] = React.useState<CSSStyleDeclaration>()
		const ref = React.useRef<ScrollAreaScrollbarAxisElement>(null)
		const composeRefs = useMergedRef(useMergedRef(forwardedRef, ref), context.onScrollbarYChange)

		React.useEffect(() => {
			if (ref.current) setComputedStyle(getComputedStyle(ref.current))
		}, [ref])

		return (
			<ScrollAreaScrollbarImpl
				data-orientation='vertical'
				{...scrollbarProps}
				ref={composeRefs}
				sizes={sizes}
				style={{
					top: 0,
					right: context.dir === 'ltr' ? 0 : undefined,
					left: context.dir === 'rtl' ? 0 : undefined,
					bottom: 'var(--radix-scroll-area-corner-height)',
					'--radix-scroll-area-thumb-height': getThumbSize(sizes) + 'px',
					...props.style,
				}}
				onThumbPointerDown={pointerPos => props.onThumbPointerDown(pointerPos.y)}
				onDragScroll={pointerPos => props.onDragScroll(pointerPos.y)}
				onWheelScroll={(event, maxScrollPos) => {
					if (context.viewport) {
						const scrollPos = context.viewport.scrollTop + event.deltaY
						props.onWheelScroll(scrollPos)

						if (isScrollingWithinScrollbarBounds(scrollPos, maxScrollPos)) {
							event.preventDefault()
						}
					}
				}}
				onResize={() => {
					if (ref.current && context.viewport && computedStyle) {
						onSizesChange({
							content: context.viewport.scrollHeight,
							viewport: context.viewport.offsetHeight,
							scrollbar: {
								size: ref.current.clientHeight,
								paddingStart: toInt(computedStyle.paddingTop),
								paddingEnd: toInt(computedStyle.paddingBottom),
							},
						})
					}
				}}
			/>
		)
	},
)

type ScrollbarContext = {
	hasThumb: boolean
	scrollbar: ScrollAreaScrollbarElement | null
	onThumbChange(thumb: ScrollAreaThumbElement | null): void
	onThumbPointerUp(): void
	onThumbPointerDown(pointerPos: { x: number; y: number }): void
	onThumbPositionChange(): void
}

const [ScrollbarProvider, useScrollbarContext] = createRequiredContext<ScrollbarContext>('ScrollArea.Scrollbar')

type ScrollAreaScrollbarImplElement = HTMLDivElement
type ScrollAreaScrollbarImplPrivateProps = {
	sizes: Sizes
	hasThumb: boolean
	onThumbChange: ScrollbarContext['onThumbChange']
	onThumbPointerUp: ScrollbarContext['onThumbPointerUp']
	onThumbPointerDown: ScrollbarContext['onThumbPointerDown']
	onThumbPositionChange: ScrollbarContext['onThumbPositionChange']
	onWheelScroll(event: WheelEvent, maxScrollPos: number): void
	onDragScroll(pointerPos: { x: number; y: number }): void
	onResize(): void
}
interface ScrollAreaScrollbarImplProps
	extends Omit<PrimitiveDivProps, keyof ScrollAreaScrollbarImplPrivateProps>, ScrollAreaScrollbarImplPrivateProps {}

const ScrollAreaScrollbarImpl = React.forwardRef<ScrollAreaScrollbarImplElement, ScrollAreaScrollbarImplProps>(
	function ScrollAreaScrollbarImpl(props: ScrollAreaScrollbarImplProps, forwardedRef) {
		const {
			sizes,
			hasThumb,
			onThumbChange,
			onThumbPointerUp,
			onThumbPointerDown,
			onThumbPositionChange,
			onDragScroll,
			onWheelScroll,
			onResize,
			...scrollbarProps
		} = props
		const context = useScrollAreaContext()
		const [scrollbar, setScrollbar] = React.useState<ScrollAreaScrollbarElement | null>(null)
		const composeRefs = useMergedRef(forwardedRef, setScrollbar)
		const rectRef = React.useRef<DOMRect | null>(null)
		const restoreDrag = React.useRef<(() => void) | null>(null)
		const finishDrag = () => {
			restoreDrag.current?.()
			restoreDrag.current = null
			rectRef.current = null
			onThumbPointerUp()
		}
		React.useEffect(() => () => restoreDrag.current?.(), [])
		const viewport = context.viewport
		const maxScrollPos = sizes.content - sizes.viewport
		const handleWheelScroll = useCallbackRef(onWheelScroll)
		const handleThumbPositionChange = useCallbackRef(onThumbPositionChange)
		const handleResize = useDebounceCallback(onResize, 10)

		function handleDragScroll(event: React.PointerEvent<HTMLElement>) {
			if (rectRef.current) {
				const x = event.clientX - rectRef.current.left
				const y = event.clientY - rectRef.current.top
				onDragScroll({ x, y })
			}
		}

		React.useEffect(() => {
			const handleWheel = (event: WheelEvent) => {
				const element = event.target as HTMLElement
				const isScrollbarWheel = scrollbar?.contains(element)
				if (isScrollbarWheel) handleWheelScroll(event, maxScrollPos)
			}
			document.addEventListener('wheel', handleWheel, { passive: false })
			return () => document.removeEventListener('wheel', handleWheel)
		}, [viewport, scrollbar, maxScrollPos, handleWheelScroll])

		React.useEffect(() => {
			handleThumbPositionChange()
		}, [sizes, handleThumbPositionChange])

		useResizeObserver(scrollbar, handleResize)
		useResizeObserver(context.content, handleResize)

		return (
			<ScrollbarProvider
				value={{
					scrollbar,
					hasThumb,
					onThumbChange: useCallbackRef(onThumbChange),
					onThumbPointerUp: useCallbackRef(onThumbPointerUp),
					onThumbPositionChange: handleThumbPositionChange,
					onThumbPointerDown: useCallbackRef(onThumbPointerDown),
				}}
			>
				<Div
					{...scrollbarProps}
					ref={composeRefs}
					style={{ position: 'absolute', ...scrollbarProps.style }}
					onPointerDown={composeEventHandlers(props.onPointerDown, event => {
						const mainPointer = 0
						if (event.button === mainPointer) {
							const element = event.currentTarget
							const pointer = event.pointerId
							restoreDrag.current?.()
							element.setPointerCapture?.(pointer)
							rectRef.current = element.getBoundingClientRect()
							const body = element.ownerDocument.body
							const previous = body.style.webkitUserSelect
							const behavior = viewport?.style.scrollBehavior
							body.style.webkitUserSelect = 'none'
							if (viewport) viewport.style.scrollBehavior = 'auto'
							restoreDrag.current = () => {
								if (element.hasPointerCapture?.(pointer)) element.releasePointerCapture(pointer)
								body.style.webkitUserSelect = previous
								if (viewport) viewport.style.scrollBehavior = behavior ?? ''
							}
							handleDragScroll(event)
						}
					})}
					onPointerMove={composeEventHandlers(props.onPointerMove, handleDragScroll)}
					onPointerUp={event => {
						finishDrag()
						props.onPointerUp?.(event)
					}}
					onPointerCancel={event => {
						finishDrag()
						props.onPointerCancel?.(event)
					}}
					onLostPointerCapture={event => {
						finishDrag()
						props.onLostPointerCapture?.(event)
					}}
				/>
			</ScrollbarProvider>
		)
	},
)

type ScrollAreaThumbElement = ScrollAreaThumbImplElement
interface ScrollAreaThumbProps extends ScrollAreaThumbImplProps {
	forceMount?: true
}

const ScrollAreaThumb = React.forwardRef<ScrollAreaThumbElement, ScrollAreaThumbProps>(function ScrollAreaThumb(
	props: ScrollAreaThumbProps,
	forwardedRef,
) {
	const { forceMount, ...thumbProps } = props
	const scrollbarContext = useScrollbarContext()
	return (
		<Presence present={forceMount || scrollbarContext.hasThumb}>
			<ScrollAreaThumbImpl ref={forwardedRef} {...thumbProps} />
		</Presence>
	)
})

type ScrollAreaThumbImplElement = HTMLDivElement
interface ScrollAreaThumbImplProps extends PrimitiveDivProps {}

const ScrollAreaThumbImpl = React.forwardRef<ScrollAreaThumbImplElement, ScrollAreaThumbImplProps>(
	function ScrollAreaThumbImpl(props: ScrollAreaThumbImplProps, forwardedRef) {
		const { style, ...thumbProps } = props
		const scrollAreaContext = useScrollAreaContext()
		const scrollbarContext = useScrollbarContext()
		const { onThumbPositionChange } = scrollbarContext
		const composedRef = useMergedRef(forwardedRef, scrollbarContext.onThumbChange)
		const removeUnlinkedScrollListenerRef = React.useRef<(() => void) | undefined>(undefined)
		const debounceScrollEnd = useDebounceCallback(() => {
			if (removeUnlinkedScrollListenerRef.current) {
				removeUnlinkedScrollListenerRef.current()
				removeUnlinkedScrollListenerRef.current = undefined
			}
		}, 100)

		React.useEffect(() => {
			const viewport = scrollAreaContext.viewport
			if (viewport) {
				const handleScroll = () => {
					debounceScrollEnd()
					if (!removeUnlinkedScrollListenerRef.current) {
						const listener = addUnlinkedScrollListener(viewport, onThumbPositionChange)
						removeUnlinkedScrollListenerRef.current = listener
						onThumbPositionChange()
					}
				}
				onThumbPositionChange()
				viewport.addEventListener('scroll', handleScroll)
				return () => {
					viewport.removeEventListener('scroll', handleScroll)
					removeUnlinkedScrollListenerRef.current?.()
					removeUnlinkedScrollListenerRef.current = undefined
				}
			}
		}, [scrollAreaContext.viewport, debounceScrollEnd, onThumbPositionChange])

		return (
			<Div
				data-state={scrollbarContext.hasThumb ? 'visible' : 'hidden'}
				{...thumbProps}
				ref={composedRef}
				style={{
					width: 'var(--radix-scroll-area-thumb-width)',
					height: 'var(--radix-scroll-area-thumb-height)',
					...style,
				}}
				onPointerDownCapture={composeEventHandlers(props.onPointerDownCapture, event => {
					const thumb = event.currentTarget
					const thumbRect = thumb.getBoundingClientRect()
					const x = event.clientX - thumbRect.left
					const y = event.clientY - thumbRect.top
					scrollbarContext.onThumbPointerDown({ x, y })
				})}
				onPointerUp={composeEventHandlers(props.onPointerUp, scrollbarContext.onThumbPointerUp)}
			/>
		)
	},
)

type ScrollAreaCornerElement = ScrollAreaCornerImplElement
interface ScrollAreaCornerProps extends ScrollAreaCornerImplProps {}

const ScrollAreaCorner = React.forwardRef<ScrollAreaCornerElement, ScrollAreaCornerProps>(function ScrollAreaCorner(
	props: ScrollAreaCornerProps,
	forwardedRef,
) {
	const context = useScrollAreaContext()
	const hasBothScrollbarsVisible = Boolean(context.scrollbarX && context.scrollbarY)
	const hasCorner = context.type !== 'scroll' && hasBothScrollbarsVisible
	return hasCorner ? <ScrollAreaCornerImpl {...props} ref={forwardedRef} /> : null
})

type ScrollAreaCornerImplElement = HTMLDivElement
interface ScrollAreaCornerImplProps extends PrimitiveDivProps {}

const ScrollAreaCornerImpl = React.forwardRef<ScrollAreaCornerImplElement, ScrollAreaCornerImplProps>(
	function ScrollAreaCornerImpl(props: ScrollAreaCornerImplProps, forwardedRef) {
		const cornerProps = props
		const context = useScrollAreaContext()
		const [width, setWidth] = React.useState(0)
		const [height, setHeight] = React.useState(0)
		const hasSize = Boolean(width && height)
		const { onCornerWidthChange, onCornerHeightChange } = context

		useResizeObserver(context.scrollbarX, () => {
			const height = context.scrollbarX?.offsetHeight || 0
			context.onCornerHeightChange(height)
			setHeight(height)
		})

		useResizeObserver(context.scrollbarY, () => {
			const width = context.scrollbarY?.offsetWidth || 0
			context.onCornerWidthChange(width)
			setWidth(width)
		})

		React.useEffect(() => {
			return () => {
				onCornerWidthChange(0)
				onCornerHeightChange(0)
			}
		}, [onCornerWidthChange, onCornerHeightChange])

		return hasSize ? (
			<Div
				{...cornerProps}
				ref={forwardedRef}
				style={{
					width,
					height,
					position: 'absolute',
					right: context.dir === 'ltr' ? 0 : undefined,
					left: context.dir === 'rtl' ? 0 : undefined,
					bottom: 0,
					...props.style,
				}}
			/>
		) : null
	},
)

function toInt(value?: string) {
	return value ? parseInt(value, 10) : 0
}

function getThumbRatio(viewportSize: number, contentSize: number) {
	const ratio = viewportSize / contentSize
	return Number.isNaN(ratio) ? 0 : ratio
}

function getThumbSize(sizes: Sizes) {
	const ratio = getThumbRatio(sizes.viewport, sizes.content)
	const scrollbarPadding = sizes.scrollbar.paddingStart + sizes.scrollbar.paddingEnd
	const thumbSize = (sizes.scrollbar.size - scrollbarPadding) * ratio

	return Math.max(thumbSize, 18)
}

function getScrollPositionFromPointer(pointerPos: number, pointerOffset: number, sizes: Sizes, dir: Direction = 'ltr') {
	const thumbSizePx = getThumbSize(sizes)
	const thumbCenter = thumbSizePx / 2
	const offset = pointerOffset || thumbCenter
	const thumbOffsetFromEnd = thumbSizePx - offset
	const minPointerPos = sizes.scrollbar.paddingStart + offset
	const maxPointerPos = sizes.scrollbar.size - sizes.scrollbar.paddingEnd - thumbOffsetFromEnd
	const maxScrollPos = sizes.content - sizes.viewport
	const scrollRange = dir === 'ltr' ? [0, maxScrollPos] : [maxScrollPos * -1, 0]
	const interpolate = linearScale([minPointerPos, maxPointerPos], scrollRange as [number, number])
	return interpolate(pointerPos)
}

function getThumbOffsetFromScroll(scrollPos: number, sizes: Sizes, dir: Direction = 'ltr') {
	const thumbSizePx = getThumbSize(sizes)
	const scrollbarPadding = sizes.scrollbar.paddingStart + sizes.scrollbar.paddingEnd
	const scrollbar = sizes.scrollbar.size - scrollbarPadding
	const maxScrollPos = sizes.content - sizes.viewport
	const maxThumbPos = scrollbar - thumbSizePx
	const scrollClampRange = dir === 'ltr' ? [0, maxScrollPos] : [maxScrollPos * -1, 0]
	const scrollWithoutMomentum = clamp(scrollPos, scrollClampRange[0], scrollClampRange[1])
	const interpolate = linearScale([0, maxScrollPos], [0, maxThumbPos])
	return interpolate(scrollWithoutMomentum)
}

function linearScale(input: readonly [number, number], output: readonly [number, number]) {
	return (value: number) => {
		if (input[0] === input[1] || output[0] === output[1]) return output[0]
		const ratio = (output[1] - output[0]) / (input[1] - input[0])
		return output[0] + ratio * (value - input[0])
	}
}

function isScrollingWithinScrollbarBounds(scrollPos: number, maxScrollPos: number) {
	return scrollPos > 0 && scrollPos < maxScrollPos
}

const addUnlinkedScrollListener = (node: HTMLElement, handler = () => {}) => {
	let prevPosition = { left: node.scrollLeft, top: node.scrollTop }
	let rAF = 0
	;(function loop() {
		const position = { left: node.scrollLeft, top: node.scrollTop }
		const isHorizontalScroll = prevPosition.left !== position.left
		const isVerticalScroll = prevPosition.top !== position.top
		if (isHorizontalScroll || isVerticalScroll) handler()
		prevPosition = position
		rAF = window.requestAnimationFrame(loop)
	})()
	return () => window.cancelAnimationFrame(rAF)
}

function useDebounceCallback(callback: () => void, delay: number) {
	const handleCallback = useCallbackRef(callback)
	const debounceTimerRef = React.useRef(0)
	React.useEffect(() => () => window.clearTimeout(debounceTimerRef.current), [])
	return React.useCallback(() => {
		window.clearTimeout(debounceTimerRef.current)
		debounceTimerRef.current = window.setTimeout(handleCallback, delay)
	}, [handleCallback, delay])
}

function useResizeObserver(element: HTMLElement | null, onResize: () => void) {
	const handleResize = useCallbackRef(onResize)
	React.useLayoutEffect(() => {
		let rAF = 0
		if (element) {
			const resizeObserver = new ResizeObserver(() => {
				cancelAnimationFrame(rAF)
				rAF = window.requestAnimationFrame(handleResize)
			})
			resizeObserver.observe(element)
			return () => {
				window.cancelAnimationFrame(rAF)
				resizeObserver.unobserve(element)
			}
		}
	}, [element, handleResize])
}

type AreaPart<Props> = React.ForwardRefExoticComponent<Props & React.RefAttributes<HTMLDivElement>>
const Root: AreaPart<ScrollAreaProps> = ScrollArea
const Viewport: AreaPart<ScrollAreaViewportProps> = ScrollAreaViewport
const Scrollbar: AreaPart<ScrollAreaScrollbarProps> = ScrollAreaScrollbar
const Thumb: AreaPart<ScrollAreaThumbProps> = ScrollAreaThumb
const Corner: AreaPart<ScrollAreaCornerProps> = ScrollAreaCorner
export { Root, Viewport, Scrollbar, Thumb, Corner }
