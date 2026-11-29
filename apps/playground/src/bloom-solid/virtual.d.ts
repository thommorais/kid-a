declare module 'virtual:bloom-solid-demos' {
	const mountDemo: import('./types').MountDemo
	export { mountDemo }
}

declare module 'virtual:bloom-solid-style-parity' {
	export const mountComparison: (host: HTMLElement, scope?: 'all' | 'midday') => () => void
}
