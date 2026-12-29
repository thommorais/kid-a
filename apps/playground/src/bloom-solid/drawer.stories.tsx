import { createSolidStory } from './solid-story'

export const Default = createSolidStory('drawer')
Default.args = { defaultOpen: false }

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom Solid / components / Drawer' }
