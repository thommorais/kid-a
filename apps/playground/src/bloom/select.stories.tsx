import { Select } from '@journ/bloom/select'
import { Column } from './frame'

export const Default = () => (
	<Column>
		<Select.Root defaultValue='week'>
			<Select.Trigger aria-label='Period' className='self-start'>
				<Select.Value placeholder='Pick a period' />
			</Select.Trigger>
			<Select.Content>
				<Select.Group>
					<Select.Label>Period</Select.Label>
					<Select.Item value='week'>This week</Select.Item>
					<Select.Item value='month'>This month</Select.Item>
				</Select.Group>
				<Select.Separator />
				<Select.Item value='year' disabled>
					This year
				</Select.Item>
			</Select.Content>
		</Select.Root>
	</Column>
)

export const Placeholder = () => (
	<Column>
		<Select.Root>
			<Select.Trigger aria-label='Period' className='self-start'>
				<Select.Value placeholder='Pick a period' />
			</Select.Trigger>
			<Select.Content>
				<Select.Item value='week'>This week</Select.Item>
				<Select.Item value='month'>This month</Select.Item>
			</Select.Content>
		</Select.Root>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Select' }
