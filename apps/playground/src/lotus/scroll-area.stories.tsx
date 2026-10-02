import { ScrollArea } from '@journ/lotus/scroll-area'
import { Column } from './frame'

export const Default = () => (
	<Column>
		<ScrollArea.Root type='always' className='h-40 rounded-2xl bg-current/10'>
			<ScrollArea.Viewport>
				<ul className='flex flex-col gap-2 p-3 text-sm'>
					{Array.from({ length: 12 }, (_, index) => (
						<li key={index} className='rounded-xl bg-current/10 px-3 py-2'>
							Report {index + 1}
						</li>
					))}
				</ul>
			</ScrollArea.Viewport>
			<ScrollArea.Scrollbar />
		</ScrollArea.Root>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Scroll Area' }
