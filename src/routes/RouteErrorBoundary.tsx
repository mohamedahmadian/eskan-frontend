import { Component, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../components/ui/Form'

function RouteFailure() {
  const { t } = useTranslation()
  return (
    <main role="alert" className="flex min-h-svh flex-col items-center justify-center gap-4 px-5 text-center">
      <p>{t('common.pageLoadFailed')}</p>
      <Button type="button" onClick={() => window.location.reload()}>
        {t('common.reloadPage')}
      </Button>
    </main>
  )
}

// A stale chunk after deployment or a lost connection must not trigger a reload loop.
export class RouteErrorBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? <RouteFailure /> : this.props.children
  }
}
