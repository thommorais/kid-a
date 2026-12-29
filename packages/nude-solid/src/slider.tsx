import type { JSX } from '@solidjs/web'
import { For, createContext, createMemo, omit, useContext } from 'solid-js'
import { createControllable } from './controllable.js'
import { composeEventHandlers } from './events.js'
import { closestThumb, keyStep, percentOf, setThumb, valueAt } from '@journ/fitter-happier/slider-math'

type Orientation = 'horizontal' | 'vertical'

type SliderContextValue = {
	state: { readonly values: readonly number[] }
	actions: {
		register: () => number
		change: (index: number, value: number) => number | undefined
		commit: () => void
	}
	meta: {
		readonly min: number
		readonly max: number
		readonly step: number
		readonly orientation: Orientation
		readonly dir: 'ltr' | 'rtl'
		readonly inverted: boolean
		readonly disabled: boolean
	}
}

const Context = createContext<SliderContextValue>()
const useSlider = (): SliderContextValue => useContext(Context)

type SliderProps = Omit<JSX.HTMLAttributes<HTMLSpanElement>, 'onPointerDown' | 'dir'> & {
	value?: number[]
	defaultValue?: number[]
	onValueChange?: (value: number[]) => void
	onValueCommit?: (value: number[]) => void
	min?: number
	max?: number
	step?: number
	minStepsBetweenThumbs?: number
	orientation?: Orientation
	dir?: 'ltr' | 'rtl'
	inverted?: boolean
	disabled?: boolean
	name?: string
	onPointerDown?: JSX.EventHandler<HTMLSpanElement, PointerEvent>
}

const SLIDER_PROPS = [
	'value',
	'defaultValue',
	'onValueChange',
	'onValueCommit',
	'min',
	'max',
	'step',
	'minStepsBetweenThumbs',
	'orientation',
	'dir',
	'inverted',
	'disabled',
	'name',
	'onPointerDown',
	'children',
] as const

const Root = (props: SliderProps): JSX.Element => {
	let element: HTMLSpanElement | undefined
	let thumbs = 0
	let active = -1
	const min = () => props.min ?? 0
	const max = () => props.max ?? 100
	const step = () => props.step ?? 1
	const orientation = () => props.orientation ?? 'horizontal'
	const [values, setValues] = createControllable<readonly number[]>({
		value: () => props.value,
		defaultValue: () => props.defaultValue ?? [min()],
		equals: (a, b) => a.length === b.length && a.every((value, index) => value === b[index]),
		onChange: next => props.onValueChange?.([...next]),
	})
	let latest: readonly number[] = []

	const change = (index: number, value: number): number | undefined => {
		const result = setThumb(values(), index, value, (props.minStepsBetweenThumbs ?? 0) * step())
		if (!result) return undefined
		latest = result.values
		setValues(result.values)
		return result.index
	}

	const commit = () => {
		if (latest.length > 0) props.onValueCommit?.([...latest])
		latest = []
	}

	const pointerValue = (event: PointerEvent): number => {
		const rect = element!.getBoundingClientRect()
		const vertical = orientation() === 'vertical'
		const backwards = vertical ? !props.inverted : (props.dir === 'rtl') !== (props.inverted ?? false)
		return valueAt(
			vertical ? event.clientY : event.clientX,
			vertical ? { start: rect.top, size: rect.height } : { start: rect.left, size: rect.width },
			{ min: min(), max: max(), step: step(), inverted: backwards },
		)
	}

	const thumbAt = (index: number) =>
		element?.querySelectorAll<HTMLElement>('[data-slot=slider-thumb]')[index] ?? undefined

	const onPointerDown = (event: PointerEvent) => {
		if (props.disabled || !element || event.button !== 0) return
		event.preventDefault()
		const value = pointerValue(event)
		const index = change(closestThumb(values(), value), value) ?? closestThumb(values(), value)
		active = index
		element.setPointerCapture?.(event.pointerId)
		thumbAt(index)?.focus()
	}

	const onPointerMove = (event: PointerEvent) => {
		if (active < 0 || !element?.hasPointerCapture?.(event.pointerId)) return
		const index = change(active, pointerValue(event))
		if (index !== undefined && index !== active) {
			active = index
			thumbAt(index)?.focus()
		}
	}

	const onPointerUp = (event: PointerEvent) => {
		if (active < 0) return
		active = -1
		element?.releasePointerCapture?.(event.pointerId)
		commit()
	}

	return (
		<Context
			value={{
				state: {
					get values() {
						return values()
					},
				},
				actions: { register: () => thumbs++, change, commit },
				meta: {
					get min() {
						return min()
					},
					get max() {
						return max()
					},
					get step() {
						return step()
					},
					get orientation() {
						return orientation()
					},
					get dir() {
						return props.dir ?? 'ltr'
					},
					get inverted() {
						return props.inverted ?? false
					},
					get disabled() {
						return props.disabled ?? false
					},
				},
			}}
		>
			<span
				{...omit(props, ...SLIDER_PROPS)}
				ref={next => {
					element = next
				}}
				data-slot='slider'
				dir={props.dir}
				data-orientation={orientation()}
				data-disabled={props.disabled ? '' : undefined}
				aria-disabled={props.disabled ? 'true' : undefined}
				style={{ position: 'relative', 'touch-action': 'none' }}
				onPointerDown={event => composeEventHandlers(props.onPointerDown, onPointerDown)(event)}
				onPointerMove={onPointerMove}
				onPointerUp={onPointerUp}
				onPointerCancel={onPointerUp}
			>
				{props.children}
				<For each={props.name ? values() : []}>
					{value => <input type='hidden' name={values().length > 1 ? `${props.name}[]` : props.name} value={value} />}
				</For>
			</span>
		</Context>
	)
}

