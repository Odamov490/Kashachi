import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { I18nProvider } from './i18n/index.jsx';
import { AppProvider, useApp } from './contexts/AppContext.jsx';
import { ToastContainer } from './components/ui/index.jsx';
import HomePage from './pages/HomePage.jsx';
import { SearchPage, AuthPage, DashboardPage, AdminPage, StoresPage, SubscriptionPage, ProfilePage } from './pages/OtherPages.jsx';

function ProtectedRoute({ children, requireStoreOwner, requireAdmin }) {
  const { user, userProfile } = useApp();
  if (!user) return <Navigate to="/auth" replace />;
  if (requireAdmin && userProfile?.role !== 'admin') return <Navigate to="/" replace />;
  if (requireStoreOwner && !['store_owner','admin'].includes(userProfile?.role)) return <Navigate to="/" replace />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/"             element={<HomePage />} />
      <Route path="/search"       element={<SearchPage />} />
      <Route path="/products"     element={<SearchPage />} />
      <Route path="/stores"       element={<StoresPage />} />
      <Route path="/subscription" element={<SubscriptionPage />} />
      <Route path="/auth"         element={<AuthPage />} />
      <Route path="/profile"      element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
      <Route path="/favorites"    element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
      <Route path="/dashboard"    element={<ProtectedRoute requireStoreOwner><DashboardPage /></ProtectedRoute>} />
      <Route path="/admin"        element={<ProtectedRoute requireAdmin><AdminPage /></ProtectedRoute>} />
      <Route path="*"             element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <I18nProvider>
        <AppProvider>
          <AppRoutes />
          <ToastContainer />
        </AppProvider>
      </I18nProvider>
    </BrowserRouter>
  );
}
