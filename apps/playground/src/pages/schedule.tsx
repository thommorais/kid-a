import { IconButton } from '@journ/lotus/icon-button'
import { Page } from '@journ/lotus/page'
import { PageHeader } from '@journ/lotus/page-header'
import { ArrowLeft } from 'lucide-react'
import { BottomNav } from '../demos/bottom-nav'
import { PickerDemo } from '../demos/picker-demo'

const SchedulePage = ({ locale = 'en' }: { locale?: string }): React.ReactNode => {
	return (
		<Page.Root tone='indigo'>
			<Page.Content>
				<PageHeader.Root>
					<IconButton tone='ghost' aria-label='Back'>
						<ArrowLeft />
					</IconButton>
					<PageHeader.Title>Schedule</PageHeader.Title>
				</PageHeader.Root>

				<PickerDemo locale={locale} />

				<BottomNav current='?story=lotus--schedule' />
			</Page.Content>
		</Page.Root>
	)
}

export { SchedulePage }
