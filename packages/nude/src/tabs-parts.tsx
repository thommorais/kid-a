'use client'

import * as RadixTabs from '@radix-ui/react-tabs'
import { part } from './lib/part'
import type { Styled } from './styled'

const Root: Styled<typeof RadixTabs.Root> = part(RadixTabs.Root, 'tabs')
const List: Styled<typeof RadixTabs.List> = part(RadixTabs.List, 'tabs-list')
const Trigger: Styled<typeof RadixTabs.Trigger> = part(RadixTabs.Trigger, 'tabs-trigger')
const Content: Styled<typeof RadixTabs.Content> = part(RadixTabs.Content, 'tabs-content')

export { Root, List, Trigger, Content }
