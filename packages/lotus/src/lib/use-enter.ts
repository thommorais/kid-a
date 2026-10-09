import { prefersReducedMotion } from '@journ/lift/prefers-reduced-motion'
import { animate } from 'animejs'
import { useLayoutEffect, useRef, type RefObject } from 'react'

type Keyframes = Parameters<typeof animate>[1]

const useEnter = <T extends HTMLElement>(keyframes: Keyframes): RefObject<T | null> => {
	const element = useRef<T>(null)

	useLayoutEffect(() => {
		if (!element.current || prefersReducedMotion()) return
		animate(element.current, keyframes)
		// oxlint-disable-next-line react-hooks/exhaustive-deps
	}, [])

	return element
}

const usePopEnter = (duration = 200): RefObject<HTMLDivElement | null> =>
	useEnter<HTMLDivElement>({ opacity: [0, 1], scale: [0.96, 1], duration, ease: 'outQuad' })

const useDropEnter = (): RefObject<HTMLDivElement | null> =>
	useEnter<HTMLDivElement>({ opacity: [0, 1], translateY: [4, 0], duration: 180, ease: 'outQuad' })

const useOverlayEnter = (): RefObject<HTMLDivElement | null> =>
	useEnter<HTMLDivElement>({ opacity: [0, 1], duration: 200, ease: 'outQuad' })

const modalPanelEnter: Keyframes = {
	opacity: [0, 1],
	scale: [0.85, 1],
	duration: 200,
	ease: 'outExpo',
}

const useExpand = <T extends HTMLElement>(): RefObject<T | null> => {
	const element = useRef<T>(null)

	useLayoutEffect(() => {
		const node = element.current
		if (!node || prefersReducedMotion()) return
		animate(node, {
			height: [0, node.scrollHeight],
			opacity: [0, 1],
			duration: 200,
			ease: 'outQuad',
			onComplete: () => {
				node.style.height = ''
			},
		})
	}, [])

	return element
}

export { modalPanelEnter, useDropEnter, useEnter, useExpand, useOverlayEnter, usePopEnter }
