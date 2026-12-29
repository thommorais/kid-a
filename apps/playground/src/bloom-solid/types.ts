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
	'toast',
	'popover',
	'dropdown-menu',
	'toggle-group',
	'icon-button',
	'slider',
	'markdown',
	'text-morph',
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
	'trace',
	'reasoning',
	'steps',
] as const

type DemoName = (typeof demoNames)[number]
type DemoArgs = {
	buttonTone?: 'neutral' | 'field' | 'coral' | 'yellow' | 'ink' | 'ghost' | 'outline'
	surfaceTone?: 'surface' | 'coral' | 'yellow' | 'indigo' | 'mint' | 'sky'
	pageTone?: 'canvas' | 'ink' | 'coral' | 'yellow' | 'indigo' | 'mint' | 'sky'
	labelTone?: 'neutral' | 'coral' | 'yellow' | 'indigo' | 'mint' | 'sky' | 'ink'
	size?: 'md' | 'lg'
	label?: string
	disabled?: boolean
	pending?: boolean
	invalid?: boolean
	multiple?: boolean
	orientation?: 'horizontal' | 'vertical'
	activationMode?: 'automatic' | 'manual'
	position?: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'
	richColors?: boolean
	closeButton?: boolean
	expand?: boolean
	defaultOpen?: boolean
	locale?: 'en' | 'pt'
	weekStartsOn?: 0 | 1
}
type MountDemo = (name: DemoName, element: HTMLElement, args: DemoArgs) => () => void

export { demoNames }
export type { DemoName, DemoArgs, MountDemo }
