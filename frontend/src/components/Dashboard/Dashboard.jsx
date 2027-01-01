import { useCallback, useEffect, useState } from 'react';
import { Code2, Database, FolderOpen, Heart, Table2, Bookmark } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuth from '../../hooks/useAuth';
import { schemaService } from '../../services/schemaService';
import { libraryService } from '../../services/libraryService';
import { getErrorMessage } from '../../services/api';
import WelcomeHero from './WelcomeHero';
import StatCard from './StatCard';
import QuickActions from './QuickActions';
import ActivityTimeline from './ActivityTimeline';
import Card from '../Common/Card';
import EmptyState from '../Common/EmptyState';
import QueryList from '../Library/QueryList';
import { Skeleton } from '../Common/Skeleton';
import { relativeTime } from '../../utils/format';

// Every number and list on the dashboard comes from the API
export default function Dashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [recentQueries, setRecentQueries] = useState([]);
  const [activity, setActivity] = useState([]);
  const [databases, setDatabases] = useState([]);
  const [collections, setCollections] = useState([]);

  const load = useCallback(async () => {
    try {
      const [dbs, queries, favorites, cols, history] = await Promise.all([
        schemaService.listDatabases(),
        libraryService.listQueries(),
        libraryService.listFavorites(),
        libraryService.listCollections(),
        libraryService.listHistory({ limit: 5 }),
      ]);
      const tableCount = dbs.reduce((sum, d) => sum + d.tableCount, 0);
      setDatabases(dbs);
      setCollections(cols);
      setStats({
        databases: dbs.length,
        tables: tableCount,
        queries: queries.length,
        favorites: favorites.queries.length,
        collections: cols.length,
      });
      setRecentQueries(queries.slice(0, 5));
      setActivity(
        history.map((h) => ({
          id: h.id,
          type: 'query',
          text: 'Generated',
          target: h.label || `${h.queryType} query`,
          time: relativeTime(h.createdAt),
        }))
      );
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not load your dashboard'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const cards = [
    { key: 'databases', title: 'Databases', icon: Database, label: 'Your workspaces' },
    { key: 'tables', title: 'Tables', icon: Table2, label: 'Across all databases' },
    { key: 'queries', title: 'Saved queries', icon: Code2, label: 'Ready to reuse' },
    { key: 'favorites', title: 'Favorite queries', icon: Heart, label: 'Starred for quick access' },
    { key: 'collections', title: 'Collections', icon: FolderOpen, label: 'Folders for queries' },
  ];

  return (
    <div className="space-y-6">
      <WelcomeHero name={user?.name} />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {loading || !stats
          ? cards.map((c) => <Skeleton key={c.key} className="h-[140px] rounded-2xl" />)
          : cards.map((c, i) => (
              <div key={c.key} className="animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
                <StatCard title={c.title} icon={c.icon} value={stats[c.key]} label={c.label} />
              </div>
            ))}
      </section>

      <QuickActions />

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <div className="xl:col-span-2">
          <ActivityTimeline activities={activity} loading={loading} />
        </div>
        <div className="space-y-4 xl:col-span-3">
          <h2 className="font-semibold text-ink dark:text-white">Recent queries</h2>
          {loading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-24 w-full rounded-2xl" />
              ))}
            </div>
          ) : recentQueries.length === 0 ? (
            <Card>
              <EmptyState
                icon={Bookmark}
                title="No saved queries yet"
                description="Build a query and save it. Your most recent queries appear here."
                actionLabel="Open SQL builder"
                actionTo="/builder"
              />
            </Card>
          ) : (
            <QueryList queries={recentQueries} databases={databases} collections={collections} onChanged={load} />
          )}
        </div>
      </section>
    </div>
  );
}
