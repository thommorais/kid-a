import { Carousel } from '@journ/lotus/carousel'
import { Column } from './frame'

export const Default = () => (
	<Column>
		<Carousel.Root>
			<Carousel.Content>
				{['Prime cost', 'Menu mix', 'Labor cost'].map(name => (
					<Carousel.Item key={name}>
						<div className='bg-journ-coral font-journ-display text-journ-ink grid h-28 place-items-center rounded-2xl text-2xl font-semibold uppercase'>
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

export const WithDots = () => (
	<Column>
		<Carousel.Root>
			<Carousel.Content>
				{['Prime cost', 'Menu mix', 'Labor cost'].map(name => (
					<Carousel.Item key={name}>
						<div className='bg-journ-coral font-journ-display text-journ-ink grid h-28 place-items-center rounded-2xl text-2xl font-semibold uppercase'>
							{name}
						</div>
					</Carousel.Item>
				))}
			</Carousel.Content>
			<Carousel.Dots aria-label='Slides' className='mt-4 justify-center'>
				<Carousel.Dot index={0} />
				<Carousel.Dot index={1} />
				<Carousel.Dot index={2} />
			</Carousel.Dots>
		</Carousel.Root>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Carousel' }
