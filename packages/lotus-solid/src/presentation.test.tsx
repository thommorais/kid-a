import { render, type JSX } from '@solidjs/web'
import { fireEvent, within } from '@testing-library/dom'
import { createSignal, flush } from 'solid-js'
import { expect, it, onTestFinished, vi } from 'vitest'
import {
	Alert,
	BulkBar,
	ChatDemoRail,
	Collapsible,
	Composer,
	DescriptionList,
	Divider,
	EmptyState,
	ListRow,
	NavBar,
	Page,
	PageHeader,
	PhoneMock,
	PlanCards,
	Progress,
	Sidebar,
	Skeleton,
	Spinner,
	Stat,
	Table,
	Text,
	Textarea,
	Tile,
} from './index.js'

const mount = (component: () => JSX.Element) => {
	const host = document.createElement('div')
	document.body.append(host)
	const dispose = render(component, host)
	onTestFinished(() => {
		dispose()
		host.remove()
	})
	flush()
	return within(host)
}

it('keeps page landmarks and current navigation links accessible', () => {
	const ui = mount(() => (
		<Page.Root tone='mint'>
			<Sidebar.Root>
				<Sidebar.Body aria-label='Sections'>
					<Sidebar.Item href='#account' aria-current='page'>
						Account
					</Sidebar.Item>
				</Sidebar.Body>
			</Sidebar.Root>
			<Page.Content>
				<PageHeader.Root>
					<PageHeader.Title>Settings</PageHeader.Title>
				</PageHeader.Root>
				<NavBar.Root aria-label='Account pages'>
					<NavBar.Item href='#billing'>Billing</NavBar.Item>
				</NavBar.Root>
			</Page.Content>
		</Page.Root>
	))
	const main = within(ui.getByRole('main'))
	expect(main.getByRole('heading', { level: 1 }).textContent).toBe('Settings')
	expect(
		within(main.getByRole('navigation', { name: 'Account pages' }))
			.getByRole('link')
			.getAttribute('href'),
	).toBe('#billing')
	const sections = within(ui.getByRole('navigation', { name: 'Sections' }))
	expect(sections.getByRole('link', { current: 'page', name: 'Account' }).getAttribute('href')).toBe('#account')
})

it('forwards the ref and caption to the native table inside the scroll container', () => {
	const ref = vi.fn()
	const ui = mount(() => (
		<Table.Root ref={ref}>
			<Table.Caption>Invoices</Table.Caption>
			<Table.Head>
				<Table.Row>
					<Table.Header scope='col'>Amount</Table.Header>
				</Table.Row>
			</Table.Head>
			<Table.Body>
				<Table.Row>
					<Table.Cell>$30</Table.Cell>
				</Table.Row>
			</Table.Body>
		</Table.Root>
	))
	const table = ui.getByRole('table', { name: 'Invoices' })
	expect(ref).toHaveBeenCalledWith(table)
	const grid = within(table)
	expect(grid.getByRole('columnheader', { name: 'Amount' }).getAttribute('scope')).toBe('col')
	expect(grid.getByRole('cell', { name: '$30' })).toBeTruthy()
})

it('exposes busy and determinate progress as the data arrives', () => {
	const [value, setValue] = createSignal<number | null>(null)
	const ui = mount(() => (
		<>
			<Spinner aria-label='Loading report' />
			<Skeleton data-testid='placeholder' />
			<Progress value={value()} max={20} aria-label='Downloaded' />
		</>
	))
	const bar = ui.getByRole('progressbar', { name: 'Downloaded' })
	expect(ui.getByRole('status', { name: 'Loading report' })).toBeTruthy()
	expect(ui.getByTestId('placeholder').getAttribute('aria-hidden')).toBe('true')
	expect(bar.hasAttribute('data-indeterminate')).toBe(true)
	expect(bar.hasAttribute('value')).toBe(false)
	setValue(0)
	flush()
	expect(bar.hasAttribute('data-indeterminate')).toBe(false)
	expect(bar.getAttribute('value')).toBe('0')
})

it('exposes only meaningful dividers to assistive technology', () => {
	const ui = mount(() => (
		<>
			<Divider />
			<Divider decorative={false} orientation='vertical' />
		</>
	))
	expect(ui.getAllByRole('separator')).toHaveLength(1)
	expect(ui.getByRole('separator').getAttribute('aria-orientation')).toBe('vertical')
})

it('submits composer and textarea fields and keeps list row actions from submitting the form', () => {
	const click = vi.fn()
	const ui = mount(() => (
		<form aria-label='Message'>
			<Composer.Root>
				<Composer.Input aria-label='Subject' name='subject' />
			</Composer.Root>
			<Textarea aria-label='Body' name='body' rows={6} />
			<ListRow.Button onClick={click}>
				<ListRow.Title>Attach file</ListRow.Title>
			</ListRow.Button>
		</form>
	))
	const body = ui.getByRole('textbox', { name: 'Body' }) as HTMLTextAreaElement
	expect(body.getAttribute('rows')).toBe('6')
	fireEvent.input(body, { target: { value: 'Hello!' } })
	fireEvent.input(ui.getByRole('textbox', { name: 'Subject' }), { target: { value: 'Update' } })
	const button = ui.getByRole('button', { name: 'Attach file' }) as HTMLButtonElement
	expect(button.type).toBe('button')
	fireEvent.click(button)
	expect(click).toHaveBeenCalledOnce()
	expect(Object.fromEntries(new FormData(ui.getByRole('form') as HTMLFormElement))).toEqual({
		subject: 'Update',
		body: 'Hello!',
	})
})

