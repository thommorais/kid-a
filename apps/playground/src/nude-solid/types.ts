const demoNames = [
	'accordion',
	'alert',
	'badge',
	'bulk-bar',
	'button',
	'card',
	'checkbox',
	'collapsible',
	'composer',
	'description-list',
	'dialog',
	'divider',
	'empty-state',
	'field',
	'input',
	'list-row',
	'nav-bar',
	'page',
	'page-header',
	'portal',
	'progress',
	'radio',
	'select',
	'sidebar',
	'skeleton',
	'stat',
	'switch',
	'table',
	'tabs',
	'tag-input',
	'text',
	'textarea',
	'tile',
	'chart',
	'form',
	'submit-button',
	'combobox-dropdown',
	'plan-cards',
	'chat-demo-rail',
	'phone-mock',
	'drawer',
	'calendar',
	'date-picker',
	'date-range-picker',
	'date-input',
	'month-picker',
	'month-stepper',
] as const

type DemoName = (typeof demoNames)[number]
type DemoArgs = {
	label?: string
	disabled?: boolean
	pending?: boolean
	invalid?: boolean
	multiple?: boolean
	orientation?: 'horizontal' | 'vertical'
	activationMode?: 'automatic' | 'manual'
}
type MountDemo = (name: DemoName, element: HTMLElement, args: DemoArgs) => () => void

export { demoNames }
export type { DemoName, DemoArgs, MountDemo }
