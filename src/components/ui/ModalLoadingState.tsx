import { useTranslation } from 'react-i18next'
import { AppModal } from './AppModal'
import { cardClassName } from './FormLayout'
import { LoadingState } from './LoadingState'

export function ModalLoadingState({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation()
  return (
    <AppModal onClose={onClose} ariaLabel={t('common.loading')} className={`w-full max-w-lg ${cardClassName}`}>
      <LoadingState variant="inline" />
    </AppModal>
  )
}
