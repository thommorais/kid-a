import { createSolidStory } from './solid-story'

export const Default = createSolidStory('date-range-picker')
Default.args = { locale: 'en' }
Default.argTypes = { locale: { options: ['en', 'pt'], control: { type: 'select' } } }

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom Solid / components / Date Range Picker' }
