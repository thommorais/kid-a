import { Chart } from '@journ/lotus-solid/chart'
import { Form } from '@journ/lotus-solid/form'
import { SubmitButton } from '@journ/lotus-solid/submit-button'
import { ComboboxDropdown } from '@journ/lotus-solid/combobox-dropdown'
import { PlanCards } from '@journ/lotus-solid/plan-cards'
import { ChatDemoRail } from '@journ/lotus-solid/chat-demo-rail'
import { PhoneMock } from '@journ/lotus-solid/phone-mock'
import { Button } from '@journ/lotus-solid/button'
import { Spinner } from '@journ/lotus-solid/spinner'
import {
	chartConfig,
	chartData,
	chartPayload,
	submitStates,
	scenarios,
	plans,
	categories,
	fields,
} from '../parity-data'
import { createSignal } from 'solid-js'

const FormSamples = () => (
	<Form.Root defaultValues={{}} onSubmit={() => undefined}>
		<Form.Frame data-parity-key='form'>
			{fields.map(field => (
				<Form.FieldProvider
					state={{ value: field.value, error: field.error, touched: true }}
					actions={{ setValue: () => undefined, blur: () => undefined }}
					meta={{
						name: field.name,
						id: `solid-parity-${field.name}`,
						descriptionId: `solid-parity-${field.name}-help`,
						errorId: `solid-parity-${field.name}-error`,
					}}
				>
					<Form.Item data-parity-key={`form-item-${field.name}`}>
						<Form.Label data-parity-key={`form-label-${field.name}`}>{field.label}</Form.Label>
						<Form.Control readonly data-parity-key={`form-control-${field.name}`} />
						<Form.Description data-parity-key={`form-description-${field.name}`}>{field.description}</Form.Description>
						<Form.Error data-parity-key={`form-error-${field.name}`} />
					</Form.Item>
				</Form.FieldProvider>
			))}
		</Form.Frame>
	</Form.Root>
)
const BillingSamples = () => (
	<PlanCards.Billing defaultValue='monthly'>
		<PlanCards.BillingFrame aria-label='Billing period' class='justify-self-start' data-parity-key='billing'>
			<PlanCards.BillingOption value='monthly' data-parity-key='billing-monthly'>
				Monthly
			</PlanCards.BillingOption>
			<PlanCards.BillingOption value='yearly' data-parity-key='billing-yearly'>
				Yearly
			</PlanCards.BillingOption>
		</PlanCards.BillingFrame>
	</PlanCards.Billing>
)
const RailSamples = () => (
	<ChatDemoRail.Root defaultValue='overview'>
		<ChatDemoRail.Frame aria-label='Demo scenario' data-parity-key='scenarios'>
			{scenarios.map((item, index) => (
				<ChatDemoRail.Item value={item.value} disabled={index === 2} data-parity-key={`scenario-${item.value}`}>
					<span class='font-medium'>{item.label}</span>
					<span class='opacity-60'>{item.description}</span>
				</ChatDemoRail.Item>
			))}
		</ChatDemoRail.Frame>
	</ChatDemoRail.Root>
)
const ChartSamples = () => (
	<>
		<Chart.Root config={chartConfig}>
			<Chart.Frame class='h-64' data-parity-key='chart-frame'>
				<Chart.Container class='h-full'>
					<Chart.BarChart data={chartData} domain={[0, 8000]} aria-label='Revenue by month'>
						<Chart.CartesianGrid />
						<Chart.XAxis dataKey='month' />
						<Chart.YAxis tickFormatter={value => `${Number(value) / 1000}k`} />
						<Chart.Bar dataKey='current' seriesCount={2} />
						<Chart.Bar dataKey='previous' seriesCount={2} seriesIndex={1} />
					</Chart.BarChart>
				</Chart.Container>
			</Chart.Frame>
			<Chart.LegendContent data-parity-key='chart-legend' />
		</Chart.Root>
		<Chart.Provider
			state={{ config: chartConfig, active: true, label: 'July', payload: chartPayload }}
			actions={{ activate: () => undefined, clear: () => undefined }}
			meta={{}}
		>
			<div class='justify-self-start'>
				<Chart.TooltipContent data-parity-key='chart-tooltip' />
			</div>
		</Chart.Provider>
	</>
)

