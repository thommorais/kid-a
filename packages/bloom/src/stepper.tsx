import { Description, Indicator, Item, Label, Pill, PillItem, Pills, Root } from './stepper-parts'

const Stepper: {
	Root: typeof Root
	Item: typeof Item
	Indicator: typeof Indicator
	Label: typeof Label
	Description: typeof Description
	Pills: typeof Pills
	PillItem: typeof PillItem
	Pill: typeof Pill
} = { Root, Item, Indicator, Label, Description, Pills, PillItem, Pill }

export { Stepper }
