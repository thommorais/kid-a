import type { ComponentPropsWithRef } from 'react'
import { part } from './lib/part'

type RootProps = ComponentPropsWithRef<'div'> & { from?: 'agent' | 'user' }

const Root = ({ from = 'agent', ...props }: RootProps) => <div data-slot='message' data-from={from} {...props} />

const Bubble = part('div', 'message-bubble')
const Highlight = part('span', 'message-highlight')

const Message = { Root, Bubble, Highlight }

export { Message }
export type { RootProps as MessageProps }
