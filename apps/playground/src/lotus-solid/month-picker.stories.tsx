import { createSolidStory } from './solid-story'

export const Default = createSolidStory('month-picker')

export default { title: 'Lotus Solid / components / Month Picker' }

Default.args = { locale: 'en' }
Default.argTypes = { locale: { options: ['en', 'pt'], control: { type: 'select' } } }
