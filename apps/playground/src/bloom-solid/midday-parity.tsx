import { Chart } from '@journ/bloom/chart'
import { Form } from '@journ/bloom/form'
import { SubmitButton } from '@journ/bloom/submit-button'
import { ComboboxDropdown } from '@journ/bloom/combobox-dropdown'
import { PlanCards } from '@journ/bloom/plan-cards'
import { ChatDemoRail } from '@journ/bloom/chat-demo-rail'
import { PhoneMock } from '@journ/bloom/phone-mock'
import { Button } from '@journ/bloom/button'
import { Input } from '@journ/bloom/input'
import { Spinner } from '@journ/bloom/spinner'
import { chartConfig, chartData, chartPayload, submitStates, scenarios, plans, categories, fields } from './parity-data'
import { useState } from 'react'

const FormSamples = () => (
	<Form.Frame onSubmit={event => event.preventDefault()} data-parity-key='form'>
		{fields.map(field => (
			<Form.FieldProvider
				key={field.name}
				state={{
					value: field.value,
					invalid: !!field.error,
					isTouched: true,
					isDirty: false,
					isValidating: false,
					error: field.error ? { type: 'validate', message: field.error } : undefined,
				}}
				actions={{ onChange: () => undefined, onBlur: () => undefined }}
				meta={{ name: field.name, ref: () => undefined }}
			>
				<Form.Item data-parity-key={`form-item-${field.name}`}>
					<Form.Label data-parity-key={`form-label-${field.name}`}>{field.label}</Form.Label>
					<Form.Control>
						<Input readOnly data-parity-key={`form-control-${field.name}`} />
					</Form.Control>
					<Form.Description data-parity-key={`form-description-${field.name}`}>{field.description}</Form.Description>
					<Form.Error data-parity-key={`form-error-${field.name}`} />
				</Form.Item>
			</Form.FieldProvider>
		))}
	</Form.Frame>
)
const BillingSamples = () => (
	<PlanCards.Billing
		type='single'
		defaultValue='monthly'
		aria-label='Billing period'
		className='justify-self-start'
		data-parity-key='billing'
	>
		<PlanCards.BillingOption value='monthly' data-parity-key='billing-monthly'>
			Monthly
		</PlanCards.BillingOption>
		<PlanCards.BillingOption value='yearly' data-parity-key='billing-yearly'>
			Yearly
		</PlanCards.BillingOption>
	</PlanCards.Billing>
)
const RailSamples = () => (
	<ChatDemoRail.Root
		type='single'
		orientation='horizontal'
		defaultValue='overview'
		aria-label='Demo scenario'
		data-parity-key='scenarios'
	>
		{scenarios.map((item, index) => (
			<ChatDemoRail.Item
				key={item.value}
				value={item.value}
				disabled={index === 2}
				data-parity-key={`scenario-${item.value}`}
			>
				<span className='font-medium'>{item.label}</span>
				<span className='opacity-60'>{item.description}</span>
			</ChatDemoRail.Item>
		))}
	</ChatDemoRail.Root>
)
const ChartSamples = () => (
	<Chart.Root config={chartConfig}>
		<Chart.Frame data-parity-key='chart-frame'>
			<Chart.Container>
				<Chart.BarChart data={chartData} margin={{ top: 16, right: 16, bottom: 16, left: 0 }} accessibilityLayer>
					<Chart.CartesianGrid vertical={false} strokeDasharray='3 3' />
					<Chart.XAxis dataKey='month' axisLine={false} tickLine={false} tickMargin={10} />
					<Chart.YAxis
						domain={[0, 8000]}
						width={44}
						axisLine={false}
						tickLine={false}
						tickFormatter={value => `${Number(value) / 1000}k`}
					/>
					<Chart.Bar dataKey='current' fill='var(--color-current)' isAnimationActive={false} />
					<Chart.Bar dataKey='previous' fill='var(--color-previous)' isAnimationActive={false} />
				</Chart.BarChart>
			</Chart.Container>
		</Chart.Frame>
		<Chart.LegendContent
			payload={[
				{ dataKey: 'current', value: 'current' },
				{ dataKey: 'previous', value: 'previous' },
			]}
			data-parity-key='chart-legend'
		/>
		<div className='justify-self-start'>
			<Chart.TooltipContent active label='July' payload={chartPayload} data-parity-key='chart-tooltip' />
		</div>
	</Chart.Root>
)

