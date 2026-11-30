declare module 'virtual:lotus-solid-demos' {
	const mountDemo: import('./types').MountDemo
	export { mountDemo }
}

declare module 'virtual:lotus-solid-style-parity' {
	export const mountComparison: (host: HTMLElement, scope?: 'all' | 'midday') => () => void
}
