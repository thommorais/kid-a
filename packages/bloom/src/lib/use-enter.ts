import { prefersReducedMotion } from '@journ/lift'
import { animate } from 'animejs'
import { useLayoutEffect, useRef } from 'react'

const useEnter = <T extends HTMLElement>(keyframes: Parameters<typeof animate>[1]) => {
	const element = useRef<T>(null)

	useLayoutEffect(() => {
		if (!element.current || prefersReducedMotion()) return
		animate(element.current, keyframes)
		// oxlint-disable-next-line react-hooks/exhaustive-deps
	}, [])

	return element
}

const usePopEnter = (duration = 200) =>
	useEnter<HTMLDivElement>({ opacity: [0, 1], scale: [0.96, 1], duration, ease: 'outQuad' })

const useDropEnter = () =>
	useEnter<HTMLDivElement>({ opacity: [0, 1], translateY: [4, 0], duration: 180, ease: 'outQuad' })

const useOverlayEnter = () => useEnter<HTMLDivElement>({ opacity: [0, 1], duration: 200, ease: 'outQuad' })

const modalPanelEnter = {
	opacity: [0, 1],
	scale: [0.85, 1],
	duration: 200,
	ease: 'outExpo',
} as const satisfies Parameters<typeof animate>[1]

const useExpand = <T extends HTMLElement>() => {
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
