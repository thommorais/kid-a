import { createSolidStory } from './solid-story'

export const Default = createSolidStory('date-range-picker')

export default { title: 'Lotus Solid / components / Date Range Picker' }

Default.args = { locale: 'en' }
Default.argTypes = { locale: { options: ['en', 'pt'], control: { type: 'select' } } }
