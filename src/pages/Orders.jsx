import React, { useState, useEffect } from 'react';
import { collectionGroup, onSnapshot, query, orderBy, updateDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';
import { ShoppingBag, Clock, CheckCircle, Truck, XCircle, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);

    useEffect(() => {
        // Note: collectionGroup requires an index if ordered. 
        // If it fails (console error), firebase usually provides a link to create it.
        // For now, let's try with orderBy.
        const q = query(collectionGroup(db, 'orders'), orderBy('date', 'desc'));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const data = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                orderPath: doc.ref.path // Securely capture the path
            }));
            setOrders(data);
            setLoading(false);
        }, (error) => {
            console.error("Collection Group query failed (likely missing index):", error);
            // Fallback without orderBy
            onSnapshot(collectionGroup(db, 'orders'), (snapshot) => {
                const data = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data(),
                    orderPath: doc.ref.path
                }));
                setOrders(data);
                setLoading(false);
            });
        });

        return () => unsubscribe();
    }, []);

    const getStatusBadge = (status) => {
        switch (status?.toLowerCase()) {
            case 'en attente': return <span className="badge warning">En attente</span>;
            case 'confirmé': return <span className="badge info">Confirmé</span>;
            case 'expédié': return <span className="badge success">Expédié</span>;
            case 'annulé': return <span className="badge error">Annulé</span>;
            default: return <span className="badge">{status}</span>;
        }
    };

    const updateOrderStatus = async (order, newStatus) => {
        try {
            if (!order.orderPath) {
                console.error("No path for order", order);
                return;
            }
            await updateDoc(doc(db, order.orderPath), {
                status: newStatus
            });
        } catch (error) {
            console.error("Error updating order status:", error);
            alert("Erreur: " + error.message);
        }
    };

    return (
        <div className="page-container">
            <header className="page-header">
                <div>
                    <h2 className="title-gold">Gestion des Commandes</h2>
                    <p className="text-muted">{orders.length} commandes enregistrées</p>
                </div>
            </header>

            <div className="glass-card table-card">
                <div className="table-wrapper">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>ID Commande</th>
                                <th>Date</th>
                                <th>Client</th>
                                <th>Total</th>
                                <th>Statut</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="6" align="center"><div className="spinner" style={{ margin: '20px auto' }}></div></td></tr>
                            ) : orders.length === 0 ? (
                                <tr><td colSpan="6" align="center" style={{ padding: '40px' }} className="text-muted">Aucune commande trouvée</td></tr>
                            ) : orders.map((order) => (
                                <tr key={order.id}>
                                    <td className="text-mono">#{order.id.slice(-6).toUpperCase()}</td>
                                    <td>{order.date ? new Date(order.date).toLocaleDateString() : '-'}</td>
                                    <td>{order.userName || 'Client'}</td>
                                    <td className="price-cell">{order.totalAmount?.toLocaleString()} FCFA</td>
                                    <td>{getStatusBadge(order.status)}</td>
                                    <td className="actions-cell">
                                        <button className="icon-btn edit" onClick={() => setSelectedOrder(order)}>
                                            <Eye size={16} />
                                        </button>
                                        <select
                                            className="status-select"
                                            value={order.status}
                                            onChange={(e) => updateOrderStatus(order, e.target.value)}
                                        >
                                            <option value="En attente">En attente</option>
                                            <option value="Confirmé">Confirmé</option>
                                            <option value="Expédié">Expédié</option>
                                            <option value="Annulé">Annulé</option>
                                        </select>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Order Detail Modal */}
            <AnimatePresence>
                {selectedOrder && (
                    <div className="modal-overlay" onClick={() => setSelectedOrder(null)}>
                        <motion.div
                            className="glass modal-content order-modal"
                            onClick={e => e.stopPropagation()}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <div className="modal-header">
                                <h3>Détails de la Commande</h3>
                                <button className="icon-btn" onClick={() => setSelectedOrder(null)}><XCircle size={20} /></button>
                            </div>

                            <div className="order-details-grid">
                                <div className="detail-section">
                                    <h4>Informations Client</h4>
                                    <p><strong>Nom:</strong> {selectedOrder.userName}</p>
                                    <p><strong>Email:</strong> {selectedOrder.userEmail}</p>
                                </div>
                                <div className="detail-section">
                                    <h4>Adresse de Livraison</h4>
                                    <p>{selectedOrder.shippingAddress?.street}</p>
                                    <p>{selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.zipCode}</p>
                                    <p>{selectedOrder.shippingAddress?.country}</p>
                                </div>
                            </div>

                            <div className="order-items-list">
                                <h4>Articles</h4>
                                {selectedOrder.items?.map((item, idx) => (
                                    <div key={idx} className="order-item-row">
                                        <span>{item.perfumeName} x{item.quantity}</span>
                                        <span>{(item.price * item.quantity).toLocaleString()} FCFA</span>
                                    </div>
                                ))}
                                <div className="order-total-row">
                                    <span>Total</span>
                                    <span className="total-val">{selectedOrder.totalAmount?.toLocaleString()} FCFA</span>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Orders;
