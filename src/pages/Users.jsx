import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';
import { Search, Trash2, Mail, User as UserIcon } from 'lucide-react';

const Users = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const unsubscribe = onSnapshot(collection(db, 'users'), (snapshot) => {
            const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setUsers(data);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm('Attention: Supprimer un utilisateur est irréversible. Êtes-vous sûr ?')) {
            try {
                await deleteDoc(doc(db, 'users', id));
            } catch (error) {
                console.error("Error deleting user:", error);
            }
        }
    };

    const filteredUsers = users.filter(user =>
        (user.name?.toLowerCase().includes(searchTerm.toLowerCase()) || '') ||
        (user.email?.toLowerCase().includes(searchTerm.toLowerCase()) || '')
    );

    return (
        <div className="page-container">
            <header className="page-header">
                <div>
                    <h2 className="title-gold">Gestion des Utilisateurs</h2>
                    <p className="text-muted">{users.length} clients inscrits</p>
                </div>
            </header>

            <div className="glass-card table-card">
                <div className="table-actions">
                    <div className="search-bar">
                        <Search size={18} className="search-icon" />
                        <input
                            type="text"
                            placeholder="Rechercher par nom ou email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="table-wrapper">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Utilisateur</th>
                                <th>Email</th>
                                <th>ID</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="4" align="center"><div className="spinner" style={{ margin: '20px auto' }}></div></td></tr>
                            ) : filteredUsers.length === 0 ? (
                                <tr><td colSpan="4" align="center" style={{ padding: '40px' }} className="text-muted">Aucun utilisateur trouvé</td></tr>
                            ) : filteredUsers.map((user) => (
                                <tr key={user.id}>
                                    <td>
                                        <div className="active-user-cell" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div className="user-avatar" style={{
                                                width: '32px', height: '32px',
                                                background: 'rgba(212,175,55,0.1)',
                                                borderRadius: '50%',
                                                display: 'flex', justifyContent: 'center', alignItems: 'center',
                                                color: 'var(--primary)'
                                            }}>
                                                <UserIcon size={16} />
                                            </div>
                                            <span className="user-name" style={{ fontWeight: '500' }}>{user.name || 'Sans Nom'}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)' }}>
                                            <Mail size={14} />
                                            {user.email}
                                        </div>
                                    </td>
                                    <td className="text-mono" style={{ fontSize: '0.8rem' }}>{user.id}</td>
                                    <td className="actions-cell">
                                        <button className="icon-btn delete" onClick={() => handleDelete(user.id)}>
                                            <Trash2 size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Users;
