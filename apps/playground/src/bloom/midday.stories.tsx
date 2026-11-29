import { Chart } from '@journ/bloom/chart'
import { ChatDemoRail } from '@journ/bloom/chat-demo-rail'
import { ComboboxDropdown } from '@journ/bloom/combobox-dropdown'
import { PhoneMock } from '@journ/bloom/phone-mock'
import { PlanCards } from '@journ/bloom/plan-cards'
import { SubmitButton } from '@journ/bloom/submit-button'
import { Form, useForm } from '@journ/bloom/form'
import { Input } from '@journ/bloom/input'
import { Button } from '@journ/bloom/button'
import { Card } from '@journ/bloom/card'
import { Message } from '@journ/bloom/message'
import { Page } from '@journ/bloom/page'
import { Spinner } from '@journ/bloom/spinner'
import { ArrowRight, Check, ChevronsUpDown, FileText, Landmark, Plus, Receipt, TrendingUp } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'

const Scene = ({
	title,
	description,
	children,
	width = 'wide',
}: {
	title: string
	description: string
	children: ReactNode
	width?: 'compact' | 'wide'
}) => (
	<Page.Root className='min-h-screen px-4 pt-20 pb-12 sm:px-8 sm:py-12'>
		<section className={`mx-auto flex w-full flex-col gap-6 ${width === 'compact' ? 'max-w-md' : 'max-w-4xl'}`}>
			<header className='flex flex-col gap-2'>
				<h1 className='text-2xl/8 font-medium tracking-tight'>{title}</h1>
				<p className='text-sm/6 opacity-60'>{description}</p>
			</header>
			{children}
		</section>
	</Page.Root>
)

const revenue = [
	{ month: 'Feb', current: 3200, previous: 2400 },
	{ month: 'Mar', current: 4100, previous: 2800 },
	{ month: 'Apr', current: 3600, previous: 3100 },
	{ month: 'May', current: 5800, previous: 3900 },
	{ month: 'Jun', current: 4900, previous: 3600 },
	{ month: 'Jul', current: 6800, previous: 4200 },
]

export const Charts = () => (
	<Scene title='Financial overview' description='A clear view of your revenue and spending.'>
		<div className='grid min-w-0 gap-4 md:grid-cols-2'>
			<Card.Root className='min-w-0'>
				<Card.Description>Revenue</Card.Description>
				<div className='font-mono text-3xl/10 tabular-nums'>$28,400</div>
				<Card.Description>February – July 2026</Card.Description>
				<Chart.Root
					config={{
						current: { label: 'Current', color: 'currentColor' },
						previous: { label: 'Previous', color: 'color-mix(in oklab, currentColor 25%, transparent)' },
					}}
				>
					<Chart.Frame role='region' aria-label='Revenue by month'>
						<Chart.Container>
							<Chart.BarChart data={revenue} accessibilityLayer>
								<Chart.CartesianGrid vertical={false} strokeDasharray='3 3' />
								<Chart.XAxis dataKey='month' tickLine={false} axisLine={false} tickMargin={10} />
								<Chart.YAxis
									width={36}
									tickLine={false}
									axisLine={false}
									tickFormatter={value => `${Number(value) / 1000}k`}
								/>
								<Chart.Bar dataKey='current' fill='var(--color-current)' isAnimationActive={false} />
								<Chart.Bar dataKey='previous' fill='var(--color-previous)' isAnimationActive={false} />
								<Chart.Tooltip content={<Chart.TooltipContent />} />
								<Chart.Legend content={<Chart.LegendContent />} />
							</Chart.BarChart>
						</Chart.Container>
					</Chart.Frame>
				</Chart.Root>
			</Card.Root>
			<Card.Root className='min-w-0'>
				<Card.Description>Expenses by category</Card.Description>
				<div className='font-mono text-3xl/10 tabular-nums'>$8,940</div>
				<Card.Description>February – July 2026</Card.Description>
				<Chart.Root
					config={{
						software: { label: 'Software', color: 'currentColor' },
						travel: { label: 'Travel', color: 'color-mix(in oklab, currentColor 55%, transparent)' },
						meals: { label: 'Meals', color: 'color-mix(in oklab, currentColor 25%, transparent)' },
					}}
				>
					<Chart.Frame role='region' aria-label='Expenses by category'>
						<Chart.Container>
							<Chart.PieChart accessibilityLayer>
								<Chart.Pie
									data={[
										{ name: 'software', value: 5400 },
										{ name: 'travel', value: 2340 },
										{ name: 'meals', value: 1200 },
									]}
									dataKey='value'
									nameKey='name'
									innerRadius='60%'
									outerRadius='85%'
									paddingAngle={2}
									isAnimationActive={false}
								>
									{['software', 'travel', 'meals'].map(key => (
										<Chart.Cell key={key} fill={`var(--color-${key})`} />
									))}
								</Chart.Pie>
								<Chart.Tooltip content={<Chart.TooltipContent />} />
								<Chart.Legend content={<Chart.LegendContent />} />
							</Chart.PieChart>
						</Chart.Container>
					</Chart.Frame>
				</Chart.Root>
			</Card.Root>
		</div>
	</Scene>
)

