'use client'

import * as RadixCollapsible from '@radix-ui/react-collapsible'
import { part } from './lib/part'
import type { Styled } from './styled'

const Root: typeof RadixCollapsible.Root = RadixCollapsible.Root
const Trigger: typeof RadixCollapsible.Trigger = RadixCollapsible.Trigger
const Content: Styled<typeof RadixCollapsible.Content> = part(RadixCollapsible.Content, 'collapsible-content')

export { Root, Trigger, Content }
