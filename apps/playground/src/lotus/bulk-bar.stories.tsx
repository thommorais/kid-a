import { BulkDemo } from './demos/bulk-demo'
import { Column } from './frame'

export const Default = () => (
	<Column>
		<BulkDemo />
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Bulk Bar' }
