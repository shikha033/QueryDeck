import { useEffect, useState } from 'react';
import Modal from '../Common/Modal';
import Input from '../Common/Input';
import Button from '../Common/Button';
import { validateIdentifier } from '../../utils/schemaConstants';
import { getErrorMessage } from '../../services/api';
import toast from 'react-hot-toast';

/**
 * Used for creating and renaming databases and tables.
 * onSubmit receives { name, description } and should return a promise.
 */
export default function NameDescriptionModal({
  open,
  onClose,
  title,
  description,
  entityLabel,
  initialName = '',
  initialDescription = '',
  submitLabel = 'Save',
  onSubmit,
}) {
  const [name, setName] = useState(initialName);
  const [details, setDetails] = useState(initialDescription);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Reset the form each time the modal opens
  useEffect(() => {
    if (open) {
      setName(initialName);
      setDetails(initialDescription);
      setError('');
      setSubmitting(false);
    }
  }, [open, initialName, initialDescription]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nameError = validateIdentifier(`${entityLabel} name`, name);
    if (nameError) return setError(nameError);

    setSubmitting(true);
    try {
      await onSubmit({ name: name.trim(), description: details.trim() });
      onClose();
    } catch (err) {
      const message = getErrorMessage(err, `Could not save ${entityLabel.toLowerCase()}`);
      // Show naming conflicts inline, other problems as a toast
      if (/already|name/i.test(message)) setError(message);
      else toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={title} description={description} size="sm">
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <Input
          label={`${entityLabel} name`}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError('');
          }}
          placeholder={`e.g. ${entityLabel === 'Database' ? 'ecommerce_demo' : 'customers'}`}
          error={error}
          autoFocus
          maxLength={64}
          disabled={submitting}
          className="font-mono"
        />
        <div className="space-y-1.5">
          <label htmlFor="entity-description" className="block text-sm font-medium text-ink dark:text-white/90">
            Description <span className="font-normal text-ink/40 dark:text-white/40">(optional)</span>
          </label>
          <textarea
            id="entity-description"
            rows={2}
            maxLength={300}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            disabled={submitting}
            placeholder={`What is this ${entityLabel.toLowerCase()} for?`}
            className="w-full resize-none rounded-xl border border-line bg-white p-3.5 text-sm text-ink placeholder:text-ink/40 transition focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15 dark:border-dark-border dark:bg-dark-bg dark:text-white dark:placeholder:text-white/35"
          />
        </div>
        <p className="text-xs text-ink/50 dark:text-white/50">
          Use letters, numbers and underscores. Names become SQL identifiers later.
        </p>
        <div className="flex justify-end gap-2.5">
          <Button type="button" variant="ghost" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            {submitLabel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
