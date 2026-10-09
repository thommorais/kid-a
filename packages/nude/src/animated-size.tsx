'use client'

import { prefersReducedMotion } from '@journ/lift/prefers-reduced-motion'
import { animate } from 'animejs'
import { useLayoutEffect, useRef, type ComponentPropsWithRef, type JSX } from 'react'

type AnimatedSizeProps = ComponentPropsWithRef<'div'> & {
	/** Animate the width as the content's width changes. */
	width?: boolean
	/** Animate the height as the content's height changes. */
	height?: boolean
	classNames?: { content?: string }
}

/**
 * Follows the size of its content: when the children grow or shrink, the box
 * glides to the new size. The first measure and reduced motion jump straight there.
 */
const AnimatedSize = ({
	width = false,
	height = true,
	classNames,
	style,
	children,
	...props
}: AnimatedSizeProps): JSX.Element => {
	const outer = useRef<HTMLDivElement>(null)
	const inner = useRef<HTMLDivElement>(null)
	const measured = useRef(false)

	useLayoutEffect(() => {
		const box = outer.current
		const content = inner.current
		if (!box || !content) return

		const observer = new ResizeObserver(([entry]) => {
			if (!entry) return
			const sizes: Record<string, [number, number]> = {}
			if (width) sizes.width = [box.offsetWidth, entry.contentRect.width]
			if (height) sizes.height = [box.offsetHeight, entry.contentRect.height]

			if (!measured.current || prefersReducedMotion()) {
				measured.current = true
				for (const [key, [, to]] of Object.entries(sizes)) box.style[key as 'width' | 'height'] = `${to}px`
				return
			}

			animate(box, { ...sizes, duration: 250, ease: 'outExpo' })
		})

		observer.observe(content)
		return () => observer.disconnect()
	}, [width, height])

	return (
		<div ref={outer} data-slot='animated-size' {...props} style={{ overflow: 'hidden', ...style }}>
			<div ref={inner} className={classNames?.content} style={width ? { width: 'fit-content' } : undefined}>
				{children}
			</div>
		</div>
	)
}

export { AnimatedSize }
export type { AnimatedSizeProps }
