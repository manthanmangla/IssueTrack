import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Alert } from './Alert';

interface ProtectedRouteProps {
  children: React.ReactElement;
  roles?: Array<'USER' | 'ADMIN'>;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, roles }) => {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (roles && user && !roles.includes(user.role)) {
    return (
      <div className="mx-auto max-w-2xl p-6">
        <Alert
          type="error"
          message="You do not have permission to access this page. Please contact an administrator."
        />
      </div>
    );
  }

  return children;
};


