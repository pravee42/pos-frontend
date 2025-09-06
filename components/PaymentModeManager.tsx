
import React, { useState } from 'react';
import { PaymentMethod } from '../types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/Table';
import { Input } from './ui/Input';
import { Button } from './ui/Button';
import { EditIcon, TrashIcon } from './icons/Icons';

interface PaymentModeManagerProps {
    paymentMethods: PaymentMethod[];
    onAdd: (name: string) => void;
    onUpdate: (pm: PaymentMethod) => void;
    onDelete: (id: string) => void;
}

export const PaymentModeManager: React.FC<PaymentModeManagerProps> = ({ paymentMethods, onAdd, onUpdate, onDelete }) => {
    const [newModeName, setNewModeName] = useState('');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editingName, setEditingName] = useState('');

    const handleAdd = () => {
        onAdd(newModeName);
        setNewModeName('');
    };

    const handleEditStart = (pm: PaymentMethod) => {
        setEditingId(pm.id);
        setEditingName(pm.name);
    };

    const handleEditCancel = () => {
        setEditingId(null);
        setEditingName('');
    };

    const handleEditSave = () => {
        if (editingId) {
            // FIX: Spread the original method's properties to include the `balance`, which was missing and causing a TypeScript error.
            const originalMethod = paymentMethods.find(pm => pm.id === editingId);
            if (originalMethod) {
                onUpdate({ ...originalMethod, name: editingName });
            }
            handleEditCancel();
        }
    };
    
    return (
        <Card>
            <CardHeader>
                <CardTitle>Manage Payment Modes</CardTitle>
                <CardDescription>Add, edit, or remove payment methods used across the application.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex items-center gap-2 mb-4">
                    <Input
                        placeholder="Enter new payment mode name"
                        value={newModeName}
                        onChange={(e) => setNewModeName(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                    />
                    <Button onClick={handleAdd}>Add Mode</Button>
                </div>
                
                <div className="border rounded-md">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Payment Mode Name</TableHead>
                                <TableHead className="text-right w-[120px]">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {paymentMethods.map(pm => (
                                <TableRow key={pm.id}>
                                    <TableCell>
                                        {editingId === pm.id ? (
                                            <Input
                                                value={editingName}
                                                onChange={(e) => setEditingName(e.target.value)}
                                                autoFocus
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') handleEditSave();
                                                    if (e.key === 'Escape') handleEditCancel();
                                                }}
                                            />
                                        ) : (
                                            pm.name
                                        )}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        {editingId === pm.id ? (
                                            <div className="flex justify-end items-center gap-2">
                                                <Button onClick={handleEditSave} size="default" className="h-8 px-2">Save</Button>
                                                <Button onClick={handleEditCancel} variant="ghost" size="default" className="h-8 px-2">Cancel</Button>
                                            </div>
                                        ) : (
                                            <div className="flex justify-end items-center gap-2">
                                                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEditStart(pm)}>
                                                    <EditIcon className="h-4 w-4" />
                                                </Button>
                                                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onDelete(pm.id)}>
                                                    <TrashIcon className="h-4 w-4 text-red-500" />
                                                </Button>
                                            </div>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    );
};
