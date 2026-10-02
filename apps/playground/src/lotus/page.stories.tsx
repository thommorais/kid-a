import { Button } from '@journ/lotus/button'
import { Page } from '@journ/lotus/page'
import { PageHeader } from '@journ/lotus/page-header'

type Args = { tone: 'canvas' | 'ink' | 'indigo' | 'mint' | 'sky' | 'yellow' | 'coral' }

export const Default = ({ tone }: Args) => (
	<Page.Root tone={tone}>
		<Page.Content>
			<PageHeader.Root>
				<PageHeader.Title>Schedule</PageHeader.Title>
			</PageHeader.Root>
			<p>Content scrolls; the footer sticks to the bottom.</p>
			<Page.Footer>
				<Button tone='ink'>Save</Button>
			</Page.Footer>
		</Page.Content>
	</Page.Root>
)
Default.args = { tone: 'canvas' } satisfies Args
Default.argTypes = {
	tone: { options: ['canvas', 'ink', 'indigo', 'mint', 'sky', 'yellow', 'coral'], control: { type: 'select' } },
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Page' }
