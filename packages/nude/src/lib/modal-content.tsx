import * as Native from './dialog'
import type { JSX, Ref } from 'react'
type ModalContentProps = Omit<Native.ContentProps, 'overlay'> & {
	classNames?: { overlay?: string }
	overlayRef?: Ref<HTMLDivElement>
}
type ModalContentPart = (props: ModalContentProps) => JSX.Element
const createDialogContent = (slot: string): ModalContentPart => {
	const ModalContent: ModalContentPart = ({ classNames, overlayRef, ...props }) => (
		<Native.Portal>
			<Native.Content
				data-slot={slot}
				{...props}
				overlay={
					<Native.Overlay
						ref={overlayRef}
						forceMount={props.forceMount}
						data-slot={slot + '-overlay'}
						className={classNames?.overlay}
					/>
				}
			/>
		</Native.Portal>
	)
	return ModalContent
}
export { createDialogContent }
export type { ModalContentPart, ModalContentProps }
