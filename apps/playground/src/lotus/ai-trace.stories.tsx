import { Trace } from '@journ/lotus/ai/trace'
import { Column } from './frame'

export const Default = () => (
	<Column>
		<Trace.Root>
			<Trace.Line status='done'>
				<Trace.Mark />
				<Trace.Title>Read src/session.ts</Trace.Title>
			</Trace.Line>
			<Trace.Disclosure defaultOpen>
				<Trace.Trigger>
					<Trace.Line status='running'>
						<Trace.Mark />
						<Trace.Title>Run the session tests</Trace.Title>
						<Trace.Description>2 of 3</Trace.Description>
					</Trace.Line>
				</Trace.Trigger>
				<Trace.Content>
					<Trace.Line status='done'>
						<Trace.Mark />
						<Trace.Title>Creates a session</Trace.Title>
					</Trace.Line>
					<Trace.Line status='error'>
						<Trace.Mark />
						<Trace.Title>Expires an old session</Trace.Title>
					</Trace.Line>
					<Trace.Line status='pending'>
						<Trace.Mark />
						<Trace.Title>Refreshes a session</Trace.Title>
					</Trace.Line>
				</Trace.Content>
			</Trace.Disclosure>
			<Trace.Line status='denied'>
				<Trace.Mark />
				<Trace.Title>Delete the cache folder</Trace.Title>
			</Trace.Line>
			<Trace.Line status='skipped'>
				<Trace.Mark />
				<Trace.Title>Deploy the preview</Trace.Title>
			</Trace.Line>
		</Trace.Root>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / AI / Trace' }
