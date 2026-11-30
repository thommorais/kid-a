import { createSolidStory } from './solid-story'

export const Default = createSolidStory('tabs')
Default.args = { orientation: 'horizontal', activationMode: 'automatic' }
Default.argTypes = {
	orientation: { options: ['horizontal', 'vertical'], control: { type: 'select' } },
	activationMode: { options: ['automatic', 'manual'], control: { type: 'select' } },
}

export default { title: 'Lotus Solid / components / Tabs' }
