'use client'

import * as Nude from '@journ/nude/dropdown-menu-parts'
import { styleMenuParts } from './lib/menu-parts'

const Root = Nude.Root
const Trigger = Nude.Trigger
const Group = Nude.Group

const { Content, Item, Label, Separator } = styleMenuParts(Nude)

export { Root, Trigger, Group, Content, Item, Label, Separator }
