import { Portal as WebPortal, isServer, type JSX } from '@solidjs/web'
import type { ParentProps } from 'solid-js'

type PortalProps = ParentProps<{ mount?: Element | ShadowRoot }>

const Portal = (props: PortalProps): JSX.Element =>
	isServer ? undefined : <WebPortal mount={props.mount}>{props.children}</WebPortal>

export { Portal }
export type { PortalProps }
