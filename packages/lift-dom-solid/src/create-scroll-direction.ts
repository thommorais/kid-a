import { createSignal, onSettled } from 'solid-js'

type ScrollDirection = 'up' | 'down' | 'unknown'

const createScrollDirection = () => {
	let lastScrollTop = 0
	const [scrollDirection, setScrollDirection] = createSignal<ScrollDirection>('unknown')
	let isResizing = false
	let resizeTimer: number | undefined

	const handleScroll = () => {
		if (isResizing) {
			return
		}

		const currentScrollTop = window.scrollY || document.documentElement.scrollTop
		setScrollDirection(currentScrollTop < lastScrollTop ? 'up' : 'down')
		lastScrollTop = currentScrollTop
	}

	onSettled(() => {
		const handleResize = () => {
			isResizing = true
			window.clearTimeout(resizeTimer)
			resizeTimer = window.setTimeout(() => {
				isResizing = false
			}, 300)
		}

		window.addEventListener('scroll', handleScroll)
		window.addEventListener('resize', handleResize)

		return () => {
			window.removeEventListener('scroll', handleScroll)
			window.removeEventListener('resize', handleResize)
			clearTimeout(resizeTimer)
		}
	})

	return scrollDirection
}

export { createScrollDirection }
