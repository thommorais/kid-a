import { CategoriesPage } from '../pages/categories'
import { ComponentsPage } from '../pages/components'
import { JournHome } from '../pages/home'
import { ReportsPage } from '../pages/reports'
import { RevenuePage } from '../pages/revenue'
import { SchedulePage } from '../pages/schedule'
import { WebPage } from '../pages/web'

type LocaleArgs = { locale: string }

const localeArgs: LocaleArgs = { locale: 'en' }
const localeArgTypes = { locale: { options: ['en', 'pt'], control: { type: 'select' } } }

export const Home = () => <JournHome />
export const Revenue = () => <RevenuePage />
export const Reports = () => <ReportsPage />
export const Categories = () => <CategoriesPage />
export const Schedule = ({ locale }: LocaleArgs) => <SchedulePage locale={locale} />
Schedule.args = localeArgs
Schedule.argTypes = localeArgTypes
export const Components = ({ locale }: LocaleArgs) => <ComponentsPage locale={locale} />
Components.args = localeArgs
Components.argTypes = localeArgTypes
export const Web = () => <WebPage />

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / Layouts' }
