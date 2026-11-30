import { generateHydrationScript, renderToString } from '@solidjs/web'
import { App } from './app.jsx'

const render = async () => generateHydrationScript() + (await renderToString(() => <App />))

export { render }