const DropdownSample = (props: { sample: string; defaultValue?: string; disabled?: boolean }) => {
	const [items, setItems] = createSignal(categories)
	return (
		<ComboboxDropdown.Root defaultValue={props.defaultValue} disabled={props.disabled}>
			<ComboboxDropdown.Trigger
				aria-label='Transaction category'
				disabled={props.disabled}
				data-parity-key={props.sample}
			>
				<ComboboxDropdown.Value placeholder='Choose a category' data-parity-key={`${props.sample}-value`} />
				<Chevron />
			</ComboboxDropdown.Trigger>
			<ComboboxDropdown.Content data-parity-key={`${props.sample}-content`}>
				<ComboboxDropdown.Frame>
					<ComboboxDropdown.Input
						aria-label='Search categories'
						placeholder='Search categories…'
						data-parity-key={`${props.sample}-input`}
					/>
					<ComboboxDropdown.List>
						{items().map(item => (
							<ComboboxDropdown.Item value={item}>{item}</ComboboxDropdown.Item>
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
	<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' aria-hidden='true'>
		<path d='m20 6-11 11-5-5' />
	</svg>
)
const Chevron = () => (
	<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' aria-hidden='true'>
		<path d='m8 10 4-4 4 4m-8 4 4 4 4-4' />
	</svg>
)
const MiddaySamples = () => (
	<div class='grid min-w-0 gap-6' data-parity-suite='midday'>
		<section class='grid min-w-0 gap-4 border-t border-current/15 pt-6' data-parity-section='chart'>
			<h3 class='font-mono text-sm'>Chart</h3>
			<ChartSamples />
		</section>
		<section class='grid min-w-0 gap-4 border-t border-current/15 pt-6' data-parity-section='form'>
			<h3 class='font-mono text-sm'>Form</h3>
			<FormSamples />
		</section>
		<section class='grid min-w-0 gap-4 border-t border-current/15 pt-6' data-parity-section='submit-button'>
			<h3 class='font-mono text-sm'>Submit button</h3>
			<div class='flex flex-wrap items-center gap-3'>
				{submitStates.map(item => (
					<SubmitButton.Root status={item.status}>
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
		<section class='grid min-w-0 gap-4 border-t border-current/15 pt-6' data-parity-section='combobox-dropdown'>
			<h3 class='font-mono text-sm'>Combobox dropdown</h3>
			<DropdownSample sample='dropdown-placeholder' />
			<DropdownSample sample='dropdown-selected' defaultValue='Software' />
			<DropdownSample sample='dropdown-disabled' disabled />
		</section>
		<section class='grid min-w-0 gap-4 border-t border-current/15 pt-6' data-parity-section='plan-cards'>
			<h3 class='font-mono text-sm'>Plan cards</h3>
			<BillingSamples />
			<PlanCards.Root data-parity-key='plans'>
				{plans.map(plan => (
					<PlanCards.Plan data-parity-key={`plan-${plan.name}`}>
						<PlanCards.Header data-parity-key={`plan-header-${plan.name}`}>
							<PlanCards.Title data-parity-key={`plan-title-${plan.name}`}>{plan.name}</PlanCards.Title>
							<PlanCards.Description>{plan.description}</PlanCards.Description>
						</PlanCards.Header>
						<PlanCards.Price data-parity-key={`plan-price-${plan.name}`}>
							{plan.price}
							<span class='font-journ-display text-sm tracking-normal opacity-60'>/ month</span>
						</PlanCards.Price>
						<PlanCards.Features data-parity-key={`plan-features-${plan.name}`}>
							{plan.features.map((feature, index) => (
								<PlanCards.Feature data-parity-key={`plan-feature-${plan.name}-${index}`}>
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
		<section class='grid min-w-0 gap-4 border-t border-current/15 pt-6' data-parity-section='chat-demo-rail'>
			<h3 class='font-mono text-sm'>Chat demo rail</h3>
			<RailSamples />
		</section>
		<section class='grid min-w-0 gap-4 border-t border-current/15 pt-6' data-parity-section='phone-mock'>
			<h3 class='font-mono text-sm'>Phone mock</h3>
			<PhoneMock.Root data-parity-key='phone'>
				<PhoneMock.Screen data-parity-key='phone-screen'>
					<div class='flex h-full flex-col gap-6 px-3'>
						<header class='grid gap-2 border-b border-current/10 pb-4 text-center'>
							<span class='text-sm font-medium'>Lotus</span>
							<span class='text-xs opacity-60'>Business assistant</span>
						</header>
						<div class='flex flex-1 flex-col gap-3'>
							<p class='rounded-3xl border border-current/15 px-4 py-3 text-sm/6'>
								Create an invoice for 40 hours at $150 an hour.
							</p>
							<p class='rounded-3xl bg-current/8 px-4 py-3 text-sm/6'>
								Your draft invoice totals $6,000. It is ready for your review.
							</p>
						</div>
						<div aria-hidden='true' class='rounded-full border border-current/15 px-3 py-2 text-xs opacity-50'>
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
