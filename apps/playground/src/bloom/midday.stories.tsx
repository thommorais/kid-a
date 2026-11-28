import { Chart } from '@journ/bloom/chart'
import { ChatDemoRail } from '@journ/bloom/chat-demo-rail'
import { ComboboxDropdown } from '@journ/bloom/combobox-dropdown'
import { PhoneMock } from '@journ/bloom/phone-mock'
import { PlanCards } from '@journ/bloom/plan-cards'
import { SubmitButton } from '@journ/bloom/submit-button'
import { Form, useForm } from '@journ/bloom/form'
import { Input } from '@journ/bloom/input'
import { Button } from '@journ/bloom/button'
import { Spinner } from '@journ/bloom/spinner'
import { useState } from 'react'
import { Column } from './frame'

export const Charts = () => (
	<Column>
		<Chart.Root config={{ revenue: { label: 'Revenue', color: 'currentColor' } }}>
			<Chart.Frame role='region' aria-label='Revenue by month'>
				<Chart.Container>
					<Chart.BarChart
						data={[
							{ month: 'Oct', revenue: 120 },
							{ month: 'Nov', revenue: 180 },
						]}
					>
						<Chart.XAxis dataKey='month' />
						<Chart.YAxis />
						<Chart.Bar dataKey='revenue' fill='currentColor' isAnimationActive={false} />
						<Chart.Tooltip content={<Chart.TooltipContent />} />
						<Chart.Legend content={<Chart.LegendContent />} />
					</Chart.BarChart>
				</Chart.Container>
			</Chart.Frame>
		</Chart.Root>
	</Column>
)

export const SubmitStates = () => {
	const [status, setStatus] = useState<'idle' | 'pending' | 'complete'>('idle')
	return (
		<Column>
			<SubmitButton.Root status={status}>
				<SubmitButton.Frame onClick={() => setStatus('pending')}>
					<SubmitButton.Status when='idle'>
						<SubmitButton.Label>Save changes</SubmitButton.Label>
					</SubmitButton.Status>
					<SubmitButton.Status when='pending'>
						<Spinner />
						<SubmitButton.Label>Saving</SubmitButton.Label>
					</SubmitButton.Status>
					<SubmitButton.Status when='complete'>
						<SubmitButton.Label>Saved</SubmitButton.Label>
					</SubmitButton.Status>
				</SubmitButton.Frame>
			</SubmitButton.Root>
			<Button onClick={() => setStatus('complete')}>Complete</Button>
			<Button onClick={() => setStatus('idle')}>Reset</Button>
		</Column>
	)
}

export const Pricing = () => {
	const [period, setPeriod] = useState('monthly')
	return (
		<Column>
			<PlanCards.Billing
				type='single'
				value={period}
				onValueChange={value => {
					if (value) setPeriod(value)
				}}
				aria-label='Billing period'
			>
				<PlanCards.BillingOption value='monthly'>Monthly</PlanCards.BillingOption>
				<PlanCards.BillingOption value='yearly'>Yearly</PlanCards.BillingOption>
			</PlanCards.Billing>
			<PlanCards.Root>
				<PlanCards.Plan>
					<PlanCards.Header>
						<PlanCards.Title>Starter</PlanCards.Title>
					</PlanCards.Header>
					<PlanCards.Price>{period === 'yearly' ? '$190 / year' : '$19 / month'}</PlanCards.Price>
					<PlanCards.Features>
						<PlanCards.Feature>Unlimited reports</PlanCards.Feature>
						<PlanCards.Feature>One workspace</PlanCards.Feature>
					</PlanCards.Features>
					<PlanCards.Footer>
						<Button>Choose Starter</Button>
					</PlanCards.Footer>
				</PlanCards.Plan>
			</PlanCards.Root>
		</Column>
	)
}

export const ScenarioRail = () => (
	<Column>
		<ChatDemoRail.Root type='single' defaultValue='overview' aria-label='Demo scenario'>
			<ChatDemoRail.Item value='overview'>Overview</ChatDemoRail.Item>
			<ChatDemoRail.Item value='expenses'>Expenses</ChatDemoRail.Item>
			<ChatDemoRail.Item value='invoices'>Invoices</ChatDemoRail.Item>
		</ChatDemoRail.Root>
	</Column>
)

export const DevicePreview = () => (
	<Column>
		<PhoneMock.Root>
			<PhoneMock.Screen>
				<div className='p-4'>Compose any preview here.</div>
			</PhoneMock.Screen>
			<PhoneMock.Controls>
				<PreviewAudio />
			</PhoneMock.Controls>
			<PhoneMock.Caption>Mobile preview</PhoneMock.Caption>
		</PhoneMock.Root>
	</Column>
)

const PreviewAudio = () => {
	const [muted, setMuted] = useState(true)
	return (
		<Button tone='outline' aria-pressed={muted} onClick={() => setMuted(value => !value)}>
			{muted ? 'Unmute preview' : 'Mute preview'}
		</Button>
	)
}

export const FormValidation = () => {
	const methods = useForm({ defaultValues: { email: '' } })
	const [saved, setSaved] = useState('')
	return (
		<Column>
			<Form.Provider {...methods}>
				<Form.Frame onSubmit={methods.handleSubmit(values => setSaved(values.email))}>
					<Form.Field name='email' rules={{ required: 'Enter your email' }}>
						<Form.Item>
							<Form.Label>Email</Form.Label>
							<Form.Control>
								<Input />
							</Form.Control>
							<Form.Description>Use your work email.</Form.Description>
							<Form.Error />
						</Form.Item>
					</Form.Field>
					<Button type='submit'>Save</Button>
					<p role='status'>{saved}</p>
				</Form.Frame>
			</Form.Provider>
		</Column>
	)
}

export const CreatableDropdown = () => {
	const [items, setItems] = useState(['Apple', 'Orange'])
	const [value, setValue] = useState<string | null>(null)
	return (
		<Column>
			<ComboboxDropdown.Root value={value} onValueChange={setValue}>
				<ComboboxDropdown.Trigger asChild>
					<Button tone='outline'>{value ?? 'Choose fruit'}</Button>
				</ComboboxDropdown.Trigger>
				<ComboboxDropdown.Content>
					<ComboboxDropdown.Frame>
						<ComboboxDropdown.Input aria-label='Search fruit' />
						<ComboboxDropdown.List>
							{items.map(item => (
								<ComboboxDropdown.Item key={item} value={item}>
									{item}
									<ComboboxDropdown.ItemIndicator />
								</ComboboxDropdown.Item>
							))}
							<ComboboxDropdown.Create onCreate={item => setItems(previous => [...previous, item])}>
								Create fruit
							</ComboboxDropdown.Create>
						</ComboboxDropdown.List>
					</ComboboxDropdown.Frame>
				</ComboboxDropdown.Content>
			</ComboboxDropdown.Root>
		</Column>
	)
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Midday compositions' }
