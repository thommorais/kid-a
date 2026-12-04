'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import { useLayoutEffect, useRef, useState, type ComponentPropsWithRef, type JSX, type ReactNode } from 'react'
import { parseRatio, type AspectRatioValue } from './lib/aspect-ratio'
import { mergeRefs } from './lib/merge-refs'

type MediaState = 'loading' | 'loaded' | 'error'

const [AspectRatioContext, useAspectRatio] = createRequiredContext<{ state: MediaState | null }>('AspectRatio.Root')

const mediaSelector = ':scope > img, :scope > picture > img, :scope > video'

const readMediaState = (media: Element): MediaState => {
	if (media instanceof HTMLImageElement) {
		if (!media.getAttribute('src') && !media.getAttribute('srcset')) return 'loading'
		if (!media.complete) return 'loading'
		return media.naturalWidth > 0 ? 'loaded' : 'error'
	}
	if (media instanceof HTMLVideoElement) {
		if (media.error || media.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) return 'error'
		return media.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA ? 'loaded' : 'loading'
	}
	return 'loaded'
}

/** Tracks the load state of the image or video that is a direct child of the container. `null` when there is none. */
const useMediaState = (container: React.RefObject<HTMLElement | null>): MediaState | null => {
	const [state, setState] = useState<MediaState | null>(null)

	useLayoutEffect(() => {
		const element = container.current
		if (!element) return

		const findMedia = () => element.querySelector(mediaSelector)
		const sync = () => {
			const media = findMedia()
			setState(media ? readMediaState(media) : null)
		}
		const isOwn = (target: EventTarget | null) => {
			const media = findMedia()
			return (
				media !== null && (target === media || (target instanceof HTMLSourceElement && target.parentElement === media))
			)
		}
		const onLoad = (event: Event) => {
			if (isOwn(event.target)) setState('loaded')
		}
		const onError = (event: Event) => {
			if (isOwn(event.target)) setState('error')
		}

		// load and error do not bubble, so the container listens in the capture phase.
		element.addEventListener('load', onLoad, true)
		element.addEventListener('loadeddata', onLoad, true)
		element.addEventListener('error', onError, true)
		const observer = new MutationObserver(sync)
		observer.observe(element, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'srcset'] })
		sync()

		return () => {
			element.removeEventListener('load', onLoad, true)
			element.removeEventListener('loadeddata', onLoad, true)
			element.removeEventListener('error', onError, true)
			observer.disconnect()
		}
	}, [container])

	return state
}

type RootProps = ComponentPropsWithRef<'div'> & {
	/** Width divided by height: `1.5`, `'1.5'`, `'16/9'` or `'4:3'`. Defaults to a square. */
	ratio?: AspectRatioValue
}

const Root = ({ ratio, style, ref, ...props }: RootProps): JSX.Element => {
	const container = useRef<HTMLDivElement>(null)
	const state = useMediaState(container)

	return (
		<AspectRatioContext value={{ state }}>
			<div
				data-slot='aspect-ratio'
				data-state={state ?? undefined}
				aria-busy={state === 'loading' || undefined}
				ref={mergeRefs(container, ref)}
				style={{ ...style, aspectRatio: parseRatio(ratio) }}
				{...props}
			/>
		</AspectRatioContext>
	)
}

/** Fills the box while the media loads, and stays when it fails. */
const Placeholder = (props: ComponentPropsWithRef<'span'>): ReactNode => {
	const { state } = useAspectRatio()
	if (state !== 'loading' && state !== 'error') return null

	return <span data-slot='aspect-ratio-placeholder' data-state={state} aria-hidden {...props} />
}

/** Shown over the placeholder when the media fails to load. */
const Fallback = (props: ComponentPropsWithRef<'span'>): ReactNode => {
	const { state } = useAspectRatio()
	if (state !== 'error') return null

	return <span data-slot='aspect-ratio-fallback' aria-hidden {...props} />
}

export { Root, Placeholder, Fallback }
export type { MediaState, RootProps }
