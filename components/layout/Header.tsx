
import React from 'react';
import { Button } from '../ui/Button';
import { LogOutIcon, MenuIcon } from '../icons/Icons';
import { useAuth } from '../../contexts/AuthContext';

interface HeaderProps {
  title: string;
  onMenuClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ title, onMenuClick }) => {
  const { user, logout } = useAuth();

  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-background px-4 md:px-6 sticky top-0 z-30">
        <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="md:hidden" onClick={onMenuClick}>
                <MenuIcon className="h-6 w-6" />
                <span className="sr-only">Toggle sidebar</span>
            </Button>
            <h1 className="text-2xl font-semibold">{title}</h1>
        </div>
      <div className="flex items-center gap-4">
        {user && (
            <div className="flex items-center gap-2">
                <img src={user.avatarUrl} alt="User Avatar" className="h-10 w-10 rounded-full" />
                <div>
                    <p className="text-sm font-medium">{user.name}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                </div>
            </div>
        )}
        <Button variant="ghost" size="icon" onClick={logout} title="Logout">
            <LogOutIcon className="h-5 w-5" />
        </Button>
      </div>
    </header>
  );
};