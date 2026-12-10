import { Dynamic, type JSX, type ValidComponent } from '@solidjs/web'
import { animate } from 'animejs'
import { For, createEffect, omit } from 'solid-js'

type TextMorphProps = Omit<JSX.HTMLAttributes<HTMLSpanElement>, 'children' | 'style'> & {
	children: string
	as?: ValidComponent
	classes?: { label?: string; char?: string }
	style?: JSX.CSSProperties
}

const visuallyHidden: JSX.CSSProperties = {
	position: 'absolute',
	width: '1px',
	height: '1px',
	padding: '0',
	margin: '-1px',
	overflow: 'hidden',
	clip: 'rect(0, 0, 0, 0)',
	'white-space': 'nowrap',
	border: '0',
}

const prefersReducedMotion = (): boolean =>
	typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true

const TextMorph = (props: TextMorphProps): JSX.Element => {
	let root: HTMLElement | undefined

	createEffect(
		() => props.children,
		(text, previous) => {
			if (previous === undefined || !root || prefersReducedMotion()) return
			const before = [...previous]
			const letters = root.querySelectorAll<HTMLElement>('[data-char]')
			let order = 0
			for (const [index, char] of [...text].entries()) {
				const element = letters[index]
				if (!element || char === before[index]) continue
				animate(element, { opacity: [0, 1], translateY: [6, 0], duration: 220, delay: order++ * 18, ease: 'outQuad' })
			}
		},
	)

	return (
		<Dynamic
			component={props.as ?? 'span'}
			{...omit(props, 'as', 'children', 'classes', 'style', 'ref')}
			ref={(element: HTMLElement) => {
				root = element
			}}
			data-slot='text-morph'
			style={{ 'white-space': 'pre', ...props.style }}
		>
			<span data-slot='text-morph-label' class={props.classes?.label} style={visuallyHidden}>
				{props.children}
			</span>
			<span aria-hidden='true'>
				<For each={[...props.children]} keyed={false}>
					{char => (
						<span data-char='' class={props.classes?.char} style={{ display: 'inline-block', 'white-space': 'pre' }}>
							{char()}
						</span>
					)}
				</For>
			</span>
		</Dynamic>
	)
}

export { TextMorph }
export type { TextMorphProps }
