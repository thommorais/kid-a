import { createSolidStory } from './solid-story'

export const Default = createSolidStory('calendar')
Default.args = { locale: 'en', weekStartsOn: 1 }
Default.argTypes = {
	locale: { options: ['en', 'pt'], control: { type: 'select' } },
	weekStartsOn: { options: [0, 1], control: { type: 'radio' } },
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom Solid / components / Calendar' }
