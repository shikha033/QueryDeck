import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Database, GitBranch, Pencil, Plus, Table2, Trash2 } from 'lucide-react';
import { schemaService } from '../services/schemaService';
import { getErrorMessage } from '../services/api';
import Button from '../components/Common/Button';
import Card from '../components/Common/Card';
import EmptyState from '../components/Common/EmptyState';
import ConfirmDialog from '../components/Common/ConfirmDialog';
import { Skeleton } from '../components/Common/Skeleton';
import NameDescriptionModal from '../components/Schema/NameDescriptionModal';
import ColumnFormModal from '../components/Schema/ColumnFormModal';
import TableCard from '../components/Schema/TableCard';
import SchemaExplorer from '../components/Schema/SchemaExplorer';

const TABS = [
  { id: 'tables', label: 'Tables', icon: Table2 },
  { id: 'explorer', label: 'Schema explorer', icon: GitBranch },
];

export default function DatabaseDetailPage() {
  const { databaseId } = useParams();
  const navigate = useNavigate();

  const [schema, setSchema] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [tab, setTab] = useState('tables');

  const [tableModal, setTableModal] = useState(null); // { mode: 'create' } | { mode: 'rename', table }
  const [columnModal, setColumnModal] = useState(null); // { table, column? }
  const [deleteTarget, setDeleteTarget] = useState(null); // { kind: 'table'|'column'|'database', item }
  const [deleting, setDeleting] = useState(false);
  const [dbModal, setDbModal] = useState(false);

  const fetchSchema = useCallback(async () => {
    try {
      const data = await schemaService.getSchema(databaseId);
      setSchema(data);
      setNotFound(false);
    } catch (err) {
      if (err.response?.status === 404) setNotFound(true);
      else toast.error(getErrorMessage(err, 'Could not load this database'));
    } finally {
      setLoading(false);
    }
  }, [databaseId]);

  useEffect(() => {
    setLoading(true);
    fetchSchema();
  }, [fetchSchema]);

  // Every change refetches the schema so relationships and counts stay accurate
  const refresh = () => fetchSchema();

  const referenceLabelFor = useCallback(
    (column) => {
      if (!schema || !column.referencesColumnId) return null;
      for (const table of schema.tables) {
        const target = table.columns.find((c) => c.id === column.referencesColumnId);
        if (target) return `${table.name}.${target.name}`;
      }
      return 'unknown';
    },
    [schema]
  );

  const handleSaveTable = async (payload) => {
    if (tableModal.mode === 'create') {
      await schemaService.createTable(databaseId, payload);
      toast.success('Table created');
    } else {
      await schemaService.updateTable(tableModal.table.id, payload);
      toast.success('Table renamed');
    }
    refresh();
  };

  const handleSaveDatabase = async (payload) => {
    await schemaService.updateDatabase(databaseId, payload);
    toast.success('Database updated');
    refresh();
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      if (deleteTarget.kind === 'table') {
        await schemaService.deleteTable(deleteTarget.item.id);
        toast.success(`Table "${deleteTarget.item.name}" deleted`);
      } else if (deleteTarget.kind === 'column') {
        await schemaService.deleteColumn(deleteTarget.item.id);
        toast.success(`Column "${deleteTarget.item.name}" deleted`);
      } else {
        await schemaService.deleteDatabase(databaseId);
        toast.success('Database deleted');
        navigate('/databases', { replace: true });
        return;
      }
      setDeleteTarget(null);
      refresh();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete'));
    } finally {
      setDeleting(false);
    }
  };

  // ---------- Loading and error states ----------
  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-24 w-full rounded-2xl" />
        {[0, 1].map((i) => (
          <Skeleton key={i} className="h-28 w-full rounded-2xl" />
        ))}
      </div>
    );
  }

  if (notFound || !schema) {
    return (
      <Card>
        <EmptyState
          icon={Database}
          title="Database not found"
          description="It may have been deleted, or the link is incorrect."
          actionLabel="Back to databases"
          actionTo="/databases"
        />
      </Card>
    );
  }

  const { database, tables, relationships } = schema;

  return (
    <div className="space-y-6">
      <Link
        to="/databases"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink/60 transition hover:text-primary dark:text-white/60 dark:hover:text-secondary"
      >
        <ArrowLeft size={15} /> All databases
      </Link>

      {/* Database header */}
      <Card className="animate-fade-up relative overflow-hidden p-6">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent/50 blur-3xl dark:bg-primary/15" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-white shadow-lg shadow-primary/25">
              <Database size={22} />
            </span>
            <div className="min-w-0">
              <h1 className="truncate font-mono text-2xl font-bold text-ink dark:text-white">{database.name}</h1>
              <p className="mt-1 text-sm text-ink/60 dark:text-white/60">
                {database.description || 'No description'}
              </p>
              <p className="mt-2 text-xs text-ink/50 dark:text-white/50">
                {tables.length} {tables.length === 1 ? 'table' : 'tables'} · {relationships.length}{' '}
                {relationships.length === 1 ? 'relationship' : 'relationships'}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => setDbModal(true)}>
              <Pencil size={14} /> Edit
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setDeleteTarget({ kind: 'database', item: database })}>
              <Trash2 size={14} className="text-red-500" /> Delete
            </Button>
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-line dark:border-dark-border" role="tablist">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`relative flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors ${
              tab === id ? 'text-primary dark:text-secondary' : 'text-ink/55 hover:text-ink dark:text-white/55 dark:hover:text-white'
            }`}
          >
            <Icon size={15} /> {label}
            {tab === id && (
              <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-primary dark:bg-secondary" />
            )}
          </button>
        ))}
      </div>

      {tab === 'tables' ? (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-ink dark:text-white">Tables</h2>
            <Button size="sm" onClick={() => setTableModal({ mode: 'create' })}>
              <Plus size={15} /> New table
            </Button>
          </div>

          {tables.length === 0 ? (
            <Card>
              <EmptyState
                icon={Table2}
                title="No tables yet"
                description="Tables hold the rows of your data. Create one, then add columns to describe it."
                actionLabel="Create first table"
                onAction={() => setTableModal({ mode: 'create' })}
              />
            </Card>
          ) : (
            <div className="grid gap-4 xl:grid-cols-2">
              {tables.map((table) => (
                <TableCard
                  key={table.id}
                  table={table}
                  referenceLabelFor={referenceLabelFor}
                  onRename={() => setTableModal({ mode: 'rename', table })}
                  onDelete={() => setDeleteTarget({ kind: 'table', item: table })}
                  onAddColumn={() => setColumnModal({ table })}
                  onEditColumn={(column) => setColumnModal({ table, column })}
                  onDeleteColumn={(column) => setDeleteTarget({ kind: 'column', item: column })}
                />
              ))}
            </div>
          )}
        </section>
      ) : (
        <SchemaExplorer schema={schema} />
      )}

      {/* Modals */}
      <NameDescriptionModal
        open={Boolean(tableModal)}
        onClose={() => setTableModal(null)}
        title={tableModal?.mode === 'rename' ? 'Rename table' : 'Create table'}
        description={
          tableModal?.mode === 'rename'
            ? 'Columns and relationships are kept when you rename.'
            : `Add a table to ${database.name}.`
        }
        entityLabel="Table"
        initialName={tableModal?.table?.name || ''}
        initialDescription={tableModal?.table?.description || ''}
        submitLabel={tableModal?.mode === 'rename' ? 'Save changes' : 'Create table'}
        onSubmit={handleSaveTable}
      />

      <NameDescriptionModal
        open={dbModal}
        onClose={() => setDbModal(false)}
        title="Edit database"
        entityLabel="Database"
        initialName={database.name}
        initialDescription={database.description}
        submitLabel="Save changes"
        onSubmit={handleSaveDatabase}
      />

      <ColumnFormModal
        open={Boolean(columnModal)}
        onClose={() => setColumnModal(null)}
        onSaved={refresh}
        table={columnModal?.table}
        column={columnModal?.column}
        tables={tables}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title={
          deleteTarget?.kind === 'database'
            ? 'Delete database?'
            : deleteTarget?.kind === 'table'
            ? `Delete table "${deleteTarget?.item.name}"?`
            : `Delete column "${deleteTarget?.item.name}"?`
        }
        message={
          deleteTarget?.kind === 'database'
            ? `This deletes ${database.name} with all ${tables.length} tables and their columns. This cannot be undone.`
            : deleteTarget?.kind === 'table'
            ? 'All columns in this table will be removed. If other tables reference it, you will need to remove those relationships first.'
            : 'This column will be removed from its table. If another table references it, remove that relationship first.'
        }
        confirmLabel={deleteTarget?.kind === 'database' ? 'Delete database' : `Delete ${deleteTarget?.kind}`}
      />
    </div>
  );
}
