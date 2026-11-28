'use client'

import { Provider, Root } from '@journ/nude/combobox-dropdown-parts'
import { Combobox } from './combobox'
import { Popover } from './popover'
const Trigger: typeof Popover.Trigger = Popover.Trigger
const Content: typeof Popover.Content = Popover.Content
const Frame: typeof Combobox.Frame = Combobox.Frame
const Input: typeof Combobox.Input = Combobox.Input
const List: typeof Combobox.List = Combobox.List
const Empty: typeof Combobox.Empty = Combobox.Empty
const Group: typeof Combobox.Group = Combobox.Group
const Item: typeof Combobox.Item = Combobox.Item
const ItemIndicator: typeof Combobox.ItemIndicator = Combobox.ItemIndicator
const Value: typeof Combobox.Value = Combobox.Value
const Create: typeof Combobox.Create = Combobox.Create
export { Provider, Root, Trigger, Content, Frame, Input, List, Empty, Group, Item, ItemIndicator, Value, Create }
export { useCombobox } from './combobox'
