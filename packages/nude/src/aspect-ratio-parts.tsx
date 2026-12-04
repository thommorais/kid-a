'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import { useLayoutEffect, useState, type ComponentPropsWithRef, type JSX, type ReactNode } from 'react'
import { parseRatio, type AspectRatioValue } from './lib/aspect-ratio'
import { useMergedRef } from './lib/merge-refs'

type MediaState = 'loading' | 'loaded' | 'error'

const [AspectRatioContext, useAspectRatio] = createRequiredContext<{ state: MediaState | null }>('AspectRatio.Root')

const mediaSelector = ':scope > img, :scope > picture > img, :scope > video'

const readImageState = (image: HTMLImageElement): MediaState => {
	if (!image.getAttribute('src') && !image.getAttribute('srcset')) return 'loading'
	if (!image.complete) return 'loading'
	return image.naturalWidth > 0 ? 'loaded' : 'error'
}

const readVideoState = (video: HTMLVideoElement): MediaState => {
	if (video.error || video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) return 'error'
	return video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA ? 'loaded' : 'loading'
}

const readMediaState = (media: Element | null): MediaState | null => {
	if (media instanceof HTMLImageElement) return readImageState(media)
	if (media instanceof HTMLVideoElement) return readVideoState(media)
	return media ? 'loaded' : null
}

const isMediaEvent = (media: Element | null, target: EventTarget | null): boolean =>
	media !== null && (target === media || (target instanceof HTMLSourceElement && target.parentElement === media))

const useMediaState = (container: HTMLElement | null): MediaState | null => {
	const [state, setState] = useState<MediaState | null>(null)

	useLayoutEffect(() => {
		if (!container) return

		const findMedia = () => container.querySelector(mediaSelector)
		const sync = () => setState(readMediaState(findMedia()))
		const settle = (next: MediaState) => (event: Event) => {
			if (isMediaEvent(findMedia(), event.target)) setState(next)
		}
		const onLoad = settle('loaded')
		const onError = settle('error')
		const observer = new MutationObserver(sync)

		container.addEventListener('load', onLoad, true)
		container.addEventListener('loadeddata', onLoad, true)
		container.addEventListener('error', onError, true)
		observer.observe(container, {
			childList: true,
			subtree: true,
			attributes: true,
			attributeFilter: ['src', 'srcset'],
		})
		sync()

		return () => {
			container.removeEventListener('load', onLoad, true)
			container.removeEventListener('loadeddata', onLoad, true)
			container.removeEventListener('error', onError, true)
			observer.disconnect()
		}
	}, [container])

	return state
}

type RootProps = ComponentPropsWithRef<'div'> & {
	ratio?: AspectRatioValue
}

const Root = ({ ratio, style, ref, ...props }: RootProps): JSX.Element => {
	const [container, setContainer] = useState<HTMLDivElement | null>(null)
	const state = useMediaState(container)

	return (
		<AspectRatioContext value={{ state }}>
			<div
				data-slot='aspect-ratio'
				data-state={state ?? undefined}
				aria-busy={state === 'loading' || undefined}
				ref={useMergedRef(setContainer, ref)}
				style={{ ...style, aspectRatio: parseRatio(ratio) }}
				{...props}
			/>
		</AspectRatioContext>
	)
}

const Placeholder = (props: ComponentPropsWithRef<'span'>): ReactNode => {
	const { state } = useAspectRatio()
	if (state !== 'loading' && state !== 'error') return null

	return <span data-slot='aspect-ratio-placeholder' data-state={state} aria-hidden {...props} />
}

const Fallback = (props: ComponentPropsWithRef<'span'>): ReactNode => {
	const { state } = useAspectRatio()
	if (state !== 'error') return null

	return <span data-slot='aspect-ratio-fallback' aria-hidden {...props} />
}

export { Root, Placeholder, Fallback }
export type { MediaState, RootProps }
