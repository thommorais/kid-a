import { Reasoning } from '@journ/lotus/ai/reasoning'
import { Button } from '@journ/lotus/button'
import { useState } from 'react'
import { Column } from './frame'

export const Default = () => {
	const [streaming, setStreaming] = useState(true)
	return (
		<Column>
			<Reasoning.Root streaming={streaming} duration={streaming ? undefined : 4}>
				<Reasoning.Trigger />
				<Reasoning.Content>
					The failure names the expiry branch, so I should read the comparison first. The test expects a session that
					expires this millisecond to be stale.
				</Reasoning.Content>
			</Reasoning.Root>
			<Button tone='outline' onClick={() => setStreaming(value => !value)}>
				{streaming ? 'Finish thinking' : 'Think again'}
			</Button>
		</Column>
	)
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / AI / Reasoning' }
