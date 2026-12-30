interface DialogFormFooterProps {
  readonly error?: string;
  readonly submitLabel: string;
  readonly isSubmitting: boolean;
  readonly deleteLabel?: string;
  readonly onClose: () => void;
  readonly onDelete?: () => void;
}

export function DialogFormFooter({
  error,
  submitLabel,
  isSubmitting,
  deleteLabel = 'Supprimer',
  onClose,
  onDelete,
}: DialogFormFooterProps) {
  return (
    <>
      {error && (
        <p role="alert" className="text-sm text-error">
          {error}
        </p>
      )}
      <footer className="modal-action mt-0 flex-wrap max-sm:gap-1">
        {onDelete && (
          <button
            type="button"
            className="btn mr-auto -ml-5.5 btn-ghost btn-error max-sm:-ml-2.5 max-sm:px-2.5"
            onClick={onDelete}
            disabled={isSubmitting}
          >
            {deleteLabel}
          </button>
        )}
        <button type="button" className="btn btn-ghost max-sm:px-2.5" onClick={onClose}>
          Annuler
        </button>
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {submitLabel}
        </button>
      </footer>
    </>
  );
}
