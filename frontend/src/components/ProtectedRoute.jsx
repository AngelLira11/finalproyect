import { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const ProtectedRoute = () => {
    const { user } = useContext(AuthContext);

    // Si el usuario no está logueado, lo redirige al login de inmediato
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // Si está logueado, le da luz verde para renderizar los componentes hijos
    return <Outlet />;
};

export default ProtectedRoute;