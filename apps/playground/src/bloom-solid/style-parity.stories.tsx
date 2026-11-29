import { Dialog } from '@journ/bloom/dialog'
import { Accordion } from '@journ/bloom/accordion'
import { Alert } from '@journ/bloom/alert'
import { Badge } from '@journ/bloom/badge'
import { BulkBar } from '@journ/bloom/bulk-bar'
import { Button } from '@journ/bloom/button'
import { Card } from '@journ/bloom/card'
import { Checkbox } from '@journ/bloom/checkbox'
import { Collapsible } from '@journ/bloom/collapsible'
import { Composer } from '@journ/bloom/composer'
import { DescriptionList } from '@journ/bloom/description-list'
import { Divider } from '@journ/bloom/divider'
import { EmptyState } from '@journ/bloom/empty-state'
import { Field } from '@journ/bloom/field'
import { Input } from '@journ/bloom/input'
import { ListRow } from '@journ/bloom/list-row'
import { NavBar } from '@journ/bloom/nav-bar'
import { Page } from '@journ/bloom/page'
import { PageHeader } from '@journ/bloom/page-header'
import { Progress } from '@journ/bloom/progress'
import { Radio } from '@journ/bloom/radio'
import { Select } from '@journ/bloom/select'
import { Sidebar } from '@journ/bloom/sidebar'
import { Skeleton } from '@journ/bloom/skeleton'
import { Stat } from '@journ/bloom/stat'
import { Switch } from '@journ/bloom/switch'
import { Table } from '@journ/bloom/table'
import { Tabs } from '@journ/bloom/tabs'
import { TagInput } from '@journ/bloom/tag-input'
import { Text } from '@journ/bloom/text'
import { Textarea } from '@journ/bloom/textarea'
import { useLayoutEffect, useRef } from 'react'
import { mountComparison } from 'virtual:bloom-solid-style-parity'
import { MiddaySamples } from './midday-parity'

