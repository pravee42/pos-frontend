import React, { useState, useMemo, useEffect } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Purchase, PaymentDetail, Supplier, Product, PaymentMethod, PurchaseItem } from '../types';
import { Drawer } from '../components/ui/Drawer';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { Select } from '../components/ui/Select';
import { ArrowUpDownIcon, EditIcon, TrashIcon } from '../components/icons/Icons';
import api from '../api';
import { Dialog } from '../components/ui/Dialog';
import { Checkbox } from '../components/ui/Checkbox';

type SortConfig = {
    key: keyof Purchase;
    direction: 'ascending' | 'descending';
} | null;

interface FormPurchaseItem extends PurchaseItem {
    sellingPrice: number;
}

interface PurchaseFormProps {
    onSave: (purchase: Purchase, updatedProducts: Product[]) => void;
    onCancel: () => void;
    initialData: Purchase | null;
    suppliers: Supplier[];
    products: Product[];
    paymentMethods: PaymentMethod[];
}

const PurchaseForm: React.FC<PurchaseFormProps> = ({ onSave, onCancel, initialData, suppliers, products, paymentMethods }) => {
    const [formData, setFormData] = useState<Omit<Purchase, 'id' | 'subtotal' | 'gstTotal' | 'grandTotal' | 'balance' | 'status' | 'items'> & { items: FormPurchaseItem[] }>({
        date: new Date().toISOString().substring(0, 10),
        supplierId: '',
        supplierName: '',
        items: [],
        paymentDetails: [],
    });

     useEffect(() => {
        if (initialData) {
            const initialItems: FormPurchaseItem[] = initialData.items.map(item => {
                const product = products.find(p => p.id === item.productId);
                return {
                    ...item,
                    sellingPrice: product?.sellingPrice || 0,
                }
            });

            setFormData({
                date: initialData.date,
                supplierId: initialData.supplierId,
                supplierName: initialData.supplierName,
                items: initialItems,
                paymentDetails: initialData.paymentDetails,
            });
        }
    }, [initialData, products]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (name === 'supplierId') {
            const supplier = suppliers.find(s => s.id === value);
            setFormData(prev => ({ ...prev, supplierName: supplier?.name || '' }));
        }
    };
    
    const handleItemChange = (index: number, field: keyof FormPurchaseItem, value: any) => {
        const newItems = [...formData.items];
        const item = { ...newItems[index], [field]: value };
        if(field === 'productId') {
            const product = products.find(p => p.id === value);
            item.productName = product?.name || '';
            item.rate = product?.purchasePrice || 0; // rate is purchase price
            item.sellingPrice = product?.sellingPrice || 0;
            item.gst = (product?.cgst || 0) + (product?.sgst || 0);
        }
        newItems[index] = item;
        setFormData(prev => ({ ...prev, items: newItems }));
    };

    const addItem = () => setFormData(prev => ({ ...prev, items: [...prev.items, { productId: '', productName: '', quantity: 1, rate: 0, gst: 18, sellingPrice: 0 }] }));
    const removeItem = (index: number) => setFormData(prev => ({ ...prev, items: prev.items.filter((_, i) => i !== index) }));

    const handlePaymentChange = (index: number, field: keyof PaymentDetail, value: any) => {
        const newPayments = [...formData.paymentDetails];
        newPayments[index] = { ...newPayments[index], [field]: value };
        setFormData(prev => ({ ...prev, paymentDetails: newPayments }));
    };

    const addPaymentMethod = () => setFormData(prev => ({ ...prev, paymentDetails: [...prev.paymentDetails, { methodId: paymentMethods[0].id, amount: 0 }] }));
    const removePaymentMethod = (index: number) => setFormData(prev => ({ ...prev, paymentDetails: prev.paymentDetails.filter((_, i) => i !== index) }));

    const subtotal = formData.items.reduce((sum, item) => sum + item.quantity * item.rate, 0);
    const gstTotal = formData.items.reduce((sum, item) => sum + (item.quantity * item.rate * item.gst / 100), 0);
    const grandTotal = subtotal + gstTotal;
    const totalPaid = formData.paymentDetails.reduce((sum, p) => sum + Number(p.amount), 0);
    const balance = grandTotal - totalPaid;

    const handleSubmit = () => {
        const updatedProducts: Product[] = [];
        formData.items.forEach(item => {
            if (!item.productId) return;
            const originalProduct = products.find(p => p.id === item.productId);
            if(originalProduct) {
                const needsUpdate = originalProduct.purchasePrice !== item.rate || originalProduct.sellingPrice !== item.sellingPrice;
                if (needsUpdate) {
                    updatedProducts.push({
                        ...originalProduct,
                        purchasePrice: item.rate,
                        sellingPrice: item.sellingPrice,
                    });
                }
            }
        });
        
        const cleanItems: PurchaseItem[] = formData.items.map(({ sellingPrice, ...rest}) => rest);

        const newPurchase: Purchase = {
            id: initialData?.id || `PUR-${Date.now()}`,
            date: formData.date,
            supplierId: formData.supplierId,
            supplierName: formData.supplierName,
            paymentDetails: formData.paymentDetails,
            items: cleanItems,
            subtotal,
            gstTotal,
            grandTotal,
            balance,
            status: balance <= 0 ? 'Paid' : (totalPaid > 0 ? 'Partial' : 'Unpaid'),
        };
        onSave(newPurchase, updatedProducts);
    };

    return (
    <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label htmlFor="supplier">Supplier</Label>
                <Select id="supplier" name="supplierId" value={formData.supplierId} onChange={handleInputChange}>
                    <option value="">Select Supplier</option>
                    {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </Select>
            </div>
            <div className="space-y-2">
                <Label htmlFor="date">Purchase Date</Label>
                <Input id="date" name="date" type="date" value={formData.date} onChange={handleInputChange} />
            </div>
        </div>
        
        <div className="border-t pt-4">
            <h3 className="text-lg font-medium mb-4">Items</h3>
            <div className="space-y-4">
                {formData.items.map((item, index) => (
                     <div key={index} className="bg-muted/50 p-3 rounded-md space-y-2">
                        <div className="grid grid-cols-12 gap-2 items-end">
                           <div className="col-span-11 space-y-2"><Label>Product</Label><Select value={item.productId} onChange={(e) => handleItemChange(index, 'productId', e.target.value)}><option>Select Product</option>{products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</Select></div>
                           <div className="col-span-1 flex items-end pb-2"><Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => removeItem(index)}>&times;</Button></div>
                        </div>
                        <div className="grid grid-cols-4 gap-2 items-end">
                            <div className="space-y-2"><Label>Qty</Label><Input type="number" value={item.quantity} onChange={e => handleItemChange(index, 'quantity', Number(e.target.value))}/></div>
                            <div className="space-y-2"><Label>Purchase Price</Label><Input type="number" value={item.rate} onChange={e => handleItemChange(index, 'rate', Number(e.target.value))}/></div>
                            <div className="space-y-2"><Label>Selling Price</Label><Input type="number" value={item.sellingPrice} onChange={e => handleItemChange(index, 'sellingPrice', Number(e.target.value))}/></div>
                            <div className="space-y-2"><Label>GST %</Label><Input type="number" value={item.gst} onChange={e => handleItemChange(index, 'gst', Number(e.target.value))}/></div>
                        </div>
                    </div>
                ))}
            </div>
            <Button variant="secondary" className="mt-4 w-full" onClick={addItem}>Add Another Item</Button>
        </div>

        <div className="border-t pt-4">
            <h3 className="text-lg font-medium mb-4">Payment Details</h3>
            {formData.paymentDetails.map((detail, index) => (
                <div key={index} className="grid grid-cols-12 gap-2 items-end mb-2">
                    <div className="col-span-6 space-y-2"><Label>Method</Label><Select value={detail.methodId} onChange={e => handlePaymentChange(index, 'methodId', e.target.value)}>{paymentMethods.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</Select></div>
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
            <Button onClick={handleSubmit}>Save Purchase</Button>
        </div>
    </div>
)};

const Purchases: React.FC = () => {
    const [purchases, setPurchases] = useState<Purchase[]>([]);
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);

    const [isDrawerOpen, setDrawerOpen] = useState(false);
    const [editingPurchase, setEditingPurchase] = useState<Purchase | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState<SortConfig>(null);
    const [isConfirmOpen, setConfirmOpen] = useState(false);
    
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [itemToDelete, setItemToDelete] = useState<'single' | 'bulk' | null>(null);
    const [singleDeleteId, setSingleDeleteId] = useState<string | null>(null);

    const fetchData = async () => {
        const [purchasesData, suppliersData, productsData, paymentMethodsData] = await Promise.all([
            api.getPurchases(),
            api.getSuppliers(),
            api.getProducts(),
            api.getPaymentMethods()
        ]);
        setPurchases(purchasesData);
        setSuppliers(suppliersData);
        setProducts(productsData);
        setPaymentMethods(paymentMethodsData);
    };

    useEffect(() => {
        fetchData();
    }, []);

    const sortedAndFilteredPurchases = useMemo(() => {
        let sortableItems = [...purchases];
        if (sortConfig !== null) {
            sortableItems.sort((a, b) => {
                if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'ascending' ? -1 : 1;
                if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'ascending' ? 1 : -1;
                return 0;
            });
        }
        return sortableItems.filter(p =>
            p.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.supplierName.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [purchases, searchTerm, sortConfig]);

    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setSelectedIds(sortedAndFilteredPurchases.map(p => p.id));
        } else {
            setSelectedIds([]);
        }
    };

    const handleSelectOne = (id: string) => {
        setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    };

    const handleAddNew = () => {
        setEditingPurchase(null);
        setDrawerOpen(true);
    };

    const handleEdit = (purchase: Purchase) => {
        setEditingPurchase(purchase);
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
            await api.deletePurchase(singleDeleteId);
        } else if (itemToDelete === 'bulk') {
            await api.deleteManyPurchases(selectedIds);
            setSelectedIds([]);
        }
        fetchData();
        setConfirmOpen(false);
        setItemToDelete(null);
        setSingleDeleteId(null);
    };

    const handleSavePurchase = async (purchase: Purchase, updatedProducts: Product[]) => {
        if (editingPurchase) {
            await api.updatePurchase(purchase);
        } else {
            await api.addPurchase(purchase);
        }

        if (updatedProducts.length > 0) {
            await Promise.all(updatedProducts.map(p => api.updateProduct(p)));
        }

        fetchData();
        setDrawerOpen(false);
        setEditingPurchase(null);
    };


    const requestSort = (key: keyof Purchase) => {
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
    
    const SortableHeader: React.FC<{ sortKey: keyof Purchase, children: React.ReactNode }> = ({ sortKey, children }) => (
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
                        <CardTitle>Purchases</CardTitle>
                        <CardDescription>Record and manage your purchases from suppliers.</CardDescription>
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
                                    placeholder="Search by ID or supplier..." 
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full md:w-64"
                                />
                                <Button onClick={handleAddNew} className="flex-shrink-0">Add New Purchase</Button>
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
                                        indeterminate={selectedIds.length > 0 && selectedIds.length < sortedAndFilteredPurchases.length}
                                        checked={selectedIds.length === sortedAndFilteredPurchases.length && sortedAndFilteredPurchases.length > 0}
                                        onChange={handleSelectAll}
                                    />
                                </TableHead>
                                <SortableHeader sortKey="id">Purchase ID</SortableHeader>
                                <SortableHeader sortKey="date">Date</SortableHeader>
                                <SortableHeader sortKey="supplierName">Supplier</SortableHeader>
                                <SortableHeader sortKey="grandTotal">Amount</SortableHeader>
                                <SortableHeader sortKey="balance">Balance</SortableHeader>
                                <SortableHeader sortKey="status">Status</SortableHeader>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sortedAndFilteredPurchases.map((purchase: Purchase) => (
                                <TableRow key={purchase.id} data-state={selectedIds.includes(purchase.id) ? 'selected' : ''}>
                                    <TableCell>
                                        <Checkbox
                                            checked={selectedIds.includes(purchase.id)}
                                            onChange={() => handleSelectOne(purchase.id)}
                                        />
                                    </TableCell>
                                    <TableCell className="font-medium">{purchase.id}</TableCell>
                                    <TableCell>{purchase.date}</TableCell>
                                    <TableCell>{purchase.supplierName}</TableCell>
                                    <TableCell className="text-right">₹{purchase.grandTotal.toLocaleString()}</TableCell>
                                    <TableCell className="text-right">₹{purchase.balance.toLocaleString()}</TableCell>
                                    <TableCell>{getStatusBadge(purchase.status)}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => handleEdit(purchase)}>
                                                <EditIcon className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleDelete(purchase.id)}>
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
                title={editingPurchase ? 'Edit Purchase' : 'Create New Purchase'}
                description="Record a new purchase from a supplier."
            >
                <PurchaseForm 
                    onSave={handleSavePurchase} 
                    onCancel={() => setDrawerOpen(false)} 
                    initialData={editingPurchase}
                    suppliers={suppliers}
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
                        ? `Are you sure you want to delete the ${selectedIds.length} selected purchases?`
                        : 'Are you sure you want to delete this purchase?'
                    }
                    {' '}This action cannot be undone.
                </p>
            </Dialog>
        </div>
    );
};

export default Purchases;
