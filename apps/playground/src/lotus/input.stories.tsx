import { Input } from '@journ/lotus/input'
import { Column } from './frame'

type Args = { placeholder: string; disabled: boolean; type: 'text' | 'email' | 'number' | 'password' }

export const Default = (args: Args) => (
	<Column>
		<Input aria-label='Name' {...args} />
	</Column>
)
Default.args = { placeholder: 'Prime cost report', disabled: false, type: 'text' } satisfies Args
Default.argTypes = { type: { options: ['text', 'email', 'number', 'password'], control: { type: 'select' } } }

export const States = () => (
	<Column>
		<Input aria-label='Empty' placeholder='Empty' />
		<Input aria-label='Filled' defaultValue='Prime cost report' />
		<Input aria-label='Invalid' aria-invalid defaultValue='Not a venue' />
		<Input aria-label='Disabled' disabled defaultValue='Disabled' />
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Input' }
