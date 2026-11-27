import { createSolidStory } from './solid-story'

export const Default = createSolidStory('button')
Default.args = { label: 'Save changes', disabled: false, pending: false }

export default { title: 'Nude Solid / components / Button' }
