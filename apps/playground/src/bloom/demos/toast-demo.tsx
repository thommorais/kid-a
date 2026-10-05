import { Button } from '@journ/bloom/button'
import { Toast } from '@journ/bloom/toast'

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
