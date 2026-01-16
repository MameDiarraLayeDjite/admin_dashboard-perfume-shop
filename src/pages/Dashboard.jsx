import React from 'react';

const Dashboard = () => {
    return (
        <div className="page-container">
            <header className="page-header">
                <h2 className="title-gold">Tableau de bord</h2>
            </header>

            <div className="stats-grid">
                <div className="glass-card stat-card">
                    <span className="stat-label">Ventes totales</span>
                    <span className="stat-value">2,450,000 FCFA</span>
                    <span className="stat-change positive">+12.5%</span>
                </div>
                <div className="glass-card stat-card">
                    <span className="stat-label">Commandes</span>
                    <span className="stat-value">128</span>
                    <span className="stat-change positive">+8%</span>
                </div>
                <div className="glass-card stat-card">
                    <span className="stat-label">Clients</span>
                    <span className="stat-value">856</span>
                    <span className="stat-change positive">+24%</span>
                </div>
                <div className="glass-card stat-card">
                    <span className="stat-label">Visites</span>
                    <span className="stat-value">15.2k</span>
                    <span className="stat-change negative">-2%</span>
                </div>
            </div>

            <div className="dashboard-grid">
                <div className="glass-card chart-container">
                    <h3>Aperçu des ventes</h3>
                    <div className="placeholder-chart">Graphique des ventes ici</div>
                </div>
                <div className="glass-card recent-orders">
                    <h3>Dernières commandes</h3>
                    <div className="placeholder-table">Tableau des commandes ici</div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
