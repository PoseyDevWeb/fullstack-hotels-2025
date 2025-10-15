import ConfirmDialog from '@/components/ui/ConfirmDialog'

interface Props {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
}

export default function DeleteConfirmDialog({ isOpen, onClose, onConfirm }: Props) {
  return (
    <ConfirmDialog
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Supprimer la photo ?"
      description="Cette action est irréversible."
      confirmLabel="Supprimer"
      cancelLabel="Annuler"
    />
  )
}