const edgeFor = (meta: SliderContextValue['meta']): 'left' | 'right' | 'top' | 'bottom' => {
	if (meta.orientation === 'vertical') return meta.inverted ? 'top' : 'bottom'
	return (meta.dir === 'rtl') !== meta.inverted ? 'right' : 'left'
}

const Track = (props: JSX.HTMLAttributes<HTMLSpanElement>): JSX.Element => {
	const context = useSlider()
	return (
		<span
			{...props}
			data-slot='slider-track'
			data-orientation={context.meta.orientation}
			data-disabled={context.meta.disabled ? '' : undefined}
		/>
	)
}

const OPPOSITE = { left: 'right', right: 'left', top: 'bottom', bottom: 'top' } as const

const Range = (props: JSX.HTMLAttributes<HTMLSpanElement>): JSX.Element => {
	const context = useSlider()
	const span = createMemo(() => {
		const percents = context.state.values.map(value => percentOf(value, context.meta.min, context.meta.max))
		const start = percents.length > 1 ? Math.min(...percents) : 0
		const end = 100 - Math.max(...percents, 0)
		const edge = edgeFor(context.meta)
		return { [edge]: `${start}%`, [OPPOSITE[edge]]: `${end}%` }
	})
	return (
		<span
			{...omit(props, 'style')}
			data-slot='slider-range'
			data-orientation={context.meta.orientation}
			data-disabled={context.meta.disabled ? '' : undefined}
			style={{ ...span(), ...(props.style as JSX.CSSProperties | undefined) }}
		/>
	)
}

type ThumbProps = Omit<JSX.HTMLAttributes<HTMLSpanElement>, 'onKeyDown'> & {
	onKeyDown?: JSX.EventHandler<HTMLSpanElement, KeyboardEvent>
}

const Thumb = (props: ThumbProps): JSX.Element => {
	const context = useSlider()
	const index = context.actions.register()
	const value = () => context.state.values[index]
	const position = createMemo((): Record<string, string> => {
		const current = value()
		if (current === undefined) return { display: 'none' }
		const edge = edgeFor(context.meta)
		const vertical = context.meta.orientation === 'vertical'
		const shift = edge === 'left' || edge === 'top' ? '-50%' : '50%'
		return {
			position: 'absolute',
			[edge]: `${percentOf(current, context.meta.min, context.meta.max)}%`,
			transform: vertical ? `translateY(${shift})` : `translateX(${shift})`,
		}
	})
	const onKeyDown = (event: KeyboardEvent) => {
		const current = value()
		if (context.meta.disabled || current === undefined) return
		const next = keyStep(current, event.key, context.meta, {
			shift: event.shiftKey,
			dir: context.meta.dir,
			inverted: context.meta.inverted,
		})
		if (next === undefined) return
		event.preventDefault()
		const moved = context.actions.change(index, next)
		if (moved !== undefined && moved !== index) {
			const root = (event.currentTarget as HTMLElement).closest('[data-slot=slider]')
			root?.querySelectorAll<HTMLElement>('[data-slot=slider-thumb]')[moved]?.focus()
		}
		context.actions.commit()
	}
	return (
		<span
			{...omit(props, 'onKeyDown', 'style')}
			data-slot='slider-thumb'
			role='slider'
			tabindex={context.meta.disabled ? undefined : 0}
			aria-valuemin={context.meta.min}
			aria-valuemax={context.meta.max}
			aria-valuenow={value()}
			aria-orientation={context.meta.orientation}
			aria-disabled={context.meta.disabled ? 'true' : undefined}
			data-orientation={context.meta.orientation}
			data-disabled={context.meta.disabled ? '' : undefined}
			style={{ ...position(), ...(props.style as Record<string, string> | undefined) } as JSX.CSSProperties}
			onKeyDown={event => composeEventHandlers(props.onKeyDown, onKeyDown)(event)}
		/>
	)
}

const Slider = { Root, Track, Range, Thumb }

export { Slider, useSlider }
export type { SliderContextValue, SliderProps, ThumbProps as SliderThumbProps }
