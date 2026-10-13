'use client'

import * as Nude from '@journ/nude/dropdown-menu-parts'
import { Check } from 'lucide-react'
import { cn } from './lib/cn'
import { styleMenuParts, type MenuPart } from './lib/menu-parts'
import { floatingItem } from './lib/overlay'
import type { Styled } from '@journ/nude/styled'

const Root: typeof Nude.Root = Nude.Root
const Trigger: typeof Nude.Trigger = Nude.Trigger
const Group: typeof Nude.Group = Nude.Group

const menu = styleMenuParts(Nude)
const Content: MenuPart<typeof Nude.Content> = menu.Content
const Item: MenuPart<typeof Nude.Item> = menu.Item
const Label: MenuPart<typeof Nude.Label> = menu.Label
const Separator: MenuPart<typeof Nude.Separator> = menu.Separator

const RadioGroup: typeof Nude.RadioGroup = Nude.RadioGroup

const RadioItem: Styled<typeof Nude.RadioItem> = ({ className, ...props }) => (
	<Nude.RadioItem {...props} className={cn(floatingItem, className)} />
)

const ItemIndicator: Styled<typeof Nude.ItemIndicator> = ({ className, children, ...props }) => (
	<Nude.ItemIndicator {...props} className={cn('ml-auto grid place-items-center [&>svg]:size-4', className)}>
		{children ?? <Check />}
	</Nude.ItemIndicator>
)

export { Root, Trigger, Group, Content, Item, Label, Separator, RadioGroup, RadioItem, ItemIndicator }
