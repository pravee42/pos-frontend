import React, { useState, useMemo, useEffect } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Supplier, Purchase, Payment } from '../types';
import { Drawer } from '../components/ui/Drawer';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { ArrowUpDownIcon, BookOpenIcon, EditIcon, TrashIcon } from '../components/icons/Icons';
import api from '../api';
import { Dialog } from '../components/ui/Dialog';
import { Checkbox } from '../components/ui/Checkbox';

type SortConfig = {
    key: keyof Supplier;
    direction: 'ascending' | 'descending';
} | null;

const LedgerView: React.FC<{ supplier: Supplier; purchases: Purchase[]; payments: Payment[] }> = ({ supplier, purchases, payments }) => {
    const transactions = useMemo(() => {
        const supplierPurchases = purchases.filter(p => p.supplierId === supplier.id).map(p => ({
            date: p.date,
            particulars: `Purchase - ${p.items.length} item(s)`,
            refId: p.id,
            debit: 0,
            credit: p.grandTotal
        }));

        const supplierPayments = payments.filter(p => p.type === 'Supplier' && p.partyName === supplier.name).map(p => ({
            date: p.date,
            particulars: `Payment Made (${p.mode})`,
            refId: p.reference || p.id,
            debit: p.amount,
            credit: 0
        }));

        return [...supplierPurchases, ...supplierPayments].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    }, [supplier, purchases, payments]);

    let runningBalance = supplier.openingBalance || 0;

    return (
        <div className="space-y-4">
            <div className="p-4 bg-secondary rounded-lg space-y-2">
                <div>
                    <p className="text-sm text-muted-foreground">Address</p>
                    <p>{supplier.address}</p>
                </div>
                <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p>{supplier.email}</p>
                </div>
                <div className="flex gap-4">
                    <div>
                        <p className="text-sm text-muted-foreground">GSTIN</p>
                        <p>{supplier.gstin}</p>
                    </div>
                     <div>
                        <p className="text-sm text-muted-foreground">PAN</p>
                        <p>{supplier.pan}</p>
                    </div>
                </div>
             </div>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Particulars</TableHead>
                        <TableHead className="text-right">Debit</TableHead>
                        <TableHead className="text-right">Credit</TableHead>
                        <TableHead className="text-right">Balance</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    <TableRow>
                        {/* FIX: Add content to empty TableCell to satisfy required children prop. */}
                        <TableCell>{'\u00A0'}</TableCell>
                        <TableCell className="font-medium">Opening Balance</TableCell>
                        {/* FIX: Add content to empty TableCell to satisfy required children prop. */}
                        <TableCell>{'\u00A0'}</TableCell>
                        {/* FIX: Add content to empty TableCell to satisfy required children prop. */}
                        <TableCell>{'\u00A0'}</TableCell>
                        <TableCell className="text-right font-medium">₹{runningBalance.toLocaleString()}</TableCell>
                    </TableRow>
                    {transactions.map((tx, index) => {
                        runningBalance += tx.credit - tx.debit; // Credit increases balance for supplier
                        return (
                            <TableRow key={`${tx.refId}-${index}`}>
                                <TableCell>{tx.date}</TableCell>
                                <TableCell>{tx.particulars} <span className="text-xs text-muted-foreground">({tx.refId})</span></TableCell>
                                <TableCell className="text-right">{tx.debit > 0 ? `₹${tx.debit.toLocaleString()}` : '-'}</TableCell>
                                <TableCell className="text-right">{tx.credit > 0 ? `₹${tx.credit.toLocaleString()}` : '-'}</TableCell>
                                <TableCell className="text-right">₹{runningBalance.toLocaleString()}</TableCell>
                            </TableRow>
                        )
                    })}
                    <TableRow className="font-bold bg-muted/50">
                        <TableCell colSpan={4} className="text-right">Closing Balance</TableCell>
                        <TableCell className="text-right">₹{supplier.balance.toLocaleString()}</TableCell>
                    </TableRow>
                </TableBody>
            </Table>
        </div>
    );
};


interface SupplierFormProps {
    onSave: (supplier: Supplier) => void;
    onCancel: () => void;
    initialData: Supplier | null;
}

