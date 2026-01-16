import React, { useState, useEffect } from 'react';
import { collection, deleteDoc, doc, addDoc, updateDoc, onSnapshot } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../firebase';
import { Plus, Search, Edit2, Trash2, X, Save, Image as ImageIcon, Upload } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Perfumes = () => {
    const [perfumes, setPerfumes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPerfume, setEditingPerfume] = useState(null);

    // Image Upload State
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState('');
    const [uploading, setUploading] = useState(false);

    // Form state
    const [formData, setFormData] = useState({
        name: '',
        brand: '',
        price: '',
        description: '',
        imageUrl: '',
        category: 'Eau de Parfum',
        gender: 'Unisexe',
        size: 100,
        inStock: true,
        rating: 5.0,
        reviewCount: 0
    });

    useEffect(() => {
        const unsubscribe = onSnapshot(collection(db, 'perfumes'), (snapshot) => {
            const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setPerfumes(data);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm('Voulez-vous vraiment supprimer ce produit ?')) {
            try {
                await deleteDoc(doc(db, 'perfumes', id));
            } catch (error) {
                console.error("Error deleting perfume:", error);
            }
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            // Create a preview URL
            const previewUrl = URL.createObjectURL(file);
            setImagePreview(previewUrl);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setUploading(true);

        try {
            let finalImageUrl = formData.imageUrl;

            // Upload image if a new file is selected
            if (imageFile) {
                const storageRef = ref(storage, `perfumes/${Date.now()}_${imageFile.name}`);
                const snapshot = await uploadBytes(storageRef, imageFile);
                finalImageUrl = await getDownloadURL(snapshot.ref);
            } else if (!finalImageUrl) {
                // If no file and no existing URL, we can't proceed (unless we allow no image)
                alert("Veuillez sélectionner une image.");
                setUploading(false);
                return;
            }

            const data = {
                ...formData,
                imageUrl: finalImageUrl,
                price: Number(formData.price),
                size: Number(formData.size),
                rating: Number(formData.rating),
                reviewCount: Number(formData.reviewCount),
                images: [finalImageUrl] // Keep sync with array
            };

            if (editingPerfume) {
                await updateDoc(doc(db, 'perfumes', editingPerfume.id), data);
            } else {
                await addDoc(collection(db, 'perfumes'), data);
            }
            closeModal();
        } catch (error) {
            console.error("Error saving perfume:", error);
            alert("Erreur lors de la sauvegarde: " + error.message);
        } finally {
            setUploading(false);
        }
    };

    const openModal = (perfume = null) => {
        setImageFile(null);
        if (perfume) {
            setEditingPerfume(perfume);
            setImagePreview(perfume.imageUrl);
            setFormData({
                name: perfume.name,
                brand: perfume.brand,
                price: perfume.price,
                description: perfume.description,
                imageUrl: perfume.imageUrl,
                category: perfume.category,
                gender: perfume.gender,
                size: perfume.size,
                inStock: perfume.inStock,
                rating: perfume.rating,
                reviewCount: perfume.reviewCount
            });
        } else {
            setEditingPerfume(null);
            setImagePreview('');
            setFormData({
                name: '',
                brand: '',
                price: '',
                description: '',
                imageUrl: '',
                category: 'Eau de Parfum',
                gender: 'Unisexe',
                size: 100,
                inStock: true,
                rating: 5.0,
                reviewCount: 0
            });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingPerfume(null);
        setImageFile(null);
        setImagePreview('');
    };

    const filteredPerfumes = perfumes.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.brand.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="page-container">
            <header className="page-header">
                <div>
                    <h2 className="title-gold">Gestion des Produits</h2>
                    <p className="text-muted">{perfumes.length} parfums au total</p>
                </div>
                <button className="btn-primary" onClick={() => openModal()}>
                    <Plus size={20} />
                    Nouveau Produit
                </button>
            </header>

            <div className="glass-card table-card">
                <div className="table-actions">
                    <div className="search-bar">
                        <Search size={18} className="search-icon" />
                        <input
                            type="text"
                            placeholder="Rechercher par nom ou marque..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="table-wrapper">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Image</th>
                                <th>Nom & Marque</th>
                                <th>Catégorie</th>
                                <th>Prix</th>
                                <th>Stock</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="6" align="center"><div className="spinner" style={{ margin: '20px auto' }}></div></td></tr>
                            ) : filteredPerfumes.length === 0 ? (
                                <tr><td colSpan="6" align="center" style={{ padding: '40px' }} className="text-muted">Aucun parfum trouvé</td></tr>
                            ) : filteredPerfumes.map((perfume) => (
                                <tr key={perfume.id}>
                                    <td>
                                        <div className="table-img-container">
                                            <img src={perfume.imageUrl} alt={perfume.name} className="table-img" />
                                        </div>
                                    </td>
                                    <td>
                                        <div className="name-cell">
                                            <span className="perfume-name">{perfume.name}</span>
                                            <span className="perfume-brand">{perfume.brand}</span>
                                        </div>
                                    </td>
                                    <td><span className="badge category">{perfume.category}</span></td>
                                    <td className="price-cell">{perfume.price?.toLocaleString()} FCFA</td>
                                    <td>
                                        {perfume.inStock ?
                                            <span className="badge success">En stock</span> :
                                            <span className="badge error">Rupture</span>
                                        }
                                    </td>
                                    <td className="actions-cell">
                                        <button className="icon-btn edit" onClick={() => openModal(perfume)}><Edit2 size={16} /></button>
                                        <button className="icon-btn delete" onClick={() => handleDelete(perfume.id)}><Trash2 size={16} /></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal Integration */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="modal-overlay" onClick={closeModal}>
                        <motion.div
                            className="glass modal-content"
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="modal-header">
                                <h3>{editingPerfume ? 'Modifier le produit' : 'Ajouter un nouveau produit'}</h3>
                                <button className="icon-btn" onClick={closeModal}><X size={20} /></button>
                            </div>

                            <form onSubmit={handleSubmit} className="perfume-form">
                                <div className="form-grid">
                                    <div className="form-group full-width">
                                        <label>Image du produit</label>
                                        <div
                                            className="image-upload-area"
                                            onClick={() => document.getElementById('fileInput').click()}
                                        >
                                            {imagePreview ? (
                                                <div className="preview-container">
                                                    <img src={imagePreview} alt="Preview" className="image-preview" />
                                                    <div className="overlay">
                                                        <Edit2 size={24} />
                                                        <span>Changer l'image</span>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="upload-placeholder">
                                                    <Upload size={32} />
                                                    <span>Cliquez pour ajouter une image</span>
                                                </div>
                                            )}
                                            <input
                                                id="fileInput"
                                                type="file"
                                                accept="image/*"
                                                onChange={handleImageChange}
                                                style={{ display: 'none' }}
                                            />
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label>Nom du parfum</label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.name}
                                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Marque</label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.brand}
                                            onChange={e => setFormData({ ...formData, brand: e.target.value })}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Prix (FCFA)</label>
                                        <input
                                            type="number"
                                            required
                                            value={formData.price}
                                            onChange={e => setFormData({ ...formData, price: e.target.value })}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Taille (ml)</label>
                                        <input
                                            type="number"
                                            required
                                            value={formData.size}
                                            onChange={e => setFormData({ ...formData, size: e.target.value })}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Genre</label>
                                        <select
                                            value={formData.gender}
                                            onChange={e => setFormData({ ...formData, gender: e.target.value })}
                                        >
                                            <option>Femme</option>
                                            <option>Homme</option>
                                            <option>Unisexe</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Catégorie</label>
                                        <select
                                            value={formData.category}
                                            onChange={e => setFormData({ ...formData, category: e.target.value })}
                                        >
                                            <option>Eau de Parfum</option>
                                            <option>Eau de Toilette</option>
                                            <option>Extrait de Parfum</option>
                                            <option>Cologne</option>
                                        </select>
                                    </div>
                                    <div className="form-group full-width">
                                        <label>Description</label>
                                        <textarea
                                            rows="3"
                                            required
                                            value={formData.description}
                                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                                        ></textarea>
                                    </div>
                                    <div className="form-group checkbox-group">
                                        <label>
                                            <input
                                                type="checkbox"
                                                checked={formData.inStock}
                                                onChange={e => setFormData({ ...formData, inStock: e.target.checked })}
                                            />
                                            En stock
                                        </label>
                                    </div>
                                </div>

                                <div className="modal-footer">
                                    <button type="button" className="icon-btn" onClick={closeModal}>Annuler</button>
                                    <button type="submit" className="btn-primary" disabled={uploading}>
                                        {uploading ? (
                                            <>
                                                <div className="spinner" style={{ width: 18, height: 18, borderwidth: 2 }}></div>
                                                Téléchargement...
                                            </>
                                        ) : (
                                            <>
                                                <Save size={18} />
                                                {editingPerfume ? 'Enregistrer' : 'Ajouter'}
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Perfumes;
