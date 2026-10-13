import { Stepper } from '@journ/bloom/stepper'
import { Column } from './frame'

const steps = [
	{ label: 'Choose bank', description: 'Nubank' },
	{ label: 'Authorize', description: 'Approve in your app' },
	{ label: 'Import', description: 'Last 90 days' },
]

export const Default = ({ value }: { value: number }) => (
	<Column>
		<Stepper.Root value={value} aria-label='Connect a bank'>
			{steps.map((step, index) => (
				<Stepper.Item key={step.label} step={index + 1}>
					<Stepper.Indicator />
					<div>
						<Stepper.Label>{step.label}</Stepper.Label>
						<Stepper.Description>{step.description}</Stepper.Description>
					</div>
				</Stepper.Item>
			))}
		</Stepper.Root>
	</Column>
)
Default.args = { value: 2 }
Default.argTypes = { value: { control: { type: 'range', min: 1, max: 4, step: 1 } } }

const ages = ['12m', '15m', '18m', '24m', '30m', '36m']

export const Pills = () => (
	<Column>
		<Stepper.Pills value={4} aria-label='Milestones by age'>
			{ages.map((age, index) => (
				<Stepper.PillItem key={age} step={index + 1}>
					<Stepper.Label>{age}</Stepper.Label>
					<Stepper.Pill>{index === 3 ? '3/5' : undefined}</Stepper.Pill>
				</Stepper.PillItem>
			))}
		</Stepper.Pills>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Stepper' }