const DropdownSample = ({
	sample,
	defaultValue,
	disabled,
}: {
	sample: string
	defaultValue?: string
	disabled?: boolean
}) => {
	const [items, setItems] = useState(categories)
	const [value, setValue] = useState(defaultValue ?? null)
	return (
		<ComboboxDropdown.Root value={value} onValueChange={setValue}>
			<ComboboxDropdown.Trigger aria-label='Transaction category' disabled={disabled} data-parity-key={sample}>
				<ComboboxDropdown.Value placeholder='Choose a category' data-parity-key={`${sample}-value`}>
					{value}
				</ComboboxDropdown.Value>
				<Chevron />
			</ComboboxDropdown.Trigger>
			<ComboboxDropdown.Content data-parity-key={`${sample}-content`}>
				<ComboboxDropdown.Frame>
					<ComboboxDropdown.Input
						aria-label='Search categories'
						placeholder='Search categories…'
						data-parity-key={`${sample}-input`}
					/>
					<ComboboxDropdown.List>
						{items.map(item => (
							<ComboboxDropdown.Item key={item} value={item}>
								{item}
							</ComboboxDropdown.Item>
						))}
						<ComboboxDropdown.Create onCreate={item => setItems(previous => [...previous, item])}>
							Create category
						</ComboboxDropdown.Create>
					</ComboboxDropdown.List>
				</ComboboxDropdown.Frame>
			</ComboboxDropdown.Content>
		</ComboboxDropdown.Root>
	)
}

