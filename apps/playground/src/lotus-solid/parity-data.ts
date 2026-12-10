const chartConfig = {
	current: { label: 'Current', color: 'currentColor' },
	previous: { label: 'Previous', color: 'color-mix(in oklab, currentColor 25%, transparent)' },
}
const chartData = [
	{ month: 'May', current: 5800, previous: 3900 },
	{ month: 'Jun', current: 4900, previous: 3600 },
	{ month: 'Jul', current: 6800, previous: 4200 },
]
const chartPayload = [
	{ dataKey: 'current', value: 6800 },
	{ dataKey: 'previous', value: 4200 },
]
const submitStates = [
	{ status: 'idle', label: 'Save changes' },
	{ status: 'pending', label: 'Saving changes' },
	{ status: 'complete', label: 'Changes saved' },
] as const
const scenarios = [
	{ value: 'overview', label: 'Financial overview', description: 'Know where your business stands.' },
	{ value: 'expenses', label: 'Match a receipt', description: 'Keep every expense accounted for.' },
	{ value: 'invoices', label: 'Create an invoice', description: 'From a message to an invoice.' },
]
const plans = [
	{
		name: 'Starter',
		description: 'The essentials for independent work.',
		price: '$25',
		features: ['One bank connection', 'Unlimited invoices'],
	},
	{
		name: 'Pro',
		description: 'More room for a growing business.',
		price: '$50',
		features: ['Unlimited bank connections', 'Advanced financial reports'],
	},
]
const categories = ['Software', 'Travel', 'Meals']
const fields = [
	{
		name: 'business',
		label: 'Business name',
		value: 'Acme Studio',
		description: 'The name that appears on your invoices.',
	},
	{
		name: 'email',
		label: 'Email',
		value: 'hello@',
		description: 'Use your work email.',
		error: 'Enter a valid email address.',
	},
]
export { chartConfig, chartData, chartPayload, submitStates, scenarios, plans, categories, fields }
