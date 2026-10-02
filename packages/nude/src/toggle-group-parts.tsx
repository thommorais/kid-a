'use client'

import * as RadixToggleGroup from '@radix-ui/react-toggle-group'
import { part } from './lib/part'

const Root = part(RadixToggleGroup.Root, 'toggle-group')
const Item = part(RadixToggleGroup.Item, 'toggle-group-item')

export { Root, Item }
