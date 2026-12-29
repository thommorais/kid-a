import { createSolidStory } from './solid-story'

export const Default = createSolidStory('date-input')

export default { title: 'Lotus Solid / components / Date Input' }

Default.args = { locale: 'en' }
Default.argTypes = { locale: { options: ['en', 'pt'], control: { type: 'select' } } }
