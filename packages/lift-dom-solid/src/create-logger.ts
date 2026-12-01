import { onSettled, type Accessor } from 'solid-js'
import { createDidUpdate } from '@journ/lift-solid/create-did-update'
import { logger } from './lib/logger'

export function createLogger(name: string, props: Accessor<readonly unknown[]>) {
	onSettled(() => {
		logger.log(`${name} mounted`, ...props())
		return () => logger.log(`${name} unmounted`)
	})
	createDidUpdate(props, values => logger.log(`${name} updated`, ...values))
}
