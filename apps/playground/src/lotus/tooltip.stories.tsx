import { IconButton } from '@journ/lotus/icon-button'
import { Tooltip } from '@journ/lotus/tooltip'
import { Info } from 'lucide-react'
import { Column } from './frame'

export const Default = ({ label }: { label: string }) => (
	<Column>
		<Tooltip.Root>
			<Tooltip.Trigger asChild>
				<IconButton tone='ghost' aria-label='Info'>
					<Info />
				</IconButton>
			</Tooltip.Trigger>
			<Tooltip.Content>{label}</Tooltip.Content>
		</Tooltip.Root>
	</Column>
)
Default.args = { label: 'Cost of goods sold plus labor' }

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Tooltip' }
