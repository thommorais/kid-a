import { createSolidStory } from './solid-story'

export const Default = createSolidStory('button')
Default.args = { label: 'Save changes', disabled: false, pending: false, buttonTone: 'neutral', size: 'md' }

export default { title: 'Bloom Solid / components / Button' }

Default.argTypes = {
	buttonTone: {
		options: ['neutral', 'field', 'coral', 'yellow', 'ink', 'ghost', 'outline'],
		control: { type: 'select' },
	},
	size: { options: ['md', 'lg'], control: { type: 'select' } },
}
