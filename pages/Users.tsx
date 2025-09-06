import React, { useState, useMemo, useEffect } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { User, UserRole } from '../types';
import { Drawer } from '../components/ui/Drawer';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { Select } from '../components/ui/Select';
import { ArrowUpDownIcon, EditIcon, TrashIcon } from '../components/icons/Icons';
import api from '../api';
import { Dialog } from '../components/ui/Dialog';
import { Checkbox } from '../components/ui/Checkbox';
import { Badge } from '../components/ui/Badge';

type SortConfig = {
    key: keyof User;
    direction: 'ascending' | 'descending';
} | null;

interface UserFormProps {
    onSave: (user: Omit<User, 'id' | 'avatarUrl'>) => void;
    onCancel: () => void;
    initialData: User | null;
}

const UserForm: React.FC<UserFormProps> = ({ onSave, onCancel, initialData }) => {
    const [formData, setFormData] = useState({
        name: '', email: '', password: '', role: UserRole.Sales
    });

    useEffect(() => {
        if (initialData) {
            setFormData({
                name: initialData.name,
                email: initialData.email,
                password: '', // Password is not sent from API, so it's empty for edits
                role: initialData.role,
            });
        }
    }, [initialData]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = () => {
        onSave({
            ...(initialData || {}),
            ...formData,
        });
    };

    return (
        <div className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" name="name" value={formData.name} onChange={handleChange} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" name="password" type="password" placeholder={initialData ? "Leave blank to keep unchanged" : "Required"} value={formData.password} onChange={handleChange} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <Select id="role" name="role" value={formData.role} onChange={handleChange}>
                    {Object.values(UserRole).map(role => (
                        <option key={role} value={role}>{role}</option>
                    ))}
                </Select>
            </div>
            <div className="flex justify-end gap-2 pt-4 border-t">
                <Button variant="ghost" onClick={onCancel}>Cancel</Button>
                <Button onClick={handleSubmit}>Save User</Button>
            </div>
        </div>
    );
};

const Users: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [isDrawerOpen, setDrawerOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState<SortConfig>(null);
    const [isConfirmOpen, setConfirmOpen] = useState(false);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [itemToDelete, setItemToDelete] = useState<'single' | 'bulk' | null>(null);
    const [singleDeleteId, setSingleDeleteId] = useState<string | null>(null);

    const fetchData = async () => setUsers(await api.getUsers());

    useEffect(() => {
        fetchData();
    }, []);

    const sortedAndFilteredUsers = useMemo(() => {
        let sortableItems = [...users];
        if (sortConfig !== null) {
            sortableItems.sort((a, b) => {
                if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'ascending' ? -1 : 1;
                if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'ascending' ? 1 : -1;
                return 0;
            });
        }
        return sortableItems.filter(u =>
            u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            u.role.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [users, searchTerm, sortConfig]);

    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSelectedIds(e.target.checked ? sortedAndFilteredUsers.map(u => u.id) : []);
    };
    const handleSelectOne = (id: string) => {
        setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    };

    const handleAddNew = () => {
        setEditingUser(null);
        setDrawerOpen(true);
    };
    const handleEdit = (user: User) => {
        setEditingUser(user);
        setDrawerOpen(true);
    };

    const handleDelete = (id: string) => {
        setSingleDeleteId(id);
        setItemToDelete('single');
        setConfirmOpen(true);
    };
    const handleBulkDelete = () => {
        setItemToDelete('bulk');
        setConfirmOpen(true);
    };

    const confirmDelete = async () => {
        if (itemToDelete === 'single' && singleDeleteId) await api.deleteUser(singleDeleteId);
        else if (itemToDelete === 'bulk') {
            await api.deleteManyUsers(selectedIds);
            setSelectedIds([]);
        }
        fetchData();
        setConfirmOpen(false);
        setItemToDelete(null);
        setSingleDeleteId(null);
    };

    const handleSaveUser = async (userData: Omit<User, 'id' | 'avatarUrl'>) => {
        if (editingUser) await api.updateUser({ ...editingUser, ...userData });
        else await api.addUser(userData as any);
        fetchData();
        setDrawerOpen(false);
        setEditingUser(null);
    };

    const requestSort = (key: keyof User) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig?.key === key && sortConfig.direction === 'ascending') direction = 'descending';
        setSortConfig({ key, direction });
    };

    const SortableHeader: React.FC<{ sortKey: keyof User, children: React.ReactNode }> = ({ sortKey, children }) => (
        <TableHead className="cursor-pointer" onClick={() => requestSort(sortKey)}>
            <div className="flex items-center gap-2">{children}{sortConfig?.key === sortKey && <ArrowUpDownIcon className="h-4 w-4" />}</div>
        </TableHead>
    );

    return (
        <div className="p-4 md:p-8 pt-6">
            <Card>
                <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div>
                        <CardTitle>User Management</CardTitle>
                        <CardDescription>Add, edit, or remove user accounts.</CardDescription>
                    </div>
                    <div className="flex items-center gap-2 w-full md:w-auto">
                        {selectedIds.length > 0 ? (
                            <><span className="text-sm text-muted-foreground">{selectedIds.length} selected</span>
                            <Button variant="secondary" onClick={handleBulkDelete}>Delete Selected</Button></>
                        ) : (
                            <><Input placeholder="Search users..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full md:w-64" />
                            <Button onClick={handleAddNew} className="flex-shrink-0">Add New User</Button></>
                        )}
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-12">
                                    <Checkbox indeterminate={selectedIds.length > 0 && selectedIds.length < sortedAndFilteredUsers.length} checked={selectedIds.length === sortedAndFilteredUsers.length && sortedAndFilteredUsers.length > 0} onChange={handleSelectAll} />
                                </TableHead>
                                <SortableHeader sortKey="name">Name</SortableHeader>
                                <SortableHeader sortKey="email">Email</SortableHeader>
                                <SortableHeader sortKey="role">Role</SortableHeader>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sortedAndFilteredUsers.map((user) => (
                                <TableRow key={user.id} data-state={selectedIds.includes(user.id) ? 'selected' : ''}>
                                    <TableCell><Checkbox checked={selectedIds.includes(user.id)} onChange={() => handleSelectOne(user.id)} /></TableCell>
                                    <TableCell className="font-medium">{user.name}</TableCell>
                                    <TableCell>{user.email}</TableCell>
                                    <TableCell><Badge>{user.role}</Badge></TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => handleEdit(user)}><EditIcon className="h-4 w-4" /></Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleDelete(user.id)}><TrashIcon className="h-4 w-4 text-red-500" /></Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Drawer isOpen={isDrawerOpen} onClose={() => setDrawerOpen(false)} title={editingUser ? 'Edit User' : 'Add New User'} description="Fill in the details for the user account.">
                <UserForm onSave={handleSaveUser} onCancel={() => setDrawerOpen(false)} initialData={editingUser} />
            </Drawer>
            <Dialog isOpen={isConfirmOpen} onClose={() => setConfirmOpen(false)} onConfirm={confirmDelete} title="Confirm Deletion">
                <p>{itemToDelete === 'bulk' ? `Are you sure you want to delete the ${selectedIds.length} selected users?` : 'Are you sure you want to delete this user?'} This action cannot be undone.</p>
            </Dialog>
        </div>
    );
};

export default Users;
