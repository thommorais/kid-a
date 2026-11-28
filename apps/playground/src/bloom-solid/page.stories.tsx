import { createSolidStory } from './solid-story'

export const Default = createSolidStory('page')

export default { title: 'Bloom Solid / components / Page' }

Default.args = { pageTone: 'canvas' }
Default.argTypes = {
	pageTone: { options: ['canvas', 'ink', 'coral', 'yellow', 'indigo', 'mint', 'sky'], control: { type: 'select' } },
}
