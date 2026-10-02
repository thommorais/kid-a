import type { ComponentPropsWithRef, ElementType, Ref } from 'react'

type ModalPrimitive = { Portal: ElementType; Overlay: ElementType; Content: ElementType }

type ModalContentProps<P extends ModalPrimitive> = ComponentPropsWithRef<P['Content']> & {
	classNames?: { overlay?: string }
	overlayRef?: Ref<HTMLDivElement>
}

/** Opens in a portal over an overlay. `slot` prefixes each `data-slot`, e.g. `dialog` gives `dialog` and `dialog-overlay`. */
const createModalContent = <P extends ModalPrimitive>(primitive: P, slot: string) => {
	const { Portal, Overlay, Content } = primitive

	const ModalContent = ({ classNames, overlayRef, ...props }: ModalContentProps<P>) => (
		<Portal>
			<Overlay ref={overlayRef} data-slot={`${slot}-overlay`} className={classNames?.overlay} />
			<Content data-slot={slot} {...props} />
		</Portal>
	)

	return ModalContent
}

export { createModalContent }
export type { ModalContentProps }
