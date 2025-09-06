import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { Product, SaleInvoice, Payment, Expense, PaymentMethod } from '../types';
import api from '../api';
import { CreditCardIcon } from '../components/icons/Icons';

const StatCard: React.FC<{ title: string; value: string; description: string }> = ({ title, value, description }) => (
    <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
        </CardHeader>
        <CardContent>
            <div className="text-2xl font-bold">{value}</div>
            <p className="text-xs text-muted-foreground">{description}</p>
        </CardContent>
    </Card>
);

const CashFlowCard: React.FC<{ payments: Payment[]; expenses: Expense[] }> = ({ payments, expenses }) => {
    const totalInflow = payments
        .filter(p => p.type === 'Customer')
        .reduce((acc, p) => acc + p.amount, 0);

    const totalOutflow = payments
        .filter(p => p.type === 'Supplier')
        .reduce((acc, p) => acc + p.amount, 0) + expenses.reduce((acc, e) => acc + e.amount, 0);

    const netFlow = totalInflow - totalOutflow;

    return (
         <Card>
            <CardHeader>
                <CardTitle>Cash Flow</CardTitle>
                <CardDescription>Summary of cash movements.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                    <span className="font-medium text-green-800">Total Inflow</span>
                    <span className="font-bold text-lg text-green-600">₹{totalInflow.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                    <span className="font-medium text-red-800">Total Outflow</span>
                    <span className="font-bold text-lg text-red-600">₹{totalOutflow.toLocaleString()}</span>
                </div>
                 <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg border-t-2 border-primary">
                    <span className="font-medium text-primary">Net Flow</span>
                    <span className={`font-bold text-lg ${netFlow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        ₹{netFlow.toLocaleString()}
                    </span>
                </div>
            </CardContent>
        </Card>
    );
};

const PaymentBalancesCard: React.FC<{ paymentMethods: PaymentMethod[] }> = ({ paymentMethods }) => (
    <Card>
        <CardHeader>
            <CardTitle>Cash & Bank Balances</CardTitle>
            <CardDescription>Current balance in each account.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            {paymentMethods.map(pm => (
                 <div key={pm.id} className="flex items-center p-3 bg-secondary rounded-lg">
                    <CreditCardIcon className="h-6 w-6 text-muted-foreground mr-4"/>
                    <div className="flex-1">
                        <p className="font-medium">{pm.name}</p>
                    </div>
                    <span className="font-bold text-lg text-primary">₹{pm.balance.toLocaleString()}</span>
                </div>
            ))}
        </CardContent>
    </Card>
);

const LowStockItems: React.FC<{products: Product[]}> = ({products}) => {
    const lowStock = products.filter(p => p.stock <= p.reorderLevel);
    return (
        <Card className="col-span-1 lg:col-span-3">
            <CardHeader>
                <CardTitle>Low Stock Alerts</CardTitle>
                <CardDescription>Products that need to be reordered soon.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Product</TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead className="text-right">Stock</TableHead>
                            <TableHead className="text-right">Reorder Level</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {lowStock.length === 0 ? (
                            <TableRow><TableCell colSpan={4} className="text-center">All stock levels are healthy.</TableCell></TableRow>
                        ) : lowStock.map((product: Product) => (
                            <TableRow key={product.id}>
                                <TableCell className="font-medium">{product.name}</TableCell>
                                <TableCell>{product.category}</TableCell>
                                <TableCell className="text-right"><Badge variant="warning">{product.stock}</Badge></TableCell>
                                <TableCell className="text-right">{product.reorderLevel}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
};

const Dashboard: React.FC = () => {
    const [sales, setSales] = useState<SaleInvoice[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [payments, setPayments] = useState<Payment[]>([]);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
    const [monthlySalesPurchases, setMonthlySalesPurchases] = useState<{ name: string; sales: number; purchases: number }[]>([]);
    const [paymentModesDistribution, setPaymentModesDistribution] = useState<{ name: string; value: number }[]>([]);

    useEffect(() => {
        const loadData = async () => {
            const [salesData, productsData, paymentsData, expensesData, paymentMethodsData, purchasesData] = await Promise.all([
                api.getSales(),
                api.getProducts(),
                api.getPayments(),
                api.getExpenses(),
                api.getPaymentMethods(),
                api.getPurchases(),
            ]);
            setSales(salesData);
            setProducts(productsData);
            setPayments(paymentsData);
            setExpenses(expensesData);
            setPaymentMethods(paymentMethodsData);

            // Process data for monthly sales and purchases
            const salesByMonth: { [key: string]: number } = {};
            salesData.forEach(sale => {
                const month = new Date(sale.date).toLocaleString('en-US', { month: 'short' });
                salesByMonth[month] = (salesByMonth[month] || 0) + sale.grandTotal;
            });

            const purchasesByMonth: { [key: string]: number } = {};
            purchasesData.forEach(purchase => {
                const month = new Date(purchase.date).toLocaleString('en-US', { month: 'short' });
                purchasesByMonth[month] = (purchasesByMonth[month] || 0) + purchase.grandTotal;
            });

            const months = Array.from(new Set([...Object.keys(salesByMonth), ...Object.keys(purchasesByMonth)]));
            const monthlyData = months.map(month => ({
                name: month,
                sales: salesByMonth[month] || 0,
                purchases: purchasesByMonth[month] || 0,
            }));
            setMonthlySalesPurchases(monthlyData);

            // Process data for payment modes distribution
            const paymentModesCount: { [key: string]: number } = {};
            paymentsData.forEach(payment => {
                const method = paymentMethodsData.find(pm => pm.id === payment.mode)?.name || payment.mode;
                paymentModesCount[method] = (paymentModesCount[method] || 0) + payment.amount;
            });
            const paymentModesDist = Object.entries(paymentModesCount).map(([name, value]) => ({ name, value }));
            setPaymentModesDistribution(paymentModesDist);
        };
        loadData();
    }, []);

    const totalSales = sales.reduce((acc, s) => acc + s.grandTotal, 0);
    const PIE_COLORS = ['#0F57F0', '#57F00F', '#FBBF24', '#F00F57'];

    return (
        <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard title="Total Revenue" value={`₹${totalSales.toLocaleString()}`} description="+20.1% from last month" />
                <StatCard title="Total Sales" value={`+${sales.length.toLocaleString()}`} description="Number of invoices generated" />
                <StatCard title="New Customers" value="+2" description="+180.1% from last month" />
                <StatCard title="Inventory Items" value={`${products.length.toLocaleString()}`} description="Total products tracked" />
            </div>

            <div className="grid gap-4 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
                 <div className="xl:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Sales & Purchases Overview</CardTitle>
                        </CardHeader>
                        <CardContent className="pl-2">
                            <ResponsiveContainer width="100%" height={350}>
                                <BarChart data={monthlySalesPurchases}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                                    <XAxis dataKey="name" stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} />
                                    <YAxis stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value / 1000}k`} />
                                    <Tooltip cursor={{ fill: '#F1F5F9' }} contentStyle={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', color: '#020817' }}/>
                                    <Legend />
                                    <Bar dataKey="sales" fill="#0F57F0" name="Sales" radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="purchases" fill="#FBBF24" name="Purchases" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </div>
                <div className="space-y-4">
                    <CashFlowCard payments={payments} expenses={expenses} />
                </div>
            </div>
             <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <LowStockItems products={products} />
                <div className="lg:col-span-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <PaymentBalancesCard paymentMethods={paymentMethods} />
                    <Card>
                        <CardHeader>
                            <CardTitle>Payment Modes</CardTitle>
                            <CardDescription>Distribution of payment methods.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={250}>
                                <PieChart>
                                    <Pie data={paymentModesDistribution} cx="50%" cy="50%" labelLine={false} outerRadius={80} fill="#8884d8" dataKey="value" nameKey="name" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                                        {paymentModesDistribution.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0' }}/>
                                </PieChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
