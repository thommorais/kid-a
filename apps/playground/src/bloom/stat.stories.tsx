import { Stat } from '@journ/bloom/stat'
import { Frame } from './frame'

export const Default = ({ label, value, hint }: { label: string; value: string; hint: string }) => (
	<Frame>
		<Stat.Root>
			<Stat.Label>{label}</Stat.Label>
			<Stat.Value>{value}</Stat.Value>
			<Stat.Hint>{hint}</Stat.Hint>
		</Stat.Root>
	</Frame>
)
Default.args = { label: 'Labor', value: '28%', hint: '3 points above target' }

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Stat' }
