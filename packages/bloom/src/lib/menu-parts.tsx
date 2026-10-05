import type { ComponentPropsWithRef, ElementType } from 'react'
import { cn } from './cn'
import { floatingItem, floatingLabel, floatingSeparator, floatingSurface } from './overlay'
import { usePopEnter } from './use-enter'

type MenuParts = {
	Content: ElementType
	Item: ElementType
	Label: ElementType
	Separator: ElementType
}

/** Styled Content, Item, Label and Separator over the nude parts of any menu (dropdown menu, context menu). */
const styleMenuParts = <P extends MenuParts>(parts: P) => {
	const ContentPart: ElementType = parts.Content
	const ItemPart: ElementType = parts.Item
	const LabelPart: ElementType = parts.Label
	const SeparatorPart: ElementType = parts.Separator

	const Content = ({ className, ...props }: ComponentPropsWithRef<P['Content']> & { className?: string }) => {
		const panel = usePopEnter()

		return <ContentPart ref={panel} sideOffset={6} {...props} className={cn(floatingSurface, className)} />
	}

	const Item = ({ className, ...props }: ComponentPropsWithRef<P['Item']> & { className?: string }) => (
		<ItemPart {...props} className={cn(floatingItem, className)} />
	)

	const Label = ({ className, ...props }: ComponentPropsWithRef<P['Label']> & { className?: string }) => (
		<LabelPart {...props} className={cn(floatingLabel, className)} />
	)

	const Separator = ({ className, ...props }: ComponentPropsWithRef<P['Separator']> & { className?: string }) => (
		<SeparatorPart {...props} className={cn(floatingSeparator, className)} />
	)

	return { Content, Item, Label, Separator }
}

export { styleMenuParts }
