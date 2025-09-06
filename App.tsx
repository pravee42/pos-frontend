
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import Dashboard from './pages/Dashboard';
import Sales from './pages/Sales';
import Purchases from './pages/Purchases';
import Services from './pages/Services';
import Inventory from './pages/Inventory';
import Customers from './pages/Customers';
import Suppliers from './pages/Suppliers';
import Payments from './pages/Payments';
import Reports from './pages/Reports';
import Expenses from './pages/Expenses';
import GeneralLedger from './pages/GeneralLedger';
import Login from './pages/Login';
import Users from './pages/Users';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { UserRole } from './types';

const pageTitles: { [key: string]: string } = {
    '/': 'Dashboard',
    '/sales': 'Sales',
    '/purchases': 'Purchases',
    '/services': 'Services',
    '/inventory': 'Inventory',
    '/customers': 'Customers',
    '/suppliers': 'Suppliers',
    '/payments': 'Payments',
    '/expenses': 'Expenses',
    '/reports': 'Reports',
    '/general-ledger': 'General Ledger',
    '/users': 'User Management',
};

const ProtectedRoute: React.FC<{ children: React.ReactElement, adminOnly?: boolean }> = ({ children, adminOnly = false }) => {
    const { user, isLoading } = useAuth();

    if (isLoading) {
        return <div className="flex items-center justify-center h-screen"><div>Loading...</div></div>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }
    
    if (adminOnly && user.role !== UserRole.Admin) {
        return <Navigate to="/" replace />;
    }

    return children;
};

const MainLayout: React.FC = () => {
    const [isSidebarOpen, setSidebarOpen] = useState(false);
    const location = useLocation();
    const [title, setTitle] = useState('Dashboard');

    useEffect(() => {
        setTitle(pageTitles[location.pathname] || 'Dashboard');
    }, [location]);
    
    const toggleSidebar = () => setSidebarOpen(!isSidebarOpen);

    return (
        <div className="min-h-screen flex">
            <Sidebar isOpen={isSidebarOpen} />
             <div 
                className={`fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden transition-opacity ${isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={toggleSidebar}
            ></div>
            <div className="flex flex-col w-full md:pl-64">
                <Header title={title} onMenuClick={toggleSidebar}/>
                <main className="flex-1 bg-muted/20">
                    <Routes>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/sales" element={<Sales />} />
                        <Route path="/purchases" element={<Purchases />} />
                        <Route path="/services" element={<Services />} />
                        <Route path="/inventory" element={<Inventory />} />
                        <Route path="/customers" element={<Customers />} />
                        <Route path="/suppliers" element={<Suppliers />} />
                        <Route path="/payments" element={<Payments />} />
                        <Route path="/expenses" element={<Expenses />} />
                        <Route path="/reports" element={<Reports />} />
                        <Route path="/general-ledger" element={<GeneralLedger />} />
                        <Route path="/users" element={<ProtectedRoute adminOnly={true}><Users /></ProtectedRoute>} />
                        <Route path="*" element={<Navigate to="/" />} />
                    </Routes>
                </main>
            </div>
        </div>
    );
}

const AppRoutes: React.FC = () => {
    const { user, isLoading } = useAuth();
    if (isLoading) {
        return <div className="flex items-center justify-center h-screen"><div>Loading...</div></div>;
    }
    return (
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/*" element={<ProtectedRoute><MainLayout /></ProtectedRoute>} />
        </Routes>
    )
}

const App: React.FC = () => (
    <Router>
        <AuthProvider>
            <AppRoutes />
        </AuthProvider>
    </Router>
);

export default App;