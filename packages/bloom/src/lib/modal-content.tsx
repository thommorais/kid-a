import type { animate } from 'animejs'
import type { ComponentPropsWithRef, ElementType, JSX } from 'react'
import { modalOverlay } from './overlay'
import { useEnter, useOverlayEnter } from './use-enter'

/** Styles a nude modal content: a dimmed, fading overlay and a panel that animates in with `enter`. */
const ModalContent = <C extends ElementType>({
	content: Content,
	enter,
	...props
}: ComponentPropsWithRef<C> & {
	content: C
	enter: Parameters<typeof animate>[1]
}): JSX.Element => {
	const overlay = useOverlayEnter()
	const panel = useEnter<HTMLDivElement>(enter)
	const Panel = Content as ElementType

	return <Panel ref={panel} overlayRef={overlay} classNames={{ overlay: modalOverlay }} {...props} />
}

export { ModalContent }