const Check = () => (
	<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' aria-hidden='true'>
		<path d='m20 6-11 11-5-5' />
	</svg>
)
const Chevron = () => (
	<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' aria-hidden='true'>
		<path d='m8 10 4-4 4 4m-8 4 4 4 4-4' />
	</svg>
)
const MiddaySamples = () => (
	<div className='grid min-w-0 gap-6' data-parity-suite='midday'>
		<section className='grid min-w-0 gap-4 border-t border-current/15 pt-6' data-parity-section='chart'>
			<h3 className='font-mono text-sm'>Chart</h3>
			<ChartSamples />
		</section>
		<section className='grid min-w-0 gap-4 border-t border-current/15 pt-6' data-parity-section='form'>
			<h3 className='font-mono text-sm'>Form</h3>
			<FormSamples />
		</section>
		<section className='grid min-w-0 gap-4 border-t border-current/15 pt-6' data-parity-section='submit-button'>
			<h3 className='font-mono text-sm'>Submit button</h3>
			<div className='flex flex-wrap items-center gap-3'>
				{submitStates.map(item => (
					<SubmitButton.Root status={item.status} key={item.status}>
						<SubmitButton.Frame type='button' data-parity-key={`submit-${item.status}`}>
							<SubmitButton.Status when={item.status} data-parity-key={`submit-status-${item.status}`}>
								{item.status === 'pending' && <Spinner aria-hidden='true' />}
								{item.status === 'complete' && <Check />}
								<SubmitButton.Label data-parity-key={`submit-label-${item.status}`}>{item.label}</SubmitButton.Label>
							</SubmitButton.Status>
						</SubmitButton.Frame>
					</SubmitButton.Root>
				))}
				<SubmitButton.Root>
					<SubmitButton.Frame type='button' tone='outline' size='lg' data-parity-key='submit-outline-lg'>
						<SubmitButton.Label>Save changes</SubmitButton.Label>
					</SubmitButton.Frame>
				</SubmitButton.Root>
				<SubmitButton.Root>
					<SubmitButton.Frame type='button' disabled data-parity-key='submit-disabled'>
						<SubmitButton.Label>Save changes</SubmitButton.Label>
					</SubmitButton.Frame>
				</SubmitButton.Root>
			</div>
		</section>
		<section className='grid min-w-0 gap-4 border-t border-current/15 pt-6' data-parity-section='combobox-dropdown'>
			<h3 className='font-mono text-sm'>Combobox dropdown</h3>
			<DropdownSample sample='dropdown-placeholder' />
			<DropdownSample sample='dropdown-selected' defaultValue='Software' />
			<DropdownSample sample='dropdown-disabled' disabled />
		</section>
		<section className='grid min-w-0 gap-4 border-t border-current/15 pt-6' data-parity-section='plan-cards'>
			<h3 className='font-mono text-sm'>Plan cards</h3>
			<BillingSamples />
			<PlanCards.Root data-parity-key='plans'>
				{plans.map(plan => (
					<PlanCards.Plan key={plan.name} data-parity-key={`plan-${plan.name}`}>
						<PlanCards.Header data-parity-key={`plan-header-${plan.name}`}>
							<PlanCards.Title data-parity-key={`plan-title-${plan.name}`}>{plan.name}</PlanCards.Title>
							<PlanCards.Description>{plan.description}</PlanCards.Description>
						</PlanCards.Header>
						<PlanCards.Price data-parity-key={`plan-price-${plan.name}`}>
							{plan.price}
							<span className='font-bloom-display text-sm tracking-normal opacity-60'>/ month</span>
						</PlanCards.Price>
						<PlanCards.Features data-parity-key={`plan-features-${plan.name}`}>
							{plan.features.map((feature, index) => (
								<PlanCards.Feature key={feature} data-parity-key={`plan-feature-${plan.name}-${index}`}>
									<Check />
									{feature}
								</PlanCards.Feature>
							))}
						</PlanCards.Features>
						<PlanCards.Footer data-parity-key={`plan-footer-${plan.name}`}>
							<Button tone='outline'>Choose {plan.name}</Button>
						</PlanCards.Footer>
					</PlanCards.Plan>
				))}
			</PlanCards.Root>
		</section>
		<section className='grid min-w-0 gap-4 border-t border-current/15 pt-6' data-parity-section='chat-demo-rail'>
			<h3 className='font-mono text-sm'>Chat demo rail</h3>
			<RailSamples />
		</section>
		<section className='grid min-w-0 gap-4 border-t border-current/15 pt-6' data-parity-section='phone-mock'>
			<h3 className='font-mono text-sm'>Phone mock</h3>
			<PhoneMock.Root data-parity-key='phone'>
				<PhoneMock.Screen data-parity-key='phone-screen'>
					<div className='flex h-full flex-col gap-6 px-3'>
						<header className='grid gap-2 border-b border-current/10 pb-4 text-center'>
							<span className='text-sm font-medium'>Bloom</span>
							<span className='text-xs opacity-60'>Business assistant</span>
						</header>
						<div className='flex flex-1 flex-col gap-3'>
							<p className='rounded-3xl border border-current/15 px-4 py-3 text-sm/6'>
								Create an invoice for 40 hours at $150 an hour.
							</p>
							<p className='rounded-3xl bg-current/8 px-4 py-3 text-sm/6'>
								Your draft invoice totals $6,000. It is ready for your review.
							</p>
						</div>
						<div aria-hidden='true' className='rounded-full border border-current/15 px-3 py-2 text-xs opacity-50'>
							Message
						</div>
					</div>
				</PhoneMock.Screen>
				<PhoneMock.Caption data-parity-key='phone-caption'>Create an invoice</PhoneMock.Caption>
				<PhoneMock.Controls data-parity-key='phone-controls'>
					<Button tone='outline'>Preview controls</Button>
				</PhoneMock.Controls>
			</PhoneMock.Root>
		</section>
	</div>
)
export { MiddaySamples }
