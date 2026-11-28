import { createSolidStory } from './solid-story'

export const Default = createSolidStory('badge')

export default { title: 'Bloom Solid / components / Badge' }

Default.args = { labelTone: 'neutral' }
Default.argTypes = {
	labelTone: { options: ['neutral', 'coral', 'yellow', 'indigo', 'mint', 'sky', 'ink'], control: { type: 'select' } },
}
