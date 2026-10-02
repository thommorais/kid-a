import { Composer } from '@journ/lotus/composer'
import { Column } from './frame'

export const Default = ({ placeholder }: { placeholder: string }) => (
	<Column>
		<Composer.Root>
			<Composer.Input aria-label='Message' placeholder={placeholder} />
		</Composer.Root>
	</Column>
)
Default.args = { placeholder: 'Ask about prime cost' }

export const States = () => (
	<Column>
		<Composer.Root>
			<Composer.Input aria-label='Filled' defaultValue='Show me the open alerts' />
		</Composer.Root>
		<Composer.Root>
			<Composer.Input aria-label='Invalid' aria-invalid defaultValue='not-an-email' />
		</Composer.Root>
		<Composer.Root>
			<Composer.Input aria-label='Disabled' disabled defaultValue='Disabled' />
		</Composer.Root>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Composer' }
