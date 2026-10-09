'use client'

import * as RadixMenu from '@radix-ui/react-dropdown-menu'
import { createMenuParts } from './lib/menu-parts'
import { part } from './lib/part'
import type { Styled } from './styled'

const Root: typeof RadixMenu.Root = RadixMenu.Root
const Trigger: typeof RadixMenu.Trigger = RadixMenu.Trigger
const Group: typeof RadixMenu.Group = RadixMenu.Group

const menu = createMenuParts(RadixMenu, 'dropdown-menu')
const Content: Styled<typeof RadixMenu.Content> = menu.Content
const Item: Styled<typeof RadixMenu.Item> = menu.Item
const Label: Styled<typeof RadixMenu.Label> = menu.Label
const Separator: Styled<typeof RadixMenu.Separator> = menu.Separator

const RadioGroup: Styled<typeof RadixMenu.RadioGroup> = part(RadixMenu.RadioGroup, 'dropdown-menu-radio-group')
const RadioItem: Styled<typeof RadixMenu.RadioItem> = part(RadixMenu.RadioItem, 'dropdown-menu-radio-item')
const ItemIndicator: Styled<typeof RadixMenu.ItemIndicator> = part(
	RadixMenu.ItemIndicator,
	'dropdown-menu-item-indicator',
)

export { Root, Trigger, Group, Content, Item, Label, Separator, RadioGroup, RadioItem, ItemIndicator }