const SupplierForm: React.FC<SupplierFormProps> = ({ onSave, onCancel, initialData }) => {
    const [formData, setFormData] = useState<Omit<Supplier, 'id' | 'balance'>>({
        name: '', phone: '', email: '', address: '', gstin: '', pan: '', folioNumber: '', openingBalance: 0,
    });

    useEffect(() => {
        if (initialData) {
            setFormData({
                name: initialData.name, 
                phone: initialData.phone,
                email: initialData.email,
                address: initialData.address,
                gstin: initialData.gstin,
                pan: initialData.pan,
                folioNumber: initialData.folioNumber,
                openingBalance: initialData.openingBalance || 0,
            });
        } else {
            setFormData({ name: '', phone: '', email: '', address: '', gstin: '', pan: '', folioNumber: '', openingBalance: 0 });
        }
    }, [initialData]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({...prev, [name]: type === 'number' ? Number(value) : value}));
    };

    const handleSubmit = () => {
        const supplierData: Omit<Supplier, 'id'> = {
            ...formData,
            balance: initialData?.balance || formData.openingBalance,
        };
        const supplierToSave = { ...supplierData, id: initialData?.id || ''};
        onSave(supplierToSave);
    };

    return (
        <div className="space-y-4">
             <div className="space-y-2">
                <Label htmlFor="folioNumber">Folio Number</Label>
                <Input id="folioNumber" name="folioNumber" placeholder="e.g., SUPP-001" value={formData.folioNumber} onChange={handleChange} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="name">Supplier Name</Label>
                <Input id="name" name="name" placeholder="e.g., ABC Spares Ltd." value={formData.name} onChange={handleChange} />
            </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input id="phone" name="phone" placeholder="e.g., 8765432109" value={formData.phone} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" name="email" type="email" placeholder="e.g., contact@example.com" value={formData.email} onChange={handleChange} />
                </div>
            </div>
            <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input id="address" name="address" placeholder="e.g., 42 Industrial Area, Pune" value={formData.address} onChange={handleChange} />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="gstin">GSTIN</Label>
                    <Input id="gstin" name="gstin" placeholder="15-digit GSTIN" value={formData.gstin} onChange={handleChange} />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="pan">PAN</Label>
                    <Input id="pan" name="pan" placeholder="10-digit PAN" value={formData.pan} onChange={handleChange} />
                </div>
            </div>
            <div className="space-y-2">
                <Label htmlFor="openingBalance">Opening Balance</Label>
                <Input id="openingBalance" name="openingBalance" type="number" value={formData.openingBalance} onChange={handleChange} />
            </div>
            <div className="flex justify-end gap-2 pt-4 border-t mt-4">
                <Button variant="ghost" onClick={onCancel}>Cancel</Button>
                <Button onClick={handleSubmit}>Save Supplier</Button>
            </div>
        </div>
    );
};

