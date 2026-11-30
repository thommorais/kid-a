import { createSolidStory } from './solid-story'

export const Default = createSolidStory('dialog')

export default { title: 'Lotus Solid / components / Dialog' }

Default.args = { surfaceTone: 'surface' }
Default.argTypes = {
	surfaceTone: { options: ['surface', 'coral', 'yellow', 'indigo', 'mint', 'sky'], control: { type: 'select' } },
}
