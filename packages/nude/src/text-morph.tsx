'use client'

import { prefersReducedMotion } from '@journ/lift/prefers-reduced-motion'
import { animate } from 'animejs'
import { useLayoutEffect, useRef, type ComponentPropsWithRef, type ElementType, type JSX } from 'react'
import { visuallyHidden } from './lib/visually-hidden'

type TextMorphProps = Omit<ComponentPropsWithRef<'span'>, 'children'> & {
	children: string
	as?: ElementType
	classNames?: { label?: string; char?: string }
}

/**
 * Plays text one character at a time. When the text changes, only the characters
 * that differ drop in again. Screen readers get the whole string once.
 */
const TextMorph = ({
	children: text,
	as: Component = 'span',
	classNames,
	style,
	...props
}: TextMorphProps): JSX.Element => {
	const root = useRef<HTMLElement>(null)
	const previous = useRef(text)

	useLayoutEffect(() => {
		const before = [...previous.current]
		previous.current = text
		if (!root.current || prefersReducedMotion()) return

		const chars = [...text]
		const letters = root.current.querySelectorAll<HTMLElement>('[data-char]')
		let order = 0
		for (const [index, char] of chars.entries()) {
			const element = letters[index]
			if (!element || char === before[index]) continue
			animate(element, { opacity: [0, 1], translateY: [6, 0], duration: 220, delay: order++ * 18, ease: 'outQuad' })
		}
	}, [text])

	return (
		<Component ref={root} data-slot='text-morph' {...props} style={{ whiteSpace: 'pre', ...style }}>
			<span data-slot='text-morph-label' className={classNames?.label} style={visuallyHidden}>
				{text}
			</span>
			<span aria-hidden>
				{[...text].map((char, index) => (
					<span
						key={index}
						data-char
						className={classNames?.char}
						style={{ display: 'inline-block', whiteSpace: 'pre' }}
					>
						{char}
					</span>
				))}
			</span>
		</Component>
	)
}

export { TextMorph }
export type { TextMorphProps }
