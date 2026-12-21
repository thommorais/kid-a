import { Chart, Form, SubmitButton, ComboboxDropdown, PlanCards, ChatDemoRail, PhoneMock } from '@journ/lotus-solid'
import { aiPatternDemos } from './ai-patterns'
import { createMiddayDemos, middayNames } from './midday'
import {
	Accordion,
	Alert,
	Badge,
	BulkBar,
	Button,
	Calendar,
	Card,
	Checkbox,
	Collapsible,
	Composer,
	DateInput,
	DatePicker,
	DateRangePicker,
	DescriptionList,
	Dialog,
	Divider,
	Drawer,
	EmptyState,
	Field,
	Input,
	ListRow,
	MonthPicker,
	MonthStepper,
	NavBar,
	Page,
	PageHeader,
	Portal,
	Progress,
	Radio,
	Select,
	Sidebar,
	Skeleton,
	Stat,
	Switch,
	Table,
	Tabs,
	TagInput,
	Text,
	Textarea,
	Tile,
} from '@journ/lotus-solid'
import { render } from '@solidjs/web'
import { For, Show, createComponent, createSignal, type Component } from 'solid-js'
import type { JSX } from '@solidjs/web'
import type { DemoArgs, DemoName, MountDemo } from '../types'

const CalendarDays = (props: JSX.SvgSVGAttributes<SVGSVGElement>) => (
	<svg
		viewBox='0 0 24 24'
		fill='none'
		stroke='currentColor'
		stroke-width='2'
		stroke-linecap='round'
		stroke-linejoin='round'
		aria-hidden='true'
		{...props}
	>
		<path d='M8 2v3' />
		<path d='M16 2v3' />
		<rect x='3' y='3' width='18' height='18' rx='2' />
		<path d='M3 9h18' />
		<path d='M8 13h.01' />
		<path d='M12 13h.01' />
		<path d='M16 13h.01' />
		<path d='M8 17h.01' />
		<path d='M12 17h.01' />
		<path d='M16 17h.01' />
	</svg>
)

const CalendarRange = (props: JSX.SvgSVGAttributes<SVGSVGElement>) => (
	<svg
		viewBox='0 0 24 24'
		fill='none'
		stroke='currentColor'
		stroke-width='2'
		stroke-linecap='round'
		stroke-linejoin='round'
		aria-hidden='true'
		{...props}
	>
		<rect x='3' y='3' width='18' height='18' rx='2' />
		<path d='M16 2v3' />
		<path d='M3 9h18' />
		<path d='M8 2v3' />
		<path d='M17 13h-6' />
		<path d='M13 17H7' />
		<path d='M7 13h.01' />
		<path d='M17 17h.01' />
	</svg>
)

const MonthCalendar = () => (
	<Calendar.Frame>
		<Calendar.Header>
			<Calendar.Heading />
			<Calendar.Previous />
			<Calendar.Next />
		</Calendar.Header>
		<Calendar.Weekdays />
		<Calendar.Days />
		<Calendar.Months />
		<Calendar.Years />
	</Calendar.Frame>
)

