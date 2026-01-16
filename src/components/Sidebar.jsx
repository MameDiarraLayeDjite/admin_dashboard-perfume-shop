import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ShoppingBag, Package, Users, LogOut, Sun, Moon } from 'lucide-react';
import { auth } from '../firebase';

const Sidebar = ({ user, theme, toggleTheme }) => {
    const navItems = [
        { name: 'Tableau de bord', path: '/', icon: LayoutDashboard },
        { name: 'Produits', path: '/perfumes', icon: Package },
        { name: 'Commandes', path: '/orders', icon: ShoppingBag },
        { name: 'Utilisateurs', path: '/users', icon: Users },
    ];

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <h1 className="title-gold">ODORA ADMIN</h1>
            </div>

            <nav className="nav-menu">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                    >
                        <item.icon size={20} />
                        <span>{item.name}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="sidebar-footer">
                <button className="theme-btn" onClick={toggleTheme}>
                    {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                    <span>{theme === 'dark' ? 'Mode Clair' : 'Mode Sombre'}</span>
                </button>

                {user && (
                    <button className="logout-btn" onClick={() => auth.signOut()}>
                        <LogOut size={20} />
                        <span>Déconnexion</span>
                    </button>
                )}
            </div>
        </aside>
    );
};

export default Sidebar;
