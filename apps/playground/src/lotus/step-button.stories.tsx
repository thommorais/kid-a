import { stepButton } from '@journ/lotus/step-button'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Frame } from './frame'

export const Default = () => {
	const [count, setCount] = useState(3)
	return (
		<Frame>
			<button
				type='button'
				aria-label='Previous'
				onClick={() => setCount(n => n - 1)}
				{...stepButton(ChevronLeft, {})}
			/>
			<span className='w-8 text-center tabular-nums'>{count}</span>
			<button type='button' aria-label='Next' onClick={() => setCount(n => n + 1)} {...stepButton(ChevronRight, {})} />
		</Frame>
	)
}

export const Tones = () => (
	<Frame>
		{(['neutral', 'ink', 'coral', 'ghost'] as const).map(tone => (
			<button
				key={tone}
				type='button'
				aria-label={`Next, ${tone}`}
				{...stepButton(ChevronRight, { tone, size: 'md' })}
			/>
		))}
	</Frame>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Step Button' }
