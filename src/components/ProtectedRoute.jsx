import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import LoadingSkeleton from './LoadingSkeleton.jsx';

export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  
  // Show loading while auth state is being determined
  if (loading) {
    return <LoadingSkeleton />;
  }
  
  // Only redirect if not loading and no user
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  return <Outlet />;
}