export const SubmitStates = () => {
	const [status, setStatus] = useState<'idle' | 'pending' | 'complete'>('idle')
	useEffect(() => {
		if (status !== 'pending') return
		const timer = setTimeout(() => setStatus('complete'), 1200)
		return () => clearTimeout(timer)
	}, [status])
	return (
		<Scene title='Save your changes' description='The button follows the submission state.' width='compact'>
			<Card.Root>
				<Card.Title>Workspace settings</Card.Title>
				<Card.Description>Save your preferences for this workspace.</Card.Description>
				<Card.Footer>
					<SubmitButton.Root status={status} announce={{ pending: 'Saving changes', complete: 'Changes saved' }}>
						<SubmitButton.Frame type='button' size='lg' onClick={() => setStatus('pending')}>
							<SubmitButton.Status when='idle'>
								<SubmitButton.Label>Save changes</SubmitButton.Label>
							</SubmitButton.Status>
							<SubmitButton.Status when='pending'>
								<Spinner aria-hidden />
								<SubmitButton.Label>Saving changes</SubmitButton.Label>
							</SubmitButton.Status>
							<SubmitButton.Status when='complete'>
								<Check aria-hidden />
								<SubmitButton.Label>Changes saved</SubmitButton.Label>
							</SubmitButton.Status>
						</SubmitButton.Frame>
					</SubmitButton.Root>
					<Button tone='ghost' onClick={() => setStatus('idle')}>
						Reset
					</Button>
				</Card.Footer>
				<p role='status' className='text-sm opacity-60'>
					{status === 'complete' ? 'Your workspace settings are saved.' : '\u00a0'}
				</p>
			</Card.Root>
		</Scene>
	)
}

export const Pricing = () => {
	const [period, setPeriod] = useState('monthly')
	const [selected, setSelected] = useState('')
	return (
		<Scene title='A plan for your business' description='Keep your finances, invoices, and time in one place.'>
			<PlanCards.Billing
				type='single'
				value={period}
				onValueChange={value => {
					if (value) setPeriod(value)
				}}
				aria-label='Billing period'
				className='self-start'
			>
				<PlanCards.BillingOption value='monthly'>Monthly</PlanCards.BillingOption>
				<PlanCards.BillingOption value='yearly'>Yearly · save 20%</PlanCards.BillingOption>
			</PlanCards.Billing>
			<PlanCards.Root>
				{[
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
				].map(plan => (
					<PlanCards.Plan key={plan.name}>
						<PlanCards.Header>
							<PlanCards.Title>{plan.name}</PlanCards.Title>
							<PlanCards.Description>{plan.description}</PlanCards.Description>
						</PlanCards.Header>
						<PlanCards.Price>
							${period === 'yearly' ? plan.yearly : plan.monthly}
							<span className='font-bloom-display text-sm tracking-normal opacity-60'>
								/ {period === 'yearly' ? 'year' : 'month'}
							</span>
						</PlanCards.Price>
						<PlanCards.Features>
							{plan.features.map(feature => (
								<PlanCards.Feature key={feature}>
									<Check aria-hidden />
									{feature}
								</PlanCards.Feature>
							))}
						</PlanCards.Features>
						<PlanCards.Footer>
							<Button tone={plan.name === 'Pro' ? 'neutral' : 'outline'} onClick={() => setSelected(plan.name)}>
								Choose {plan.name}
								<ArrowRight aria-hidden className='ml-auto' />
							</Button>
						</PlanCards.Footer>
					</PlanCards.Plan>
				))}
			</PlanCards.Root>
			<p role='status' className='text-sm opacity-60'>
				{selected ? `${selected} selected. Billing is ${period}.` : 'Example plans. No payment is collected.'}
			</p>
		</Scene>
	)
}

