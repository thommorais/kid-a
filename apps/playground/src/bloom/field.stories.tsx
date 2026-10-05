import { Field } from '@journ/bloom/field'
import { Input } from '@journ/bloom/input'
import { Textarea } from '@journ/bloom/textarea'
import { Column } from './frame'

export const Default = ({ invalid }: { invalid: boolean }) => (
	<Column>
		<Field.Root invalid={invalid}>
			<Field.Label>Venue</Field.Label>
			<Field.Control>
				<Input placeholder='The Daily Grind, NY' />
			</Field.Control>
			<Field.Description>The venue this report belongs to.</Field.Description>
			<Field.Error>Pick a venue.</Field.Error>
		</Field.Root>
	</Column>
)
Default.args = { invalid: false }

export const States = () => (
	<Column>
		<Field.Root>
			<Field.Label>Name</Field.Label>
			<Field.Control>
				<Input placeholder='Prime cost report' />
			</Field.Control>
		</Field.Root>
		<Field.Root>
			<Field.Label>Notes</Field.Label>
			<Field.Control>
				<Textarea placeholder='What should the team know?' />
			</Field.Control>
			<Field.Description>Shown at the top of the report.</Field.Description>
		</Field.Root>
		<Field.Root invalid>
			<Field.Label>Venue</Field.Label>
			<Field.Control>
				<Input placeholder='The Daily Grind, NY' />
			</Field.Control>
			<Field.Error>Pick a venue.</Field.Error>
		</Field.Root>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Field' }
