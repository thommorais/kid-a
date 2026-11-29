import { part } from './part.jsx'
import { ChatDemoRail } from './chat-demo-rail.jsx'
const PlanCards = {
	Root: part('div', 'plan-cards'),
	Plan: part('article', 'plan-cards-plan'),
	Header: part('header', 'plan-cards-header'),
	Title: part('h3', 'plan-cards-title'),
	Description: part('p', 'plan-cards-description'),
	Price: part('div', 'plan-cards-price'),
	Features: part('ul', 'plan-cards-features'),
	Feature: part('li', 'plan-cards-feature'),
	Footer: part('footer', 'plan-cards-footer'),
	Billing: ChatDemoRail.Root,
	BillingFrame: ChatDemoRail.Frame,
	BillingOption: ChatDemoRail.Item,
}
export { PlanCards }
