import React, { useState, useMemo, useEffect } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { SaleInvoice, PaymentDetail, Customer, Product, PaymentMethod, SaleItem } from '../types';
import { Drawer } from '../components/ui/Drawer';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { Select } from '../components/ui/Select';
import { ArrowUpDownIcon, EditIcon, FileTextIcon, TrashIcon } from '../components/icons/Icons';
import api from '../api';
import { Dialog } from '../components/ui/Dialog';
import { Checkbox } from '../components/ui/Checkbox';
import { InvoiceViewer } from '../components/InvoiceViewer';

type SortConfig = {
    key: keyof SaleInvoice;
    direction: 'ascending' | 'descending';
} | null;

interface SaleFormProps {
    onSave: (sale: SaleInvoice) => void;
    onCancel: () => void;
    initialData: SaleInvoice | null;
    customers: Customer[];
    products: Product[];
    paymentMethods: PaymentMethod[];
}

const SaleForm: React.FC<SaleFormProps> = ({ onSave, onCancel, initialData, customers, products, paymentMethods }) => {
    const [formData, setFormData] = useState<Omit<SaleInvoice, 'id' | 'subtotal' | 'gstTotal' | 'grandTotal' | 'balance' | 'status'>>({
        date: new Date().toISOString().substring(0, 10),
        customerId: '',
        customerName: '',
        items: [],
        paymentDetails: [],
    });

    useEffect(() => {
        if (initialData) {
            setFormData({
                date: initialData.date,
                customerId: initialData.customerId,
                customerName: initialData.customerName,
                items: initialData.items,
                paymentDetails: initialData.paymentDetails,
            });
        }
    }, [initialData]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (name === 'customerId') {
            const customer = customers.find(c => c.id === value);
            setFormData(prev => ({ ...prev, customerName: customer?.name || '' }));
        }
    };
    
    // Item handlers
    const handleItemChange = (index: number, field: keyof SaleItem, value: any) => {
        const newItems = [...formData.items];
        const item = { ...newItems[index], [field]: value };

        if(field === 'productId') {
            const product = products.find(p => p.id === value);
            item.productName = product?.name || '';
            item.rate = product?.selling_price || 0;
        }

        newItems[index] = item;
        setFormData((prev: SaleInvoice) => ({ ...prev, items: newItems }));
    };

    const addItem = () => {
        setFormData((prev: SaleInvoice) => ({
            ...prev,
            items: [...prev.items, { productId: '', productName: '', quantity: 1, rate: 0, gst: 18 }]
        }));
    };

    const removeItem = (index: number) => {
        setFormData((prev: SaleInvoice) => ({
            ...prev,
            items: prev.items.filter((_, i) => i !== index)
        }));
    };

    // Payment handlers
    const handlePaymentChange = (index: number, field: keyof PaymentDetail, value: any) => {
        const newPayments = [...formData.paymentDetails];
        newPayments[index] = { ...newPayments[index], [field]: value };
        setFormData((prev: SaleInvoice) => ({ ...prev, paymentDetails: newPayments }));
    };

    const addPaymentMethod = () => {
        setFormData((prev: SaleInvoice) => ({
            ...prev,
            paymentDetails: [...prev.paymentDetails, { methodId: paymentMethods[0].id, amount: 0 }]
        }));
    };

    const removePaymentMethod = (index: number) => {
        setFormData((prev: SaleInvoice) => ({
            ...prev,
            paymentDetails: prev.paymentDetails.filter((_, i) => i !== index)
        }));
    };

    const subtotal = formData.items.reduce((sum: number, item: {quantity: number, rate: number}) => sum + item.quantity * item.rate, 0);
    const gstTotal = formData.items.reduce((sum: number, item: {quantity: number, rate: number, gst: number}) => sum + (item.quantity * item.rate * item.gst / 100), 0);
    const grandTotal = subtotal + gstTotal;
    const totalPaid = formData.paymentDetails.reduce((sum:number, p: {amount: number | string}) => sum + Number(p.amount), 0);
    const balance = grandTotal - totalPaid;

    const handleSubmit = () => {
        const newSale: SaleInvoice = {
            id: initialData?.id || `SALE-${Date.now()}`,
            ...formData,
            subtotal,
            gstTotal,
            grandTotal,
            balance,
            status: balance <= 0 ? 'Paid' : (totalPaid > 0 ? 'Partial' : 'Unpaid'),
        };
        onSave(newSale);
    };

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="customer">Customer</Label>
                    <Select id="customer" name="customerId" value={formData.customerId} onChange={handleInputChange}>
                        <option value="">Select Customer</option>
                        {customers.map((c: {id: string|any, name: string}) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </Select>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="date">Sale Date</Label>
                    <Input id="date" name="date" type="date" value={formData.date} onChange={handleInputChange} />
                </div>
            </div>
            
            <div className="border-t pt-4">
                <h3 className="text-lg font-medium mb-4">Items</h3>
                <div className="space-y-4">
                    {formData.items.map((item, index) => (
                        <div key={index} className="grid grid-cols-12 gap-2 items-end">
                            <div className="col-span-5 space-y-2">
                                <Label>Product</Label>
                                <Select value={item.productId} onChange={(e) => handleItemChange(index, 'productId', e.target.value)}>
                                    <option>Select Product</option>
                                    {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                </Select>
                            </div>
                            <div className="col-span-2 space-y-2"><Label>Qty</Label><Input type="number" value={item.quantity} onChange={(e) => handleItemChange(index, 'quantity', Number(e.target.value))} /></div>
                            <div className="col-span-2 space-y-2"><Label>Rate</Label><Input type="number" value={item.rate} onChange={(e) => handleItemChange(index, 'rate', Number(e.target.value))} /></div>
                            <div className="col-span-2 space-y-2"><Label>GST %</Label><Input type="number" value={item.gst} onChange={(e) => handleItemChange(index, 'gst', Number(e.target.value))} /></div>
                            <div className="col-span-1 flex items-end pb-2"><Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => removeItem(index)}>&times;</Button></div>
                        </div>
                    ))}
                </div>
                <Button variant="secondary" className="mt-4 w-full" onClick={addItem}>Add Another Item</Button>
            </div>
            
            <div className="border-t pt-4">
                <h3 className="text-lg font-medium mb-4">Payment Details</h3>
                {formData.paymentDetails.map((detail, index) => (
                    <div key={index} className="grid grid-cols-12 gap-2 items-end mb-2">
                        <div className="col-span-6 space-y-2">
                            <Label>Method</Label>
                            <Select value={detail.methodId} onChange={e => handlePaymentChange(index, 'methodId', e.target.value)}>
                                {paymentMethods.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </Select>
                        </div>
                        <div className="col-span-5 space-y-2"><Label>Amount</Label><Input type="number" value={detail.amount} onChange={e => handlePaymentChange(index, 'amount', Number(e.target.value))} /></div>
                        <div className="col-span-1 flex items-end pb-2"><Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => removePaymentMethod(index)}>&times;</Button></div>
                    </div>
                ))}
                <Button variant="secondary" className="mt-2 w-full" onClick={addPaymentMethod}>Add Payment Method</Button>
            </div>

            <div className="border-t pt-4 space-y-2 text-right">
                <p>Grand Total: <span className="font-semibold">₹{grandTotal.toLocaleString()}</span></p>
                <p>Total Paid: <span className="font-semibold text-green-600">₹{totalPaid.toLocaleString()}</span></p>
                <p>Balance: <span className="font-semibold text-red-600">₹{balance.toLocaleString()}</span></p>
            </div>
            <div className="flex justify-end gap-2 pt-4 border-t">
                <Button variant="ghost" onClick={onCancel}>Cancel</Button>
                <Button onClick={handleSubmit}>Save Sale</Button>
            </div>
        </div>
    );
};

const Sales: React.FC = () => {
    const [sales, setSales] = useState<SaleInvoice[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
    
    const [isDrawerOpen, setDrawerOpen] = useState(false);
    const [editingSale, setEditingSale] = useState<SaleInvoice | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState<SortConfig>(null);
    const [isConfirmOpen, setConfirmOpen] = useState(false);
    
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [itemToDelete, setItemToDelete] = useState<'single' | 'bulk' | null>(null);
    const [singleDeleteId, setSingleDeleteId] = useState<string | null>(null);
    const [viewingInvoice, setViewingInvoice] = useState<SaleInvoice | null>(null);

    const fetchData = async () => {
        const [salesData, customersData, productsData, paymentMethodsData] = await Promise.all([
            api.getSales(),
            api.getCustomers(),
            api.getProducts(),
            api.getPaymentMethods()
        ]);
        setSales(salesData);
        setCustomers(customersData);
        setProducts(productsData);
        setPaymentMethods(paymentMethodsData);
    };

    useEffect(() => {
        fetchData();
    }, []);

    const sortedAndFilteredSales = useMemo(() => {
        let sortableItems = [...sales];
        if (sortConfig !== null) {
            sortableItems.sort((a, b) => {
                if (a[sortConfig.key] < b[sortConfig.key]) {
                    return sortConfig.direction === 'ascending' ? -1 : 1;
                }
                if (a[sortConfig.key] > b[sortConfig.key]) {
                    return sortConfig.direction === 'ascending' ? 1 : -1;
                }
                return 0;
            });
        }
        return sortableItems.filter(invoice =>
            invoice.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            invoice.customerName.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [sales, searchTerm, sortConfig]);

    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setSelectedIds(sortedAndFilteredSales.map(s => s.id));
        } else {
            setSelectedIds([]);
        }
    };

    const handleSelectOne = (id: string) => {
        setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    };
    
    const handleAddNew = () => {
        setEditingSale(null);
        setDrawerOpen(true);
    };

    const handleEdit = (sale: SaleInvoice) => {
        setEditingSale(sale);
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
        if (itemToDelete === 'single' && singleDeleteId) {
            await api.deleteSale(singleDeleteId);
        } else if (itemToDelete === 'bulk') {
            await api.deleteManySales(selectedIds);
            setSelectedIds([]);
        }
        fetchData();
        setConfirmOpen(false);
        setItemToDelete(null);
        setSingleDeleteId(null);
    };

    const handleSaveSale = async (sale: SaleInvoice) => {
        if (editingSale) {
            await api.updateSale(sale);
        } else {
            await api.addSale(sale);
        }
        fetchData();
        setDrawerOpen(false);
        setEditingSale(null);
    };
    
    const requestSort = (key: keyof SaleInvoice) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const getStatusBadge = (status: 'Paid' | 'Partial' | 'Unpaid') => {
        switch (status) {
            case 'Paid': return <Badge variant="success">Paid</Badge>;
            case 'Partial': return <Badge variant="warning">Partial</Badge>;
            case 'Unpaid': return <Badge variant="danger">Unpaid</Badge>;
            default: return <Badge>{status}</Badge>;
        }
    };
    
    const SortableHeader: React.FC<{ sortKey: keyof SaleInvoice, children: React.ReactNode }> = ({ sortKey, children }) => {
        const isSorted = sortConfig?.key === sortKey;
        return (
             <TableHead className="cursor-pointer" onClick={() => requestSort(sortKey)}>
                <div className="flex items-center gap-2">
                    {children}
                    {isSorted && <ArrowUpDownIcon className="h-4 w-4" />}
                </div>
            </TableHead>
        );
    };

    return (
        <div className="p-4 md:p-8 pt-6">
            <Card>
                <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div>
                        <CardTitle>Sales Invoices</CardTitle>
                        <CardDescription>Manage your sales invoices here.</CardDescription>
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
                                    placeholder="Search by ID or customer..." 
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full md:w-64"
                                />
                                <Button onClick={handleAddNew} className="flex-shrink-0">Create New Sale</Button>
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
                                        indeterminate={selectedIds.length > 0 && selectedIds.length < sortedAndFilteredSales.length}
                                        checked={selectedIds.length === sortedAndFilteredSales.length && sortedAndFilteredSales.length > 0}
                                        onChange={handleSelectAll}
                                    />
                                </TableHead>
                                <SortableHeader sortKey="id">Invoice ID</SortableHeader>
                                <SortableHeader sortKey="date">Date</SortableHeader>
                                <SortableHeader sortKey="customerName">Customer</SortableHeader>
                                <SortableHeader sortKey="grandTotal">Amount</SortableHeader>
                                <SortableHeader sortKey="balance">Balance</SortableHeader>
                                <SortableHeader sortKey="status">Status</SortableHeader>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sortedAndFilteredSales.map((invoice: SaleInvoice) => (
                                <TableRow key={invoice.id} data-state={selectedIds.includes(invoice.id) ? 'selected' : ''}>
                                    <TableCell>
                                        <Checkbox
                                            checked={selectedIds.includes(invoice.id)}
                                            onChange={() => handleSelectOne(invoice.id)}
                                        />
                                    </TableCell>
                                    <TableCell className="font-medium">{invoice.id}</TableCell>
                                    <TableCell>{invoice.date}</TableCell>
                                    <TableCell>{invoice.customerName}</TableCell>
                                    <TableCell className="text-right">₹{invoice.grandTotal.toLocaleString()}</TableCell>
                                    <TableCell className="text-right">₹{invoice.balance.toLocaleString()}</TableCell>
                                    <TableCell>{getStatusBadge(invoice.status)}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => setViewingInvoice(invoice)} title="View Invoice">
                                                <FileTextIcon className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleEdit(invoice)}>
                                                <EditIcon className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleDelete(invoice.id)}>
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
                isOpen={isDrawerOpen}
                onClose={() => setDrawerOpen(false)}
                title={editingSale ? 'Edit Sale' : 'Create New Sale'}
                description="Generate a new sales invoice for a customer."
            >
                <SaleForm 
                    onSave={handleSaveSale} 
                    onCancel={() => setDrawerOpen(false)} 
                    initialData={editingSale}
                    customers={customers}
                    products={products}
                    paymentMethods={paymentMethods}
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
                        ? `Are you sure you want to delete the ${selectedIds.length} selected sales?`
                        : 'Are you sure you want to delete this sales invoice?'
                    }
                    {' '}This action cannot be undone.
                </p>
            </Dialog>
            
            {viewingInvoice && (
                <InvoiceViewer
                    isOpen={!!viewingInvoice}
                    onClose={() => setViewingInvoice(null)}
                    invoiceData={viewingInvoice}
                    customer={customers.find(c => c.id === viewingInvoice.customerId) || null}
                    type="sale"
                />
            )}
        </div>
    );
};

export default Sales;