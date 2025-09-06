import {
    users as initialUsers,
    products as initialProducts,
    customers as initialCustomers,
    suppliers as initialSuppliers,
    sales as initialSales,
    purchases as initialPurchases,
    services as initialServices,
    payments as initialPayments,
    paymentMethods as initialPaymentMethods,
    expenses as initialExpenses,
    expenseCategories as initialExpenseCategories,
} from '../data/dummyData';
import { Customer, Expense, ExpenseCategory, Payment, PaymentMethod, Product, Purchase, SaleInvoice, ServiceJob, Supplier, User } from '../types';

// Create deep copies for a mutable in-memory state
export const users: User[] = JSON.parse(JSON.stringify(initialUsers));
export const products: Product[] = JSON.parse(JSON.stringify(initialProducts));
export const customers: Customer[] = JSON.parse(JSON.stringify(initialCustomers));
export const suppliers: Supplier[] = JSON.parse(JSON.stringify(initialSuppliers));
export const sales: SaleInvoice[] = JSON.parse(JSON.stringify(initialSales));
export const purchases: Purchase[] = JSON.parse(JSON.stringify(initialPurchases));
export const services: ServiceJob[] = JSON.parse(JSON.stringify(initialServices));
export const payments: Payment[] = JSON.parse(JSON.stringify(initialPayments));
export const paymentMethods: PaymentMethod[] = JSON.parse(JSON.stringify(initialPaymentMethods));
export const expenses: Expense[] = JSON.parse(JSON.stringify(initialExpenses));
export const expenseCategories: ExpenseCategory[] = JSON.parse(JSON.stringify(initialExpenseCategories));
