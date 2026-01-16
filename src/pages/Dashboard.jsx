import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, collectionGroup } from 'firebase/firestore';
import { db } from '../firebase';
import { ShoppingBag, Package, Users as UsersIcon, TrendingUp } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard = ({ theme }) => {
    const [stats, setStats] = useState({
        totalPerfumes: 0,
        totalOrders: 0,
        totalUsers: 0,
        revenue: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubPerfumes = onSnapshot(collection(db, 'perfumes'), (snapshot) => {
            setStats(prev => ({ ...prev, totalPerfumes: snapshot.size }));
        });

        const unsubUsers = onSnapshot(collection(db, 'users'), (snapshot) => {
            setStats(prev => ({ ...prev, totalUsers: snapshot.size }));
        });

        const unsubOrders = onSnapshot(collectionGroup(db, 'orders'), (snapshot) => {
            let totalRevenue = 0;
            snapshot.docs.forEach(doc => {
                totalRevenue += doc.data().totalAmount || 0;
            });
            setStats(prev => ({
                ...prev,
                totalOrders: snapshot.size,
                revenue: totalRevenue
            }));
            setLoading(false);
        });

        return () => {
            unsubPerfumes();
            unsubUsers();
            unsubOrders();
        };
    }, []);

    const chartData = [
        { name: 'Lun', sales: 4000 },
        { name: 'Mar', sales: 3000 },
        { name: 'Mer', sales: 2000 },
        { name: 'Jeu', sales: 2780 },
        { name: 'Ven', sales: 1890 },
        { name: 'Sam', sales: 2390 },
        { name: 'Dim', sales: 3490 },
    ];

    const isDark = theme === 'dark';

    return (
        <div className="page-container" style={{ animation: 'fadeIn 0.5s ease' }}>
            <header className="page-header">
                <div>
                    <h2 className="title-gold">Tableau de bord</h2>
                    <p className="text-muted">Aperçu général de votre boutique</p>
                </div>
            </header>

            <div className="stats-grid">
                <StatCard
                    label="Ventes totales"
                    value={`${stats.revenue.toLocaleString()} FCFA`}
                    change="+12.5%"
                    positive
                    icon={<TrendingUp size={24} />}
                />
                <StatCard
                    label="Commandes"
                    value={stats.totalOrders}
                    change="+8%"
                    positive
                    icon={<ShoppingBag size={24} />}
                />
                <StatCard
                    label="Produits"
                    value={stats.totalPerfumes}
                    change="+3"
                    positive
                    icon={<Package size={24} />}
                />
                <StatCard
                    label="Clients"
                    value={stats.totalUsers}
                    change="+24%"
                    positive
                    icon={<UsersIcon size={24} />}
                />
            </div>

            <div className="dashboard-grid">
                <div className="glass-card chart-container">
                    <div className="chart-header">
                        <h3>Ventes Hebdomadaires</h3>
                    </div>
                    <div className="chart-wrapper">
                        <ResponsiveContainer width="100%" height={300}>
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#D4AF37" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#333" : "#E0E0E0"} vertical={false} />
                                <XAxis dataKey="name" stroke={isDark ? "#666" : "#888"} fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke={isDark ? "#666" : "#888"} fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val / 1000}k`} />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: isDark ? '#1A1A1A' : '#FFFFFF',
                                        border: '1px solid ' + (isDark ? '#333' : '#F0F0F0'),
                                        borderRadius: '8px',
                                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                                    }}
                                    itemStyle={{ color: '#D4AF37' }}
                                />
                                <Area type="monotone" dataKey="sales" stroke="#D4AF37" fillOpacity={1} fill="url(#colorSales)" strokeWidth={3} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ label, value, change, positive, icon }) => (
    <div className="glass-card stat-card">
        <div className="stat-header">
            <div className="stat-icon-wrapper">{icon}</div>
            <span className={`stat-change ${positive ? 'positive' : 'negative'}`}>{change}</span>
        </div>
        <div className="stat-body">
            <span className="stat-value">{value}</span>
            <span className="stat-label">{label}</span>
        </div>
    </div>
);

export default Dashboard;
