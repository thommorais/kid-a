import { Card } from './card'
import { ToggleGroup } from './toggle-group'
const PlanCards: {
	Root: typeof Card.Content
	Plan: typeof Card.Root
	Header: typeof Card.Header
	Title: typeof Card.Title
	Description: typeof Card.Description
	Price: typeof Card.Content
	Features: typeof Card.Content
	Feature: typeof Card.Description
	Footer: typeof Card.Footer
	Billing: typeof ToggleGroup.Root
	BillingOption: typeof ToggleGroup.Item
} = {
	Root: Card.Content,
	Plan: Card.Root,
	Header: Card.Header,
	Title: Card.Title,
	Description: Card.Description,
	Price: Card.Content,
	Features: Card.Content,
	Feature: Card.Description,
	Footer: Card.Footer,
	Billing: ToggleGroup.Root,
	BillingOption: ToggleGroup.Item,
}
export { PlanCards }
