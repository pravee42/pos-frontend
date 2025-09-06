import React, { useState, useMemo, useEffect } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Customer, SaleInvoice, Payment, ServiceJob } from '../types';
import { Drawer } from '../components/ui/Drawer';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { ArrowUpDownIcon, BookOpenIcon, EditIcon, TrashIcon } from '../components/icons/Icons';
import api from '../api';
import { Dialog } from '../components/ui/Dialog';
import { Checkbox } from '../components/ui/Checkbox';

type SortConfig = {
    key: keyof Customer;
    direction: 'ascending' | 'descending';
} | null;

interface LedgerEntry {
    date: string;
    particulars: string;
    refId: string;
    debit: number;
    credit: number;
}

const LedgerView: React.FC<{ customer: Customer; sales: SaleInvoice[]; payments: Payment[]; services: ServiceJob[] }> = ({ customer, sales, payments, services }) => {
    const transactions = useMemo(() => {
        const customerSales = sales.filter(s => s.customerId === customer.id).map(s => ({
            date: s.date,
            particulars: `Sale - ${s.items.length} item(s)`,
            refId: s.id,
            debit: s.grandTotal,
            credit: 0
        }));

        const customerPayments = payments.filter(p => p.type === 'Customer' && p.partyName === customer.name).map(p => ({
            date: p.date,
            particulars: `Payment Received (${p.mode})`,
            refId: p.reference || p.id,
            debit: 0,
            credit: p.amount
        }));
        
        const customerServicesTransactions = services.filter(s => s.customerName === customer.name && s.status === 'Completed').map(s => ({
            date: s.date,
            particulars: `Service - ${s.jobNo}`,
            refId: s.id,
            debit: s.grandTotal,
            credit: 0
        }));


        return [...customerSales, ...customerPayments, ...customerServicesTransactions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    }, [customer, sales, payments, services]);

    const customerServices = useMemo(() => {
        return services
            .filter(s => s.customerName === customer.name)
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [customer.name, services]);
    
    let runningBalance = customer.openingBalance || 0;

    return (
        <div className="space-y-6">
             <div className="p-4 bg-secondary rounded-lg space-y-2">
                <div>
                    <p className="text-sm text-muted-foreground">Address</p>
                    <p>{customer.address}</p>
                </div>
                <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p>{customer.email}</p>
                </div>
                <div className="flex gap-4">
                    <div>
                        <p className="text-sm text-muted-foreground">GSTIN</p>
                        <p>{customer.gstin}</p>
                    </div>
                     <div>
                        <p className="text-sm text-muted-foreground">PAN</p>
                        <p>{customer.pan}</p>
                    </div>
                </div>
             </div>

            {customerServices.length > 0 && (
                <div>
                    <h3 className="text-lg font-semibold mb-2">Service History</h3>
                    <div className="border rounded-lg overflow-hidden">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Job No</TableHead>
                                    <TableHead>Vehicle</TableHead>
                                    <TableHead className="text-right">Amount</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {customerServices.map(service => (
                                    <TableRow key={service.id}>
                                        <TableCell>{service.date}</TableCell>
                                        <TableCell className="font-medium">{service.jobNo}</TableCell>
                                        <TableCell>{service.vehicleModel}</TableCell>
                                        <TableCell className="text-right">₹{service.grandTotal.toLocaleString()}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </div>
             )}
            
            <div>
                <h3 className="text-lg font-semibold mb-2">Financial Ledger</h3>
                <div className="border rounded-lg overflow-hidden">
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
                                runningBalance += tx.debit - tx.credit;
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
                                <TableCell className="text-right">₹{customer.balance.toLocaleString()}</TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </div>
            </div>
        </div>
    );
};


interface CustomerFormProps {
    onSave: (customer: Customer) => void;
    onCancel: () => void;
    initialData: Customer | null;
}

const CustomerForm: React.FC<CustomerFormProps> = ({ onSave, onCancel, initialData }) => {
    const [formData, setFormData] = useState<Omit<Customer, 'id' | 'balance' | 'servicesCompleted'>>({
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
        const customerData: Omit<Customer, 'id'> = {
            ...formData,
            balance: initialData?.balance || formData.openingBalance,
            servicesCompleted: initialData?.servicesCompleted || 0,
        };
        const customerToSave = { ...customerData, id: initialData?.id || ''};
        onSave(customerToSave);
    };

    return (
        <div className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="folioNumber">Folio Number</Label>
                <Input id="folioNumber" name="folioNumber" placeholder="e.g., CUST-001" value={formData.folioNumber} onChange={handleChange} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="name">Customer Name</Label>
                <Input id="name" name="name" placeholder="e.g., Suresh Kumar" value={formData.name} onChange={handleChange} />
            </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input id="phone" name="phone" placeholder="e.g., 9876543210" value={formData.phone} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" name="email" type="email" placeholder="e.g., mail@example.com" value={formData.email} onChange={handleChange} />
                </div>
            </div>
            <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input id="address" name="address" placeholder="e.g., 123 Main St, Anytown" value={formData.address} onChange={handleChange} />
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
                <Button onClick={handleSubmit}>Save Customer</Button>
            </div>
        </div>
    );
};

const Customers: React.FC = () => {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [sales, setSales] = useState<SaleInvoice[]>([]);
    const [payments, setPayments] = useState<Payment[]>([]);
    const [services, setServices] = useState<ServiceJob[]>([]);

    const [isFormDrawerOpen, setFormDrawerOpen] = useState(false);
    const [isLedgerDrawerOpen, setLedgerDrawerOpen] = useState(false);
    const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
    const [viewingLedgerFor, setViewingLedgerFor] = useState<Customer | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState<SortConfig>(null);
    const [isConfirmOpen, setConfirmOpen] = useState(false);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    
    const [itemToDelete, setItemToDelete] = useState<'single' | 'bulk' | null>(null);
    const [singleDeleteId, setSingleDeleteId] = useState<string | null>(null);

    const fetchData = async () => {
        const [customersData, salesData, paymentsData, servicesData] = await Promise.all([
            api.getCustomers(),
            api.getSales(),
            api.getPayments(),
            api.getServices()
        ]);
        setCustomers(customersData);
        setSales(salesData);
        setPayments(paymentsData);
        setServices(servicesData);
    };

    useEffect(() => {
        fetchData();
    }, []);

    const sortedAndFilteredCustomers = useMemo(() => {
        let sortableItems = [...customers];
        if (sortConfig !== null) {
            sortableItems.sort((a, b) => {
                if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'ascending' ? -1 : 1;
                if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'ascending' ? 1 : -1;
                return 0;
            });
        }
        return sortableItems.filter(c =>
            c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            c.phone.includes(searchTerm)
        );
    }, [customers, searchTerm, sortConfig]);

    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setSelectedIds(sortedAndFilteredCustomers.map(c => c.id));
        } else {
            setSelectedIds([]);
        }
    };

    const handleSelectOne = (id: string) => {
        setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    };

    const handleAddNew = () => {
        setEditingCustomer(null);
        setFormDrawerOpen(true);
    };

    const handleEdit = (customer: Customer) => {
        setEditingCustomer(customer);
        setFormDrawerOpen(true);
    };
    
    const handleViewLedger = (customer: Customer) => {
        setViewingLedgerFor(customer);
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
            await api.deleteCustomer(singleDeleteId);
        } else if (itemToDelete === 'bulk') {
            await api.deleteManyCustomers(selectedIds);
            setSelectedIds([]);
        }
        fetchData();
        setConfirmOpen(false);
        setItemToDelete(null);
        setSingleDeleteId(null);
    };
    
    const handleSaveCustomer = async (customer: Customer) => {
        if (editingCustomer) {
            await api.updateCustomer(customer);
        } else {
            const { id, ...customerData } = customer; // remove blank id for new customer
            await api.addCustomer(customerData);
        }
        fetchData();
        setFormDrawerOpen(false);
        setEditingCustomer(null);
    };

    const requestSort = (key: keyof Customer) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const SortableHeader: React.FC<{ sortKey: keyof Customer, children: React.ReactNode }> = ({ sortKey, children }) => (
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
                        <CardTitle>Customers</CardTitle>
                        <CardDescription>Manage customer details and balances.</CardDescription>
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
                                <Button onClick={handleAddNew} className="flex-shrink-0">Add New Customer</Button>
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
                                        indeterminate={selectedIds.length > 0 && selectedIds.length < sortedAndFilteredCustomers.length}
                                        checked={selectedIds.length === sortedAndFilteredCustomers.length && sortedAndFilteredCustomers.length > 0}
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
                            {sortedAndFilteredCustomers.map((customer: Customer) => (
                                <TableRow key={customer.id} data-state={selectedIds.includes(customer.id) ? 'selected' : ''}>
                                    <TableCell>
                                        <Checkbox
                                            checked={selectedIds.includes(customer.id)}
                                            onChange={() => handleSelectOne(customer.id)}
                                        />
                                    </TableCell>
                                    <TableCell className="font-medium">{customer.name}</TableCell>
                                    <TableCell>{customer.phone}</TableCell>
                                    <TableCell className="text-right">₹{customer.balance.toLocaleString()}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => handleViewLedger(customer)} title="View Ledger">
                                                <BookOpenIcon className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleEdit(customer)} title="Edit Customer">
                                                <EditIcon className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleDelete(customer.id)} title="Delete Customer">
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
                title={editingCustomer ? 'Edit Customer' : 'Add New Customer'}
                description="Fill in the details to add a new customer."
            >
                <CustomerForm onSave={handleSaveCustomer} onCancel={() => setFormDrawerOpen(false)} initialData={editingCustomer} />
            </Drawer>

            <Drawer
                isOpen={isLedgerDrawerOpen}
                onClose={() => setLedgerDrawerOpen(false)}
                title={`Ledger: ${viewingLedgerFor?.name}`}
                description={`Transaction history for ${viewingLedgerFor?.folioNumber}`}
            >
                {viewingLedgerFor && <LedgerView customer={viewingLedgerFor} sales={sales} payments={payments} services={services} />}
            </Drawer>

            <Dialog
                isOpen={isConfirmOpen}
                onClose={() => setConfirmOpen(false)}
                onConfirm={confirmDelete}
                title="Confirm Deletion"
            >
                <p>
                    {itemToDelete === 'bulk'
                        ? `Are you sure you want to delete the ${selectedIds.length} selected customers?`
                        : 'Are you sure you want to delete this customer?'
                    }
                    {' '}This action cannot be undone.
                </p>
            </Dialog>
        </div>
    );
};

export default Customers;