'use client'

import { prefersReducedMotion } from '@journ/lift/prefers-reduced-motion'
import { createRequiredContext } from '@journ/lift/required-context'
import { animate } from 'animejs'
import {
	useCallback,
	useLayoutEffect,
	useRef,
	useState,
	type ComponentPropsWithRef,
	type CSSProperties,
	type JSX,
} from 'react'
import type { Styled } from './styled'

type StackContextValue = {
	active: string
	history: string[]
	activate: (value: string) => void
	register: (value: string, element: HTMLElement | null) => void
}

const [StackContext, useStack] = createRequiredContext<StackContextValue>('Stack.Root')
const [ItemContext, useItemValue] = createRequiredContext<string>('Stack.Item')

type RootProps = Omit<ComponentPropsWithRef<'div'>, 'defaultValue'> & {
	defaultValue: string
	onValueChange?: (value: string) => void
}

/**
 * Activating an item moves it to the end of the stack (the front) and the
 * remaining items keep their relative order. Positions are animated with a FLIP
 * transition so every item glides to its new place.
 */
const Root = ({ defaultValue, onValueChange, ...props }: RootProps): JSX.Element => {
	const [history, setHistory] = useState([defaultValue])
	const elements = useRef(new Map<string, HTMLElement>())
	const firstRects = useRef<Map<string, number> | null>(null)
	const active = history[history.length - 1] ?? defaultValue

	const register = useCallback((value: string, element: HTMLElement | null) => {
		if (element) elements.current.set(value, element)
		else elements.current.delete(value)
	}, [])

	const activate = useCallback(
		(value: string) => {
			if (value === active) return
			firstRects.current = new Map(
				[...elements.current].map(([key, element]) => [key, element.getBoundingClientRect().top]),
			)
			setHistory(current => [...current.filter(entry => entry !== value), value])
			onValueChange?.(value)
		},
		[active, onValueChange],
	)

	useLayoutEffect(() => {
		const first = firstRects.current
		firstRects.current = null
		if (!first || prefersReducedMotion()) return

		for (const [value, element] of elements.current) {
			const previous = first.get(value)
			if (previous === undefined) continue
			const delta = previous - element.getBoundingClientRect().top
			if (delta !== 0) animate(element, { translateY: [delta, 0], duration: 300, ease: 'outExpo' })
		}
	}, [history])

	return (
		<StackContext value={{ active, history, activate, register }}>
			<div data-slot='stack' {...props} />
		</StackContext>
	)
}

type ItemProps = Omit<ComponentPropsWithRef<'div'>, 'ref'> & {
	value: string
}

/** Sets `order` and `z-index` inline, so the stack only reorders inside a flex or grid root. */
const Item = ({ value, style, ...props }: ItemProps): JSX.Element => {
	const { active, history, register } = useStack()
	const position = history.indexOf(value) + 1
	const itemStyle: CSSProperties = { ...style, order: position, zIndex: position }

	return (
		<ItemContext value={value}>
			<div
				data-slot='stack-item'
				data-value={value}
				data-active={active === value}
				ref={element => {
					register(value, element)
					return () => register(value, null)
				}}
				{...props}
				style={itemStyle}
			/>
		</ItemContext>
	)
}

const Trigger: Styled<'button'> = ({ onClick, ...props }) => {
	const { active, activate } = useStack()
	const value = useItemValue()

	return (
		<button
			type='button'
			data-slot='stack-trigger'
			aria-expanded={active === value}
			{...props}
			onClick={event => {
				onClick?.(event)
				activate(value)
			}}
		/>
	)
}

/** Inert and hidden while its item is not the active one. */
const Content: Styled<'div'> = props => {
	const { active } = useStack()
	const value = useItemValue()
	const isActive = active === value
	const element = useRef<HTMLDivElement>(null)
	const mounted = useRef(false)

	useLayoutEffect(() => {
		if (!mounted.current) {
			mounted.current = true
			return
		}
		if (!isActive || !element.current || prefersReducedMotion()) return
		animate(element.current, { opacity: [0, 1], translateY: [12, 0], duration: 250, delay: 100, ease: 'outExpo' })
	}, [isActive])

	return (
		<div
			ref={element}
			data-slot='stack-content'
			data-active={isActive}
			inert={!isActive}
			hidden={!isActive}
			{...props}
		/>
	)
}

export { Root, Item, Trigger, Content }
export type { ItemProps, RootProps }
