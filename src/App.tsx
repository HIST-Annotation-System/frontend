import { lazy, Suspense, type ReactElement } from 'react';
import { BrowserRouter, Route, Routes, Navigate } from 'react-router';
import AppLayout from './components/layout/AppLayout';
import Spinner from './components/ui/Spinner';
import HotspotUploadProvider from './context/HotspotUploadProvider';
import QueryProvider from './context/QueryProvider';
import ThemeProvider from './context/ThemeProvider';
import UploadProvider from './context/UploadProvider';
import NotFound from './pages/NotFound';
import SlidesPage from './pages/SlidesPage';
import HotspotsPage from './pages/HotspotsPage';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/useAuth';
import LoginPage from './pages/auth/LoginPage';
import FirstLoginPage from './pages/auth/FirstLoginPage';
import AdminLayout from './pages/admin/AdminLayout';
import UsersPage from './pages/admin/UsersPage';
import CellTypesPage from './pages/admin/CellTypesPage';
import TagsPage from './pages/admin/TagsPage';
import ProfilePage from './pages/auth/ProfilePage';
import StatsPage from './pages/admin/StatsPage';
import OrganizationsPage from './pages/admin/OrganizationsPage';
import AgreementPage from './pages/admin/AgreementPage';
import PriorityWeightsPage from './pages/admin/PriorityWeightsPage';
import type { Role } from './types/user';

const SlideViewerPage = lazy(() => import('./pages/SlideViewerPage'));
const HotspotViewerPage = lazy(() => import('./pages/HotspotViewerPage'));

const MANAGERS: Role[] = ['ADMIN', 'ORG_ADMIN'];
const SYSTEM_ADMIN: Role[] = ['ADMIN'];

function RequireAuth({ children, roles }: { children: ReactElement; roles?: Role[] }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <Spinner label="Ładowanie sesji…" />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.is_first_login) {
    return <Navigate to="/setup" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function RequireGuest({ children }: { children: ReactElement }) {
  const { user, isLoading } = useAuth();

  if (isLoading) return <Spinner label="Ładowanie sesji…" />;
  if (user) return <Navigate to="/" replace />;

  return children;
}

function RequireFirstLogin({ children }: { children: ReactElement }) {
  const { user, isLoading } = useAuth();

  if (isLoading) return <Spinner label="Ładowanie sesji…" />;
  if (!user) return <Navigate to="/login" replace />;
  if (!user.is_first_login) return <Navigate to="/" replace />;

  return children;
}

function App() {
  return (
    <ThemeProvider>
      <QueryProvider>
        <AuthProvider>
          {/* Above the router: an upload keeps running (and stays visible) across page navigations. */}
          <UploadProvider>
            <HotspotUploadProvider>
              {/* No startTransition (v7's default): filters are checkboxes bound to the URL, and a deferred URL update
                  makes React put a just-clicked checkbox back until the transition commits. */}
              <BrowserRouter useTransitions={false}>
                <Routes>
                  <Route path="/login" element={<RequireGuest><LoginPage /></RequireGuest>} />
                  <Route path="/setup" element={<RequireFirstLogin><FirstLoginPage /></RequireFirstLogin>} />

                  <Route element={<RequireAuth><AppLayout /></RequireAuth>}>
                    <Route path="/" element={<SlidesPage />} />
                    <Route
                      path="/slides/:slideId"
                      element={
                        <Suspense fallback={<Spinner label="Wczytywanie przeglądarki…" />}>
                          <SlideViewerPage />
                        </Suspense>
                      }
                    />
                    <Route path="/hotspots" element={<HotspotsPage />} />
                    <Route
                      path="/hotspots/:hotspotId"
                      element={
                        <Suspense fallback={<Spinner label="Wczytywanie przeglądarki…" />}>
                          <HotspotViewerPage />
                        </Suspense>
                      }
                    />
                    <Route path="/profile" element={<ProfilePage />} />
                    <Route path="/admin" element={<RequireAuth roles={MANAGERS}><AdminLayout /></RequireAuth>}>
                      <Route index element={<Navigate to="users" replace />} />
                      <Route path="users" element={<UsersPage />} />
                      <Route path="agreement" element={<AgreementPage />} />
                      {/* An organization's admin sees their organization's statistics and manages its own tags. */}
                      <Route path="stats" element={<StatsPage />} />
                      <Route path="tags" element={<TagsPage />} />
                      {/* Shared by every organization, so managed by the system admin only. */}
                      <Route
                        path="organizations"
                        element={<RequireAuth roles={SYSTEM_ADMIN}><OrganizationsPage /></RequireAuth>}
                      />
                      <Route path="cell-types" element={<RequireAuth roles={SYSTEM_ADMIN}><CellTypesPage /></RequireAuth>} />
                      <Route
                        path="priority-weights"
                        element={<RequireAuth roles={SYSTEM_ADMIN}><PriorityWeightsPage /></RequireAuth>}
                      />
                    </Route>
                    <Route path="*" element={<NotFound />} />
                  </Route>
                </Routes>
              </BrowserRouter>
            </HotspotUploadProvider>
          </UploadProvider>
        </AuthProvider>
      </QueryProvider>
    </ThemeProvider>
  );
}

export default App;
