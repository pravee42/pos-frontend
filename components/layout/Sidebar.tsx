
import React from 'react';
import { NavLink } from 'react-router-dom';
import { HomeIcon, ShoppingCartIcon, PackageIcon, WrenchIcon, UsersIcon, BarChartIcon, MotorcycleIcon, TruckIcon, CreditCardIcon, ReceiptIcon, BookOpenIcon } from '../icons/Icons';
import { useAuth } from '../../contexts/AuthContext';
import { UserRole } from '../../types';

interface SidebarProps {
    isOpen: boolean;
}

const navItems = [
    { to: '/', icon: HomeIcon, label: 'Dashboard' },
    { to: '/sales', icon: ShoppingCartIcon, label: 'Sales' },
    { to: '/purchases', icon: PackageIcon, label: 'Purchases' },
    { to: '/services', icon: WrenchIcon, label: 'Services' },
    { to: '/inventory', icon: PackageIcon, label: 'Inventory' },
    { to: '/customers', icon: UsersIcon, label: 'Customers' },
    { to: '/suppliers', icon: TruckIcon, label: 'Suppliers' },
    { to: '/payments', icon: CreditCardIcon, label: 'Payments' },
    { to: '/expenses', icon: ReceiptIcon, label: 'Expenses' },
    { to: '/reports', icon: BarChartIcon, label: 'Reports' },
    { to: '/general-ledger', icon: BookOpenIcon, label: 'General Ledger' },
];

export const Sidebar: React.FC<SidebarProps> = ({ isOpen }) => {
    const { user } = useAuth();
    const navLinkClasses = "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary";
    const activeLinkClasses = "bg-muted text-primary";

  return (
    <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-background border-r border-border transition-transform duration-300 ease-in-out md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="flex h-full max-h-screen flex-col gap-2">
        <div className="flex h-16 items-center border-b px-6">
          <NavLink to="/" className="flex items-center gap-2 font-semibold text-lg">
            <MotorcycleIcon className="h-6 w-6" />
            <span>Abipravi ERP</span>
          </NavLink>
        </div>
        <div className="flex-1 overflow-auto py-2">
          <nav className="grid items-start px-4 text-sm font-medium">
            {navItems.map(item => (
                <NavLink 
                    key={item.to} 
                    to={item.to} 
                    end
                    className={({ isActive }) => `${navLinkClasses} ${isActive ? activeLinkClasses : ''}`}
                >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                </NavLink>
            ))}
            {user?.role === UserRole.Admin && (
                 <NavLink 
                    to="/users"
                    end
                    className={({ isActive }) => `${navLinkClasses} ${isActive ? activeLinkClasses : ''}`}
                >
                    <UsersIcon className="h-4 w-4" />
                    Users
                </NavLink>
            )}
          </nav>
        </div>
      </div>
    </aside>
  );
};