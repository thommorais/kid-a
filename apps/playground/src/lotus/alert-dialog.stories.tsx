import { ConfirmDemo } from './demos/confirm-demo'
import { Column } from './frame'

export const Default = () => (
	<Column>
		<ConfirmDemo />
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Alert Dialog' }
