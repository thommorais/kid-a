import { createSolidStory } from './solid-story'

export const Default = createSolidStory('alert')

export default { title: 'Bloom Solid / components / Alert' }

Default.args = { surfaceTone: 'surface' }
Default.argTypes = {
	surfaceTone: { options: ['surface', 'coral', 'yellow', 'indigo', 'mint', 'sky'], control: { type: 'select' } },
}
