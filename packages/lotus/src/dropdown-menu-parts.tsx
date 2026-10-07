'use client'

import * as Nude from '@journ/nude/dropdown-menu-parts'
import { styleMenuParts, type MenuPart } from './lib/menu-parts'

const Root: typeof Nude.Root = Nude.Root
const Trigger: typeof Nude.Trigger = Nude.Trigger
const Group: typeof Nude.Group = Nude.Group

const menu = styleMenuParts(Nude)
const Content: MenuPart<typeof Nude.Content> = menu.Content
const Item: MenuPart<typeof Nude.Item> = menu.Item
const Label: MenuPart<typeof Nude.Label> = menu.Label
const Separator: MenuPart<typeof Nude.Separator> = menu.Separator

export { Root, Trigger, Group, Content, Item, Label, Separator }
