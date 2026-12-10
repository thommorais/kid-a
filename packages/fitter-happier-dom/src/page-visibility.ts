type Visibility = {
	readonly visible: () => boolean
	readonly onChange: (listener: (visible: boolean) => void) => () => void
	readonly onLeave: (listener: () => void) => () => void
}

const HIDDEN: DocumentVisibilityState = 'hidden'

const isVisible = (): boolean => document.visibilityState !== HIDDEN

const pageVisibility = (): Visibility => ({
	visible: isVisible,
	onChange: listener => {
		const handle = () => listener(isVisible())
		document.addEventListener('visibilitychange', handle)

		return () => document.removeEventListener('visibilitychange', handle)
	},
	onLeave: listener => {
		const handle = (event: PageTransitionEvent) => {
			if (!event.persisted) listener()
		}
		window.addEventListener('pagehide', handle)

		return () => window.removeEventListener('pagehide', handle)
	},
})

export { pageVisibility }
