import { PaletteDemo } from './demos/range-demos'
import { Column } from './frame'

export const Default = () => (
	<Column>
		<PaletteDemo />
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Command Palette' }
