import React, { useState, useEffect } from 'react';
import { collection, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';
import { Plus, Search, Edit2, Trash2 } from 'lucide-react';

const Perfumes = () => {
    const [perfumes, setPerfumes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPerfumes();
    }, []);

    const fetchPerfumes = async () => {
        try {
            const querySnapshot = await getDocs(collection(db, 'perfumes'));
            const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setPerfumes(data);
        } catch (error) {
            console.error("Error fetching perfumes: ", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-container">
            <header className="page-header">
                <h2 className="title-gold">Gestion des Produits</h2>
                <button className="btn-primary">
                    <Plus size={20} />
                    Nouveau Produit
                </button>
            </header>

            <div className="glass-card table-card">
                <div className="table-actions">
                    <div className="search-bar">
                        <Search size={18} className="search-icon" />
                        <input type="text" placeholder="Rechercher un produit..." />
                    </div>
                </div>

                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Image</th>
                            <th>Nom</th>
                            <th>Marque</th>
                            <th>Prix</th>
                            <th>Stock</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="6" align="center">Chargement...</td></tr>
                        ) : perfumes.map((perfume) => (
                            <tr key={perfume.id}>
                                <td><img src={perfume.imageUrl} alt={perfume.name} className="table-img" /></td>
                                <td>{perfume.name}</td>
                                <td>{perfume.brand}</td>
                                <td>{perfume.price.toLocaleString()} FCFA</td>
                                <td>{perfume.inStock ? <span className="badge success">En stock</span> : <span className="badge error">Rupture</span>}</td>
                                <td className="actions-cell">
                                    <button className="icon-btn edit"><Edit2 size={16} /></button>
                                    <button className="icon-btn delete"><Trash2 size={16} /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Perfumes;
