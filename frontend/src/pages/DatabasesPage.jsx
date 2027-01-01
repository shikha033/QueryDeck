import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Database, Plus, Search } from 'lucide-react';
import { schemaService } from '../services/schemaService';
import { getErrorMessage } from '../services/api';
import Button from '../components/Common/Button';
import Card from '../components/Common/Card';
import EmptyState from '../components/Common/EmptyState';
import ConfirmDialog from '../components/Common/ConfirmDialog';
import { Skeleton } from '../components/Common/Skeleton';
import DatabaseCard from '../components/Databases/DatabaseCard';
import NameDescriptionModal from '../components/Schema/NameDescriptionModal';

export default function DatabasesPage() {
  const [databases, setDatabases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState(null); // database being renamed
  const [deleting, setDeleting] = useState(null); // database pending deletion
  const [deleteLoading, setDeleteLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setDatabases(await schemaService.listDatabases());
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not load databases'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (payload) => {
    const created = await schemaService.createDatabase(payload);
    setDatabases((list) => [{ ...created }, ...list]);
    toast.success(`Database "${created.name}" created`);
  };

  const handleRename = async (payload) => {
    const updated = await schemaService.updateDatabase(editing.id, payload);
    setDatabases((list) => list.map((d) => (d.id === updated.id ? { ...d, ...updated } : d)));
    toast.success('Database renamed');
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await schemaService.deleteDatabase(deleting.id);
      setDatabases((list) => list.filter((d) => d.id !== deleting.id));
      toast.success(`Database "${deleting.name}" deleted`);
      setDeleting(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete database'));
    } finally {
      setDeleteLoading(false);
    }
  };

  const filtered = databases.filter((d) => d.name.toLowerCase().includes(query.trim().toLowerCase()));
  const totalTables = databases.reduce((sum, d) => sum + d.tableCount, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink dark:text-white">Databases</h1>
          <p className="mt-1 text-sm text-ink/60 dark:text-white/60">
            {loading
              ? 'Loading your workspaces…'
              : `${databases.length} ${databases.length === 1 ? 'database' : 'databases'} · ${totalTables} ${
                  totalTables === 1 ? 'table' : 'tables'
                } in total`}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          {databases.length > 0 && (
            <div className="flex h-10 items-center gap-2 rounded-xl border border-line bg-white px-3 text-ink/50 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15 dark:border-dark-border dark:bg-dark-card">
              <Search size={15} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter databases"
                aria-label="Filter databases"
                className="w-40 bg-transparent text-sm text-ink placeholder:text-ink/40 focus:outline-none dark:text-white"
              />
            </div>
          )}
          <Button onClick={() => setCreateOpen(true)}>
            <Plus size={16} /> New database
          </Button>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Card key={i} className="space-y-4 p-5">
              <Skeleton className="h-11 w-11 rounded-xl" />
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-1/2" />
            </Card>
          ))}
        </div>
      ) : databases.length === 0 ? (
        <Card>
          <EmptyState
            icon={Database}
            title="No databases yet"
            description="A database groups related tables together, like an e-commerce store or a student records system. Create your first one to start designing."
            actionLabel="Create your first database"
            onAction={() => setCreateOpen(true)}
          />
        </Card>
      ) : filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={Search}
            title="No matches"
            description={`Nothing matches "${query}". Try a different name.`}
            actionLabel="Clear filter"
            onAction={() => setQuery('')}
          />
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((database, index) => (
            <DatabaseCard
              key={database.id}
              database={database}
              index={index}
              onRename={() => setEditing(database)}
              onDelete={() => setDeleting(database)}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <NameDescriptionModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create database"
        description="Give your database a clear name. You can add tables right after."
        entityLabel="Database"
        submitLabel="Create database"
        onSubmit={handleCreate}
      />

      <NameDescriptionModal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Rename database"
        description="Renaming does not change the tables inside it."
        entityLabel="Database"
        initialName={editing?.name || ''}
        initialDescription={editing?.description || ''}
        submitLabel="Save changes"
        onSubmit={handleRename}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={deleteLoading}
        title={`Delete "${deleting?.name}"?`}
        message={`This permanently deletes the database and all ${deleting?.tableCount || 0} of its tables and columns. This cannot be undone.`}
        confirmLabel="Delete database"
      />
    </div>
  );
}
