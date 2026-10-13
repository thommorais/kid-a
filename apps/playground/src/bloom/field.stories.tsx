import { Field } from '@journ/bloom/field'
import { Input } from '@journ/bloom/input'
import { Textarea } from '@journ/bloom/textarea'
import { Pencil } from 'lucide-react'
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

const EditAction = ({ label }: { label: string }) => (
	<Field.Action>
		<button type='button' aria-label={`Edit ${label}`} className='rounded-bloom grid size-8 place-items-center'>
			<Pencil className='size-4 opacity-40' />
		</button>
	</Field.Action>
)

export const Inset = () => (
	<Column>
		<Field.Root>
			<Field.Frame>
				<Field.Label>Full name</Field.Label>
				<Field.Control>
					<Input defaultValue='Mariana Albuquerque' />
				</Field.Control>
				<EditAction label='full name' />
			</Field.Frame>
		</Field.Root>
		<Field.Root>
			<Field.Frame>
				<Field.Label>Date of birth</Field.Label>
				<Field.Control>
					<Input defaultValue='14/06/1991' />
				</Field.Control>
			</Field.Frame>
			<Field.Description>No action: the value takes the full width.</Field.Description>
		</Field.Root>
		<Field.Root>
			<Field.Frame tone='yellow'>
				<Field.Label>Batch</Field.Label>
				<Field.Control>
					<Input defaultValue='1234F' />
				</Field.Control>
				<Field.Action>
					<button
						type='button'
						className='rounded-bloom bg-current/12 px-2.5 py-1 font-mono text-[0.625rem]/[0.875rem] tracking-wider uppercase'
					>
						Confirm
					</button>
				</Field.Action>
			</Field.Frame>
		</Field.Root>
		<Field.Root invalid>
			<Field.Frame>
				<Field.Label>Email</Field.Label>
				<Field.Control>
					<Input defaultValue='mariana@email' />
				</Field.Control>
				<EditAction label='email' />
			</Field.Frame>
			<Field.Error>Enter a full email address.</Field.Error>
		</Field.Root>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Field' }
