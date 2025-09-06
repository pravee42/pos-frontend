import React, { useState, useMemo, useEffect } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Product, Supplier } from '../types';
import { Button } from '../components/ui/Button';
import { Drawer } from '../components/ui/Drawer';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { Select } from '../components/ui/Select';
import { ArrowUpDownIcon, EditIcon, TrashIcon } from '../components/icons/Icons';
import api from '../api';
import { Dialog } from '../components/ui/Dialog';
import { Checkbox } from '../components/ui/Checkbox';

type SortConfig = {
    key: keyof Product;
    direction: 'ascending' | 'descending';
} | null;

interface ProductFormProps {
    onSave: (product: Product) => void;
    onCancel: () => void;
    initialData: Product | null;
    suppliers: Supplier[];
}

const ProductForm: React.FC<ProductFormProps> = ({ onSave, onCancel, initialData, suppliers }) => {
    const [formData, setFormData] = useState<Omit<Product, 'id'>>({
        name: '',
        category: 'Bike',
        stock: 0,
        reorderLevel: 0,
        brand: '',
        hsnSacCode: '',
        mrp: 0,
        purchasePrice: 0,
        sellingPrice: 0,
        cgst: 0,
        sgst: 0,
        supplierId: '',
        chassisNumber: '',
        engineNumber: '',
        color: '',
    });

    useEffect(() => {
        if (initialData) {
            setFormData(initialData);
        } else {
             setFormData({
                name: '', category: 'Bike', stock: 0, reorderLevel: 0, brand: '', hsnSacCode: '',
                mrp: 0, purchasePrice: 0, sellingPrice: 0, cgst: 0, sgst: 0, supplierId: '',
                chassisNumber: '', engineNumber: '', color: '',
            });
        }
    }, [initialData]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'number' ? Number(value) : value,
        }));
    };

    const handleSubmit = () => {
        const newProduct: Product = {
            id: initialData?.id || `prod-${Date.now()}`,
            ...formData,
        };
        onSave(newProduct);
    };

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="name">Product Name</Label>
                    <Input id="name" name="name" placeholder="e.g., Honda Activa 6G" value={formData.name} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="brand">Brand</Label>
                    <Input id="brand" name="brand" placeholder="e.g., Honda" value={formData.brand} onChange={handleChange} />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Select id="category" name="category" value={formData.category} onChange={handleChange}>
                        <option value="Bike">Bike</option>
                        <option value="Spare Part">Spare Part</option>
                        <option value="Accessory">Accessory</option>
                    </Select>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="supplierId">Default Supplier</Label>
                    <Select id="supplierId" name="supplierId" value={formData.supplierId} onChange={handleChange}>
                        <option value="">Select Supplier</option>
                        {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </Select>
                </div>
            </div>
           
            {formData.category === 'Bike' && (
                 <div className="p-4 bg-muted/50 rounded-md space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                         <div className="space-y-2">
                            <Label htmlFor="chassisNumber">Chassis Number</Label>
                            <Input id="chassisNumber" name="chassisNumber" value={formData.chassisNumber} onChange={handleChange} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="engineNumber">Engine Number</Label>
                            <Input id="engineNumber" name="engineNumber" value={formData.engineNumber} onChange={handleChange} />
                        </div>
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="color">Color</Label>
                        <Input id="color" name="color" value={formData.color} onChange={handleChange} />
                    </div>
                </div>
            )}

            <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="mrp">MRP</Label>
                    <Input id="mrp" name="mrp" type="number" value={formData.mrp} onChange={handleChange} />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="purchasePrice">Purchase Price</Label>
                    <Input id="purchasePrice" name="purchasePrice" type="number" value={formData.purchasePrice} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="sellingPrice">Selling Price</Label>
                    <Input id="sellingPrice" name="sellingPrice" type="number" value={formData.sellingPrice} onChange={handleChange} />
                </div>
            </div>
            
            <div className="grid grid-cols-3 gap-4">
                 <div className="space-y-2">
                    <Label htmlFor="hsnSacCode">HSN/SAC Code</Label>
                    <Input id="hsnSacCode" name="hsnSacCode" value={formData.hsnSacCode} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="cgst">CGST %</Label>
                    <Input id="cgst" name="cgst" type="number" value={formData.cgst} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="sgst">SGST %</Label>
                    <Input id="sgst" name="sgst" type="number" value={formData.sgst} onChange={handleChange} />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="stock">Opening Stock</Label>
                    <Input id="stock" name="stock" type="number" placeholder="e.g., 5" value={formData.stock} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="reorderLevel">Reorder Level</Label>
                    <Input id="reorderLevel" name="reorderLevel" type="number" placeholder="e.g., 2" value={formData.reorderLevel} onChange={handleChange} />
                </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t">
                <Button variant="ghost" onClick={onCancel}>Cancel</Button>
                <Button onClick={handleSubmit}>Save Product</Button>
            </div>
        </div>
    );
};

