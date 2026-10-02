import { Button } from '@journ/lotus/button'
import { Dialog } from '@journ/lotus/dialog'
import { DialogExample } from './demos/dialog-example'
import { Column } from './frame'

export const Default = () => (
	<Column>
		<DialogExample />
	</Column>
)

export const Open = () => (
	<Column>
		<Dialog.Root defaultOpen>
			<Dialog.Trigger asChild>
				<Button className='self-start'>Rename report</Button>
			</Dialog.Trigger>
			<Dialog.Content>
				<Dialog.Title>Rename report</Dialog.Title>
				<Dialog.Description>Pick a name your team will recognize.</Dialog.Description>
				<Dialog.Actions>
					<Dialog.Close asChild>
						<Button tone='ghost'>Cancel</Button>
					</Dialog.Close>
					<Button tone='coral'>Save</Button>
				</Dialog.Actions>
			</Dialog.Content>
		</Dialog.Root>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Dialog' }
