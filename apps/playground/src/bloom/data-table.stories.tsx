import { DataTableDemo } from './demos/data-table-demo'
import { Frame } from './frame'

export const Default = () => (
	<Frame>
		<div className='w-full max-w-4xl'>
			<DataTableDemo />
		</div>
	</Frame>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Data Table' }