const demos: Record<DemoName, Component<DemoArgs>> = {
	...aiPatternDemos,
	...createMiddayDemos({
		Chart,
		Form,
		SubmitButton,
		ComboboxDropdown,
		PlanCards,
		ChatDemoRail,
		PhoneMock,
		Card,
		Button,
	}),
	accordion: props => (
		<Accordion.Root multiple={props.multiple} disabled={props.disabled} defaultValue={['account']}>
			<Accordion.Frame>
				<Accordion.Item value='account'>
					<Accordion.Header>
						<Accordion.Trigger>Account details</Accordion.Trigger>
					</Accordion.Header>
					<Accordion.Content>Manage your name, email, and password.</Accordion.Content>
				</Accordion.Item>
				<Accordion.Item value='billing'>
					<Accordion.Header>
						<Accordion.Trigger>Billing</Accordion.Trigger>
					</Accordion.Header>
					<Accordion.Content>View invoices and update your payment method.</Accordion.Content>
				</Accordion.Item>
				<Accordion.Item value='locked' disabled>
					<Accordion.Header>
						<Accordion.Trigger>Unavailable section</Accordion.Trigger>
					</Accordion.Header>
					<Accordion.Content>This section is disabled.</Accordion.Content>
				</Accordion.Item>
			</Accordion.Frame>
		</Accordion.Root>
	),
	alert: props => (
		<Alert.Root tone={props.surfaceTone}>
			<Alert.Body>
				<Alert.Title>Your changes are saved</Alert.Title>
				<Alert.Description>Your team can now see the updated project.</Alert.Description>
			</Alert.Body>
			<Alert.Actions>
				<Button>View project</Button>
			</Alert.Actions>
		</Alert.Root>
	),
	badge: props => (
		<div class='row'>
			<Badge tone={props.labelTone}>Draft</Badge>
			<Badge>Published</Badge>
			<Badge>3 new</Badge>
		</div>
	),
	'bulk-bar': () => {
		const [count, setCount] = createSignal(3)
		return (
			<div class='stack'>
				<BulkBar.Root aria-label='Selected items'>
					<BulkBar.Count>{count()} selected</BulkBar.Count>
					<BulkBar.Actions>
						<Button disabled={!count()} onClick={() => setCount(0)}>
							Clear selection
						</Button>
						<Button disabled={!count()} onClick={() => setCount(0)}>
							Archive selected
						</Button>
					</BulkBar.Actions>
				</BulkBar.Root>
				<Button onClick={() => setCount(3)}>Select three items</Button>
			</div>
		)
	},
	button: props => {
		const [count, setCount] = createSignal(0)
		return (
			<div class='stack'>
				<div class='row'>
					<Button
						disabled={props.disabled}
						pending={props.pending}
						tone={props.buttonTone}
						size={props.size}
						onClick={() => setCount(count => count + 1)}
					>
						{props.label ?? 'Save changes'}
					</Button>
					<Button disabled>Disabled</Button>
					<Button pending>Saving…</Button>
				</div>
				<output aria-live='polite'>Pressed {count()} times</output>
			</div>
		)
	},
	calendar: props => (
		<Card.Root tone='yellow'>
			<Calendar.Root weekStartsOn={1} locale={props.locale} defaultMonth={new Date(2026, 9, 1)}>
				<MonthCalendar />
			</Calendar.Root>
		</Card.Root>
	),
	card: props => (
		<Card.Root as='article' tone={props.surfaceTone}>
			<Card.Header>
				<Card.Title as='h2'>Project overview</Card.Title>
			</Card.Header>
			<Card.Description>A card assembled from independent parts.</Card.Description>
			<Card.Content>
				<Text>Your next milestone is ready for review.</Text>
			</Card.Content>
			<Card.Footer>
				<Button>Open project</Button>
				<Badge>In progress</Badge>
			</Card.Footer>
		</Card.Root>
	),
	checkbox: props => {
		const [checked, setChecked] = createSignal(true)
		return (
			<form>
				<Checkbox.Root
					name='updates'
					value='yes'
					checked={checked()}
					onCheckedChange={setChecked}
					disabled={props.disabled}
				>
					<Checkbox.Control />
					Receive project updates
				</Checkbox.Root>
				<Checkbox.Root defaultChecked disabled>
					<Checkbox.Control />
					Disabled selection
				</Checkbox.Root>
				<output aria-live='polite'>Updates {checked() ? 'enabled' : 'disabled'}</output>
				<Button type='reset'>Reset preferences</Button>
			</form>
		)
	},
	collapsible: () => (
		<Collapsible.Root>
			<Collapsible.Frame>
				<Collapsible.Trigger>Show project details</Collapsible.Trigger>
				<Collapsible.Content>
					<Text>The project contains 12 tasks and 3 milestones.</Text>
					<Input aria-label='Project note' placeholder='Add a note' />
				</Collapsible.Content>
			</Collapsible.Frame>
		</Collapsible.Root>
	),
	composer: () => {
		const [text, setText] = createSignal('')
		const [sent, setSent] = createSignal('')
		return (
			<div class='stack'>
				<form
					onSubmit={event => {
						event.preventDefault()
						setSent(text())
						setText('')
					}}
				>
					<label for='solid-message' class='text-sm'>
						Message
					</label>
					<Composer.Root>
						<Composer.Input
							id='solid-message'
							value={text()}
							onInput={event => setText(event.currentTarget.value)}
							placeholder='Write a message…'
						/>
						<Button type='submit' disabled={!text().trim()}>
							Send message
						</Button>
					</Composer.Root>
				</form>
				<output aria-live='polite'>{sent() ? `Sent: ${sent()}` : 'No message sent yet.'}</output>
			</div>
		)
	},
	'date-input': props => {
		const [date, setDate] = createSignal<Date | null>(null)
		return (
			<DateInput.Root locale={props.locale} onValueChange={setDate}>
				<Field.Root id='lotus-solid-date-input'>
					<Field.Label>First run</Field.Label>
					<DateInput.Field id='lotus-solid-date-input' disabled={props.disabled} />
					<Field.Description>
						{date()
							? `Parsed: ${new Intl.DateTimeFormat(props.locale, { dateStyle: 'full' }).format(date() as Date)}`
							: 'Type a date and press Enter.'}
					</Field.Description>
				</Field.Root>
			</DateInput.Root>
		)
	},
	'date-picker': props => (
		<DatePicker.Root locale={props.locale}>
			<DatePicker.Trigger class='w-full'>
				<CalendarDays />
				<DatePicker.Value placeholder='First run' />
			</DatePicker.Trigger>
			<DatePicker.Content>
				<DatePicker.Title>First run</DatePicker.Title>
				<DatePicker.Calendar weekStartsOn={1} defaultMonth={new Date(2026, 9, 1)}>
					<MonthCalendar />
				</DatePicker.Calendar>
			</DatePicker.Content>
		</DatePicker.Root>
	),
	'date-range-picker': props => (
		<DateRangePicker.Root locale={props.locale}>
			<DateRangePicker.Trigger class='w-full'>
				<CalendarRange />
				<DateRangePicker.Value placeholder='Pick a period' />
			</DateRangePicker.Trigger>
			<DateRangePicker.Content>
				<DateRangePicker.Title>Period</DateRangePicker.Title>
				<DateRangePicker.Description>Pick the first and last day.</DateRangePicker.Description>
				<DateRangePicker.Calendar weekStartsOn={1} defaultMonth={new Date(2026, 9, 1)}>
					<MonthCalendar />
				</DateRangePicker.Calendar>
			</DateRangePicker.Content>
		</DateRangePicker.Root>
	),
	'description-list': () => (
		<DescriptionList.Root>
			<DescriptionList.Term>Project</DescriptionList.Term>
			<DescriptionList.Details>Journ</DescriptionList.Details>
			<DescriptionList.Term>Status</DescriptionList.Term>
			<DescriptionList.Details>In progress</DescriptionList.Details>
			<DescriptionList.Term>Members</DescriptionList.Term>
			<DescriptionList.Details>8 people</DescriptionList.Details>
		</DescriptionList.Root>
	),
	dialog: props => (
		<Dialog.Root descriptionId='solid-dialog-description'>
			<Dialog.Trigger>Open dialog</Dialog.Trigger>
			<Dialog.Content tone={props.surfaceTone}>
				<Dialog.Title>Archive this project?</Dialog.Title>
				<Dialog.Description>The project will remain available in your archive.</Dialog.Description>
				<Dialog.Body>
					<Field.Root>
						<Field.Label>Reason</Field.Label>
						<Field.Control placeholder='Optional reason' />
					</Field.Root>
				</Dialog.Body>
				<Dialog.Actions>
					<Dialog.Close>Cancel</Dialog.Close>
					<Dialog.Close>Archive project</Dialog.Close>
				</Dialog.Actions>
			</Dialog.Content>
		</Dialog.Root>
	),
	divider: () => (
		<div class='stack'>
			<Text>Account details</Text>
			<Divider />
			<Text>Notification preferences</Text>
		</div>
	),
	drawer: () => (
		<Drawer.Root>
			<Drawer.Trigger class='self-start'>Open report</Drawer.Trigger>
			<Drawer.Content>
				<Drawer.Title>Prime cost</Drawer.Title>
				<Drawer.Description>Labor is 28% of revenue, 3 points above target.</Drawer.Description>
				<Drawer.Body>
					<div class='flex flex-wrap gap-2'>
						<For each={['finance', 'weekly']}>{tag => <Badge>{tag}</Badge>}</For>
					</div>
				</Drawer.Body>
				<Drawer.Actions>
					<Drawer.Close tone='neutral'>Close</Drawer.Close>
				</Drawer.Actions>
			</Drawer.Content>
		</Drawer.Root>
	),
	'empty-state': () => (
		<EmptyState.Root>
			<EmptyState.Title>No projects yet</EmptyState.Title>
			<EmptyState.Description>Create a project to organize your work.</EmptyState.Description>
			<EmptyState.Actions>
				<Button>Create project</Button>
			</EmptyState.Actions>
		</EmptyState.Root>
	),
	field: props => (
		<Field.Root required invalid={props.invalid} descriptionId='solid-field-description' errorId='solid-field-error'>
			<Field.Frame>
				<Field.Label>Email address</Field.Label>
				<Field.Control name='email' type='email' placeholder='you@example.com' disabled={props.disabled} />
				<Field.Action>
					<Button tone='ghost' class='size-8 p-0' aria-label='Edit email'>
						✎
					</Button>
				</Field.Action>
			</Field.Frame>
			<Field.Description>Use an address you can access.</Field.Description>
			<Field.Error>Enter a valid email address.</Field.Error>
		</Field.Root>
	),
	input: props => {
		const [value, setValue] = createSignal('')
		return (
			<div class='stack'>
				<label for='solid-project-name'>Project name</label>
				<Input
					id='solid-project-name'
					value={value()}
					disabled={props.disabled}
					placeholder='New project'
					onInput={event => setValue(event.currentTarget.value)}
				/>
				<output aria-live='polite'>{value() || 'Start typing to name your project.'}</output>
			</div>
		)
	},
	'list-row': () => (
		<div class='stack'>
			<ListRow.Root>
				<ListRow.Content>
					<ListRow.Title>Design review</ListRow.Title>
					<ListRow.Subtitle>Today at 14:00</ListRow.Subtitle>
				</ListRow.Content>
				<ListRow.Trailing>
					<Badge>Upcoming</Badge>
				</ListRow.Trailing>
			</ListRow.Root>
			<ListRow.Button>
				<ListRow.Content>
					<ListRow.Title>Open project</ListRow.Title>
					<ListRow.Subtitle>View milestones and tasks</ListRow.Subtitle>
				</ListRow.Content>
			</ListRow.Button>
			<ListRow.Link href='#files'>
				<ListRow.Content>
					<ListRow.Title>Project files</ListRow.Title>
				</ListRow.Content>
			</ListRow.Link>
		</div>
	),
	'month-picker': props => {
		const [month, setMonth] = createSignal<Date | null>(null)
		return (
			<>
				<MonthPicker.Root locale={props.locale} defaultMonth={new Date(2026, 9, 1)} onValueChange={setMonth}>
					<MonthPicker.Frame>
						<MonthPicker.Header>
							<MonthPicker.Heading />
							<MonthPicker.Previous />
							<MonthPicker.Next />
						</MonthPicker.Header>
						<MonthPicker.Months />
						<MonthPicker.Years />
					</MonthPicker.Frame>
				</MonthPicker.Root>
				<p class='text-sm/5 opacity-70'>
					{month()
						? `Picked ${new Intl.DateTimeFormat(props.locale, { month: 'long', year: 'numeric' }).format(month() as Date)}`
						: 'Pick a month.'}
				</p>
			</>
		)
	},
	'month-stepper': props => (
		<MonthStepper.Root defaultValue={new Date(2026, 9, 1)} locale={props.locale} class='self-start'>
			<MonthStepper.Previous />
			<MonthStepper.Label />
			<MonthStepper.Next />
		</MonthStepper.Root>
	),
	'nav-bar': () => {
		const [active, setActive] = createSignal('Overview')
		return (
			<NavBar.Root aria-label='Project navigation'>
				<For each={['Overview', 'Tasks', 'Files']}>
					{name => (
						<NavBar.Item
							href={`#${name.toLowerCase()}`}
							aria-current={active() === name ? 'page' : undefined}
							onClick={event => {
								event.preventDefault()
								setActive(name)
							}}
						>
							{name}
						</NavBar.Item>
					)}
				</For>
				<output aria-live='polite'>{active()}</output>
			</NavBar.Root>
		)
	},
	page: props => (
		<Page.Root tone={props.pageTone}>
			<PageHeader.Root>
				<PageHeader.Title>Project workspace</PageHeader.Title>
				<PageHeader.Actions>
					<Button>New project</Button>
				</PageHeader.Actions>
			</PageHeader.Root>
			<Page.Content>
				<Card.Root>
					<Card.Title>Welcome to your workspace</Card.Title>
					<Card.Content>Keep projects, tasks, and notes together.</Card.Content>
				</Card.Root>
			</Page.Content>
			<Page.Footer>Last updated today</Page.Footer>
		</Page.Root>
	),
	'page-header': () => (
		<PageHeader.Root>
			<PageHeader.Title>Projects</PageHeader.Title>
			<PageHeader.Actions>
				<Badge>8 active</Badge>
				<Button>New project</Button>
			</PageHeader.Actions>
		</PageHeader.Root>
	),
	portal: () => {
		const [visible, setVisible] = createSignal(false)
		let mount: HTMLDivElement | undefined
		return (
			<div class='stack'>
				<Button onClick={() => setVisible(value => !value)}>{visible() ? 'Hide details' : 'Show details'}</Button>
				<div
					ref={element => {
						mount = element
					}}
				/>
				<Show when={visible()}>
					<Portal mount={mount}>
						<Card.Root>
							<Card.Title>Additional details</Card.Title>
							<Card.Content>This content mounts in the details container.</Card.Content>
						</Card.Root>
					</Portal>
				</Show>
			</div>
		)
	},
	progress: () => {
		const [value, setValue] = createSignal(40)
		return (
			<div class='stack'>
				<label for='solid-progress'>Upload progress</label>
				<Progress id='solid-progress' value={value()} max={100} />
				<output aria-live='polite'>{value()}%</output>
				<div class='row'>
					<Button onClick={() => setValue(value => Math.min(100, value + 10))}>Advance progress</Button>
					<Button onClick={() => setValue(0)}>Reset progress</Button>
				</div>
				<Progress aria-label='Loading' value={null} />
			</div>
		)
	},
	radio: props => {
		const [value, setValue] = createSignal<string | null>('monthly')
		return (
			<form>
				<Radio.Root
					name='billing'
					value={value()}
					onValueChange={setValue}
					defaultValue='monthly'
					disabled={props.disabled}
				>
					<Radio.Legend>Billing frequency</Radio.Legend>
					<Radio.Item value='monthly'>
						<Radio.Control />
						Monthly
					</Radio.Item>
					<Radio.Item value='yearly'>
						<Radio.Control />
						Yearly<Badge>Save 20%</Badge>
					</Radio.Item>
					<Radio.Item value='enterprise' disabled>
						<Radio.Control />
						Enterprise
					</Radio.Item>
				</Radio.Root>
				<output aria-live='polite'>Selected: {value()}</output>
				<Button type='reset'>Reset billing</Button>
			</form>
		)
	},
	select: props => {
		const [value, setValue] = createSignal('design')
		return (
			<form>
				<label for='solid-team'>Team</label>
				<Select.Root
					id='solid-team'
					name='team'
					value={value()}
					defaultValue='design'
					onValueChange={setValue}
					disabled={props.disabled}
				>
					<Select.Group label='Product'>
						<Select.Item value='design'>Design</Select.Item>
						<Select.Item value='engineering'>Engineering</Select.Item>
					</Select.Group>
					<Select.Group label='Business'>
						<Select.Item value='operations'>Operations</Select.Item>
					</Select.Group>
				</Select.Root>
				<output aria-live='polite'>Selected: {value()}</output>
				<Button type='reset'>Reset team</Button>
			</form>
		)
	},
	sidebar: () => (
		<Sidebar.Layout class='sidebar-demo'>
			<Sidebar.Root>
				<Sidebar.Header>
					<Text>Journ workspace</Text>
				</Sidebar.Header>
				<Sidebar.Body aria-label='Workspace'>
					<Sidebar.Section>
						<Sidebar.Heading>Workspace</Sidebar.Heading>
						<Sidebar.Item href='#overview' aria-current='page'>
							Overview
						</Sidebar.Item>
						<Sidebar.Item href='#projects'>Projects</Sidebar.Item>
						<Sidebar.Item href='#team'>Team</Sidebar.Item>
					</Sidebar.Section>
				</Sidebar.Body>
				<Sidebar.Footer>Personal workspace</Sidebar.Footer>
			</Sidebar.Root>
			<Sidebar.Content>
				<Text>Select a section from the sidebar.</Text>
			</Sidebar.Content>
		</Sidebar.Layout>
	),
	skeleton: () => (
		<div class='stack' aria-label='Loading project'>
			<Skeleton style={{ width: '12rem', height: '1.5rem' }} />
			<Skeleton style={{ width: '22rem' }} />
			<Skeleton style={{ width: '18rem' }} />
			<Text>Loading project details…</Text>
		</div>
	),
	stat: () => (
		<div class='row'>
			<Stat.Root>
				<Stat.Label>Revenue</Stat.Label>
				<Stat.Value>$12,840</Stat.Value>
				<Stat.Hint>12% more than last month</Stat.Hint>
			</Stat.Root>
			<Stat.Root>
				<Stat.Label>Active projects</Stat.Label>
				<Stat.Value>8</Stat.Value>
				<Stat.Hint>3 due this week</Stat.Hint>
			</Stat.Root>
		</div>
	),
	switch: props => {
		const [checked, setChecked] = createSignal(false)
		return (
			<form>
				<Switch.Root name='notifications' checked={checked()} onCheckedChange={setChecked} disabled={props.disabled}>
					<Switch.Control />
					Enable notifications
				</Switch.Root>
				<output aria-live='polite'>Notifications {checked() ? 'enabled' : 'disabled'}</output>
				<Button type='reset'>Reset notifications</Button>
			</form>
		)
	},
	table: () => (
		<Table.Root>
			<Table.Caption>Recent projects</Table.Caption>
			<Table.Head>
				<Table.Row>
					<Table.Header scope='col'>Project</Table.Header>
					<Table.Header scope='col'>Status</Table.Header>
					<Table.Header scope='col'>Members</Table.Header>
				</Table.Row>
			</Table.Head>
			<Table.Body>
				<For
					each={[
						{ name: 'Website refresh', status: 'In progress', members: 4 },
						{ name: 'Mobile app', status: 'Planning', members: 6 },
						{ name: 'Brand guidelines', status: 'Complete', members: 3 },
					]}
				>
					{project => (
						<Table.Row>
							<Table.Cell>{project.name}</Table.Cell>
							<Table.Cell>
								<Badge>{project.status}</Badge>
							</Table.Cell>
							<Table.Cell>{project.members}</Table.Cell>
						</Table.Row>
					)}
				</For>
			</Table.Body>
		</Table.Root>
	),
	tabs: props => (
		<Tabs.Root defaultValue='overview' orientation={props.orientation} activationMode={props.activationMode}>
			<Tabs.Frame>
				<Tabs.List aria-label='Project sections'>
					<Tabs.Trigger value='overview'>Overview</Tabs.Trigger>
					<Tabs.Trigger value='tasks'>Tasks</Tabs.Trigger>
					<Tabs.Trigger value='files' disabled>
						Files
					</Tabs.Trigger>
				</Tabs.List>
				<Tabs.Content value='overview'>
					<Text>The project is on track for its next milestone.</Text>
				</Tabs.Content>
				<Tabs.Content value='tasks'>
					<Text>There are 12 tasks remaining.</Text>
					<Input aria-label='Search tasks' placeholder='Search tasks…' />
				</Tabs.Content>
				<Tabs.Content value='files'>Project files</Tabs.Content>
			</Tabs.Frame>
		</Tabs.Root>
	),
	'tag-input': props => (
		<TagInput.Root defaultValue={['Design', 'Product']} disabled={props.disabled}>
			<label for='solid-tags' class='text-sm'>
				Project tags
			</label>
			<TagInput.Frame>
				<TagInput.Tags />
				<TagInput.Field id='solid-tags' placeholder='Type a tag and press Enter' />
			</TagInput.Frame>
			<Text tone='muted'>Separate pasted tags with commas, semicolons, or new lines.</Text>
		</TagInput.Root>
	),
	text: () => (
		<div class='stack'>
			<Text>Organize your work and keep your team connected.</Text>
			<Text as='strong'>A paragraph can compose a different semantic element.</Text>
			<Text class='muted'>Last edited a few minutes ago.</Text>
		</div>
	),
	textarea: props => {
		const [value, setValue] = createSignal('')
		return (
			<div class='stack'>
				<label for='solid-notes'>Project notes</label>
				<Textarea
					id='solid-notes'
					rows={5}
					value={value()}
					disabled={props.disabled}
					placeholder='Write a note…'
					onInput={event => setValue(event.currentTarget.value)}
				/>
				<output aria-live='polite'>{value().length} characters</output>
			</div>
		)
	},
	tile: () => (
		<div class='row'>
			<Tile.Button>
				<Tile.Title>New project</Tile.Title>
				<Tile.Description>Start with a blank workspace</Tile.Description>
			</Tile.Button>
			<Tile.Link href='#templates'>
				<Tile.Title>Browse templates</Tile.Title>
				<Tile.Description>Use a template to get started</Tile.Description>
			</Tile.Link>
		</div>
	),
}

const mountDemo: MountDemo = (name, element, args) =>
	render(
		() => (
			<Page.Root
				class={[
					'flex flex-wrap content-start items-center gap-3 p-8',
					middayNames.some(item => item === name) && 'pt-20 sm:pt-8',
				]}
			>
				<div
					class={
						['page', 'sidebar', 'table', ...middayNames].includes(name)
							? 'mx-auto w-full max-w-4xl'
							: 'flex w-full max-w-sm flex-col gap-4'
					}
				>
					{createComponent(demos[name], args)}
				</div>
			</Page.Root>
		),
		element,
	)

export { mountDemo }
