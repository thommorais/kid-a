import { Carousel } from '@journ/bloom/carousel'
import { Column } from './frame'

export const Default = () => (
	<Column>
		<Carousel.Root>
			<Carousel.Content>
				{['Prime cost', 'Menu mix', 'Labor cost'].map(name => (
					<Carousel.Item key={name}>
						<div className='grid h-28 place-items-center border border-current/15 font-mono text-2xl'>{name}</div>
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
