import { Textarea } from '@journ/lotus/textarea'
import { Column } from './frame'

type Args = { placeholder: string; rows: number; disabled: boolean }

export const Default = (args: Args) => (
	<Column>
		<Textarea aria-label='Notes' {...args} />
	</Column>
)
Default.args = { placeholder: 'What should the team know?', rows: 4, disabled: false } satisfies Args

export const States = () => (
	<Column>
		<Textarea aria-label='Filled' defaultValue='Labor is 28% of revenue.' />
		<Textarea aria-label='Invalid' aria-invalid defaultValue='Too short' />
		<Textarea aria-label='Disabled' disabled defaultValue='Disabled' />
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Textarea' }