const surfaceTones = ['surface', 'coral', 'yellow', 'indigo', 'mint', 'sky'] as const
const buttonTones = ['neutral', 'field', 'coral', 'yellow', 'ink', 'ghost', 'outline'] as const
const Icon = () => (
	<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'>
		<path d='M4 12h16M12 4v16' />
	</svg>
)
const Samples = () => (
	<Page.Root className='min-h-0 p-4' data-parity-key='page'>
		<div className='grid gap-6'>
			<section className='flex flex-wrap items-center gap-3'>
				{buttonTones.map(tone => (
					<Button key={tone} tone={tone} data-parity-key={`button-${tone}`}>
						<Icon />
						Save
					</Button>
				))}
				<Button size='lg' data-parity-key='button-lg'>
					Continue
				</Button>
				<Button pending data-parity-key='button-pending'>
					Saving
				</Button>
				<Button disabled data-parity-key='button-disabled'>
					Save
				</Button>
			</section>
			<section className='grid gap-3'>
				{surfaceTones.map(tone => (
					<Card.Root key={tone} tone={tone} data-parity-key={`card-${tone}`}>
						<Card.Header>
							<Card.Title data-parity-key={`title-${tone}`}>Prime cost</Card.Title>
							<Card.Icon tone={tone === 'surface' ? 'outline' : tone} data-parity-key={`icon-${tone}`}>
								<Icon />
							</Card.Icon>
						</Card.Header>
						<Card.Description data-parity-key={`description-${tone}`}>
							Labor is 28% of revenue, 3 points above target.
						</Card.Description>
						<Card.Footer>
							<Button tone='ink'>Review</Button>
							<Badge tone={tone === 'surface' ? 'neutral' : tone} data-parity-key={`badge-${tone}`}>
								In progress
							</Badge>
						</Card.Footer>
					</Card.Root>
				))}
			</section>
			<Alert.Root tone='yellow' data-parity-key='alert'>
				<Alert.Icon data-parity-key='alert-icon'>
					<Icon />
				</Alert.Icon>
				<Alert.Body>
					<Alert.Title>Review labor cost</Alert.Title>
					<Alert.Description data-parity-key='alert-description'>Labor is above target.</Alert.Description>
					<Alert.Actions data-parity-key='alert-actions'>
						<Button tone='ghost'>Review</Button>
					</Alert.Actions>
				</Alert.Body>
			</Alert.Root>
			<section className='grid gap-4'>
				<Input placeholder='Venue' data-parity-key='input' />
				<Textarea placeholder='Notes' data-parity-key='textarea' />
				<Field.Root invalid>
					<Field.Frame data-parity-key='field-frame'>
						<Field.Label data-parity-key='field-label'>Email</Field.Label>
						<Field.Control>
							<Input defaultValue='mariana@email' data-parity-key='field-control' />
						</Field.Control>
						<Field.Action>
							<Button tone='ghost'>Edit</Button>
						</Field.Action>
					</Field.Frame>
					<Field.Error data-parity-key='field-error'>Enter a full email address.</Field.Error>
				</Field.Root>
				<Select.Root defaultValue='week'>
					<Select.Trigger aria-label='Period' data-parity-key='select'>
						<Select.Value />
					</Select.Trigger>
					<Select.Content>
						<Select.Item value='week'>This week</Select.Item>
						<Select.Item value='month'>This month</Select.Item>
					</Select.Content>
				</Select.Root>
				<TagInput.Root defaultValue={['Kitchen', 'Bar']}>
					<TagInput.Tags />
					<TagInput.Field aria-label='Areas' placeholder='Add an area' data-parity-key='tag-field' />
				</TagInput.Root>
				<label className='flex items-center gap-3 text-sm'>
					<Checkbox.Root defaultChecked data-parity-key='checkbox'>
						<Checkbox.Indicator />
					</Checkbox.Root>
					P&amp;L statement
				</label>
				<label className='flex items-center gap-3 text-sm'>
					<Checkbox.Root disabled data-parity-key='checkbox-disabled'>
						<Checkbox.Indicator />
					</Checkbox.Root>
					Disabled
				</label>
				<label className='flex items-center justify-between gap-3 text-sm'>
					Labor cost alerts
					<Switch.Root defaultChecked data-parity-key='switch'>
						<Switch.Thumb data-parity-key='switch-thumb' />
					</Switch.Root>
				</label>
				<label className='flex items-center justify-between gap-3 text-sm'>
					Notifications
					<Switch.Root data-parity-key='switch-off'>
						<Switch.Thumb />
					</Switch.Root>
				</label>
				<Radio.Group defaultValue='weekly'>
					<label className='flex items-center gap-3 text-sm'>
						<Radio.Item value='weekly' data-parity-key='radio' />
						Weekly
					</label>
					<label className='flex items-center gap-3 text-sm'>
						<Radio.Item value='monthly' />
						Monthly
					</label>
				</Radio.Group>
			</section>
			<Tabs.Root defaultValue='day' data-parity-key='tabs'>
				<Tabs.List data-parity-key='tabs-list'>
					<Tabs.Trigger value='day' data-parity-key='tab-active'>
						Day
					</Tabs.Trigger>
					<Tabs.Trigger value='week' data-parity-key='tab-inactive'>
						Week
					</Tabs.Trigger>
				</Tabs.List>
				<Tabs.Content value='day' data-parity-key='tab-content'>
					<Text tone='muted'>Revenue so far today.</Text>
				</Tabs.Content>
				<Tabs.Content value='week'>Weekly revenue.</Tabs.Content>
			</Tabs.Root>
			<Accordion.Root type='single' defaultValue='one' collapsible>
				<Accordion.Item value='one'>
					<Accordion.Trigger data-parity-key='accordion-trigger'>What is prime cost?</Accordion.Trigger>
					<Accordion.Content data-parity-key='accordion-content'>Labor and cost of goods combined.</Accordion.Content>
				</Accordion.Item>
			</Accordion.Root>
			<Collapsible.Root defaultOpen>
				<Collapsible.Trigger asChild>
					<Button tone='outline'>Details</Button>
				</Collapsible.Trigger>
				<Collapsible.Content data-parity-key='collapsible-content'>
					Labor and cost of goods combined.
				</Collapsible.Content>
			</Collapsible.Root>
			<NavBar.Root data-parity-key='nav'>
				<NavBar.Item href='#home' aria-label='Home' aria-current='page' data-parity-key='nav-current'>
					<Icon />
				</NavBar.Item>
				<NavBar.Item href='#reports' aria-label='Reports' data-parity-key='nav-item'>
					<Icon />
				</NavBar.Item>
			</NavBar.Root>
			<Sidebar.Layout className='min-h-0'>
				<Sidebar.Rail className='static h-auto' data-parity-key='rail'>
					<Sidebar.Header data-parity-key='rail-header'>
						<Icon />
					</Sidebar.Header>
					<Sidebar.Body data-parity-key='rail-body'>
						<Sidebar.Section>
							<Sidebar.RailItem href='#home' aria-label='Home' aria-current='page' data-parity-key='rail-current'>
								<Icon />
							</Sidebar.RailItem>
							<Sidebar.RailItem href='#reports' aria-label='Reports' data-parity-key='rail-item'>
								<Icon />
							</Sidebar.RailItem>
						</Sidebar.Section>
					</Sidebar.Body>
					<Sidebar.Footer data-parity-key='rail-footer'>
						<Sidebar.RailItem href='#help' aria-label='Help'>
							<Icon />
						</Sidebar.RailItem>
					</Sidebar.Footer>
				</Sidebar.Rail>
				<Sidebar.Content data-parity-key='sidebar-content'>
					<Text>Reports</Text>
				</Sidebar.Content>
			</Sidebar.Layout>
			<Progress.Root value={40} data-parity-key='progress'>
				<Progress.Indicator tone='coral' />
			</Progress.Root>
			<Composer.Root data-parity-key='composer'>
				<Composer.Input placeholder='Write a message' aria-label='Message' data-parity-key='composer-input' />
				<Button>Send</Button>
			</Composer.Root>
			<ListRow.Button data-parity-key='list-row'>
				<ListRow.Leading>
					<Icon />
				</ListRow.Leading>
				<ListRow.Content>
					<ListRow.Title>Weekly report</ListRow.Title>
					<ListRow.Subtitle>Updated today</ListRow.Subtitle>
				</ListRow.Content>
				<ListRow.Trailing>View</ListRow.Trailing>
			</ListRow.Button>
			<BulkBar.Root data-parity-key='bulk-bar' className='static'>
				<BulkBar.Count>3 selected</BulkBar.Count>
				<BulkBar.Actions>
					<Button tone='ghost'>Archive</Button>
				</BulkBar.Actions>
			</BulkBar.Root>
			<PageHeader.Root data-parity-key='page-header'>
				<PageHeader.Title>Reports</PageHeader.Title>
				<PageHeader.Actions>
					<Button tone='outline'>New</Button>
				</PageHeader.Actions>
			</PageHeader.Root>
			<DescriptionList.Root data-parity-key='description-list'>
				<DescriptionList.Term>Venue</DescriptionList.Term>
				<DescriptionList.Details>The Daily Grind</DescriptionList.Details>
			</DescriptionList.Root>
			<EmptyState.Root data-parity-key='empty-state'>
				<EmptyState.Icon>
					<Icon />
				</EmptyState.Icon>
				<EmptyState.Title>No reports</EmptyState.Title>
				<EmptyState.Description>Create your first report.</EmptyState.Description>
				<EmptyState.Actions>
					<Button>Create report</Button>
				</EmptyState.Actions>
			</EmptyState.Root>
			<Stat.Root data-parity-key='stat'>
				<Stat.Label>Revenue</Stat.Label>
				<Stat.Value>$12,840</Stat.Value>
				<Stat.Hint>12% more than last month</Stat.Hint>
			</Stat.Root>
			<Table.Root data-parity-key='table'>
				<Table.Head>
					<Table.Row>
						<Table.Header>Venue</Table.Header>
						<Table.Header>Revenue</Table.Header>
					</Table.Row>
				</Table.Head>
				<Table.Body>
					<Table.Row>
						<Table.Cell>The Daily Grind</Table.Cell>
						<Table.Cell>$12,840</Table.Cell>
					</Table.Row>
				</Table.Body>
			</Table.Root>
			<Dialog.Root>
				<Dialog.Trigger asChild>
					<Button>Review dialog</Button>
				</Dialog.Trigger>
				<Dialog.Content tone='sky' data-modal-key='content'>
					<Dialog.Title data-modal-key='title'>Review report</Dialog.Title>
					<Dialog.Description data-modal-key='description'>Confirm the latest changes.</Dialog.Description>
					<Dialog.Body data-modal-key='body'>
						<Text>Labor and cost of goods combined.</Text>
						<Text tone='muted'>This report is ready to share.</Text>
					</Dialog.Body>
					<Dialog.Actions data-modal-key='actions'>
						<Dialog.Close asChild>
							<Button tone='ghost'>Cancel</Button>
						</Dialog.Close>
					</Dialog.Actions>
				</Dialog.Content>
			</Dialog.Root>
			<Divider data-parity-key='divider' />
			<div className='flex h-8'>
				<Divider orientation='vertical' data-parity-key='divider-vertical' />
			</div>
			<Skeleton data-parity-key='skeleton' />
			<Text size='sm' data-parity-key='text-sm'>
				Small text
			</Text>
			<Text size='lg' tone='muted' data-parity-key='text-lg'>
				Large muted text
			</Text>
			<MiddaySamples />
		</div>
	</Page.Root>
)

type ComparisonScope = 'all' | 'midday'
const SolidSamples = ({ scope }: { scope: ComparisonScope }) => {
	const host = useRef<HTMLDivElement>(null)
	useLayoutEffect(() => {
		if (host.current) return mountComparison(host.current, scope)
	}, [scope])
	return <div ref={host} data-parity-engine='solid' />
}
const Comparison = ({ scope }: { scope: ComparisonScope }) => (
	<div className='grid grid-cols-1 gap-6 px-4 pt-20 pb-4 min-[900px]:grid-cols-2 sm:pt-4'>
		<section>
			<h2 className='mb-3 font-mono text-sm'>React Bloom</h2>
			<div data-parity-engine='react'>
				{scope === 'midday' ? (
					<Page.Root className='min-h-0 p-4'>
						<MiddaySamples />
					</Page.Root>
				) : (
					<Samples />
				)}
			</div>
		</section>
		<section>
			<h2 className='mb-3 font-mono text-sm'>Solid Bloom</h2>
			<SolidSamples scope={scope} />
		</section>
	</div>
)
export const Default = () => <Comparison scope='all' />
export const Midday = () => <Comparison scope='midday' />

export default { title: 'Bloom Solid / Style parity' }
