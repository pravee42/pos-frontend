import React, { useState, useMemo, useEffect } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Payment, Customer, Supplier, PaymentMethod } from '../types';
import { Drawer } from '../components/ui/Drawer';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { Select } from '../components/ui/Select';
import { ArrowUpDownIcon, EditIcon, TrashIcon } from '../components/icons/Icons';
import { Badge } from '../components/ui/Badge';
import { PaymentModeManager } from '../components/PaymentModeManager';
import api from '../api';
import { Dialog } from '../components/ui/Dialog';
import { Checkbox } from '../components/ui/Checkbox';

type SortConfig = {
    key: keyof Payment;
    direction: 'ascending' | 'descending';
} | null;

interface PaymentFormProps {
    onSave: (payment: Payment) => void;
    onCancel: () => void;
    initialData: Payment | null;
    defaultType: 'Customer' | 'Supplier';
    customers: Customer[];
    suppliers: Supplier[];
    paymentMethods: PaymentMethod[];
}

const PaymentForm: React.FC<PaymentFormProps> = ({ onSave, onCancel, initialData, defaultType, customers, suppliers, paymentMethods }) => {
    const [formData, setFormData] = useState<Omit<Payment, 'id'>>({
        date: new Date().toISOString().substring(0, 10),
        type: defaultType,
        partyName: '',
        amount: 0,
        mode: paymentMethods[0]?.name || 'Cash',
        reference: '',
    });

    useEffect(() => {
        if(initialData) {
            setFormData(initialData);
        } else {
            setFormData({
                date: new Date().toISOString().substring(0, 10),
                type: defaultType,
                partyName: '',
                amount: 0,
                mode: paymentMethods[0]?.name || 'Cash',
                reference: '',
            })
        }
    }, [initialData, defaultType, paymentMethods]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        const newFormData = {
            ...formData,
            [name]: type === 'number' ? Number(value) : value,
        };

        if (name === 'type') {
            newFormData.partyName = '';
        }

        setFormData(newFormData);
    };

    const handleSubmit = () => {
        const newPayment: Payment = {
            id: initialData?.id || `pay-${Date.now()}`,
            ...formData,
        };
        onSave(newPayment);
    };

    return (
        <div className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="type">Payment Type</Label>
                <Select id="type" name="type" value={formData.type} onChange={handleChange}>
                    <option value="Customer">Customer Payment (Receipt)</option>
                    <option value="Supplier">Supplier Payment (Paid)</option>
                </Select>
            </div>
            <div className="space-y-2">
                <Label htmlFor="partyName">{formData.type}</Label>
                <Select id="partyName" name="partyName" value={formData.partyName} onChange={handleChange}>
                    <option>Select Party</option>
                    {formData.type === 'Customer' 
                        ? customers.map(c => <option key={c.id} value={c.name}>{c.name}</option>)
                        : suppliers.map(s => <option key={s.id} value={s.name}>{s.name}</option>)
                    }
                </Select>
            </div>
            <div className="space-y-2">
                <Label htmlFor="amount">Amount</Label>
                <Input id="amount" name="amount" type="number" placeholder="0.00" value={formData.amount} onChange={handleChange}/>
            </div>
            <div className="space-y-2">
                <Label htmlFor="mode">Payment Mode</Label>
                <Select id="mode" name="mode" value={formData.mode} onChange={handleChange}>
                    {paymentMethods.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
                </Select>
            </div>
            <div className="space-y-2">
                <Label htmlFor="date">Payment Date</Label>
                <Input id="date" name="date" type="date" value={formData.date} onChange={handleChange}/>
            </div>
            <div className="space-y-2">
                <Label htmlFor="reference">Reference (Invoice/Job No)</Label>
                <Input id="reference" name="reference" placeholder="e.g., SALE-001" value={formData.reference || ''} onChange={handleChange} />
            </div>
            <div className="flex justify-end gap-2 pt-4 border-t">
                <Button variant="ghost" onClick={onCancel}>Cancel</Button>
                <Button onClick={handleSubmit}>Save Payment</Button>
            </div>
        </div>
    )
};

const Payments: React.FC = () => {
    const [payments, setPayments] = useState<Payment[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);

    const [isFormDrawerOpen, setFormDrawerOpen] = useState(false);
    const [editingPayment, setEditingPayment] = useState<Payment | null>(null);
    const [paymentType, setPaymentType] = useState<'Customer' | 'Supplier'>('Customer');
    
    const [isManagerOpen, setManagerOpen] = useState(false);

    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState<SortConfig>(null);

    const [isConfirmOpen, setConfirmOpen] = useState(false);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [itemToDelete, setItemToDelete] = useState<'single' | 'bulk' | null>(null);
    const [singleDeleteId, setSingleDeleteId] = useState<string | null>(null);

    const fetchData = async () => {
        const [paymentsData, customersData, suppliersData, paymentMethodsData] = await Promise.all([
            api.getPayments(),
            api.getCustomers(),
            api.getSuppliers(),
            api.getPaymentMethods()
        ]);
        setPayments(paymentsData);
        setCustomers(customersData);
        setSuppliers(suppliersData);
        setPaymentMethods(paymentMethodsData);
    };

    useEffect(() => {
        fetchData();
    }, []);

    const sortedAndFilteredPayments = useMemo(() => {
        let sortableItems = [...payments];
        if (sortConfig !== null) {
            sortableItems.sort((a, b) => {
                if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'ascending' ? -1 : 1;
                if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'ascending' ? 1 : -1;
                return 0;
            });
        }
        return sortableItems.filter(p =>
            p.partyName?.toLowerCase().includes(searchTerm?.toLowerCase()) ||
            p.mode?.toLowerCase().includes(searchTerm?.toLowerCase()) ||
            (p.reference && p.reference.toLowerCase().includes(searchTerm?.toLowerCase()))
        );
    }, [payments, searchTerm, sortConfig]);

    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setSelectedIds(sortedAndFilteredPayments.map(p => p.id));
        } else {
            setSelectedIds([]);
        }
    };

    const handleSelectOne = (id: string) => {
        setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    };

    const handleAddNewReceipt = () => {
        setPaymentType('Customer');
        setEditingPayment(null);
        setFormDrawerOpen(true);
    };

    const handleAddNewPaid = () => {
        setPaymentType('Supplier');
        setEditingPayment(null);
        setFormDrawerOpen(true);
    };

    const handleEdit = (payment: Payment) => {
        setEditingPayment(payment);
        setFormDrawerOpen(true);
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
            await api.deletePayment(singleDeleteId);
        } else if (itemToDelete === 'bulk') {
            await api.deleteManyPayments(selectedIds);
            setSelectedIds([]);
        }
        fetchData();
        setConfirmOpen(false);
        setItemToDelete(null);
        setSingleDeleteId(null);
    };

    const handleSavePayment = async (payment: Payment) => {
        if (editingPayment) {
            await api.updatePayment(payment);
        } else {
            await api.addPayment(payment);
        }
        fetchData();
        setFormDrawerOpen(false);
        setEditingPayment(null);
    };

    const handleAddPaymentMethod = async (name: string) => {
        await api.addPaymentMethod(name);
        fetchData();
    };

    const handleUpdatePaymentMethod = async (pm: PaymentMethod) => {
        await api.updatePaymentMethod(pm);
        fetchData();
    };

    const handleDeletePaymentMethod = async (id: string) => {
        await api.deletePaymentMethod(id);
        fetchData();
    };

    const requestSort = (key: keyof Payment) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const SortableHeader: React.FC<{ sortKey: keyof Payment, children: React.ReactNode }> = ({ sortKey, children }) => (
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
                        <CardTitle>Payments</CardTitle>
                        <CardDescription>Record and track all incoming and outgoing payments.</CardDescription>
                    </div>
                    <div className="flex items-center gap-2 w-full md:w-auto flex-wrap justify-end">
                        {selectedIds.length > 0 ? (
                            <>
                                <span className="text-sm text-muted-foreground">{selectedIds.length} selected</span>
                                <Button variant="secondary" onClick={handleBulkDelete}>Delete Selected</Button>
                            </>
                        ) : (
                            <>
                                <Input 
                                    placeholder="Search..." 
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full md:w-48"
                                />
                                <Button onClick={handleAddNewReceipt} variant="secondary">New Receipt</Button>
                                <Button onClick={handleAddNewPaid} variant="secondary">New Payment</Button>
                                <Button onClick={() => setManagerOpen(true)}>Manage Modes</Button>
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
                                        indeterminate={selectedIds.length > 0 && selectedIds.length < sortedAndFilteredPayments.length}
                                        checked={selectedIds.length === sortedAndFilteredPayments.length && sortedAndFilteredPayments.length > 0}
                                        onChange={handleSelectAll}
                                    />
                                </TableHead>
                                <SortableHeader sortKey="date">Date</SortableHeader>
                                <SortableHeader sortKey="type">Type</SortableHeader>
                                <SortableHeader sortKey="partyName">Party Name</SortableHeader>
                                <SortableHeader sortKey="amount">Amount</SortableHeader>
                                <SortableHeader sortKey="mode">Mode</SortableHeader>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sortedAndFilteredPayments.map((payment: Payment) => (
                                <TableRow key={payment.id} data-state={selectedIds.includes(payment.id) ? 'selected' : ''}>
                                    <TableCell>
                                        <Checkbox
                                            checked={selectedIds.includes(payment.id)}
                                            onChange={() => handleSelectOne(payment.id)}
                                        />
                                    </TableCell>
                                    <TableCell>{payment.date}</TableCell>
                                    <TableCell>
                                        {payment.type === 'Customer' 
                                            ? <Badge variant="success">Receipt</Badge> 
                                            : <Badge variant="danger">Paid</Badge>
                                        }
                                    </TableCell>
                                    <TableCell className="font-medium">{payment.partyName}</TableCell>
                                    <TableCell className="text-right">₹{payment.amount.toLocaleString()}</TableCell>
                                    <TableCell>{payment.mode}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => handleEdit(payment)}>
                                                <EditIcon className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleDelete(payment.id)}>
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
                title={editingPayment ? 'Edit Payment' : (paymentType === 'Customer' ? 'New Receipt' : 'New Payment')}
                description="Record a new transaction."
            >
                <PaymentForm 
                    onSave={handleSavePayment} 
                    onCancel={() => setFormDrawerOpen(false)}
                    initialData={editingPayment}
                    defaultType={paymentType}
                    customers={customers}
                    suppliers={suppliers}
                    paymentMethods={paymentMethods}
                />
            </Drawer>
            
            <Drawer
                isOpen={isManagerOpen}
                onClose={() => setManagerOpen(false)}
                title="Manage Payment Modes"
                description="Configure the payment methods available in your application."
            >
                <PaymentModeManager 
                    paymentMethods={paymentMethods}
                    onAdd={handleAddPaymentMethod}
                    onUpdate={handleUpdatePaymentMethod}
                    onDelete={handleDeletePaymentMethod}
                />
            </Drawer>

            <Dialog
                isOpen={isConfirmOpen}
                onClose={() => setConfirmOpen(false)}
                onConfirm={confirmDelete}
                title="Confirm Deletion"
            >
                <p>
                     {itemToDelete === 'bulk'
                        ? `Are you sure you want to delete the ${selectedIds.length} selected payments?`
                        : 'Are you sure you want to delete this payment record?'
                    }
                    {' '}This action cannot be undone.
                </p>
            </Dialog>
        </div>
    );
};

export default Payments;
