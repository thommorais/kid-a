import { HoverCard } from '@journ/bloom/hover-card'
import { Column } from './frame'

export const Default = () => (
	<Column>
		<p className='text-sm'>
			Owned by{' '}
			<HoverCard.Root>
				<HoverCard.Trigger href='#' className='underline underline-offset-4'>
					Hanna
				</HoverCard.Trigger>
				<HoverCard.Content>
					<p className='font-bloom-display text-2xl/none font-semibold uppercase'>Hanna</p>
					<p className='text-sm/5 opacity-70'>Revenue lead at The Daily Grind, NY.</p>
				</HoverCard.Content>
			</HoverCard.Root>
		</p>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Hover Card' }
