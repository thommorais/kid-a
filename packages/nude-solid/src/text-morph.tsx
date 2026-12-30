import { Dynamic, type JSX, type ValidComponent } from '@solidjs/web'
import { For, createEffect, omit } from 'solid-js'
import { outQuad, play, reducedMotion } from './lib/animation.js'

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

const TextMorph = (props: TextMorphProps): JSX.Element => {
	let root: HTMLElement | undefined

	createEffect(
		() => props.children,
		(text, previous) => {
			if (previous === undefined || !root || reducedMotion()) return
			const before = [...previous]
			const letters = root.querySelectorAll<HTMLElement>('[data-char]')
			const running: Animation[] = []
			for (const [index, char] of [...text].entries()) {
				const element = letters[index]
				if (!element?.animate || char === before[index]) continue
				running.push(
					play(
						element,
						{ opacity: [0, 1], transform: ['translateY(6px)', 'translateY(0px)'] },
						{ duration: 220, delay: running.length * 18, easing: outQuad, fill: 'backwards' },
					),
				)
			}
			return () => {
				for (const animation of running) animation.cancel()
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
