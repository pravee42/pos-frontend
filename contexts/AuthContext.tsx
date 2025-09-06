// frontend/contexts/AuthContext.tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';
import api, { setAuthToken } from '../api'; // Import setAuthToken function

interface AuthContextType {
    user: User | null;
    login: (email: string, pass: string) => Promise<boolean>;
    logout: () => void;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const checkUser = async () => {
            try {
                const storedUser = localStorage.getItem('authUser');
                const storedToken = localStorage.getItem('authToken'); // Get the stored token
                if (storedUser && storedToken) {
                    const parsedUser: User = JSON.parse(storedUser);
                    setUser(parsedUser);
                    setAuthToken(storedToken); // Set the token in the API module
                }
            } catch (error) {
                console.error("Failed to parse auth user or token from storage", error);
                localStorage.removeItem('authUser');
                localStorage.removeItem('authToken'); // Clear token if parsing fails
            } finally {
                setIsLoading(false);
            }
        };
        checkUser();
    }, []);

    const login = async (email: string, pass: string): Promise<boolean> => {
        setIsLoading(true);
        try {
            const loggedInUser = await api.login(email, pass); // Use the new API login
            if (loggedInUser) {
                setUser(loggedInUser);
                localStorage.setItem('authUser', JSON.stringify(loggedInUser));
                // setAuthToken is already called within api.login on success
                return true;
            }
            return false;
        } catch (error) {
            console.error('Login failed in AuthContext:', error);
            return false;
        } finally {
            setIsLoading(false);
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('authUser');
        setAuthToken(null); // Clear the token from the API module
        // The redirect will be handled by the ProtectedRoute component
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};