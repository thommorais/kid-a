import '@journ/lotus-solid/styles.css'
import { hydrate } from '@solidjs/web'
import { App } from './app.jsx'

const mount = (element: HTMLElement) => hydrate(() => <App />, element)

export { mount }
