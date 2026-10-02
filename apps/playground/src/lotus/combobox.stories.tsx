import { Combobox } from '@journ/lotus/combobox'
import { ChevronsUpDown } from 'lucide-react'
import { useState } from 'react'
import { Column } from './frame'

const reports = [
	{ id: 'prime-cost', name: 'Prime cost report', group: 'Finance' },
	{ id: 'p-and-l', name: 'P&L statement', group: 'Finance' },
	{ id: 'menu-mix', name: 'Menu mix', group: 'Menu' },
	{ id: 'menu-engineering', name: 'Menu engineering', group: 'Menu' },
	{ id: 'labor', name: 'Labor cost', group: 'Operations' },
	{ id: 'inventory', name: 'Inventory risk', group: 'Operations' },
	{ id: 'cafe', name: 'Café sales', group: 'Operations' },
] as const

const groups = [...new Set(reports.map(report => report.group))]

export const Default = () => {
	const [reportId, setReportId] = useState<string | null>(null)
	const report = reports.find(candidate => candidate.id === reportId)
	return (
		<Column>
			<Combobox.Root value={reportId} onValueChange={setReportId}>
				<Combobox.Trigger className='w-full'>
					<Combobox.Value placeholder='Pick a report'>{report?.name}</Combobox.Value>
					<ChevronsUpDown className='ml-auto' />
				</Combobox.Trigger>
				<Combobox.Content>
					<Combobox.Title>Report</Combobox.Title>
					<Combobox.Frame label='Reports'>
						<Combobox.Input placeholder='Search reports' />
						<Combobox.List>
							<Combobox.Empty>No report found</Combobox.Empty>
							{groups.map(group => (
								<Combobox.Group key={group} heading={group}>
									{reports
										.filter(candidate => candidate.group === group)
										.map(candidate => (
											<Combobox.Item key={candidate.id} value={candidate.id} keywords={[candidate.name]}>
												{candidate.name}
												<Combobox.ItemIndicator />
											</Combobox.Item>
										))}
								</Combobox.Group>
							))}
						</Combobox.List>
					</Combobox.Frame>
				</Combobox.Content>
			</Combobox.Root>
		</Column>
	)
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Combobox' }
