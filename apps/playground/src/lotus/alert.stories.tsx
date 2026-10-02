import { Alert, type AlertProps } from '@journ/lotus/alert'
import { Button } from '@journ/lotus/button'
import { TriangleAlert } from 'lucide-react'
import { Column } from './frame'

type Args = Pick<AlertProps, 'tone'>

const tones = ['surface', 'coral', 'yellow', 'indigo', 'mint', 'sky'] as const

const Sample = ({ tone }: Args) => (
	<Alert.Root tone={tone}>
		<Alert.Icon>
			<TriangleAlert />
		</Alert.Icon>
		<Alert.Body>
			<Alert.Title>Prime cost over target</Alert.Title>
			<Alert.Description>Labor is 28% of revenue, 3 points above target.</Alert.Description>
			<Alert.Actions>
				<Button tone='ink'>Review</Button>
			</Alert.Actions>
		</Alert.Body>
	</Alert.Root>
)

export const Default = ({ tone }: Args) => (
	<Column>
		<Sample tone={tone} />
	</Column>
)
Default.args = { tone: 'yellow' } satisfies Args
Default.argTypes = { tone: { options: tones, control: { type: 'select' } } }

export const Tones = () => (
	<Column>
		{tones.map(tone => (
			<Sample key={tone} tone={tone} />
		))}
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Alert' }
