'use client'

import * as RadixTabs from '@radix-ui/react-tabs'
import { part } from './lib/part'

const Root = part(RadixTabs.Root, 'tabs')
const List = part(RadixTabs.List, 'tabs-list')
const Trigger = part(RadixTabs.Trigger, 'tabs-trigger')
const Content = part(RadixTabs.Content, 'tabs-content')

export { Root, List, Trigger, Content }
