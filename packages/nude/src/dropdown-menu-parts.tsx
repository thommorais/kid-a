'use client'

import * as RadixMenu from '@radix-ui/react-dropdown-menu'
import { createMenuParts } from './lib/menu-parts'
import type { Styled } from './styled'

const Root: typeof RadixMenu.Root = RadixMenu.Root
const Trigger: typeof RadixMenu.Trigger = RadixMenu.Trigger
const Group: typeof RadixMenu.Group = RadixMenu.Group

const menu = createMenuParts(RadixMenu, 'dropdown-menu')
const Content: Styled<typeof RadixMenu.Content> = menu.Content
const Item: Styled<typeof RadixMenu.Item> = menu.Item
const Label: Styled<typeof RadixMenu.Label> = menu.Label
const Separator: Styled<typeof RadixMenu.Separator> = menu.Separator

export { Root, Trigger, Group, Content, Item, Label, Separator }
