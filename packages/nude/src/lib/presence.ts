'use client'

import { useLayoutEffect, useState, type RefObject } from 'react'

type Presence = { present: boolean; state: 'open' | 'closed' }

const usePresence = (open: boolean, ref: RefObject<HTMLElement | null>): Presence => {
	const [present, setPresent] = useState(open)
	const [previousOpen, setPreviousOpen] = useState(open)
	if (open !== previousOpen) {
		setPreviousOpen(open)
		if (open) setPresent(true)
	}
	useLayoutEffect(() => {
		if (open || !present) return
		if (!ref.current?.getAnimations?.({ subtree: true }).length) {
			setPresent(false)
			return
		}
		let active = true
		const frame = requestAnimationFrame(() => {
			const animations = (ref.current?.getAnimations?.({ subtree: true }) ?? []).filter(
				animation =>
					animation.playState !== 'paused' &&
					animation.playbackRate !== 0 &&
					animation.effect?.getComputedTiming().endTime !== Infinity,
			)
			void Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
				if (active) setPresent(false)
			})
		})
		return () => {
			active = false
			cancelAnimationFrame(frame)
		}
	}, [open, present, ref])
	return { present: open || present, state: open ? 'open' : 'closed' }
}

export { usePresence }
export type { Presence }
