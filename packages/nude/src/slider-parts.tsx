'use client'

import {
	closestThumb,
	keyStep,
	percentOf,
	setThumb,
	valueAt,
	type Range as Bounds,
} from '@journ/fitter-happier/slider-math'
import { createRequiredContext } from '@journ/lift/required-context'
import { useControllableState } from '@journ/lift/use-controllable-state'
import { useRef, useState, type ComponentPropsWithRef, type JSX, type PointerEvent } from 'react'
import { HiddenInput } from './lib/hidden-input'
import { useMergedRef } from './lib/merge-refs'
import { useFormReset, useOrderedParts } from './lib/ordered-parts'
import { Slot } from './lib/slot'

type SpanProps = ComponentPropsWithRef<'span'> & { asChild?: boolean }
type RootProps = Omit<SpanProps, 'dir' | 'defaultValue'> &
	Partial<Bounds> & {
		value?: number[]
		defaultValue?: number[]
		onValueChange?: (values: number[]) => void
		onValueCommit?: (values: number[]) => void
		minStepsBetweenThumbs?: number
		dir?: 'ltr' | 'rtl'
		orientation?: 'horizontal' | 'vertical'
		inverted?: boolean
		disabled?: boolean
		form?: string
		name?: string
	}
type ThumbProps = SpanProps & { name?: string }
type Drag = { id: number; index: number; start: number[]; current: number[] }
const opposite = { left: 'right', right: 'left', top: 'bottom', bottom: 'top' } as const

const [SliderContext, useSlider] = createRequiredContext<{
	values: number[]
	thumbs: HTMLElement[]
	bounds: Bounds
	edge: keyof typeof opposite
	orientation: 'horizontal' | 'vertical'
	dir: 'ltr' | 'rtl'
	inverted: boolean
	disabled: boolean
	form?: string
	name?: string
	stepTo: (index: number, next: number) => void
}>('Slider.Root')

const equal = (a: number[], b: number[]) => a.length === b.length && a.every((value, i) => value === b[i])

const Root = ({
	asChild,
	min = 0,
	max = 100,
	step = 1,
	minStepsBetweenThumbs = 0,
	value,
	defaultValue = [min],
	onValueChange,
	onValueCommit,
	dir = 'ltr',
	orientation = 'horizontal',
	inverted = false,
	disabled = false,
	name,
	form,
	ref,
	style,
	onPointerDown,
	onPointerMove,
	onPointerUp,
	onPointerCancel,
	onLostPointerCapture,
	...props
}: RootProps): JSX.Element => {
	const Component = asChild ? Slot : 'span'
	const element = useRef<HTMLSpanElement>(null)
	const thumbs = useOrderedParts<HTMLElement>(element, '[data-slider-thumb]', '[data-slider-root]')
	const drag = useRef<Drag | null>(null)
	const [stored, setValues] = useControllableState(value, defaultValue, onValueChange)
	const values = stored ?? []
	const bounds = { min, max, step }
	const vertical = orientation === 'vertical'
	const backwards = vertical ? !inverted : (dir === 'rtl') !== inverted
	const edge = vertical ? (backwards ? 'bottom' : 'top') : backwards ? 'right' : 'left'

	useFormReset(element, form, () => {
		if (value === undefined && !equal(values, defaultValue)) setValues(defaultValue)
	})

	const change = (current: number[], index: number, next: number) => {
		if (disabled || current[index] === undefined || current[index] === next) return
		const moved = setThumb(current, index, next, minStepsBetweenThumbs * step)
		if (!moved) return
		setValues(moved.values)
		if (moved.index !== index) thumbs[moved.index]?.focus()
		return moved
	}
	const stepTo = (index: number, next: number) => {
		const moved = change(values, index, next)
		if (moved) onValueCommit?.(moved.values)
	}
	const pointerValue = (event: PointerEvent<HTMLSpanElement>) => {
		const rect = event.currentTarget.getBoundingClientRect()
		return valueAt(
			vertical ? event.clientY : event.clientX,
			vertical ? { start: rect.top, size: rect.height } : { start: rect.left, size: rect.width },
			{ ...bounds, inverted: backwards },
		)
	}
	const move = (active: Drag, next: number) => {
		const moved = change(active.current, active.index, next)
		if (moved) drag.current = { ...active, index: moved.index, current: moved.values }
	}
	const finish = (event: PointerEvent<HTMLSpanElement>) => {
		const active = drag.current
		if (!active || active.id !== event.pointerId) return
		drag.current = null
		if (event.currentTarget.hasPointerCapture?.(active.id)) event.currentTarget.releasePointerCapture(active.id)
		if (!disabled && !event.defaultPrevented && !equal(active.start, active.current)) onValueCommit?.(active.current)
	}

	return (
		<SliderContext value={{ values, thumbs, bounds, edge, orientation, dir, inverted, disabled, form, name, stepTo }}>
			<Component
				ref={useMergedRef(element, ref)}
				data-slot='slider'
				data-slider-root=''
				dir={dir}
				data-orientation={orientation}
				data-disabled={disabled ? '' : undefined}
				aria-disabled={disabled || undefined}
				style={{ position: 'relative', touchAction: 'none', ...style }}
				onPointerDown={event => {
					onPointerDown?.(event)
					if (disabled || event.defaultPrevented || event.button !== 0 || drag.current || !values.length) return
					event.preventDefault()
					const next = pointerValue(event)
					const target = event.target
					const pressed = thumbs.findIndex(thumb => target instanceof Node && thumb.contains(target))
					const index = pressed < 0 ? closestThumb(values, next) : pressed
					drag.current = { id: event.pointerId, index, start: values, current: values }
					event.currentTarget.setPointerCapture?.(event.pointerId)
					thumbs[index]?.focus()
					if (pressed < 0) move(drag.current, next)
				}}
				onPointerMove={event => {
					onPointerMove?.(event)
					const active = drag.current
					if (active && active.id === event.pointerId && !event.defaultPrevented) move(active, pointerValue(event))
				}}
				onPointerUp={event => {
					onPointerUp?.(event)
					finish(event)
				}}
				onPointerCancel={event => {
					onPointerCancel?.(event)
					finish(event)
				}}
				onLostPointerCapture={event => {
					onLostPointerCapture?.(event)
					finish(event)
				}}
				{...props}
			/>
		</SliderContext>
	)
}

