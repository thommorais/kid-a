import { ToastDemo } from './demos/toast-demo'
import { Column } from './frame'

export const Default = () => (
	<Column>
		<ToastDemo />
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Toast' }
