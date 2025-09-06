import React, { useState, useMemo, useEffect } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Expense, ExpenseCategory, PaymentMethod } from '../types';
import { Drawer } from '../components/ui/Drawer';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { Select } from '../components/ui/Select';
import { ArrowUpDownIcon, EditIcon, TrashIcon } from '../components/icons/Icons';
import api from '../api';
import { Dialog } from '../components/ui/Dialog';
import { Checkbox } from '../components/ui/Checkbox';

type SortConfig = {
    key: keyof Expense;
    direction: 'ascending' | 'descending';
} | null;

interface ExpenseFormProps {
    onSave: (expense: Expense) => void;
    onCancel: () => void;
    initialData: Expense | null;
    categories: ExpenseCategory[];
    paymentMethods: PaymentMethod[];
}

const ExpenseForm: React.FC<ExpenseFormProps> = ({ onSave, onCancel, initialData, categories, paymentMethods }) => {
    const [formData, setFormData] = useState<Omit<Expense, 'id'>>({
        date: new Date().toISOString().substring(0, 10),
        categoryId: '',
        categoryName: '',
        description: '',
        amount: 0,
        paymentMethod: '',
    });

    useEffect(() => {
        if (initialData) {
            setFormData(initialData);
        } else {
            setFormData({
                date: new Date().toISOString().substring(0, 10),
                categoryId: categories[0]?.id || '',
                categoryName: categories[0]?.name || '',
                description: '',
                amount: 0,
                paymentMethod: paymentMethods[0]?.name || '',
            })
        }
    }, [initialData, categories, paymentMethods]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        const newFormData = {
            ...formData,
            [name]: type === 'number' ? Number(value) : value,
        };

        if (name === 'categoryId') {
            const category = categories.find(c => c.id === value);
            newFormData.categoryName = category?.name || '';
        }

        setFormData(newFormData);
    };

    const handleSubmit = () => {
        const newExpense: Expense = {
            id: initialData?.id || `exp-${Date.now()}`,
            ...formData,
        };
        onSave(newExpense);
    };

    return (
        <div className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <Input id="date" name="date" type="date" value={formData.date} onChange={handleChange} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="categoryId">Category</Label>
                <Select id="categoryId" name="categoryId" value={formData.categoryId} onChange={handleChange}>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </Select>
            </div>
            <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input id="description" name="description" placeholder="e.g., Office rent" value={formData.description} onChange={handleChange} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="amount">Amount</Label>
                <Input id="amount" name="amount" type="number" placeholder="0.00" value={formData.amount} onChange={handleChange} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="paymentMethod">Payment Method</Label>
                <Select id="paymentMethod" name="paymentMethod" value={formData.paymentMethod} onChange={handleChange}>
                    {paymentMethods.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
                </Select>
            </div>
            <div className="flex justify-end gap-2 pt-4 border-t">
                <Button variant="ghost" onClick={onCancel}>Cancel</Button>
                <Button onClick={handleSubmit}>Save Expense</Button>
            </div>
        </div>
    );
};

const Expenses: React.FC = () => {
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [categories, setCategories] = useState<ExpenseCategory[]>([]);
    const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
    
    const [isDrawerOpen, setDrawerOpen] = useState(false);
    const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState<SortConfig>(null);
    const [isConfirmOpen, setConfirmOpen] = useState(false);
    
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [itemToDelete, setItemToDelete] = useState<'single' | 'bulk' | null>(null);
    const [singleDeleteId, setSingleDeleteId] = useState<string | null>(null);

    const fetchData = async () => {
        const [expensesData, categoriesData, paymentMethodsData] = await Promise.all([
            api.getExpenses(),
            api.getExpenseCategories(),
            api.getPaymentMethods(),
        ]);
        setExpenses(expensesData);
        setCategories(categoriesData);
        setPaymentMethods(paymentMethodsData);
    };

    useEffect(() => {
        fetchData();
    }, []);

    const sortedAndFilteredExpenses = useMemo(() => {
        let sortableItems = [...expenses];
        if (sortConfig !== null) {
            sortableItems.sort((a, b) => {
                if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'ascending' ? -1 : 1;
                if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'ascending' ? 1 : -1;
                return 0;
            });
        }
        return sortableItems.filter(e =>
            e.categoryName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            e.description.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [expenses, searchTerm, sortConfig]);

    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setSelectedIds(sortedAndFilteredExpenses.map(item => item.id));
        } else {
            setSelectedIds([]);
        }
    };

    const handleSelectOne = (id: string) => {
        setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    };

    const handleAddNew = () => {
        setEditingExpense(null);
        setDrawerOpen(true);
    };

    const handleEdit = (expense: Expense) => {
        setEditingExpense(expense);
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
            await api.deleteExpense(singleDeleteId);
        } else if (itemToDelete === 'bulk') {
            await api.deleteManyExpenses(selectedIds);
            setSelectedIds([]);
        }
        fetchData();
        setConfirmOpen(false);
        setItemToDelete(null);
        setSingleDeleteId(null);
    };

    const handleSaveExpense = async (expense: Expense) => {
        if (editingExpense) {
            await api.updateExpense(expense);
        } else {
            await api.addExpense(expense);
        }
        fetchData();
        setDrawerOpen(false);
        setEditingExpense(null);
    };

    const requestSort = (key: keyof Expense) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };
    
    const SortableHeader: React.FC<{ sortKey: keyof Expense, children: React.ReactNode }> = ({ sortKey, children }) => (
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
                        <CardTitle>Expenses</CardTitle>
                        <CardDescription>Manage all your business expenses.</CardDescription>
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
                                    placeholder="Search expenses..." 
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full md:w-64"
                                />
                                <Button onClick={handleAddNew} className="flex-shrink-0">Add New Expense</Button>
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
                                        indeterminate={selectedIds.length > 0 && selectedIds.length < sortedAndFilteredExpenses.length}
                                        checked={selectedIds.length === sortedAndFilteredExpenses.length && sortedAndFilteredExpenses.length > 0}
                                        onChange={handleSelectAll}
                                    />
                                </TableHead>
                                <SortableHeader sortKey="date">Date</SortableHeader>
                                <SortableHeader sortKey="categoryName">Category</SortableHeader>
                                <TableHead>Description</TableHead>
                                <SortableHeader sortKey="amount">Amount</SortableHeader>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sortedAndFilteredExpenses.map((expense: Expense) => (
                                <TableRow key={expense.id} data-state={selectedIds.includes(expense.id) ? 'selected' : ''}>
                                    <TableCell>
                                        <Checkbox
                                            checked={selectedIds.includes(expense.id)}
                                            onChange={() => handleSelectOne(expense.id)}
                                        />
                                    </TableCell>
                                    <TableCell>{expense.date}</TableCell>
                                    <TableCell className="font-medium">{expense.categoryName}</TableCell>
                                    <TableCell>{expense.description}</TableCell>
                                    <TableCell className="text-right">₹{expense.amount.toLocaleString()}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => handleEdit(expense)}>
                                                <EditIcon className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleDelete(expense.id)}>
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
                title={editingExpense ? 'Edit Expense' : 'Add New Expense'}
                description="Enter the details for the expense."
            >
                <ExpenseForm 
                    onSave={handleSaveExpense} 
                    onCancel={() => setDrawerOpen(false)} 
                    initialData={editingExpense}
                    categories={categories}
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
                        ? `Are you sure you want to delete the ${selectedIds.length} selected expenses?`
                        : 'Are you sure you want to delete this expense record?'
                    }
                    {' '}This action cannot be undone.
                </p>
            </Dialog>
        </div>
    );
};

export default Expenses;