it('exposes alert content and announces the current selection count', () => {
	const [count, setCount] = createSignal(2)
	const ui = mount(() => (
		<>
			<Alert.Root>
				<Alert.Icon>!</Alert.Icon>
				<Alert.Title>Review selection</Alert.Title>
			</Alert.Root>
			<BulkBar.Root aria-label='Selection'>
				<BulkBar.Count>{count()} selected</BulkBar.Count>
				<BulkBar.Actions>
					<Tile.Button onClick={() => setCount(0)}>
						<Tile.Title>Clear</Tile.Title>
					</Tile.Button>
				</BulkBar.Actions>
			</BulkBar.Root>
		</>
	))
	const alert = within(ui.getByRole('alert'))
	expect(alert.getByText('!').getAttribute('aria-hidden')).toBe('true')
	expect(alert.getByText('Review selection')).toBeTruthy()
	const bar = within(ui.getByRole('toolbar', { name: 'Selection' }))
	const live = bar.getByText('2 selected')
	expect(live.getAttribute('aria-live')).toBe('polite')
	fireEvent.click(bar.getByRole('button', { name: 'Clear' }))
	flush()
	expect(live.textContent).toBe('0 selected')
})

it('opens a styled disclosure with its accessible details intact', () => {
	const ui = mount(() => (
		<Collapsible.Root>
			<Collapsible.Trigger>Usage</Collapsible.Trigger>
			<Collapsible.Content>
				<DescriptionList.Root>
					<DescriptionList.Term>Storage</DescriptionList.Term>
					<DescriptionList.Details>5 GB</DescriptionList.Details>
				</DescriptionList.Root>
			</Collapsible.Content>
		</Collapsible.Root>
	))
	const trigger = ui.getByRole('button', { name: 'Usage' })
	expect(ui.queryByRole('term')).toBeNull()
	fireEvent.click(trigger)
	flush()
	expect(trigger.getAttribute('aria-expanded')).toBe('true')
	expect(ui.getByRole('term').textContent).toBe('Storage')
	expect(ui.getByRole('definition').textContent).toBe('5 GB')
})

it('updates a plan price from the billing group with the keyboard', () => {
	const [period, setPeriod] = createSignal<string | null>('month')
	const ui = mount(() => (
		<PlanCards.Root>
			<PlanCards.Billing value={period()} onValueChange={setPeriod}>
				<PlanCards.BillingFrame aria-label='Billing cycle'>
					<PlanCards.BillingOption value='month'>Monthly</PlanCards.BillingOption>
					<PlanCards.BillingOption value='year'>Yearly</PlanCards.BillingOption>
				</PlanCards.BillingFrame>
			</PlanCards.Billing>
			<PlanCards.Plan>
				<PlanCards.Title>Starter</PlanCards.Title>
				<PlanCards.Price>{period() === 'year' ? '$100' : '$10'}</PlanCards.Price>
			</PlanCards.Plan>
		</PlanCards.Root>
	))
	const billing = within(ui.getByRole('radiogroup', { name: 'Billing cycle' }))
	fireEvent.keyDown(billing.getByRole('radio', { checked: true, name: 'Monthly' }), { key: 'ArrowRight' })
	flush()
	expect(document.activeElement).toBe(billing.getByRole('radio', { checked: true, name: 'Yearly' }))
	expect(within(ui.getByRole('article')).getByText('$100')).toBeTruthy()
})

it('updates the phone preview when the user selects a scenario', () => {
	const [scenario, setScenario] = createSignal<string | null>('empty')
	const ui = mount(() => (
		<>
			<ChatDemoRail.Root value={scenario()} onValueChange={setScenario}>
				<ChatDemoRail.Frame>
					<ChatDemoRail.Item value='empty'>Empty</ChatDemoRail.Item>
					<ChatDemoRail.Item value='summary'>Summary</ChatDemoRail.Item>
				</ChatDemoRail.Frame>
			</ChatDemoRail.Root>
			<PhoneMock.Root>
				<PhoneMock.Caption>Mobile preview</PhoneMock.Caption>
				<PhoneMock.Screen>
					{scenario() === 'empty' ? (
						<EmptyState.Root>
							<EmptyState.Title>No invoices</EmptyState.Title>
							<EmptyState.Description>
								<Text as='span'>Add an invoice</Text>
							</EmptyState.Description>
						</EmptyState.Root>
					) : (
						<Stat.Root>
							<Stat.Label>Total</Stat.Label>
							<Stat.Value>$40</Stat.Value>
						</Stat.Root>
					)}
				</PhoneMock.Screen>
			</PhoneMock.Root>
		</>
	))
	const preview = within(ui.getByRole('figure'))
	expect(preview.getByRole('heading', { name: 'No invoices' })).toBeTruthy()
	fireEvent.click(ui.getByRole('radio', { name: 'Summary' }))
	flush()
	expect(preview.queryByRole('heading')).toBeNull()
	expect(preview.getByText('$40')).toBeTruthy()
})
