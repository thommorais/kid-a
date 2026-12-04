import { createSolidStory } from './solid-story'

export const Default = createSolidStory('toast')

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom Solid / components / Toast' }

Default.args = { position: 'bottom-right', richColors: false, closeButton: false, expand: false }
Default.argTypes = {
	position: {
		options: ['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'],
		control: { type: 'select' },
	},
}
