import { DescriptionList } from '@journ/lotus/description-list'
import { Frame } from './frame'

export const Default = () => (
	<Frame>
		<DescriptionList.Root className='w-full max-w-2xl'>
			<DescriptionList.Term>Venue</DescriptionList.Term>
			<DescriptionList.Details>Small eatery</DescriptionList.Details>
			<DescriptionList.Term>Seats</DescriptionList.Term>
			<DescriptionList.Details>18</DescriptionList.Details>
			<DescriptionList.Term>Labor</DescriptionList.Term>
			<DescriptionList.Details>28% of revenue</DescriptionList.Details>
		</DescriptionList.Root>
	</Frame>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Description List' }
