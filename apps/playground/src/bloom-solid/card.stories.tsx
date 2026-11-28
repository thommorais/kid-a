import { createSolidStory } from './solid-story'

export const Default = createSolidStory('card')

export default { title: 'Bloom Solid / components / Card' }

Default.args = { surfaceTone: 'surface' }
Default.argTypes = {
	surfaceTone: { options: ['surface', 'coral', 'yellow', 'indigo', 'mint', 'sky'], control: { type: 'select' } },
}
