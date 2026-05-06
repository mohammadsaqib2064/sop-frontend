import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Departments from './pages/Departments.jsx';
import SOPList from './pages/SOPList.jsx';
import SOPDetail from './pages/SOPDetail.jsx';
import CreateSOP from './pages/CreateSOP.jsx';
import EditSOP from './pages/EditSOP.jsx';
import UserManagement from './pages/UserManagement.jsx';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { isWorkerRole } from './utils/permissions.js';

function AppRoutes() {
  const { user } = useAuth();
  const isWorker = isWorkerRole(user?.role);

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          {/* Employees go to /sops, others go to /dashboard */}
          <Route index element={<Navigate to={isWorker ? "/sops" : "/dashboard"} replace />} />
          {isWorker ? (
            <>
              <Route path="/sops" element={<SOPList />} />
              <Route path="/sops/:id" element={<SOPDetail />} />
            </>
          ) : (
            <>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/departments" element={<Departments />} />
              <Route path="/sops" element={<SOPList />} />
              <Route path="/sops/:id" element={<SOPDetail />} />
              <Route path="/sops/create" element={<CreateSOP />} />
              <Route path="/sops/:id/edit" element={<EditSOP />} />
              <Route path="/users" element={<UserManagement />} />
            </>
          )}
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <AppRoutes />
      </ToastProvider>
    </AuthProvider>
  );
}

