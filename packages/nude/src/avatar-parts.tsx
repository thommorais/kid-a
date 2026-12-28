'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import { useCallbackRef } from '@journ/lift/use-callback-ref'
import { useEffect, useState, type ComponentPropsWithRef, type JSX, type ReactNode } from 'react'
import { part } from './lib/part'
import { Slot } from './lib/slot'
import type { Styled } from './styled'

type Status = 'idle' | 'loading' | 'loaded' | 'error'
type SpanProps = ComponentPropsWithRef<'span'> & { asChild?: boolean }
type ImageProps = ComponentPropsWithRef<'img'> & {
	asChild?: boolean
	alt: string
	onLoadingStatusChange?: (status: Status) => void
}

const [AvatarContext, useAvatar] = createRequiredContext<{ loaded: boolean; setLoaded: (loaded: boolean) => void }>(
	'Avatar.Root',
)

const Root = ({ asChild, ...props }: SpanProps): JSX.Element => {
	const Component = asChild ? Slot : 'span'
	const [loaded, setLoaded] = useState(false)
	return (
		<AvatarContext value={{ loaded, setLoaded }}>
			<Component data-slot='avatar' {...props} />
		</AvatarContext>
	)
}

const Image = ({ asChild, onLoadingStatusChange, ...props }: ImageProps): ReactNode => {
	const Component = asChild ? Slot : 'img'
	const { loaded, setLoaded } = useAvatar()
	const report = useCallbackRef(onLoadingStatusChange)
	const { src, srcSet, sizes, crossOrigin, referrerPolicy } = props

	useEffect(() => {
		if (!src && !srcSet) {
			report('error')
			return
		}
		const image = new globalThis.Image()
		report('loading')
		image.onload = () => {
			setLoaded(true)
			report('loaded')
		}
		image.onerror = () => {
			setLoaded(false)
			report('error')
		}
		if (crossOrigin != null) image.crossOrigin = crossOrigin
		if (referrerPolicy) image.referrerPolicy = referrerPolicy
		if (sizes) image.sizes = sizes
		if (srcSet) image.srcset = srcSet
		if (src) image.src = src
		return () => {
			image.onload = null
			image.onerror = null
			setLoaded(false)
		}
	}, [src, srcSet, sizes, crossOrigin, referrerPolicy, setLoaded, report])

	return loaded ? <Component data-slot='avatar-image' {...props} /> : null
}

const Fallback = ({ asChild, delayMs, ...props }: SpanProps & { delayMs?: number }): ReactNode => {
	const Component = asChild ? Slot : 'span'
	const { loaded } = useAvatar()
	const [ready, setReady] = useState(delayMs === undefined)
	useEffect(() => {
		if (delayMs === undefined) return
		const timer = setTimeout(() => setReady(true), delayMs)
		return () => clearTimeout(timer)
	}, [delayMs])

	return !loaded && (ready || delayMs === undefined) ? <Component data-slot='avatar-fallback' {...props} /> : null
}

const Group: Styled<'div'> = part('div', 'avatar-group', { role: 'group' })

export { Root, Image, Fallback, Group }
