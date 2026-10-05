import { Carousel } from '@journ/bloom/carousel'
import { Column } from './frame'

export const Default = () => (
	<Column>
		<Carousel.Root>
			<Carousel.Content>
				{['Prime cost', 'Menu mix', 'Labor cost'].map(name => (
					<Carousel.Item key={name}>
						<div className='bg-bloom-coral font-bloom-display text-bloom-ink grid h-28 place-items-center rounded-2xl text-2xl font-semibold uppercase'>
							{name}
						</div>
					</Carousel.Item>
				))}
			</Carousel.Content>
			<div className='mt-3 flex justify-end gap-2'>
				<Carousel.Previous />
				<Carousel.Next />
			</div>
		</Carousel.Root>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Carousel' }
