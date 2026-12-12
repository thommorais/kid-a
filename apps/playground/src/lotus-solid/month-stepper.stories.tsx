import { createSolidStory } from './solid-story'

export const Default = createSolidStory('month-stepper')

export default { title: 'Lotus Solid / components / Month Stepper' }

Default.args = { locale: 'en' }
Default.argTypes = { locale: { options: ['en', 'pt'], control: { type: 'select' } } }