const scenarios = [
	{
		value: 'overview',
		label: 'Financial overview',
		description: 'Know where your business stands.',
		icon: TrendingUp,
		prompt: 'How did my business do this month?',
		reply: 'Revenue is $6,800 this month. That is up 39% from June.',
	},
	{
		value: 'expenses',
		label: 'Match a receipt',
		description: 'Keep every expense accounted for.',
		icon: Receipt,
		prompt: 'Which transaction matches this receipt?',
		reply: 'I found a matching $48 transaction. Review it before adding the receipt.',
	},
	{
		value: 'invoices',
		label: 'Create an invoice',
		description: 'From a message to an invoice.',
		icon: FileText,
		prompt: 'Create an invoice for 40 hours at $150 an hour.',
		reply: 'Your draft invoice totals $6,000. It is ready for your review.',
	},
]

export const ScenarioRail = () => {
	const [value, setValue] = useState('overview')
	const scenario = scenarios.find(item => item.value === value) ?? scenarios[0]!
	return (
		<Scene title='Run your business from chat' description='Choose a scenario to see the conversation.'>
			<ChatDemoRail.Root
				type='single'
				orientation='horizontal'
				value={value}
				onValueChange={next => {
					if (next) setValue(next)
				}}
				aria-label='Demo scenario'
			>
				{scenarios.map(item => (
					<ChatDemoRail.Item key={item.value} value={item.value}>
						<item.icon aria-hidden />
						<span className='font-medium'>{item.label}</span>
						<span className='opacity-60'>{item.description}</span>
					</ChatDemoRail.Item>
				))}
			</ChatDemoRail.Root>
			<Card.Root role='status' aria-live='polite' className='gap-4'>
				<Message.Root from='user'>
					<Message.Bubble>{scenario.prompt}</Message.Bubble>
				</Message.Root>
				<Message.Root>
					<Message.Bubble>{scenario.reply}</Message.Bubble>
				</Message.Root>
			</Card.Root>
		</Scene>
	)
}

export const DevicePreview = () => {
	const [index, setIndex] = useState(2)
	const scenario = scenarios[index]!
	return (
		<Scene title='Your business, wherever you are' description='A mobile conversation preview.' width='compact'>
			<PhoneMock.Root>
				<PhoneMock.Screen>
					<div className='flex h-full flex-col gap-6 px-3'>
						<div className='flex flex-col items-center gap-2 border-b border-current/10 pb-4'>
							<Landmark aria-hidden className='size-6' />
							<span className='text-sm font-medium'>Bloom</span>
							<span className='text-xs opacity-60'>Business assistant</span>
						</div>
						<div role='status' aria-live='polite' className='flex flex-1 flex-col gap-3'>
							<Message.Root from='user'>
								<Message.Bubble>{scenario.prompt}</Message.Bubble>
							</Message.Root>
							<Message.Root>
								<Message.Bubble>{scenario.reply}</Message.Bubble>
							</Message.Root>
						</div>
						<div
							aria-hidden
							className='flex items-center gap-2 rounded-full border border-current/15 px-3 py-2 text-xs opacity-50'
						>
							<Plus className='size-4' />
							Message
						</div>
					</div>
				</PhoneMock.Screen>
				<PhoneMock.Caption>{scenario.label}</PhoneMock.Caption>
				<PhoneMock.Controls>
					<Button tone='outline' onClick={() => setIndex(previous => (previous + 1) % scenarios.length)}>
						Next scenario
						<ArrowRight aria-hidden />
					</Button>
				</PhoneMock.Controls>
			</PhoneMock.Root>
		</Scene>
	)
}

