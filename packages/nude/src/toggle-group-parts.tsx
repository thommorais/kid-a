'use client'

import * as RadixToggleGroup from '@radix-ui/react-toggle-group'
import { part } from './lib/part'
import type { Styled } from './styled'

const Root: Styled<typeof RadixToggleGroup.Root> = part(RadixToggleGroup.Root, 'toggle-group')
const Item: Styled<typeof RadixToggleGroup.Item> = part(RadixToggleGroup.Item, 'toggle-group-item')

export { Root, Item }
