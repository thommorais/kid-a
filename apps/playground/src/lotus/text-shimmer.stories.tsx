import { TextShimmer } from '@journ/lotus/text-shimmer'
import { Frame } from './frame'

export const Default = ({ label }: { label: string }) => (
	<Frame>
		<TextShimmer className='text-xl font-medium'>{label}</TextShimmer>
	</Frame>
)
Default.args = { label: 'Loading your reports' }

export const AsHeading = () => (
	<Frame>
		<TextShimmer as='h2' className='font-journ-display text-4xl/none font-semibold uppercase'>
			Syncing your POS
		</TextShimmer>
	</Frame>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Text Shimmer' }