const Suppliers: React.FC = () => {
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [purchases, setPurchases] = useState<Purchase[]>([]);
    const [payments, setPayments] = useState<Payment[]>([]);

    const [isFormDrawerOpen, setFormDrawerOpen] = useState(false);
    const [isLedgerDrawerOpen, setLedgerDrawerOpen] = useState(false);
    const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
    const [viewingLedgerFor, setViewingLedgerFor] = useState<Supplier | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState<SortConfig>(null);
    const [isConfirmOpen, setConfirmOpen] = useState(false);
    
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [itemToDelete, setItemToDelete] = useState<'single' | 'bulk' | null>(null);
    const [singleDeleteId, setSingleDeleteId] = useState<string | null>(null);

    const fetchData = async () => {
        const [suppliersData, purchasesData, paymentsData] = await Promise.all([
            api.getSuppliers(),
            api.getPurchases(),
            api.getPayments()
        ]);
        setSuppliers(suppliersData);
        setPurchases(purchasesData);
        setPayments(paymentsData);
    };

    useEffect(() => {
        fetchData();
    }, []);

    const sortedAndFilteredSuppliers = useMemo(() => {
        let sortableItems = [...suppliers];
        if (sortConfig !== null) {
            sortableItems.sort((a, b) => {
                if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'ascending' ? -1 : 1;
                if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'ascending' ? 1 : -1;
                return 0;
            });
        }
        return sortableItems.filter(s =>
            s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            s.phone.includes(searchTerm)
        );
    }, [suppliers, searchTerm, sortConfig]);

    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setSelectedIds(sortedAndFilteredSuppliers.map(s => s.id));
        } else {
            setSelectedIds([]);
        }
    };

    const handleSelectOne = (id: string) => {
        setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    };

    const handleAddNew = () => {
        setEditingSupplier(null);
        setFormDrawerOpen(true);
    };

    const handleEdit = (supplier: Supplier) => {
        setEditingSupplier(supplier);
        setFormDrawerOpen(true);
    };

    const handleViewLedger = (supplier: Supplier) => {
        setViewingLedgerFor(supplier);
        setLedgerDrawerOpen(true);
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
        if (itemToDelete === 'single' && singleDeleteId) {
            await api.deleteSupplier(singleDeleteId);
        } else if (itemToDelete === 'bulk') {
            await api.deleteManySuppliers(selectedIds);
            setSelectedIds([]);
        }
        fetchData();
        setConfirmOpen(false);
        setItemToDelete(null);
        setSingleDeleteId(null);
    };
    
    const handleSaveSupplier = async (supplier: Supplier) => {
        if (editingSupplier) {
            await api.updateSupplier(supplier);
        } else {
            const { id, ...supplierData } = supplier;
            await api.addSupplier(supplierData);
        }
        fetchData();
        setFormDrawerOpen(false);
        setEditingSupplier(null);
    };

    const requestSort = (key: keyof Supplier) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const SortableHeader: React.FC<{ sortKey: keyof Supplier, children: React.ReactNode }> = ({ sortKey, children }) => (
        <TableHead className="cursor-pointer" onClick={() => requestSort(sortKey)}>
            <div className="flex items-center gap-2">
                {children}
                {sortConfig?.key === sortKey && <ArrowUpDownIcon className="h-4 w-4" />}
            </div>
        </TableHead>
    );

    return (
        <div className="p-4 md:p-8 pt-6">
            <Card>
                <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div>
                        <CardTitle>Suppliers</CardTitle>
                        <CardDescription>Manage supplier details and balances.</CardDescription>
                    </div>
                    <div className="flex items-center gap-2 w-full md:w-auto">
                        {selectedIds.length > 0 ? (
                            <>
                                <span className="text-sm text-muted-foreground">{selectedIds.length} selected</span>
                                <Button variant="secondary" onClick={handleBulkDelete}>Delete Selected</Button>
                            </>
                        ) : (
                            <>
                                <Input 
                                    placeholder="Search by name or phone..." 
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full md:w-64"
                                />
                                <Button onClick={handleAddNew} className="flex-shrink-0">Add New Supplier</Button>
                            </>
                        )}
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-12">
                                     <Checkbox
                                        indeterminate={selectedIds.length > 0 && selectedIds.length < sortedAndFilteredSuppliers.length}
                                        checked={selectedIds.length === sortedAndFilteredSuppliers.length && sortedAndFilteredSuppliers.length > 0}
                                        onChange={handleSelectAll}
                                    />
                                </TableHead>
                                <SortableHeader sortKey="name">Name</SortableHeader>
                                <SortableHeader sortKey="phone">Phone</SortableHeader>
                                <SortableHeader sortKey="balance">Balance</SortableHeader>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sortedAndFilteredSuppliers.map((supplier: Supplier) => (
                                <TableRow key={supplier.id} data-state={selectedIds.includes(supplier.id) ? 'selected' : ''}>
                                    <TableCell>
                                        <Checkbox
                                            checked={selectedIds.includes(supplier.id)}
                                            onChange={() => handleSelectOne(supplier.id)}
                                        />
                                    </TableCell>
                                    <TableCell className="font-medium">{supplier.name}</TableCell>
                                    <TableCell>{supplier.phone}</TableCell>
                                    <TableCell className="text-right">₹{supplier.balance.toLocaleString()}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => handleViewLedger(supplier)} title="View Ledger">
                                                <BookOpenIcon className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleEdit(supplier)} title="Edit Supplier">
                                                <EditIcon className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleDelete(supplier.id)} title="Delete Supplier">
                                                <TrashIcon className="h-4 w-4 text-red-500" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Drawer
                isOpen={isFormDrawerOpen}
                onClose={() => setFormDrawerOpen(false)}
                title={editingSupplier ? 'Edit Supplier' : 'Add New Supplier'}
                description="Fill in the details for the new supplier."
            >
                <SupplierForm onSave={handleSaveSupplier} onCancel={() => setFormDrawerOpen(false)} initialData={editingSupplier} />
            </Drawer>
            
            <Drawer
                isOpen={isLedgerDrawerOpen}
                onClose={() => setLedgerDrawerOpen(false)}
                title={`Ledger: ${viewingLedgerFor?.name}`}
                description={`Transaction history for ${viewingLedgerFor?.folioNumber}`}
            >
                {viewingLedgerFor && <LedgerView supplier={viewingLedgerFor} purchases={purchases} payments={payments} />}
            </Drawer>

            <Dialog
                isOpen={isConfirmOpen}
                onClose={() => setConfirmOpen(false)}
                onConfirm={confirmDelete}
                title="Confirm Deletion"
            >
                <p>
                    {itemToDelete === 'bulk'
                        ? `Are you sure you want to delete the ${selectedIds.length} selected suppliers?`
                        : 'Are you sure you want to delete this supplier?'
                    }
                    {' '}This action cannot be undone.
                </p>
            </Dialog>
        </div>
    );
};

export default Suppliers;