const Track = ({ asChild, ...props }: SpanProps): JSX.Element => {
	const Component = asChild ? Slot : 'span'
	const { orientation, disabled } = useSlider()
	return (
		<Component
			data-slot='slider-track'
			data-orientation={orientation}
			data-disabled={disabled ? '' : undefined}
			{...props}
		/>
	)
}

const Range = ({ asChild, style, ...props }: SpanProps): JSX.Element => {
	const Component = asChild ? Slot : 'span'
	const { values, bounds, edge, orientation, disabled } = useSlider()
	const percents = values.map(value => percentOf(value, bounds.min, bounds.max))
	const start = percents.length > 1 ? Math.min(...percents) : 0
	const end = 100 - Math.max(0, ...percents)
	return (
		<Component
			data-slot='slider-range'
			data-orientation={orientation}
			data-disabled={disabled ? '' : undefined}
			style={{ [edge]: `${start}%`, [opposite[edge]]: `${end}%`, ...style }}
			{...props}
		/>
	)
}

const Thumb = ({ asChild, name, ref, onKeyDown, ...props }: ThumbProps): JSX.Element => {
	const Component = asChild ? Slot : 'span'
	const {
		values,
		bounds,
		edge,
		thumbs,
		orientation,
		disabled,
		dir,
		inverted,
		stepTo,
		form,
		name: groupName,
	} = useSlider()
	const [node, setNode] = useState<HTMLSpanElement | null>(null)
	const index = node ? thumbs.indexOf(node) : -1
	const value = values[index]
	const percent = percentOf(value ?? bounds.min, bounds.min, bounds.max)
	const offset = edge === 'left' || edge === 'top' ? -percent : percent
	const axis = orientation === 'vertical' ? 'Y' : 'X'
	const field = name ?? (groupName && values.length > 1 ? `${groupName}[]` : groupName)
	const label =
		values.length === 2
			? index === 0
				? 'Minimum'
				: 'Maximum'
			: values.length > 2
				? `Value ${index + 1} of ${values.length}`
				: undefined
	return (
		<>
			<span
				style={{
					position: 'absolute',
					[edge]: `${percent}%`,
					transform: `translate${axis}(${offset}%)`,
					display: value === undefined ? 'none' : undefined,
				}}
			>
				<Component
					data-slot='slider-thumb'
					data-slider-thumb=''
					role='slider'
					ref={useMergedRef(setNode, ref)}
					tabIndex={disabled ? undefined : 0}
					aria-label={label}
					aria-valuenow={value}
					aria-valuemin={bounds.min}
					aria-valuemax={bounds.max}
					aria-orientation={orientation}
					aria-disabled={disabled || undefined}
					data-disabled={disabled ? '' : undefined}
					data-orientation={orientation}
					onKeyDown={event => {
						onKeyDown?.(event)
						if (event.defaultPrevented || disabled || value === undefined) return
						const next = keyStep(value, event.key, bounds, { dir, inverted, shift: event.shiftKey })
						if (next === undefined) return
						event.preventDefault()
						stepTo(index, next)
					}}
					{...props}
				/>
			</span>
			{field && value !== undefined && <HiddenInput name={field} value={value} disabled={disabled} form={form} />}
		</>
	)
}

export { Root, Track, Range, Thumb }
