import type { Library } from './kit'
import { AgentWork as Work } from './work'

export const AgentWork = ({ library }: { library: Library }) => <Work library={library} />
AgentWork.args = { library: 'bloom' }
AgentWork.argTypes = { library: { options: ['bloom', 'lotus'], control: { type: 'radio' } } }

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'OK Computer / AI Elements' }
