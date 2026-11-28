import { createSignal } from 'solid-js'
import { Card, Checkbox, Dialog, Field, Tabs, TagInput } from '@journ/bloom-solid'
import { Button } from '@journ/bloom-solid/button'

const App = () => {
	const [checked, setChecked] = createSignal(false)
	return (
		<Card.Root as='main'>
			<Card.Title as='h1'>Bloom Solid package verification</Card.Title>
			<Field.Root descriptionId='email-help'>
				<Field.Label>Email</Field.Label>
				<Field.Control name='email' type='email' />
				<Field.Description>Enter your email address.</Field.Description>
			</Field.Root>
			<Checkbox.Root name='updates' checked={checked()} onCheckedChange={setChecked}>
				<Checkbox.Control />
				Updates
			</Checkbox.Root>
			<Tabs.Root defaultValue='profile'>
				<Tabs.List aria-label='Settings'>
					<Tabs.Trigger value='profile'>Profile</Tabs.Trigger>
					<Tabs.Trigger value='security'>Security</Tabs.Trigger>
				</Tabs.List>
				<Tabs.Content value='profile'>Profile settings</Tabs.Content>
				<Tabs.Content value='security'>Security settings</Tabs.Content>
			</Tabs.Root>
			<TagInput.Root defaultValue={['Solid']}>
				<TagInput.Tags />
				<TagInput.Field aria-label='Tags' />
			</TagInput.Root>
			<Dialog.Root>
				<Dialog.Trigger>Open dialog</Dialog.Trigger>
				<Dialog.Content>
					<Dialog.Title>Confirm</Dialog.Title>
					<Dialog.Close>Close</Dialog.Close>
				</Dialog.Content>
			</Dialog.Root>
			<Button>Save</Button>
		</Card.Root>
	)
}

export { App }
