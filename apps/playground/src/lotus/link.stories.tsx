import { Link } from '@journ/lotus/link'
import { Frame } from './frame'

export const Default = ({ label }: { label: string }) => (
	<Frame>
		<p>
			Read the <Link href='?story=lotus--components'>{label}</Link> before shipping.
		</p>
	</Frame>
)
Default.args = { label: 'component guide' }

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Link' }
