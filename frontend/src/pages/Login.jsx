import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { loginUser } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        const loadingToast = toast.loading('Verificando credenciales...');
        
        const result = await loginUser(email, password);
        
        toast.dismiss(loadingToast);
        if (result.success) {
            toast.success('¡Bienvenido de vuelta al club de lectura!');
            navigate('/dashboard');
        } else {
            toast.error(result.message || 'Error al iniciar sesión');
        }
    };

    return (
        <div style={{ padding: '40px', maxWidth: '400px', margin: '80px auto', border: '1px solid #ddd', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', fontFamily: 'Arial, sans-serif' }}>
            <h2 style={{ textAlign: 'center', color: '#333', marginBottom: '5px' }}> Bitácora Literaria</h2>
            <p style={{ textAlign: 'center', color: '#666', fontSize: '14px', marginTop: '0', marginBottom: '25px' }}>Control de Libros Leídos</p>
            
            <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>Correo Electrónico:</label>
                    <input 
                        type="email" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        style={{ width: '100%', padding: '10px', boxSizing: 'border-box', borderRadius: '6px', border: '1px solid #ccc' }} 
                        placeholder="tu_correo@itl.edu.mx"
                        required 
                    />
                </div>
                <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>Contraseña:</label>
                    <input 
                        type="password" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        style={{ width: '100%', padding: '10px', boxSizing: 'border-box', borderRadius: '6px', border: '1px solid #ccc' }} 
                        placeholder="••••••••"
                        required 
                    />
                </div>
                <button type="submit" style={{ width: '100%', padding: '12px', background: '#4f46e5', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '16px' }}>
                    Ingresar al Sistema
                </button>
            </form>
            
            <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: '#555' }}>
                ¿No tienes cuenta? <Link to="/register" style={{ color: '#4f46e5', textDecoration: 'none', fontWeight: 'bold' }}>Regístrate aquí</Link>
            </p>
        </div>
    );
};

export default Login;