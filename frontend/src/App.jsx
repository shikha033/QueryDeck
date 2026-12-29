import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Settings } from 'lucide-react';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import ErrorBoundary from './components/Common/ErrorBoundary';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import MainLayout from './components/Layout/MainLayout';
import { PageLoader } from './components/Common/Skeleton';

// Pages load on demand so the first screen opens quickly
const Login = lazy(() => import('./components/Auth/Login'));
const Signup = lazy(() => import('./components/Auth/Signup'));
const ForgotPassword = lazy(() => import('./components/Auth/ForgotPassword'));
const ResetPassword = lazy(() => import('./components/Auth/ResetPassword'));
const Dashboard = lazy(() => import('./components/Dashboard/Dashboard'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const ComingSoonPage = lazy(() => import('./pages/ComingSoonPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const DatabasesPage = lazy(() => import('./pages/DatabasesPage'));
const DatabaseDetailPage = lazy(() => import('./pages/DatabaseDetailPage'));
const SqlBuilderPage = lazy(() => import('./pages/SqlBuilderPage'));
const PlaygroundPage = lazy(() => import('./pages/PlaygroundPage'));
const SavedQueriesPage = lazy(() => import('./pages/SavedQueriesPage'));
const HistoryPage = lazy(() => import('./pages/HistoryPage'));
const CollectionsPage = lazy(() => import('./pages/CollectionsPage'));
const TemplatesPage = lazy(() => import('./pages/TemplatesPage'));
const FavoritesPage = lazy(() => import('./pages/FavoritesPage'));

const toastOptions = {
  duration: 3500,
  className:
    '!bg-white !text-ink dark:!bg-dark-card dark:!text-white !shadow-soft !rounded-xl !text-sm !border !border-line dark:!border-dark-border',
  success: { iconTheme: { primary: '#659287', secondary: '#ffffff' } },
  error: { duration: 5000 },
};

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <BrowserRouter>
          <AuthProvider>
            <Toaster position="top-right" toastOptions={toastOptions} />
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password/:token" element={<ResetPassword />} />

                <Route
                  element={
                    <ProtectedRoute>
                      <MainLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/databases" element={<DatabasesPage />} />
                  <Route path="/databases/:databaseId" element={<DatabaseDetailPage />} />
                  <Route path="/builder" element={<SqlBuilderPage />} />
                  <Route path="/playground" element={<PlaygroundPage />} />
                  <Route path="/queries" element={<SavedQueriesPage />} />
                  <Route path="/history" element={<HistoryPage />} />
                  <Route path="/collections" element={<CollectionsPage />} />
                  <Route path="/templates" element={<TemplatesPage />} />
                  <Route path="/favorites" element={<FavoritesPage />} />
                  <Route
                    path="/settings"
                    element={
                      <ComingSoonPage
                        icon={Settings}
                        title="Settings"
                        description="Theme, notifications, data export and account deletion."
                      />
                    }
                  />
                </Route>

                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </AuthProvider>
        </BrowserRouter>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
