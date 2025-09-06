import { users } from './state';
import { User, UserRole } from '../types';

export const getUsers = async (): Promise<User[]> => Promise.resolve(users.map(({ password, ...user }) => user));

export const login = async (email: string, password_provided: string): Promise<User | null> => {
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password_provided);
    if (user) {
        const { password, ...userWithoutPassword } = user;
        return Promise.resolve(userWithoutPassword);
    }
    return Promise.resolve(null);
};

export const addUser = async (user: Omit<User, 'id'>): Promise<User> => {
    const newUser: User = { 
        ...user, 
        id: `user-${Date.now()}`,
        avatarUrl: `https://picsum.photos/seed/${Date.now()}/40/40`,
    };
    users.push(newUser);
    const { password, ...userWithoutPassword } = newUser;
    return Promise.resolve(userWithoutPassword);
};

export const updateUser = async (user: User): Promise<User> => {
    const index = users.findIndex(u => u.id === user.id);
    if (index !== -1) {
        const existingUser = users[index];
        // Only update password if a new one is provided and is not empty
        const newPassword = user.password && user.password.length > 0 ? user.password : existingUser.password;
        users[index] = { ...existingUser, ...user, password: newPassword };
        
        const { password, ...userWithoutPassword } = users[index];
        return Promise.resolve(userWithoutPassword);
    }
    throw new Error("User not found");
};

export const deleteUser = async (id: string): Promise<void> => {
    const index = users.findIndex(u => u.id === id);
    if (index !== -1) {
        users.splice(index, 1);
        return Promise.resolve();
    }
    throw new Error("User not found");
};

export const deleteManyUsers = async (ids: string[]): Promise<void> => {
    ids.forEach(id => {
        const index = users.findIndex(c => c.id === id);
        if (index !== -1) {
            users.splice(index, 1);
        }
    });
    return Promise.resolve();
};