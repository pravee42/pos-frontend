import React, { useState, useMemo, useEffect } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ServiceJob, UserRole, Customer, Product, User, SaleItem, ServiceCharge } from '../types';
import { Drawer } from '../components/ui/Drawer';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { Select } from '../components/ui/Select';
import { ArrowUpDownIcon, EditIcon, FileTextIcon, PhoneIcon, TrashIcon } from '../components/icons/Icons';
import api from '../api';
import { Dialog } from '../components/ui/Dialog';
import { Checkbox } from '../components/ui/Checkbox';
import { InvoiceViewer } from '../components/InvoiceViewer';

type SortConfig = {
    key: keyof ServiceJob;
    direction: 'ascending' | 'descending';
} | null;

interface ServiceFormProps {
    onSave: (job: ServiceJob) => void;
    onCancel: () => void;
    initialData: ServiceJob | null;
    customers: Customer[];
    products: Product[];
    users: User[];
}

const ServiceForm: React.FC<ServiceFormProps> = ({ onSave, onCancel, initialData, customers, products, users }) => {
    const [formData, setFormData] = useState<Omit<ServiceJob, 'id' | 'grandTotal'>>({
        date: new Date().toISOString().substring(0, 10),
        jobNo: `SRV${Date.now()}`.slice(-7),
        customerName: '',
        vehicleModel: '',
        vehicleKM: 0,
        serviceType: 'Paid',
        partsUsed: [],
        serviceCharges: [],
        mechanic: '',
        status: 'Pending',
    });
    const [serviceRecommendation, setServiceRecommendation] = useState('');

    useEffect(() => {
        if (initialData) {
            setFormData(initialData);
        }
    }, [initialData]);

    useEffect(() => {
        const customer = customers.find(c => c.name === formData.customerName);
        if (!customer) {
            setServiceRecommendation('');
             // Reset service type if customer is cleared
            setFormData(prev => ({...prev, serviceType: 'Paid', serviceCharges: []}));
            return;
        }

        const km = formData.vehicleKM;
        const completed = customer.servicesCompleted;

        let recommendation = "Paid Service Due";
        let isFree = false;

        if (completed === 0 && (km >= 750 && km <= 1000)) {
            recommendation = "1st Free Service Recommended";
            isFree = true;
        } else if (completed === 1 && (km >= 5500 && km <= 6000)) {
            recommendation = "2nd Free Service Recommended";
            isFree = true;
        } else if (completed === 2 && (km >= 11500 && km <= 12000)) {
            recommendation = "3rd Free Service Recommended";
            isFree = true;
        }

        setServiceRecommendation(recommendation);
        
        setFormData(prev => {
            const wasFree = prev.serviceType === 'Free';
            const isNowFree = isFree;

            // If status isn't changing, don't alter charges unless the recommendation text changes for free services
            if (wasFree === isNowFree) {
                if(isNowFree) {
                     const newChargeName = recommendation.replace("Recommended", "Service");
                     if(prev.serviceCharges[0]?.name !== newChargeName) {
                         return { ...prev, serviceCharges: [{ name: newChargeName, rate: 0, gst: 0 }] };
                     }
                }
                return prev;
            }

            let newCharges: ServiceCharge[] = [];
            if (isNowFree) {
                newCharges = [{ name: recommendation.replace("Recommended", "Service"), rate: 0, gst: 0 }];
            }
            
            return {
                ...prev,
                serviceType: isNowFree ? 'Free' : 'Paid',
                serviceCharges: newCharges,
            };
        });

    }, [formData.customerName, formData.vehicleKM, customers]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({...prev, [name]: type === 'number' ? Number(value) : value}));
    };

    const handlePartChange = (index: number, field: keyof SaleItem, value: any) => {
        const newParts = [...formData.partsUsed];
        const part = {...newParts[index], [field]: value};
        if(field === 'productId') {
            const product = products.find(p => p.id === value);
            part.productName = product?.name || '';
            part.rate = product?.sellingPrice || 0;
        }
        newParts[index] = part;
        setFormData(prev => ({ ...prev, partsUsed: newParts }));
    }
    const addPart = () => setFormData(prev => ({ ...prev, partsUsed: [...prev.partsUsed, { productId: '', productName: '', quantity: 1, rate: 0, gst: 18}]}));
    const removePart = (index: number) => setFormData(prev => ({...prev, partsUsed: formData.partsUsed.filter((_, i) => i !== index)}));

    const handleChargeChange = (index: number, field: keyof ServiceCharge, value: any) => {
        const newCharges = [...formData.serviceCharges];
        newCharges[index] = {...newCharges[index], [field]: value};
        setFormData(prev => ({ ...prev, serviceCharges: newCharges }));
    }
    const addCharge = () => setFormData(prev => ({...prev, serviceCharges: [...prev.serviceCharges, { name: '', rate: 0, gst: 18}]}));
    const removeCharge = (index: number) => setFormData(prev => ({...prev, serviceCharges: formData.serviceCharges.filter((_, i) => i !== index)}));

    const { partsTotal, chargesTotal, grandTotal } = useMemo(() => {
        const partsTotal = formData.partsUsed.reduce((sum, p) => sum + (p.rate * p.quantity * (1 + p.gst/100)), 0);
        const chargesTotal = formData.serviceCharges.reduce((sum, s) => sum + (s.rate * (1 + s.gst/100)), 0);
        const grandTotal = partsTotal + chargesTotal;
        return { partsTotal, chargesTotal, grandTotal };
    }, [formData.partsUsed, formData.serviceCharges]);

    const handleSubmit = () => {
        const newJob: ServiceJob = {
            id: initialData?.id || `SRV-${Date.now()}`,
            ...formData,
            grandTotal,
        };
        onSave(newJob);
    };

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="customerName">Customer</Label>
                    <Select id="customerName" name="customerName" value={formData.customerName} onChange={handleInputChange}>
                        <option>Select Customer</option>
                        {customers.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                    </Select>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="date">Date</Label>
                    <Input id="date" name="date" type="date" value={formData.date} onChange={handleInputChange} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="vehicleModel">Vehicle Model</Label>
                    <Input id="vehicleModel" name="vehicleModel" placeholder="e.g., Honda Activa" value={formData.vehicleModel} onChange={handleInputChange} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="vehicleKM">Vehicle KM Reading</Label>
                    <Input id="vehicleKM" name="vehicleKM" type="number" placeholder="e.g., 5500" value={formData.vehicleKM} onChange={handleInputChange} />
                </div>
                 <div className="space-y-2 col-span-2">
                    <Label htmlFor="mechanic">Assigned Mechanic</Label>
                    <Select id="mechanic" name="mechanic" value={formData.mechanic} onChange={handleInputChange}>
                        <option>Select Mechanic</option>
                        {users.filter(u => u.role === UserRole.Mechanic).map(m => <option key={m.id} value={m.name}>{m.name}</option>)}
                    </Select>
                </div>
                <div className="space-y-2 col-span-2">
                     <Label htmlFor="status">Job Status</Label>
                    <Select id="status" name="status" value={formData.status} onChange={handleInputChange}>
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                    </Select>
                </div>
            </div>
            
             {serviceRecommendation && (
                <div className={`p-3 rounded-md text-center ${formData.serviceType === 'Free' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                    <p className="font-semibold">{serviceRecommendation}</p>
                </div>
            )}
            
            <div className="border-t pt-4">
                <h3 className="text-lg font-medium mb-4">Parts Used</h3>
                {formData.partsUsed.map((part, index) => (
                    <div key={index} className="grid grid-cols-12 gap-2 items-end mb-2">
                        <div className="col-span-7 space-y-2">
                            <Select value={part.productId} onChange={e => handlePartChange(index, 'productId', e.target.value)}>
                                <option>Select Part</option>
                                {products.filter(p => p.category === 'Spare Part').map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </Select>
                        </div>
                        <div className="col-span-2 space-y-2"><Input type="number" placeholder="Qty" value={part.quantity} onChange={e => handlePartChange(index, 'quantity', Number(e.target.value))} /></div>
                        <div className="col-span-2 space-y-2"><Input type="number" placeholder="Rate" value={part.rate} onChange={e => handlePartChange(index, 'rate', Number(e.target.value))} /></div>
                        <div className="col-span-1"><Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => removePart(index)}>&times;</Button></div>
                    </div>
                ))}
                <Button variant="secondary" className="mt-4 w-full" onClick={addPart}>Add Part</Button>
            </div>

            <div className="border-t pt-4">
                <h3 className="text-lg font-medium mb-4">Service Charges</h3>
                {formData.serviceCharges.map((charge, index) => (
                     <div key={index} className="grid grid-cols-12 gap-2 items-end mb-2">
                        <div className="col-span-7 space-y-2"><Input placeholder="e.g., General Service" value={charge.name} onChange={e => handleChargeChange(index, 'name', e.target.value)} disabled={formData.serviceType === 'Free'} /></div>
                        <div className="col-span-4 space-y-2"><Input type="number" placeholder="Rate" value={charge.rate} onChange={e => handleChargeChange(index, 'rate', Number(e.target.value))} disabled={formData.serviceType === 'Free'}/></div>
                        <div className="col-span-1"><Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => removeCharge(index)} disabled={formData.serviceType === 'Free'}>&times;</Button></div>
                    </div>
                ))}
                <Button variant="secondary" className="mt-4 w-full" onClick={addCharge} disabled={formData.serviceType === 'Free'}>Add Service Charge</Button>
            </div>

            <div className="border-t pt-4 space-y-2 text-right font-medium">
                <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Parts Total (incl. GST)</span>
                    <span>₹{partsTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Service Total (incl. GST)</span>
                    <span>₹{chargesTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between items-center text-lg border-t pt-2 mt-2">
                    <span className="font-bold">Grand Total</span>
                    <span className="font-bold">₹{grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
            </div>
            
            <div className="flex justify-end gap-2 pt-4 border-t">
                <Button variant="ghost" onClick={onCancel}>Cancel</Button>
                <Button onClick={handleSubmit}>Save Job Card</Button>
            </div>
        </div>
    )
};

const Services: React.FC = () => {
    const [services, setServices] = useState<ServiceJob[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [users, setUsers] = useState<User[]>([]);

    const [isDrawerOpen, setDrawerOpen] = useState(false);
    const [editingService, setEditingService] = useState<ServiceJob | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState<SortConfig>(null);
    const [isConfirmOpen, setConfirmOpen] = useState(false);
    
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [itemToDelete, setItemToDelete] = useState<'single' | 'bulk' | null>(null);
    const [singleDeleteId, setSingleDeleteId] = useState<string | null>(null);
    const [viewingInvoice, setViewingInvoice] = useState<ServiceJob | null>(null);
    
    const fetchData = async () => {
        const [servicesData, customersData, productsData, usersData] = await Promise.all([
            api.getServices(), api.getCustomers(), api.getProducts(), api.getUsers()
        ]);
        
        const customersWithCount = customersData.map(customer => ({
            ...customer,
            servicesCompleted: servicesData.filter(s => s.customerName === customer.name && s.status === 'Completed').length
        }));

        setServices(servicesData);
        setCustomers(customersWithCount);
        setProducts(productsData);
        setUsers(usersData);
    };

    useEffect(() => {
        fetchData();
    }, []);
    
    const sortedAndFilteredServices = useMemo(() => {
        let sortableItems = [...services];
        if (sortConfig !== null) {
            sortableItems.sort((a, b) => {
                if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'ascending' ? -1 : 1;
                if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'ascending' ? 1 : -1;
                return 0;
            });
        }
        return sortableItems.filter(s =>
            s.jobNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
            s.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            s.vehicleModel.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [services, searchTerm, sortConfig]);

    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setSelectedIds(sortedAndFilteredServices.map(item => item.id));
        } else {
            setSelectedIds([]);
        }
    };

    const handleSelectOne = (id: string) => {
        setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    };

    const handleAddNew = () => {
        setEditingService(null);
        setDrawerOpen(true);
    };

    const handleEdit = (job: ServiceJob) => {
        setEditingService(job);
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
            await api.deleteService(singleDeleteId);
        } else if (itemToDelete === 'bulk') {
            await api.deleteManyServices(selectedIds);
            setSelectedIds([]);
        }
        fetchData();
        setConfirmOpen(false);
        setItemToDelete(null);
        setSingleDeleteId(null);
    };

    const handleSaveService = async (job: ServiceJob) => {
        if (editingService) {
            await api.updateService(job);
        } else {
            await api.addService(job);
        }
        fetchData();
        setDrawerOpen(false);
        setEditingService(null);
    };
    
    const requestSort = (key: keyof ServiceJob) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const getStatusBadge = (status: 'Pending' | 'In Progress' | 'Completed') => {
        switch (status) {
            case 'Completed': return <Badge variant="success">Completed</Badge>;
            case 'In Progress': return <Badge variant="warning">In Progress</Badge>;
            case 'Pending': return <Badge variant="default">Pending</Badge>;
            default: return <Badge>{status}</Badge>;
        }
    };

    const getNextServiceCell = (job: ServiceJob) => {
        if (job.status !== 'Completed') {
            return <TableCell>--</TableCell>;
        }
        const completedDate = new Date(job.date);
        const dueDate = new Date(completedDate.setDate(completedDate.getDate() + 30));
        const isOverdue = new Date() > dueDate;
        
        return (
            <TableCell>
                <div className="flex items-center gap-2">
                    <span>{dueDate.toLocaleDateString()}</span>
                    {isOverdue && <Badge variant="danger">Overdue</Badge>}
                </div>
            </TableCell>
        );
    };
    
    const SortableHeader: React.FC<{ sortKey: keyof ServiceJob, children: React.ReactNode }> = ({ sortKey, children }) => (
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
                        <CardTitle>Service Job Cards</CardTitle>
                        <CardDescription>Manage bike services and job cards.</CardDescription>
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
                                    placeholder="Search job no, customer..." 
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full md:w-64"
                                />
                                <Button onClick={handleAddNew} className="flex-shrink-0">Create Job Card</Button>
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
                                        indeterminate={selectedIds.length > 0 && selectedIds.length < sortedAndFilteredServices.length}
                                        checked={selectedIds.length === sortedAndFilteredServices.length && sortedAndFilteredServices.length > 0}
                                        onChange={handleSelectAll}
                                    />
                                </TableHead>
                                <SortableHeader sortKey="jobNo">Job No</SortableHeader>
                                <SortableHeader sortKey="date">Date</SortableHeader>
                                <SortableHeader sortKey="customerName">Customer</SortableHeader>
                                <SortableHeader sortKey="status">Status</SortableHeader>
                                <TableHead>Next Service Due</TableHead>
                                <SortableHeader sortKey="grandTotal">Amount</SortableHeader>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sortedAndFilteredServices.map((job: ServiceJob) => {
                                const customer = customers.find(c => c.name === job.customerName);
                                return (
                                <TableRow key={job.id} data-state={selectedIds.includes(job.id) ? 'selected' : ''}>
                                    <TableCell>
                                        <Checkbox
                                            checked={selectedIds.includes(job.id)}
                                            onChange={() => handleSelectOne(job.id)}
                                        />
                                    </TableCell>
                                    <TableCell className="font-medium">{job.jobNo}</TableCell>
                                    <TableCell>{job.date}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            {job.customerName}
                                            {customer?.phone && (
                                                <a href={`tel:${customer.phone}`} title={`Call ${customer.name}`}>
                                                    <PhoneIcon className="h-4 w-4 text-primary cursor-pointer"/>
                                                </a>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>{getStatusBadge(job.status)}</TableCell>
                                    {getNextServiceCell(job)}
                                    <TableCell className="text-right">₹{job.grandTotal.toLocaleString()}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => setViewingInvoice(job)} title="View Job Card">
                                                <FileTextIcon className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleEdit(job)}>
                                                <EditIcon className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleDelete(job.id)}>
                                                <TrashIcon className="h-4 w-4 text-red-500" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )})}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

             <Drawer
                isOpen={isDrawerOpen}
                onClose={() => setDrawerOpen(false)}
                title={editingService ? 'Edit Job Card' : 'Create New Job Card'}
                description="Log a new service job for a customer's vehicle."
            >
                <ServiceForm 
                    onSave={handleSaveService} 
                    onCancel={() => setDrawerOpen(false)} 
                    initialData={editingService}
                    customers={customers}
                    products={products}
                    users={users}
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
                        ? `Are you sure you want to delete the ${selectedIds.length} selected job cards?`
                        : 'Are you sure you want to delete this job card?'
                    }
                    {' '}This action cannot be undone.
                </p>
            </Dialog>
            {viewingInvoice && (
                <InvoiceViewer
                    isOpen={!!viewingInvoice}
                    onClose={() => setViewingInvoice(null)}
                    invoiceData={viewingInvoice}
                    customer={customers.find(c => c.name === viewingInvoice.customerName) || null}
                    type="service"
                />
            )}
        </div>
    );
};

export default Services;