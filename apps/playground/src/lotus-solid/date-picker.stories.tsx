import { createSolidStory } from './solid-story'

export const Default = createSolidStory('date-picker')

export default { title: 'Lotus Solid / components / Date Picker' }

Default.args = { locale: 'en' }
Default.argTypes = { locale: { options: ['en', 'pt'], control: { type: 'select' } } }
