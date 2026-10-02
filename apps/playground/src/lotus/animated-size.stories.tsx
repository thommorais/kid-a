import { AnimatedSize } from '@journ/lotus/animated-size'
import { Button } from '@journ/lotus/button'
import { useState } from 'react'
import { Column } from './frame'

export const Height = () => {
	const [open, setOpen] = useState(false)
	return (
		<Column>
			<Button tone='outline' className='self-start' onClick={() => setOpen(current => !current)}>
				{open ? 'Show less' : 'Show more'}
			</Button>
			<AnimatedSize className='rounded-2xl bg-current/10'>
				<div className='flex flex-col gap-2 p-4 text-sm/5'>
					<p>Labor is 28% of revenue this week.</p>
					{open && (
						<>
							<p>That is 3 points above your target and the highest in six weeks.</p>
							<p>Two shifts on Friday account for most of the overage.</p>
						</>
					)}
				</div>
			</AnimatedSize>
		</Column>
	)
}

export const Width = () => {
	const [long, setLong] = useState(false)
	return (
		<Column>
			<Button tone='outline' className='self-start' onClick={() => setLong(current => !current)}>
				Toggle label
			</Button>
			<AnimatedSize width className='self-start rounded-full bg-current/10'>
				<span className='block px-4 py-2 text-sm whitespace-nowrap'>
					{long ? 'Prime cost is over target' : 'On target'}
				</span>
			</AnimatedSize>
		</Column>
	)
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Animated Size' }
