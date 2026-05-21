import { Navigate, Outlet } from 'react-router-dom';
import { useContext } from 'react';
import { UserContext } from './UserContext';

export const ProtectedRoute = () => {
    const userContext = useContext(UserContext);

    if (!userContext?.user) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
};
