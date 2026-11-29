import type * as Nude from '@journ/nude-solid'
import type { JSX } from '@solidjs/web'
import { For, createEffect, createSignal, type Component } from 'solid-js'

type MiddayComponents = Pick<
	typeof Nude,
	| 'Chart'
	| 'Form'
	| 'SubmitButton'
	| 'ComboboxDropdown'
	| 'PlanCards'
	| 'ChatDemoRail'
	| 'PhoneMock'
	| 'Button'
	| 'Card'
>
const middayNames = [
	'chart',
	'form',
	'submit-button',
	'combobox-dropdown',
	'plan-cards',
	'chat-demo-rail',
	'phone-mock',
] as const
type MiddayDemoName = (typeof middayNames)[number]
const Check = (): JSX.Element => (
	<svg aria-hidden='true' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' class='size-4'>
		<path d='m20 6-11 11-5-5' />
	</svg>
)
const Chevron = (): JSX.Element => (
	<svg aria-hidden='true' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' class='size-4'>
		<path d='m8 10 4-4 4 4m-8 4 4 4 4-4' />
	</svg>
)
const createMiddayDemos = (components: MiddayComponents): Record<MiddayDemoName, Component> => {
	const { Chart, Form, SubmitButton, ComboboxDropdown, PlanCards, ChatDemoRail, PhoneMock, Button, Card } = components
	const scenarios = [
		{
			value: 'overview',
			label: 'Financial overview',
			description: 'Know where your business stands.',
			prompt: 'How did my business do this month?',
			reply: 'Revenue is $6,800 this month. That is up 39% from June.',
		},
		{
			value: 'expenses',
			label: 'Match a receipt',
			description: 'Keep every expense accounted for.',
			prompt: 'Which transaction matches this receipt?',
			reply: 'I found a matching $48 transaction. Review it before adding the receipt.',
		},
		{
			value: 'invoices',
			label: 'Create an invoice',
			description: 'From a message to an invoice.',
			prompt: 'Create an invoice for 40 hours at $150 an hour.',
			reply: 'Your draft invoice totals $6,000. It is ready for your review.',
		},
	]
	return {
		chart: () => (
			<div class='grid min-w-0 gap-4 md:grid-cols-2'>
				<Card.Root class='min-w-0'>
					<Card.Description>Revenue</Card.Description>
					<div class='font-mono text-3xl/10 tabular-nums'>$28,400</div>
					<Card.Description>February – July 2026</Card.Description>
					<Chart.Root
						config={{
							current: { label: 'Current', color: 'currentColor' },
							previous: { label: 'Previous', color: 'color-mix(in oklab, currentColor 25%, transparent)' },
						}}
					>
						<Chart.Frame>
							<Chart.Container>
								<Chart.BarChart
									aria-label='Revenue by month'
									data={[
										{ month: 'Feb', current: 3200, previous: 2400 },
										{ month: 'Mar', current: 4100, previous: 2800 },
										{ month: 'Apr', current: 3600, previous: 3100 },
										{ month: 'May', current: 5800, previous: 3900 },
										{ month: 'Jun', current: 4900, previous: 3600 },
										{ month: 'Jul', current: 6800, previous: 4200 },
									]}
								>
									<Chart.CartesianGrid />
									<Chart.YAxis tickFormatter={value => `${Number(value) / 1000}k`} />
									<Chart.XAxis dataKey='month' />
									<Chart.Bar dataKey='current' seriesCount={2} />
									<Chart.Bar dataKey='previous' seriesIndex={1} seriesCount={2} />
								</Chart.BarChart>
							</Chart.Container>
							<Chart.Tooltip>
								<Chart.TooltipContent />
							</Chart.Tooltip>
							<Chart.LegendContent />
						</Chart.Frame>
					</Chart.Root>
				</Card.Root>
				<Card.Root class='min-w-0'>
					<Card.Description>Expenses by category</Card.Description>
					<div class='font-mono text-3xl/10 tabular-nums'>$8,940</div>
					<Card.Description>February – July 2026</Card.Description>
					<Chart.Root
						config={{
							software: { label: 'Software', color: 'currentColor' },
							travel: { label: 'Travel', color: 'color-mix(in oklab, currentColor 55%, transparent)' },
							meals: { label: 'Meals', color: 'color-mix(in oklab, currentColor 25%, transparent)' },
						}}
					>
						<Chart.Frame>
							<Chart.Container>
								<Chart.PieChart aria-label='Expenses by category' width={320}>
									<Chart.Pie
										data={[
											{ name: 'software', value: 5400 },
											{ name: 'travel', value: 2340 },
											{ name: 'meals', value: 1200 },
										]}
										dataKey='value'
										innerRadius={65}
										outerRadius={105}
									/>
								</Chart.PieChart>
							</Chart.Container>
							<Chart.Tooltip>
								<Chart.TooltipContent />
							</Chart.Tooltip>
							<Chart.LegendContent />
						</Chart.Frame>
					</Chart.Root>
				</Card.Root>
			</div>
		),
		form: () => {
			const [saved, setSaved] = createSignal('')
			return (
				<Card.Root class='mx-auto w-full max-w-md'>
					<Card.Title>Workspace details</Card.Title>
					<Card.Description>The details that appear on your invoices.</Card.Description>
					<Form.Root
						defaultValues={{ name: '', email: '' }}
						validate={values => ({
							name: values.name.trim() ? undefined : 'Enter your business name',
							email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email) ? undefined : 'Enter a valid email address',
						})}
						onSubmit={values => {
							setSaved(`Details saved for ${values.name}.`)
						}}
					>
						<Form.Frame aria-label='Workspace details' novalidate>
							<Form.Field name='name'>
								<Form.Item>
									<Form.Label>Business name</Form.Label>
									<Form.Control autocomplete='organization' placeholder='Acme Studio' />
									<Form.Error />
								</Form.Item>
							</Form.Field>
							<Form.Field name='email' descriptionId='midday-email-help'>
								<Form.Item>
									<Form.Label>Email</Form.Label>
									<Form.Control type='email' autocomplete='email' placeholder='hello@acme.studio' />
									<Form.Description>We send invoice notifications to this address.</Form.Description>
									<Form.Error />
								</Form.Item>
							</Form.Field>
							<Button type='submit'>Save changes</Button>
							<p role='status' class='text-sm opacity-60'>
								{saved()}
							</p>
						</Form.Frame>
					</Form.Root>
				</Card.Root>
			)
		},
		'submit-button': () => {
			const [status, setStatus] = createSignal<Nude.SubmitStatus>('idle')
			createEffect(
				() => status(),
				value => {
					if (value !== 'pending') return
					const timer = setTimeout(() => setStatus('complete'), 1200)
					return () => clearTimeout(timer)
				},
			)
			return (
				<Card.Root class='mx-auto w-full max-w-md'>
					<Card.Title>Workspace settings</Card.Title>
					<Card.Description>Save your preferences for this workspace.</Card.Description>
					<div class='flex flex-wrap gap-3'>
						<SubmitButton.Root status={status()} announce={{ pending: 'Saving changes', complete: 'Changes saved' }}>
							<SubmitButton.Frame type='button' onClick={() => setStatus('pending')}>
								<SubmitButton.Status when='idle'>
									<SubmitButton.Label>Save changes</SubmitButton.Label>
								</SubmitButton.Status>
								<SubmitButton.Status when='pending'>
									<span
										aria-hidden='true'
										class='size-4 animate-spin rounded-full border border-current border-t-transparent'
									/>
									<SubmitButton.Label>Saving changes</SubmitButton.Label>
								</SubmitButton.Status>
								<SubmitButton.Status when='complete'>
									<Check />
									<SubmitButton.Label>Changes saved</SubmitButton.Label>
								</SubmitButton.Status>
							</SubmitButton.Frame>
						</SubmitButton.Root>
						<Button onClick={() => setStatus('idle')}>Reset</Button>
					</div>
				</Card.Root>
			)
		},
		'combobox-dropdown': () => {
			const [items, setItems] = createSignal(['Software', 'Travel', 'Meals', 'Office supplies'])
			const [value, setValue] = createSignal<string | null>(null)
			return (
				<Card.Root class='mx-auto w-full max-w-md'>
					<Card.Title>Transaction category</Card.Title>
					<Card.Description>Choose a category, or create one for your business.</Card.Description>
					<ComboboxDropdown.Root value={value()} onValueChange={setValue}>
						<ComboboxDropdown.Trigger aria-label='Transaction category'>
							<ComboboxDropdown.Value placeholder='Choose a category' />
							<Chevron />
						</ComboboxDropdown.Trigger>
						<ComboboxDropdown.Content>
							<ComboboxDropdown.Frame>
								<ComboboxDropdown.Input aria-label='Search categories' placeholder='Search categories…' />
								<ComboboxDropdown.List>
									<For each={items()}>{item => <ComboboxDropdown.Item value={item}>{item}</ComboboxDropdown.Item>}</For>
									<ComboboxDropdown.Create onCreate={item => setItems(previous => [...previous, item])}>
										Create category
									</ComboboxDropdown.Create>
								</ComboboxDropdown.List>
							</ComboboxDropdown.Frame>
						</ComboboxDropdown.Content>
					</ComboboxDropdown.Root>
					<p role='status' class='text-sm opacity-60'>
						{value() ? `Category: ${value()}` : 'No category selected.'}
					</p>
				</Card.Root>
			)
		},
		'plan-cards': () => {
			const [period, setPeriod] = createSignal<string | null>('monthly')
			const [selected, select] = createSignal('')
			return (
				<div class='flex flex-col gap-6'>
					<h2 class='text-2xl/8 font-medium'>A plan for your business</h2>
					<PlanCards.Billing value={period()} onValueChange={setPeriod}>
						<PlanCards.BillingFrame aria-label='Billing period' class='self-start'>
							<PlanCards.BillingOption value='monthly'>Monthly</PlanCards.BillingOption>
							<PlanCards.BillingOption value='yearly'>Yearly · save 20%</PlanCards.BillingOption>
						</PlanCards.BillingFrame>
					</PlanCards.Billing>
					<PlanCards.Root>
						<For
							each={[
								{
									name: 'Starter',
									description: 'The essentials for independent work.',
									monthly: 25,
									yearly: 240,
									features: ['One bank connection', 'Unlimited invoices', 'Time tracking'],
								},
								{
									name: 'Pro',
									description: 'More room for a growing business.',
									monthly: 50,
									yearly: 480,
									features: [
										'Unlimited bank connections',
										'Everything in Starter',
										'Advanced financial reports',
										'Priority support',
									],
								},
							]}
						>
							{plan => (
								<PlanCards.Plan>
									<PlanCards.Header>
										<PlanCards.Title>{plan.name}</PlanCards.Title>
										<PlanCards.Description>{plan.description}</PlanCards.Description>
									</PlanCards.Header>
									<PlanCards.Price>
										${period() === 'yearly' ? plan.yearly : plan.monthly}
										<span class='text-sm opacity-60'>/ {period() === 'yearly' ? 'year' : 'month'}</span>
									</PlanCards.Price>
									<PlanCards.Features>
										<For each={plan.features}>
											{feature => (
												<PlanCards.Feature>
													<Check />
													{feature}
												</PlanCards.Feature>
											)}
										</For>
									</PlanCards.Features>
									<PlanCards.Footer>
										<Button onClick={() => select(plan.name)}>Choose {plan.name}</Button>
									</PlanCards.Footer>
								</PlanCards.Plan>
							)}
						</For>
					</PlanCards.Root>
					<p role='status' class='text-sm opacity-60'>
						{selected() ? `${selected()} selected. Billing is ${period()}.` : 'Example plans. No payment is collected.'}
					</p>
				</div>
			)
		},
		'chat-demo-rail': () => {
			const [value, setValue] = createSignal<string | null>('overview')
			const scenario = () => scenarios.find(item => item.value === value()) ?? scenarios[0]!
			return (
				<div class='flex flex-col gap-6'>
					<h2 class='text-2xl/8 font-medium'>Run your business from chat</h2>
					<ChatDemoRail.Root value={value()} onValueChange={setValue}>
						<ChatDemoRail.Frame aria-label='Demo scenario'>
							<For each={scenarios}>
								{item => (
									<ChatDemoRail.Item value={item.value}>
										<span class='font-medium'>{item.label}</span>
										<span class='opacity-60'>{item.description}</span>
									</ChatDemoRail.Item>
								)}
							</For>
						</ChatDemoRail.Frame>
					</ChatDemoRail.Root>
					<Card.Root role='status'>
						<p class='ml-auto max-w-sm rounded-3xl border border-current/15 px-4 py-3 text-sm'>{scenario().prompt}</p>
						<p class='mr-auto max-w-sm rounded-3xl bg-current/8 px-4 py-3 text-sm'>{scenario().reply}</p>
					</Card.Root>
				</div>
			)
		},
		'phone-mock': () => {
			const [index, setIndex] = createSignal(2)
			const scenario = () => scenarios[index()]!
			return (
				<PhoneMock.Root>
					<PhoneMock.Screen>
						<div class='flex h-full flex-col gap-6 px-3'>
							<header class='flex flex-col items-center gap-2 border-b border-current/10 pb-4'>
								<span class='font-medium'>Bloom</span>
								<span class='text-xs opacity-60'>Business assistant</span>
							</header>
							<div role='status' class='flex flex-1 flex-col gap-3'>
								<p class='rounded-3xl border border-current/15 px-4 py-3 text-sm'>{scenario().prompt}</p>
								<p class='rounded-3xl bg-current/8 px-4 py-3 text-sm'>{scenario().reply}</p>
							</div>
							<div aria-hidden='true' class='rounded-full border border-current/15 px-3 py-2 text-xs opacity-50'>
								Message
							</div>
						</div>
					</PhoneMock.Screen>
					<PhoneMock.Caption>{scenario().label}</PhoneMock.Caption>
					<PhoneMock.Controls>
						<Button onClick={() => setIndex(previous => (previous + 1) % scenarios.length)}>Next scenario</Button>
					</PhoneMock.Controls>
				</PhoneMock.Root>
			)
		},
	}
}
export { createMiddayDemos, middayNames }
export type { MiddayDemoName }
