import { Chart, Form, SubmitButton, ComboboxDropdown, PlanCards, ChatDemoRail, PhoneMock } from '@journ/nude-solid'
import { createSignal } from 'solid-js'
import { Calendar, Card, Checkbox, DatePicker, Dialog, Field, Tabs, TagInput } from '@journ/nude-solid'
import { Button } from '@journ/nude-solid/button'

const App = () => {
	const [checked, setChecked] = createSignal(false)
	return (
		<Card.Root as='main'>
			<Card.Title as='h1'>Solid 2 package verification</Card.Title>
			<Field.Root descriptionId='email-help'>
				<Field.Label>Email</Field.Label>
				<Field.Control name='email' type='email' />
				<Field.Description>Enter your email address.</Field.Description>
			</Field.Root>
			<Checkbox.Root name='updates' checked={checked()} onCheckedChange={setChecked}>
				<Checkbox.Control />
				Updates
			</Checkbox.Root>
			<Tabs.Root defaultValue='profile'>
				<Tabs.List aria-label='Settings'>
					<Tabs.Trigger value='profile'>Profile</Tabs.Trigger>
					<Tabs.Trigger value='security'>Security</Tabs.Trigger>
				</Tabs.List>
				<Tabs.Content value='profile'>Profile settings</Tabs.Content>
				<Tabs.Content value='security'>Security settings</Tabs.Content>
			</Tabs.Root>
			<TagInput.Root defaultValue={['Solid']}>
				<TagInput.Tags />
				<TagInput.Field aria-label='Tags' />
			</TagInput.Root>
			<Calendar.Root defaultMonth={new Date(2024, 2, 1)}>
				<Calendar.Frame>
					<Calendar.Header>
						<Calendar.Heading />
						<Calendar.Previous>Previous</Calendar.Previous>
						<Calendar.Next>Next</Calendar.Next>
					</Calendar.Header>
					<Calendar.Weekdays />
					<Calendar.Days />
				</Calendar.Frame>
			</Calendar.Root>
			<DatePicker.Root>
				<DatePicker.Trigger>
					<DatePicker.Value placeholder='Pick a date' />
				</DatePicker.Trigger>
				<DatePicker.Content>
					<DatePicker.Title>Start date</DatePicker.Title>
				</DatePicker.Content>
			</DatePicker.Root>
			<Dialog.Root>
				<Dialog.Trigger>Open dialog</Dialog.Trigger>
				<Dialog.Content>
					<Dialog.Title>Confirm</Dialog.Title>
					<Dialog.Close>Close</Dialog.Close>
				</Dialog.Content>
			</Dialog.Root>

			<Chart.Root config={{ revenue: { label: 'Revenue', color: 'currentColor' } }}>
				<Chart.Frame>
					<Chart.Container>
						<Chart.BarChart aria-label='Revenue chart' data={[{ name: 'Jul', revenue: 180 }]}>
							<Chart.Bar dataKey='revenue' />
						</Chart.BarChart>
					</Chart.Container>
					<Chart.LegendContent />
				</Chart.Frame>
			</Chart.Root>
			<Form.Root defaultValues={{ email: '' }} onSubmit={() => undefined}>
				<Form.Frame aria-label='Midday form'>
					<Form.Field name='email'>
						<Form.Item>
							<Form.Label>Business email</Form.Label>
							<Form.Control />
							<Form.Error />
						</Form.Item>
					</Form.Field>
				</Form.Frame>
			</Form.Root>
			<SubmitButton.Root status='idle'>
				<SubmitButton.Frame>
					<SubmitButton.Label>Submit details</SubmitButton.Label>
				</SubmitButton.Frame>
			</SubmitButton.Root>
			<ComboboxDropdown.Root>
				<ComboboxDropdown.Trigger>Choose category</ComboboxDropdown.Trigger>
				<ComboboxDropdown.Content>
					<ComboboxDropdown.Input aria-label='Search category' />
					<ComboboxDropdown.List>
						<ComboboxDropdown.Item value='Software'>Software</ComboboxDropdown.Item>
					</ComboboxDropdown.List>
				</ComboboxDropdown.Content>
			</ComboboxDropdown.Root>
			<PlanCards.Root>
				<PlanCards.Plan>
					<PlanCards.Title>Starter</PlanCards.Title>
					<PlanCards.Price>$25</PlanCards.Price>
					<PlanCards.Features>
						<PlanCards.Feature>Unlimited invoices</PlanCards.Feature>
					</PlanCards.Features>
				</PlanCards.Plan>
			</PlanCards.Root>
			<ChatDemoRail.Root defaultValue='overview'>
				<ChatDemoRail.Frame aria-label='Scenarios'>
					<ChatDemoRail.Item value='overview'>Overview</ChatDemoRail.Item>
					<ChatDemoRail.Item value='expenses'>Expenses</ChatDemoRail.Item>
				</ChatDemoRail.Frame>
			</ChatDemoRail.Root>
			<PhoneMock.Root>
				<PhoneMock.Screen>Mobile preview</PhoneMock.Screen>
				<PhoneMock.Caption>Business assistant</PhoneMock.Caption>
			</PhoneMock.Root>
			<Button>Save</Button>
		</Card.Root>
	)
}

export { App }