export const FormValidation = () => {
	const methods = useForm({ defaultValues: { name: '', email: '' } })
	const [saved, setSaved] = useState('')
	return (
		<Scene title='Workspace details' description='The details that appear on your invoices.' width='compact'>
			<Card.Root>
				<Form.Provider {...methods}>
					<Form.Frame
						noValidate
						onSubmit={methods.handleSubmit(values => setSaved(`Details saved for ${values.name}.`))}
					>
						<Form.Field name='name' rules={{ required: 'Enter your business name' }}>
							<Form.Item>
								<Form.Label>Business name</Form.Label>
								<Form.Control>
									<Input autoComplete='organization' placeholder='Acme Studio' />
								</Form.Control>
								<Form.Error />
							</Form.Item>
						</Form.Field>
						<Form.Field
							name='email'
							rules={{
								required: 'Enter your email',
								pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address' },
							}}
						>
							<Form.Item>
								<Form.Label>Email</Form.Label>
								<Form.Control>
									<Input type='email' autoComplete='email' placeholder='hello@acme.studio' />
								</Form.Control>
								<Form.Description>We send invoice notifications to this address.</Form.Description>
								<Form.Error />
							</Form.Item>
						</Form.Field>
						<Button type='submit' className='self-end'>
							Save changes
						</Button>
						<p role='status' className='text-sm opacity-60'>
							{saved}
						</p>
					</Form.Frame>
				</Form.Provider>
			</Card.Root>
		</Scene>
	)
}

export const CreatableDropdown = () => {
	const [items, setItems] = useState(['Software', 'Travel', 'Meals', 'Office supplies'])
	const [value, setValue] = useState<string | null>(null)
	const [query, setQuery] = useState('')
	return (
		<Scene
			title='Organize your expenses'
			description='Choose a category, or create one for your business.'
			width='compact'
		>
			<Card.Root>
				<Card.Title>Transaction category</Card.Title>
				<ComboboxDropdown.Root value={value} onValueChange={setValue}>
					<ComboboxDropdown.Trigger aria-label='Transaction category'>
						<ComboboxDropdown.Value placeholder='Choose a category' />
						<ChevronsUpDown aria-hidden />
					</ComboboxDropdown.Trigger>
					<ComboboxDropdown.Content>
						<ComboboxDropdown.Frame>
							<ComboboxDropdown.Input
								aria-label='Search categories'
								placeholder='Search categories…'
								value={query}
								onValueChange={setQuery}
							/>
							<ComboboxDropdown.List>
								{items.map(item => (
									<ComboboxDropdown.Item key={item} value={item}>
										{item}
										<ComboboxDropdown.ItemIndicator />
									</ComboboxDropdown.Item>
								))}
								<ComboboxDropdown.Create onCreate={item => setItems(previous => [...previous, item])}>
									<Plus aria-hidden />
									Create “{query.trim()}”
								</ComboboxDropdown.Create>
							</ComboboxDropdown.List>
						</ComboboxDropdown.Frame>
					</ComboboxDropdown.Content>
				</ComboboxDropdown.Root>
				<Card.Description>Type a new name to add a category.</Card.Description>
				<p role='status' className='text-sm'>
					{value ? `Category: ${value}` : 'No category selected.'}
				</p>
			</Card.Root>
		</Scene>
	)
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Midday compositions' }
