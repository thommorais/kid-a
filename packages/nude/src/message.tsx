import type { ComponentPropsWithRef, JSX } from 'react'
import { part } from './lib/part'
import type { Styled } from './styled'

type RootProps = ComponentPropsWithRef<'div'> & { from?: 'agent' | 'user' }

const Root = ({ from = 'agent', ...props }: RootProps): JSX.Element => (
	<div data-slot='message' data-from={from} {...props} />
)

const Bubble: Styled<'div'> = part('div', 'message-bubble')
const Highlight: Styled<'span'> = part('span', 'message-highlight')

const Message: {
	Root: typeof Root
	Bubble: typeof Bubble
	Highlight: typeof Highlight
} = { Root, Bubble, Highlight }

export { Message }
export type { RootProps as MessageProps }
