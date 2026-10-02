import { Button } from '@journ/lotus/button'
import { Toast } from '@journ/lotus/toast'

const ToastDemo = () => (
	<Button
		className='self-start'
		onClick={() =>
			Toast.show('Report saved', {
				description: 'Prime cost report was added to your list.',
				action: { label: 'Undo', onClick: () => undefined },
			})
		}
	>
		Show toast
	</Button>
)

export { ToastDemo }
