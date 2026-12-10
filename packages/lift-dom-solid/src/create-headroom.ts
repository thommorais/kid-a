import { clamp } from '@journ/fitter-happier/clamp'
import { createMemo, createEffect } from 'solid-js'
import { createScrollDirection } from './create-scroll-direction'
import { createWindowScroll } from './create-window-scroll'

type HeadroomInput = {
	fixedAt?: number
	scrollDistance?: number
	onPin?: () => void
	onFix?: () => void
	onRelease?: () => void
}

type Anchor = {
	fixed: boolean
	isScrollingUp: boolean
	scrollY: number
	progress: number
}

const isFixed = (current: number, fixedAt: number): boolean => current <= fixedAt
const isPinned = (current: number, previous: number): boolean => current <= previous
const isReleased = (current: number, previous: number, fixedAt: number): boolean =>
	!isPinned(current, previous) && !isFixed(current, fixedAt)

const progressFrom = ({ isScrollingUp, scrollY, progress }: Anchor, scrollPosition: number, scrollDistance: number) => {
	const delta = Math.abs(scrollPosition - scrollY) / scrollDistance
	return clamp(progress + (isScrollingUp ? delta : -delta), 0, 1)
}

const advanceAnchor = (
	anchor: Anchor,
	scrollPosition: number,
	previousPosition: number,
	fixedAt: number,
	isScrollingUp: boolean,
	scrollDistance: number,
): Anchor => {
	const fixed = isFixed(scrollPosition, fixedAt)

	if (anchor.fixed !== fixed) {
		return { fixed, isScrollingUp, scrollY: fixed ? scrollPosition : fixedAt, progress: 1 }
	}

	if (!fixed && anchor.isScrollingUp !== isScrollingUp) {
		return {
			fixed,
			isScrollingUp,
			scrollY: previousPosition,
			progress: progressFrom(anchor, previousPosition, scrollDistance),
		}
	}

	return anchor
}

export function createHeadroom(options: HeadroomInput = {}) {
	const direction = createScrollDirection()
	const [position] = createWindowScroll()
	const fixed = createMemo(() => isFixed(position().y, options.fixedAt ?? 0))
	const shouldPin = createMemo(() => fixed() || direction() === 'up')
	createEffect(shouldPin, (pinned, previous) => {
		if (pinned) options.onPin?.()
		else if (previous) options.onRelease?.()
	})
	createEffect(fixed, value => {
		if (value) options.onFix?.()
	})

	const scroll = createMemo<{ anchor: Anchor; y: number; progress: number }>(previous => {
		const y = position().y
		const up = direction() === 'up'
		const distance = options.scrollDistance ?? 100
		const anchor = previous
			? advanceAnchor(previous.anchor, y, previous.y, options.fixedAt ?? 0, up, distance)
			: { fixed: fixed(), isScrollingUp: up, scrollY: y, progress: fixed() ? 1 : 0 }
		return { anchor, y, progress: fixed() ? 1 : progressFrom(anchor, y, distance) }
	})
	const scrollProgress = createMemo(() => scroll().progress)
	return { pinned: () => scrollProgress() > 0, scrollProgress }
}
export { isFixed, isPinned, isReleased }
export type { HeadroomInput }
