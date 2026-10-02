'use client'

import * as RadixCollapsible from '@radix-ui/react-collapsible'
import { part } from './lib/part'

const Root = RadixCollapsible.Root
const Trigger = RadixCollapsible.Trigger
const Content = part(RadixCollapsible.Content, 'collapsible-content')

export { Root, Trigger, Content }
