import { createSolidStory } from './solid-story'

export const Default = createSolidStory('calendar')

export default { title: 'Lotus Solid / components / Calendar' }

Default.args = { locale: 'en' }
Default.argTypes = { locale: { options: ['en', 'pt'], control: { type: 'select' } } }
