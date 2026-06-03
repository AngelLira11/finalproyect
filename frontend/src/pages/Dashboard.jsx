import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import API from '../api/api';
import toast from 'react-hot-toast';

const Dashboard = () => {
    const { user, logoutUser } = useContext(AuthContext);
    const [books, setBooks] = useState([]);
    
    // Estado global de carga (Punto 8 de la Rúbrica)
    const [loading, setLoading] = useState(false);
    
    // Estados para el formulario de registro (Alta)
    const [title, setTitle] = useState('');
    const [author, setAuthor] = useState(''); 
    const [pages, setPages] = useState('');    
    const [image, setImage] = useState(null);

    // Estados para el Modal de Edición (Modificar)
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingBookId, setEditingBookId] = useState(null);
    const [editTitle, setEditTitle] = useState(''); 
    const [editAuthor, setEditAuthor] = useState('');
    const [editPages, setEditPages] = useState('');
    const [editImage, setEditImage] = useState(null);

    // 🌟 NUEVOS ESTADOS: Búsqueda, Paginación y Modo Oscuro
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const booksPerPage = 5; // Cantidad de libros por página

    const [darkMode, setDarkMode] = useState(() => {
        // Persiste la preferencia del tema en el navegador
        return localStorage.getItem('theme') === 'dark';
    });

    useEffect(() => {
        if (darkMode) {
            localStorage.setItem('theme', 'dark');
        } else {
            localStorage.setItem('theme', 'light');
        }
    }, [darkMode]);

    // 1. Cargar los libros del alumno (READ)
    const fetchBooks = async () => {
        if (!user) return; 
        try {
            const res = await API.get('/media');
            setBooks(res.data.media || []);
        } catch (error) {
            console.error("Error al cargar la colección:", error);
        }
    };

    useEffect(() => {
        if (user) {
            fetchBooks();
        }
    }, [user]);

    // Regresar a la página 1 automáticamente cuando el usuario busque algo
    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery]);

    // 2. Guardar un nuevo libro (CREATE)
    const handleSubmittingBook = async (e) => {
        e.preventDefault();
    
        setLoading(true);
        const loadingToast = toast.loading('Subiendo libro y portada...');

        const formData = new FormData();
        formData.append('title', title);
        formData.append('description', author);
        formData.append('pages', pages);
        formData.append('image', image); 

        try {
            const res = await API.post('/media', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (res.data.success) {
                toast.success('¡Libro añadido con éxito!');
                setTitle('');
                setAuthor('');
                setPages('');
                setImage(null);
                document.getElementById('fileInput').value = ''; 
                await fetchBooks(); 
            }
        } catch (error) {
            console.error("Error al crear:", error);
            toast.error(error.response?.data?.message || 'Error al subir el libro');
        } finally {
            toast.dismiss(loadingToast);
            setLoading(false);
        }
    };

    // 3. Abrir modal y cargar datos a editar
    const openEditModal = (book) => {
        setEditingBookId(book._id);
        setEditTitle(book.title);
        setEditAuthor(book.description || '');
        setEditPages(book.pages || '');
        setEditImage(null); 
        setIsEditModalOpen(true);
    };

    // 4. Enviar Cambios de Edición (UPDATE)
    const handleUpdateBook = async (e) => {
        e.preventDefault();
        
        setLoading(true); 
        const loadingToast = toast.loading('Actualizando bitácora...');

        const formData = new FormData();
        formData.append('title', editTitle);
        formData.append('description', editAuthor);
        formData.append('pages', editPages);
        if (editImage) {
            formData.append('image', editImage);
        }

        try {
            await API.put(`/media/${editingBookId}`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            toast.success('¡Libro modificado con éxito!');
            setIsEditModalOpen(false); 
            fetchBooks(); 
        } catch (error) {
            console.error("Error al actualizar:", error);
            toast.error(error.response?.data?.message || 'No se pudo actualizar el libro');
        } finally {
            toast.dismiss(loadingToast);
            setLoading(false); 
        }
    };

    // 5. Eliminar un libro (DELETE)
    const handleDeleteBook = async (id) => {
        if (!window.confirm('¿Seguro que deseas eliminar este libro de tu colección?')) return;
        try {
            await API.delete(`/media/${id}`);
            toast.success('Libro eliminado de la bitácora');
            fetchBooks();
        } catch (error) {
            toast.error('No se pudo eliminar el recurso');
        }
    };

    // 🔍 LÓGICA DE FILTRADO Y PAGINACIÓN
    const filteredBooks = books.filter((book) => {
        const matchesTitle = book.title?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesAuthor = book.description?.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesTitle || matchesAuthor;
    });

    const indexOfLastBook = currentPage * booksPerPage;
    const indexOfFirstBook = indexOfLastBook - booksPerPage;
    const currentBooks = filteredBooks.slice(indexOfFirstBook, indexOfLastBook);
    const totalPages = Math.ceil(filteredBooks.length / booksPerPage);

    // 🎨 PALETA DE COLORES DINÁMICA (MÉTODO COMPONENT-LEVEL PARA EVITAR CAMBIOS CSS EXTERNOS)
    const themeColors = {
        background: darkMode ? '#0f172a' : '#f1f5f9',
        cardBg: darkMode ? '#1e293b' : '#ffffff',
        textMain: darkMode ? '#f8fafc' : '#1e293b',
        textSub: darkMode ? '#94a3b8' : '#475569',
        inputBg: darkMode ? '#334155' : '#ffffff',
        inputBorder: darkMode ? '#475569' : '#cbd5e1',
        tableHeaderBg: darkMode ? '#334155' : '#f8fafc',
        tableRowBorder: darkMode ? '#334155' : '#edf2f7',
    };

    return (
        <div style={{ background: themeColors.background, minHeight: '100vh', transition: 'all 0.3s ease', padding: '20px' }}>
            <div style={{ fontFamily: 'Arial, sans-serif', maxWidth: '1100px', margin: '0 auto' }}>
                
                {/* Encabezado */}
                <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `2px solid ${themeColors.tableRowBorder}`, paddingBottom: '15px', marginBottom: '30px', flexWrap: 'wrap', gap: '15px' }}>
                    <div style={{ flex: 1 }}>
                        <h1 style={{ margin: 0, color: themeColors.textMain, fontSize: '26px', transition: 'color 0.3s' }}>Bitácora de Lecturas Académicas</h1>
                        <p style={{ margin: '5px 0 0 0', color: themeColors.textSub }}>Bienvenido, <strong style={{ color: '#6366f1' }}>{user?.name || 'Estudiante'}</strong> | Panel de Control</p>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        {/* Botón de Modo Oscuro */}
                        <button 
                            onClick={() => setDarkMode(!darkMode)} 
                            style={{ background: darkMode ? '#e2e8f0' : '#334155', color: darkMode ? '#0f172a' : '#ffffff', border: 'none', padding: '10px 15px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '5px' }}
                        >
                            {darkMode ? '☀️ Modo Claro' : '🌙 Modo Oscuro'}
                        </button>
                        <button onClick={logoutUser} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '10px 18px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px' }}>
                            Cerrar Sesión
                        </button>
                    </div>
                </header>

                <div style={{ display: 'grid', gridTemplateColumns: books.length === 0 ? "1fr" : "1fr 2fr", gap: '30px' }}>
                    
                    {/* FORMULARIO DE ALTA */}
                    <div style={{ background: themeColors.cardBg, padding: '25px', borderRadius: '12px', border: `1px solid ${themeColors.inputBorder}`, height: 'fit-content', transition: 'background-color 0.3s, border 0.3s' }}>
                        <h3 style={{ margin: '0 0 20px 0', color: themeColors.textMain, borderBottom: `1px solid ${themeColors.inputBorder}`, paddingBottom: '10px' }}> Registrar Nuevo Libro</h3>
                        <form onSubmit={handleSubmittingBook}>
                            <div style={{ marginBottom: '15px' }}>
                                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '14px', color: themeColors.textSub }}>Título del Libro:</label>
                                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: `1px solid ${themeColors.inputBorder}`, background: themeColors.inputBg, color: themeColors.textMain, boxSizing: 'border-box' }} required />
                            </div>
                            <div style={{ marginBottom: '15px' }}>
                                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '14px', color: themeColors.textSub }}>Autor:</label>
                                <input type="text" value={author} onChange={(e) => setAuthor(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: `1px solid ${themeColors.inputBorder}`, background: themeColors.inputBg, color: themeColors.textMain, boxSizing: 'border-box' }} required />
                            </div>
                            <div style={{ marginBottom: '15px' }}>
                                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '14px', color: themeColors.textSub }}>Número de Páginas:</label>
                                <input type="number" value={pages} onChange={(e) => setPages(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: `1px solid ${themeColors.inputBorder}`, background: themeColors.inputBg, color: themeColors.textMain, boxSizing: 'border-box' }} min="1" required />
                            </div>
                            <div style={{ marginBottom: '25px' }}>
                                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '14px', color: themeColors.textSub }}>Portada: </label>
                                <input id="fileInput" type="file" accept="image/*" onChange={(e) => setImage(e.target.files[0])} style={{ width: '100%', fontSize: '14px', color: themeColors.textMain }} required />
                            </div>
                            <button 
                                type="submit" 
                                disabled={loading}
                                style={{ 
                                    width: '100%', 
                                    background: loading ? '#94a3b8' : '#4f46e5', 
                                    color: 'white', 
                                    border: 'none', 
                                    padding: '12px', 
                                    borderRadius: '6px', 
                                    fontWeight: 'bold', 
                                    fontSize: '15px', 
                                    cursor: loading ? 'not-allowed' : 'pointer' 
                                }}
                            >
                                {loading ? 'Subiendo...' : 'Añadir a la Colección'}
                            </button>
                        </form>
                    </div>

                    {/* SECCIÓN DERECHA: BUSCADOR + TABLA DE LIBROS */}
                    {books.length > 0 && (
                        <div style={{ background: themeColors.cardBg, padding: '20px', borderRadius: '12px', border: `1px solid ${themeColors.tableRowBorder}`, transition: 'background-color 0.3s' }}>
                            
                            {/* Barra Superior de la Tabla con Contador y Filtro */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '15px' }}>
                                <h3 style={{ margin: 0, color: themeColors.textMain }}> Mis Libros Leídos ({filteredBooks.length})</h3>
                                
                                {/* Input de Filtro de Búsqueda */}
                                <input 
                                    type="text" 
                                    placeholder="🔍 Buscar por título o autor..." 
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    style={{ padding: '8px 14px', borderRadius: '8px', border: `1px solid ${themeColors.inputBorder}`, background: themeColors.inputBg, color: themeColors.textMain, width: '250px', fontSize: '14px', boxSizing: 'border-box' }}
                                />
                            </div>
                            
                            {filteredBooks.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '40px', border: `2px dashed ${themeColors.inputBorder}`, borderRadius: '12px', color: themeColors.textSub }}>
                                    <p style={{ margin: 0, fontSize: '16px' }}>Ningún libro coincide con tu búsqueda.</p>
                                </div>
                            ) : (
                                <>
                                    <div style={{ overflowX: 'auto' }}>
                                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                            <thead>
                                                <tr style={{ background: themeColors.tableHeaderBg, borderBottom: `2px solid ${themeColors.tableRowBorder}` }}>
                                                    <th style={{ padding: '12px', color: themeColors.textSub }}>Portada</th>
                                                    <th style={{ padding: '12px', color: themeColors.textSub }}>Título</th>
                                                    <th style={{ padding: '12px', color: themeColors.textSub }}>Autor</th>
                                                    <th style={{ padding: '12px', color: themeColors.textSub }}>Páginas</th>
                                                    <th style={{ padding: '12px', color: themeColors.textSub, textAlign: 'center' }}>Acciones</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {currentBooks.map((book) => (
                                                    <tr key={book._id} style={{ borderBottom: `1px solid ${themeColors.tableRowBorder}` }}>
                                                        <td style={{ padding: '12px' }}>
                                                            <img 
                                                                src={book.url} 
                                                                alt={book.title} 
                                                                style={{ 
                                                                    width: '55px', 
                                                                    height: '75px', 
                                                                    objectFit: 'cover', 
                                                                    borderRadius: '6px', 
                                                                    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                                                                    border: `1px solid ${themeColors.inputBorder}`,
                                                                    background: '#f1f5f9'
                                                                }} 
                                                                onError={(e) => { 
                                                                    e.target.onerror = null; 
                                                                    e.target.src = 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=100&auto=format&fit=crop&q=60'; 
                                                                }}
                                                            />
                                                        </td>
                                                        <td style={{ padding: '12px', fontWeight: '600', color: themeColors.textMain }}>{book.title}</td>
                                                        <td style={{ padding: '12px', color: themeColors.textSub }}>{book.description || 'Desconocido'}</td>
                                                        <td style={{ padding: '12px', color: themeColors.textSub, fontWeight: '500' }}>{book.pages ? `${book.pages} págs.` : 'N/A'}</td>
                                                        <td style={{ padding: '12px', textAlign: 'center' }}>
                                                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                                                                <button onClick={() => openEditModal(book)} style={{ background: '#e0e7ff', color: '#4f46e5', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}>
                                                                    Editar
                                                                </button>
                                                                <button onClick={() => handleDeleteBook(book._id)} style={{ background: '#fef2f2', color: '#ef4444', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}>
                                                                    Eliminar
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>

                                    {/* 📄 CONTROLES DE PAGINACIÓN */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px', paddingBlock: '10px' }}>
                                        <button 
                                            disabled={currentPage === 1}
                                            onClick={() => setCurrentPage(prev => prev - 1)}
                                            style={{ background: themeColors.tableHeaderBg, color: themeColors.textMain, border: `1px solid ${themeColors.inputBorder}`, padding: '6px 12px', borderRadius: '6px', cursor: currentPage === 1 ? 'not-allowed' : 'pointer', fontWeight: '600', opacity: currentPage === 1 ? 0.5 : 1, fontSize: '13px' }}
                                        >
                                            Anterior
                                        </button>
                                        <span style={{ color: themeColors.textMain, fontSize: '14px', fontWeight: '500' }}>
                                            Página {currentPage} de {totalPages || 1}
                                        </span>
                                        <button 
                                            disabled={currentPage === totalPages || totalPages === 0}
                                            onClick={() => setCurrentPage(prev => prev + 1)}
                                            style={{ background: themeColors.tableHeaderBg, color: themeColors.textMain, border: `1px solid ${themeColors.inputBorder}`, padding: '6px 12px', borderRadius: '6px', cursor: (currentPage === totalPages || totalPages === 0) ? 'not-allowed' : 'pointer', fontWeight: '600', opacity: (currentPage === totalPages || totalPages === 0) ? 0.5 : 1, fontSize: '13px' }}
                                        >
                                            Siguiente
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </div>

                {/* ALTA EN CASO DE ESTAR VACÍO (MANTIENE TU ESTILO DESIGNADO ORIGINAL) */}
                {books.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '40px', border: `2px dashed ${themeColors.inputBorder}`, borderRadius: '12px', color: themeColors.textSub, marginTop: '30px', background: themeColors.cardBg }}>
                        <p style={{ margin: 0, fontSize: '16px' }}>Aún no has registrado ningún libro en tu bitácora.</p>
                    </div>
                )}
            </div>

            {/* MODAL DE EDICIÓN FLOTANTE CON GLASSMORPHISM (ADAPTADO AL TEMA) */}
            {isEditModalOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
                    <div style={{ background: themeColors.cardBg, padding: '30px', borderRadius: '12px', width: '450px', boxShadow: '0 4px 20px rgba(0,0,0,0.25)', border: `1px solid ${themeColors.inputBorder}`, boxSizing: 'border-box', transition: 'background-color 0.3s' }}>
                        <h3 style={{ margin: '0 0 20px 0', color: themeColors.textMain, borderBottom: `1px solid ${themeColors.inputBorder}`, paddingBottom: '10px' }}>✏️ Editar Libro</h3>
                        <form onSubmit={handleUpdateBook}>
                            <div style={{ marginBottom: '15px' }}>
                                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '14px', color: themeColors.textSub }}>Título:</label>
                                <input type="text" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: `1px solid ${themeColors.inputBorder}`, background: themeColors.inputBg, color: themeColors.textMain, boxSizing: 'border-box' }} required />
                            </div>
                            <div style={{ marginBottom: '15px' }}>
                                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '14px', color: themeColors.textSub }}>Autor:</label>
                                <input type="text" value={editAuthor} onChange={(e) => setEditAuthor(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: `1px solid ${themeColors.inputBorder}`, background: themeColors.inputBg, color: themeColors.textMain, boxSizing: 'border-box' }} required />
                            </div>
                            <div style={{ marginBottom: '15px' }}>
                                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '14px', color: themeColors.textSub }}>Número de Páginas:</label>
                                <input type="number" value={editPages} onChange={(e) => setEditPages(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: `1px solid ${themeColors.inputBorder}`, background: themeColors.inputBg, color: themeColors.textMain, boxSizing: 'border-box' }} min="1" required />
                            </div>
                            <div style={{ marginBottom: '25px' }}>
                                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '14px', color: themeColors.textSub }}>Nueva Portada (Opcional):</label>
                                <input type="file" accept="image/*" onChange={(e) => setEditImage(e.target.files[0])} style={{ width: '100%', fontSize: '14px', color: themeColors.textMain }} />
                            </div>
                            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                                <button type="button" disabled={loading} onClick={() => setIsEditModalOpen(false)} style={{ background: themeColors.tableHeaderBg, color: themeColors.textMain, border: `1px solid ${themeColors.inputBorder}`, padding: '10px 15px', borderRadius: '6px', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: 'bold' }}>
                                    Cancelar
                                </button>
                                <button type="submit" disabled={loading} style={{ background: loading ? '#94a3b8' : '#4f46e5', color: 'white', border: 'none', padding: '10px 15px', borderRadius: '6px', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: 'bold' }}>
                                    {loading ? 'Guardando...' : 'Guardar Cambios'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;