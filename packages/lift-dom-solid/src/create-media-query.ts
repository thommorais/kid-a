import { createEffect, createSignal, type Accessor } from 'solid-js'

export const breakpoints = {
	sm: '(min-width: 40rem)',
	md: '(min-width: 48rem)',
	'max-md': '(width < 48rem)',
	lg: '(min-width: 64rem)',
	'max-lg': '(width < 64rem)',
} as const

export type Breakpoint = keyof typeof breakpoints

export function createMediaQuery(query: string | Accessor<string>) {
	const [matches, setMatches] = createSignal(false)
	createEffect(
		() => (typeof query === 'function' ? query() : query),
		current => {
			if (!window.matchMedia) return
			const media = window.matchMedia(current)
			const update = () => setMatches(media.matches)
			media.addEventListener('change', update)
			update()
			return () => media.removeEventListener('change', update)
		},
	)
	return matches
}

export function createBreakpoint(name: Breakpoint | Accessor<Breakpoint>) {
	return createMediaQuery(() => breakpoints[typeof name === 'function' ? name() : name])
}