const Inventory: React.FC = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);

    const [isDrawerOpen, setDrawerOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState<SortConfig>(null);
    const [isConfirmOpen, setConfirmOpen] = useState(false);
    
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [itemToDelete, setItemToDelete] = useState<'single' | 'bulk' | null>(null);
    const [singleDeleteId, setSingleDeleteId] = useState<string | null>(null);

    const fetchData = async () => {
        const [productsData, suppliersData] = await Promise.all([
            api.getProducts(),
            api.getSuppliers()
        ]);
        setProducts(productsData);
        setSuppliers(suppliersData);
    };

    useEffect(() => {
        fetchData();
    }, []);

    const sortedAndFilteredProducts = useMemo(() => {
        let sortableItems = [...products];
        if (sortConfig !== null) {
            sortableItems.sort((a, b) => {
                if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'ascending' ? -1 : 1;
                if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'ascending' ? 1 : -1;
                return 0;
            });
        }
        return sortableItems.filter(p =>
            p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.brand.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [products, searchTerm, sortConfig]);

    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setSelectedIds(sortedAndFilteredProducts.map(p => p.id));
        } else {
            setSelectedIds([]);
        }
    };

    const handleSelectOne = (id: string) => {
        setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    };

    const handleAddNew = () => {
        setEditingProduct(null);
        setDrawerOpen(true);
    };

    const handleEdit = (product: Product) => {
        setEditingProduct(product);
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
            await api.deleteProduct(singleDeleteId);
        } else if (itemToDelete === 'bulk') {
            await api.deleteManyProducts(selectedIds);
            setSelectedIds([]);
        }
        fetchData();
        setConfirmOpen(false);
        setItemToDelete(null);
        setSingleDeleteId(null);
    };

    const handleSaveProduct = async (product: Product) => {
        if (editingProduct) {
            await api.updateProduct(product);
        } else {
            await api.addProduct(product);
        }
        fetchData();
        setDrawerOpen(false);
        setEditingProduct(null);
    };

    const requestSort = (key: keyof Product) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const getStockBadge = (stock: number, reorderLevel: number) => {
        if (stock <= 0) return <Badge variant="danger">{stock}</Badge>;
        if (stock <= reorderLevel) return <Badge variant="warning">{stock}</Badge>;
        return <Badge variant="success">{stock}</Badge>;
    };

    const SortableHeader: React.FC<{ sortKey: keyof Product, children: React.ReactNode }> = ({ sortKey, children }) => (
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
                        <CardTitle>Inventory Management</CardTitle>
                        <CardDescription>Track stock levels for all products.</CardDescription>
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
                                    placeholder="Search by name, category, brand..." 
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full md:w-64"
                                />
                                <Button onClick={handleAddNew} className="flex-shrink-0">Add New Product</Button>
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
                                        indeterminate={selectedIds.length > 0 && selectedIds.length < sortedAndFilteredProducts.length}
                                        checked={selectedIds.length === sortedAndFilteredProducts.length && sortedAndFilteredProducts.length > 0}
                                        onChange={handleSelectAll}
                                    />
                                </TableHead>
                                <SortableHeader sortKey="name">Product Name</SortableHeader>
                                <SortableHeader sortKey="brand">Brand</SortableHeader>
                                <SortableHeader sortKey="sellingPrice">Selling Price</SortableHeader>
                                <SortableHeader sortKey="purchasePrice">Purchase Price</SortableHeader>
                                <SortableHeader sortKey="stock">Stock</SortableHeader>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sortedAndFilteredProducts.map((product: Product) => (
                                <TableRow key={product.id} data-state={selectedIds.includes(product.id) ? 'selected' : ''}>
                                    <TableCell>
                                        <Checkbox
                                            checked={selectedIds.includes(product.id)}
                                            onChange={() => handleSelectOne(product.id)}
                                        />
                                    </TableCell>
                                    <TableCell className="font-medium">{product.name}</TableCell>
                                    <TableCell>{product.brand}</TableCell>
                                    <TableCell className="text-right">₹{product.selling_price?.toLocaleString()}</TableCell>
                                    <TableCell className="text-right">₹{product.purchase_price?.toLocaleString()}</TableCell>
                                    <TableCell className="text-right">{getStockBadge(product.stock, product.reorderLevel)}</TableCell>
                                     <TableCell>
                                        <div className="flex items-center gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => handleEdit(product)}>
                                                <EditIcon className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleDelete(product.id)}>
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
                title={editingProduct ? 'Edit Product' : 'Add New Product'}
                description="Enter the details for the product."
            >
                <ProductForm 
                    onSave={handleSaveProduct} 
                    onCancel={() => setDrawerOpen(false)}
                    initialData={editingProduct}
                    suppliers={suppliers}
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
                        ? `Are you sure you want to delete the ${selectedIds.length} selected products?`
                        : 'Are you sure you want to delete this product?'
                    }
                    {' '}This action cannot be undone.
                </p>
            </Dialog>
        </div>
    );
};

export default Inventory;
