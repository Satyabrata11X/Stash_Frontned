import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { PWAProvider } from './context/PWAContext';
import { ProtectedRoute, PublicOnlyRoute } from './routes/RouteGuards';
import { AppLayout } from './components/layout/AppLayout';

import { LandingPage } from './pages/public/LandingPage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { SnippetsListPage } from './pages/snippets/SnippetsListPage';
import { SnippetFormPage } from './pages/snippets/SnippetFormPage';
import { SnippetDetailPage } from './pages/snippets/SnippetDetailPage';
import { CategoriesPage } from './pages/categories/CategoriesPage';
import { TagsPage } from './pages/tags/TagsPage';
import { FavoritesPage } from './pages/favorites/FavoritesPage';
import { SearchPage } from './pages/search/SearchPage';
import { SharedWithMePage } from './pages/sharing/SharedWithMePage';
import { SharedByMePage } from './pages/sharing/SharedByMePage';
import { SettingsPage } from './pages/settings/SettingsPage';

export default function App() {
  return (
    <PWAProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public landing page */}
              <Route path="/" element={<LandingPage />} />

              {/* Guest-only auth pages */}
              <Route element={<PublicOnlyRoute />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
              </Route>

              {/* Protected authenticated workspace */}
              <Route element={<ProtectedRoute />}>
                <Route element={<AppLayout />}>
                  <Route path="/dashboard" element={<DashboardPage />} />

                  <Route path="/snippets" element={<SnippetsListPage />} />
                  <Route
                    path="/snippets/new"
                    element={<SnippetFormPage mode="create" />}
                  />
                  <Route path="/snippets/:id" element={<SnippetDetailPage />} />
                  <Route
                    path="/snippets/:id/edit"
                    element={<SnippetFormPage mode="edit" />}
                  />

                  <Route path="/categories" element={<CategoriesPage />} />
                  <Route path="/tags" element={<TagsPage />} />
                  <Route path="/favorites" element={<FavoritesPage />} />
                  <Route path="/search" element={<SearchPage />} />

                  <Route path="/shared/received" element={<SharedWithMePage />} />
                  <Route path="/shared/sent" element={<SharedByMePage />} />
                  <Route
                    path="/shared/snippets/:id"
                    element={<SnippetDetailPage isShared />}
                  />
                  <Route
                    path="/shared/snippets/:id/edit"
                    element={<SnippetFormPage mode="edit" isShared />}
                  />

                  <Route path="/settings" element={<SettingsPage />} />
                </Route>
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </PWAProvider>
  );
}
