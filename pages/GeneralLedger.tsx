
import React, { useState, useMemo, useEffect } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { SaleInvoice, Purchase, ServiceJob, Payment, Expense } from '../types';
import api from '../api';
import { ArrowUpDownIcon } from '../components/icons/Icons';

interface LedgerEntry {
    date: string;
    account: string;
    particulars: string;
    type: 'Debit' | 'Credit';
    amount: number;
    refId: string;
}

type SortConfig = {
    key: keyof LedgerEntry;
    direction: 'ascending' | 'descending';
} | null;


const GeneralLedger: React.FC = () => {
    const [sales, setSales] = useState<SaleInvoice[]>([]);
    const [purchases, setPurchases] = useState<Purchase[]>([]);
    const [services, setServices] = useState<ServiceJob[]>([]);
    const [payments, setPayments] = useState<Payment[]>([]);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'date', direction: 'ascending' });

    useEffect(() => {
        const fetchData = async () => {
            const [salesData, purchasesData, servicesData, paymentsData, expensesData] = await Promise.all([
                api.getSales(),
                api.getPurchases(),
                api.getServices(),
                api.getPayments(),
                api.getExpenses(),
            ]);
            setSales(salesData);
            setPurchases(purchasesData);
            setServices(servicesData);
            setPayments(paymentsData);
            setExpenses(expensesData);
        };
        fetchData();
    }, []);

    const ledgerEntries = useMemo(() => {
        const entries: LedgerEntry[] = [];

        // Sales
        sales.forEach(s => {
            entries.push({ date: s.date, account: `A/R - ${s.customerName}`, particulars: `Sale to ${s.customerName}`, type: 'Debit', amount: s.grandTotal, refId: s.id });
            entries.push({ date: s.date, account: 'Sales Revenue', particulars: `Invoice ${s.id}`, type: 'Credit', amount: s.subtotal, refId: s.id });
            entries.push({ date: s.date, account: 'GST Output', particulars: `GST on sale ${s.id}`, type: 'Credit', amount: s.gstTotal, refId: s.id });
        });

        // Purchases
        purchases.forEach(p => {
            entries.push({ date: p.date, account: `A/P - ${p.supplierName}`, particulars: `Purchase from ${p.supplierName}`, type: 'Credit', amount: p.grandTotal, refId: p.id });
            entries.push({ date: p.date, account: 'Purchases/Inventory', particulars: `Invoice ${p.id}`, type: 'Debit', amount: p.subtotal, refId: p.id });
            entries.push({ date: p.date, account: 'GST Input', particulars: `GST on purchase ${p.id}`, type: 'Debit', amount: p.gstTotal, refId: p.id });
        });

        // Services
        services.forEach(srv => {
            const partsSubtotal = srv.partsUsed.reduce((sum, item) => sum + item.quantity * item.rate, 0);
            const serviceSubtotal = srv.serviceCharges.reduce((sum, charge) => sum + charge.rate, 0);
            const gstTotal = srv.grandTotal - (partsSubtotal + serviceSubtotal);

            entries.push({ date: srv.date, account: `A/R - ${srv.customerName}`, particulars: `Service for ${srv.customerName}`, type: 'Debit', amount: srv.grandTotal, refId: srv.id });
            if (partsSubtotal > 0) entries.push({ date: srv.date, account: 'Sales Revenue', particulars: `Parts for service ${srv.id}`, type: 'Credit', amount: partsSubtotal, refId: srv.id });
            if (serviceSubtotal > 0) entries.push({ date: srv.date, account: 'Service Revenue', particulars: `Labor for service ${srv.id}`, type: 'Credit', amount: serviceSubtotal, refId: srv.id });
            if (gstTotal > 0) entries.push({ date: srv.date, account: 'GST Output', particulars: `GST on service ${srv.id}`, type: 'Credit', amount: gstTotal, refId: srv.id });
        });

        // Payments
        payments.forEach(p => {
            if (p.type === 'Customer') {
                entries.push({ date: p.date, account: `Cash/Bank - ${p.mode}`, particulars: `Payment from ${p.partyName}`, type: 'Debit', amount: p.amount, refId: p.id });
                entries.push({ date: p.date, account: `A/R - ${p.partyName}`, particulars: `Received via ${p.mode}`, type: 'Credit', amount: p.amount, refId: p.id });
            } else { // Supplier
                entries.push({ date: p.date, account: `A/P - ${p.partyName}`, particulars: `Payment to ${p.partyName}`, type: 'Debit', amount: p.amount, refId: p.id });
                entries.push({ date: p.date, account: `Cash/Bank - ${p.mode}`, particulars: `Paid via ${p.mode}`, type: 'Credit', amount: p.amount, refId: p.id });
            }
        });

        // Expenses
        expenses.forEach(e => {
            entries.push({ date: e.date, account: `Expense - ${e.categoryName}`, particulars: e.description, type: 'Debit', amount: e.amount, refId: e.id });
            entries.push({ date: e.date, account: `Cash/Bank - ${e.paymentMethod}`, particulars: `Payment for ${e.categoryName}`, type: 'Credit', amount: e.amount, refId: e.id });
        });
        
        return entries;

    }, [sales, purchases, services, payments, expenses]);

    const sortedAndFilteredEntries = useMemo(() => {
        let sortableItems = [...ledgerEntries];
        if (sortConfig !== null) {
            sortableItems.sort((a, b) => {
                if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'ascending' ? -1 : 1;
                if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'ascending' ? 1 : -1;
                return 0;
            });
        }
        return sortableItems.filter(e =>
            e.account.toLowerCase().includes(searchTerm.toLowerCase()) ||
            e.particulars.toLowerCase().includes(searchTerm.toLowerCase()) ||
            e.refId.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [ledgerEntries, searchTerm, sortConfig]);

    const requestSort = (key: keyof LedgerEntry) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const SortableHeader: React.FC<{ sortKey: keyof LedgerEntry, children: React.ReactNode }> = ({ sortKey, children }) => (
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
                <CardHeader>
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                        <div>
                            <CardTitle>General Ledger</CardTitle>
                            <CardDescription>A complete record of all financial transactions.</CardDescription>
                        </div>
                         <Input 
                            placeholder="Search by account, particulars, ref..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full md:w-80"
                        />
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <SortableHeader sortKey="date">Date</SortableHeader>
                                <SortableHeader sortKey="account">Account</SortableHeader>
                                <TableHead>Particulars</TableHead>
                                <TableHead className="text-right">Debit</TableHead>
                                <TableHead className="text-right">Credit</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sortedAndFilteredEntries.map((entry, index) => (
                                <TableRow key={`${entry.refId}-${entry.account}-${entry.type}-${index}`}>
                                    <TableCell>{entry.date}</TableCell>
                                    <TableCell className="font-medium">{entry.account}</TableCell>
                                    <TableCell>{entry.particulars} <span className="text-xs text-muted-foreground">({entry.refId})</span></TableCell>
                                    <TableCell className="text-right text-green-600">
                                        {entry.type === 'Debit' ? `₹${entry.amount.toLocaleString()}`: '-'}
                                    </TableCell>
                                    <TableCell className="text-right text-red-600">
                                        {entry.type === 'Credit' ? `₹${entry.amount.toLocaleString()}` : '-'}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
};

export default GeneralLedger;
