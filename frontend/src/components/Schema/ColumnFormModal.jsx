import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { KeyRound, Link2 } from 'lucide-react';
import Modal from '../Common/Modal';
import Input from '../Common/Input';
import Select from '../Common/Select';
import Toggle from '../Common/Toggle';
import Button from '../Common/Button';
import { DATA_TYPES, validateIdentifier } from '../../utils/schemaConstants';
import { schemaService } from '../../services/schemaService';
import { getErrorMessage } from '../../services/api';

const emptyForm = {
  name: '',
  dataType: 'string',
  required: false,
  isPrimaryKey: false,
  isForeignKey: false,
  referencesTableId: '',
  referencesColumnId: '',
};

/**
 * Create or edit a column.
 * `tables` is the full schema list (with columns) so foreign keys can point anywhere in the database.
 */
export default function ColumnFormModal({ open, onClose, onSaved, table, column, tables }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const isEdit = Boolean(column);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setSubmitting(false);
    setForm(
      column
        ? {
            name: column.name,
            dataType: column.dataType,
            required: column.required,
            isPrimaryKey: column.isPrimaryKey,
            isForeignKey: column.isForeignKey,
            referencesTableId: column.referencesTableId || '',
            referencesColumnId: column.referencesColumnId || '',
          }
        : emptyForm
    );
  }, [open, column]);

  // Only primary keys of the same data type are valid foreign key targets
  const targetTableColumns = useMemo(() => {
    const target = tables.find((t) => t.id === form.referencesTableId);
    if (!target) return [];
    return target.columns.filter((c) => c.isPrimaryKey && c.dataType === form.dataType);
  }, [tables, form.referencesTableId, form.dataType]);

  const set = (patch) => setForm((prev) => ({ ...prev, ...patch }));

  const handleTogglePrimaryKey = (checked) => set({ isPrimaryKey: checked, ...(checked && { required: true }) });

  const handleToggleForeignKey = (checked) =>
    set({
      isForeignKey: checked,
      ...(!checked && { referencesTableId: '', referencesColumnId: '' }),
    });

  const handleSubmit = async (e) => {
    e.preventDefault();

    const nextErrors = {
      name: validateIdentifier('Column name', form.name),
      referencesColumnId:
        form.isForeignKey && !form.referencesColumnId ? 'Choose the primary key column to reference' : '',
    };
    setErrors(nextErrors);
    if (nextErrors.name || nextErrors.referencesColumnId) return;

    const payload = {
      name: form.name.trim(),
      dataType: form.dataType,
      required: form.isPrimaryKey ? true : form.required,
      isPrimaryKey: form.isPrimaryKey,
      isForeignKey: form.isForeignKey,
      referencesTableId: form.isForeignKey ? form.referencesTableId : null,
      referencesColumnId: form.isForeignKey ? form.referencesColumnId : null,
    };

    setSubmitting(true);
    try {
      const saved = isEdit
        ? await schemaService.updateColumn(column.id, payload)
        : await schemaService.createColumn(table.id, payload);
      toast.success(isEdit ? 'Column updated' : 'Column added');
      onSaved(saved);
      onClose();
    } catch (err) {
      const message = getErrorMessage(err, 'Could not save column');
      if (/already exists/i.test(message)) setErrors((p) => ({ ...p, name: message }));
      else toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const noPrimaryKeyHint =
    form.referencesTableId && targetTableColumns.length === 0
      ? `That table has no primary key of type ${form.dataType}. Add one first.`
      : '';

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="md"
      title={isEdit ? `Edit column` : `Add column to ${table?.name}`}
      description={isEdit ? `Changes apply to ${table?.name}.${column?.name}` : 'Define the name, type and constraints.'}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-5">
          <div className="sm:col-span-3">
            <Input
              label="Column name"
              value={form.name}
              onChange={(e) => {
                set({ name: e.target.value });
                setErrors((p) => ({ ...p, name: '' }));
              }}
              placeholder="e.g. customer_id"
              error={errors.name}
              autoFocus
              maxLength={64}
              disabled={submitting}
              className="font-mono"
            />
          </div>
          <div className="sm:col-span-2">
            <Select
              label="Data type"
              value={form.dataType}
              onChange={(e) => set({ dataType: e.target.value, referencesColumnId: '' })}
              disabled={submitting}
            >
              {DATA_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </Select>
          </div>
        </div>
        <p className="-mt-2 text-xs text-ink/50 dark:text-white/50">
          {DATA_TYPES.find((t) => t.value === form.dataType)?.hint}
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          <Toggle
            label="Required"
            description="Value cannot be empty"
            checked={form.isPrimaryKey ? true : form.required}
            disabled={form.isPrimaryKey || submitting}
            onChange={(checked) => set({ required: checked })}
          />
          <Toggle
            label="Primary key"
            description="Uniquely identifies each row"
            checked={form.isPrimaryKey}
            disabled={submitting}
            onChange={handleTogglePrimaryKey}
          />
        </div>

        <div className="space-y-3">
          <Toggle
            label="Foreign key"
            description="Links this column to a primary key in another table"
            checked={form.isForeignKey}
            disabled={submitting}
            onChange={handleToggleForeignKey}
          />

          {form.isForeignKey && (
            <div className="animate-fade-up grid gap-4 rounded-xl border border-sky-500/20 bg-sky-500/5 p-4 sm:grid-cols-2">
              <Select
                label="References table"
                value={form.referencesTableId}
                onChange={(e) => set({ referencesTableId: e.target.value, referencesColumnId: '' })}
                disabled={submitting}
              >
                <option value="">Select a table</option>
                {tables.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </Select>
              <Select
                label="References column"
                id="references-column"
                value={form.referencesColumnId}
                onChange={(e) => set({ referencesColumnId: e.target.value })}
                disabled={submitting || !form.referencesTableId}
                error={errors.referencesColumnId || noPrimaryKeyHint}
              >
                <option value="">
                  {form.referencesTableId ? 'Select a primary key' : 'Select a table first'}
                </option>
                {targetTableColumns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.dataType})
                  </option>
                ))}
              </Select>
              <p className="flex items-start gap-2 text-xs text-sky-800/80 sm:col-span-2 dark:text-sky-200/70">
                <Link2 size={13} className="mt-0.5 shrink-0" />
                Foreign keys point at primary keys of the same data type, within this database.
              </p>
            </div>
          )}
        </div>

        {form.isPrimaryKey && (
          <p className="flex items-center gap-2 text-xs text-amber-700 dark:text-amber-300">
            <KeyRound size={13} /> Primary keys are always required.
          </p>
        )}

        <div className="flex justify-end gap-2.5 pt-1">
          <Button type="button" variant="ghost" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            {isEdit ? 'Save column' : 'Add column'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
