'use client'

import { moveFocus, rovingStop, type Orientation } from '@journ/fitter-happier/roving'
import {
	useLayoutEffect,
	useRef,
	type ComponentPropsWithRef,
	type FocusEvent,
	type JSX,
	type KeyboardEvent,
} from 'react'
import { useMergedRef } from './merge-refs'
import { Slot } from './slot'

type GroupProps = Omit<ComponentPropsWithRef<'div'>, 'dir' | 'defaultValue'> & {
	asChild?: boolean
	dir?: 'ltr' | 'rtl'
	orientation?: Orientation
	loop?: boolean
}

type RovingProps = GroupProps & {
	mode: 'toggle' | 'radio' | 'tabs' | 'accordion'
	rovingFocus?: boolean
}

const itemsOf = (root: HTMLElement): HTMLElement[] =>
	Array.from(root.querySelectorAll<HTMLElement>('[data-roving-item]')).filter(
		item => item.closest('[data-roving-group]') === root,
	)

const unavailable = (item: HTMLElement): boolean =>
	item.matches(':disabled, [data-disabled]') ||
	!!item.closest('[hidden], [inert]') ||
	item.checkVisibility?.({ visibilityProperty: true }) === false

const updateStop = (root: HTMLElement, remembered: HTMLElement | null) => {
	const items = itemsOf(root)
	const stop = rovingStop(
		items.map((item, index) => ({
			key: String(index),
			disabled: unavailable(item),
			preferred: item.matches('[data-state="on"], [data-state="active"], [data-state="checked"]'),
		})),
		remembered ? String(items.indexOf(remembered)) : null,
	)
	for (const [index, item] of items.entries()) {
		const next = String(index) === stop && !unavailable(item) ? 0 : -1
		if (item.tabIndex !== next) item.tabIndex = next
	}
}

const RovingGroup = ({
	mode,
	asChild,
	orientation,
	dir = 'ltr',
	loop = true,
	rovingFocus = true,
	ref,
	onKeyDown,
	onFocus,
	onBlur,
	...props
}: RovingProps): JSX.Element => {
	const Component = asChild ? Slot : 'div'
	const element = useRef<HTMLDivElement>(null)
	const remembered = useRef<HTMLElement | null>(null)
	const singleStop = rovingFocus && mode !== 'accordion'

	useLayoutEffect(() => {
		const root = element.current
		if (!root || !singleStop) return
		const sync = () => updateStop(root, remembered.current)
		sync()
		const observer = new MutationObserver(sync)
		observer.observe(root, {
			subtree: true,
			childList: true,
			attributes: true,
			attributeFilter: ['hidden', 'inert', 'disabled', 'data-disabled', 'data-state', 'class', 'style'],
		})
		return () => observer.disconnect()
	})

	const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
		onFocus?.(event)
		if (event.defaultPrevented || !singleStop) return
		if (!itemsOf(event.currentTarget).includes(event.target)) return
		remembered.current = event.target
		updateStop(event.currentTarget, event.target)
	}

	const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
		onBlur?.(event)
		if (!singleStop || mode === 'toggle' || event.currentTarget.contains(event.relatedTarget)) return
		remembered.current = null
		updateStop(event.currentTarget, null)
	}

	const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		onKeyDown?.(event)
		if (!rovingFocus || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
			return
		if (!(event.target instanceof HTMLElement) || !event.target.hasAttribute('data-roving-item')) return
		const items = itemsOf(event.currentTarget)
		const current = items.indexOf(event.target)
		if (current < 0) return
		const next = moveFocus({ current, key: event.key, disabled: items.map(unavailable), orientation, dir, loop })
		if (next === undefined) return
		event.preventDefault()
		const target = items[next]
		if (!target || next === current) return
		target.focus()
		if (mode === 'radio') target.click()
	}

	return (
		<Component
			ref={useMergedRef(element, ref)}
			dir={dir}
			data-roving-group={mode}
			data-orientation={orientation}
			onKeyDown={handleKeyDown}
			onFocus={handleFocus}
			onBlur={handleBlur}
			{...props}
		/>
	)
}

export { RovingGroup }
export type { GroupProps }
