import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Modal from './Modal';
import Input from './Input';
import Button from './Button';
import { getErrorMessage } from '../../services/api';

// Used for renaming queries and creating or renaming collections
export default function TextInputModal({ open, onClose, title, description, label, initial = '', placeholder, submitLabel = 'Save', maxLength = 80, onSubmit }) {
  const [value, setValue] = useState(initial);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setValue(initial);
      setError('');
      setSubmitting(false);
    }
  }, [open, initial]);

  const submit = async (e) => {
    e.preventDefault();
    if (!value.trim()) return setError(`${label} is required`);
    setSubmitting(true);
    try {
      await onSubmit(value.trim());
      onClose();
    } catch (err) {
      const message = getErrorMessage(err, 'Could not save');
      if (/already|required/i.test(message)) setError(message);
      else toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={title} description={description} size="sm">
      <form onSubmit={submit} noValidate className="space-y-5">
        <Input
          label={label}
          value={value}
          placeholder={placeholder}
          maxLength={maxLength}
          autoFocus
          error={error}
          disabled={submitting}
          onChange={(e) => {
            setValue(e.target.value);
            setError('');
          }}
        />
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
