declare module 'virtual:ok-computer-solid-demos' {
	export function mountDemo(
		host: HTMLElement,
		example: 'chat' | 'work' | 'ai-sdk',
		library?: 'bloom' | 'lotus',
	): () => void
}
