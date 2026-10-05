import { IconButton } from '@journ/bloom/icon-button'
import { Page } from '@journ/bloom/page'
import { PageHeader } from '@journ/bloom/page-header'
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

				<BottomNav current='?story=bloom--schedule' />
			</Page.Content>
		</Page.Root>
	)
}

export { SchedulePage }
