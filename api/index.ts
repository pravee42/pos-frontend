// frontend/api/index.ts
import {
    User, PaymentMethod, Product, Customer, Supplier, SaleInvoice,
    Purchase, ServiceJob, Payment, ExpenseCategory, Expense
} from '../types';

// IMPORTANT: Ensure this matches your backend's URL.
// Use process.env.VITE_API_URL for a Vite-based project to be configured in .env
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002/api';

interface ApiResponse<T> {
    data?: T;
    message: string;
    token?: string;
    user?: User; // For login response
}

let authToken: string | null = localStorage.getItem('authToken');

export const setAuthToken = (token: string | null) => {
    authToken = token;
    if (token) {
        localStorage.setItem('authToken', token);
    } else {
        localStorage.removeItem('authToken');
    }
};

const callApi = async <T>(
    endpoint: string,
    method: string = 'GET',
    data: any = null,
    requiresAuth: boolean = true
): Promise<T> => { // Changed return type to T directly for convenience
    const headers: HeadersInit = {
        'Content-Type': 'application/json',
    };

    if (requiresAuth && authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
    }

    const config: RequestInit = {
        method,
        headers,
    };

    if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
        config.body = JSON.stringify(data);
    }

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || `API Error: ${response.statusText}`);
        }

        // For DELETE operations, response might be empty
        if (response.status === 204 || response.headers.get('content-length') === '0') {
             return {} as T; // Return an empty object or null if T can be null
        }
        const responseData = await response.json();
        return responseData as T;
    } catch (error: any) {
        console.error(`API Call Failed - ${method} ${endpoint}:`, error);
        throw new Error(error.message || 'An unknown error occurred');
    }
};

// --- AUTH API ---
export const login = async (email: string, password_provided: string): Promise<User | null> => {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password: password_provided }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            console.error('Login failed:', errorData.message);
            return null;
        }

        const responseData = await response.json();
        setAuthToken(responseData.token);
        return responseData.user;
    } catch (error) {
        console.error('Login API error:', error);
        return null;
    }
};

// --- USERS API (Admin Only) ---
export const getUsers = async (): Promise<User[]> => callApi<User[]>('/users');
export const addUser = async (user: Omit<User, 'id' | 'avatarUrl'>): Promise<User> => callApi<User>('/users', 'POST', user);
export const updateUser = async (user: User): Promise<User> => callApi<User>(`/users/${user.id}`, 'PUT', user);
export const deleteUser = async (id: string): Promise<void> => callApi<void>(`/users/${id}`, 'DELETE');
export const deleteManyUsers = async (ids: string[]): Promise<void> => callApi<void>('/users/delete-many', 'POST', { ids });

// --- CUSTOMERS API ---
export const getCustomers = async (): Promise<Customer[]> => callApi<Customer[]>('/customers');
export const addCustomer = async (customer: Omit<Customer, 'id' | 'balance' | 'servicesCompleted'>): Promise<Customer> => callApi<Customer>('/customers', 'POST', customer);
export const updateCustomer = async (customer: Customer): Promise<Customer> => callApi<Customer>(`/customers/${customer.id}`, 'PUT', customer);
export const deleteCustomer = async (id: string): Promise<void> => callApi<void>(`/customers/${id}`, 'DELETE');
export const deleteManyCustomers = async (ids: string[]): Promise<void> => callApi<void>('/customers/delete-many', 'POST', { ids });

// --- SUPPLIERS API ---
export const getSuppliers = async (): Promise<Supplier[]> => callApi<Supplier[]>('/suppliers');
export const addSupplier = async (supplier: Omit<Supplier, 'id' | 'balance'>): Promise<Supplier> => callApi<Supplier>('/suppliers', 'POST', supplier);
export const updateSupplier = async (supplier: Supplier): Promise<Supplier> => callApi<Supplier>(`/suppliers/${supplier.id}`, 'PUT', supplier);
export const deleteSupplier = async (id: string): Promise<void> => callApi<void>(`/suppliers/${id}`, 'DELETE');
export const deleteManySuppliers = async (ids: string[]): Promise<void> => callApi<void>('/suppliers/delete-many', 'POST', { ids });

// --- PRODUCTS API ---
export const getProducts = async (): Promise<Product[]> => callApi<Product[]>('/products');
export const addProduct = async (product: Omit<Product, 'id'>): Promise<Product> => callApi<Product>('/products', 'POST', product);
export const updateProduct = async (product: Product): Promise<Product> => callApi<Product>(`/products/${product.id}`, 'PUT', product);
export const deleteProduct = async (id: string): Promise<void> => callApi<void>(`/products/${id}`, 'DELETE');
export const deleteManyProducts = async (ids: string[]): Promise<void> => callApi<void>('/products/delete-many', 'POST', { ids });

// --- SALES API ---
export const getSales = async (): Promise<SaleInvoice[]> => callApi<SaleInvoice[]>('/sales');
export const addSale = async (sale: Omit<SaleInvoice, 'id'>): Promise<SaleInvoice> => callApi<SaleInvoice>('/sales', 'POST', sale);
export const updateSale = async (sale: SaleInvoice): Promise<SaleInvoice> => callApi<SaleInvoice>(`/sales/${sale.id}`, 'PUT', sale);
export const deleteSale = async (id: string): Promise<void> => callApi<void>(`/sales/${id}`, 'DELETE');
export const deleteManySales = async (ids: string[]): Promise<void> => callApi<void>('/sales/delete-many', 'POST', { ids });

// --- PURCHASES API ---
export const getPurchases = async (): Promise<Purchase[]> => callApi<Purchase[]>('/purchases');
export const addPurchase = async (purchase: Omit<Purchase, 'id'>): Promise<Purchase> => callApi<Purchase>('/purchases', 'POST', purchase);
export const updatePurchase = async (purchase: Purchase): Promise<Purchase> => callApi<Purchase>(`/purchases/${purchase.id}`, 'PUT', purchase);
export const deletePurchase = async (id: string): Promise<void> => callApi<void>(`/purchases/${id}`, 'DELETE');
export const deleteManyPurchases = async (ids: string[]): Promise<void> => callApi<void>('/purchases/delete-many', 'POST', { ids });

// --- SERVICES API ---
export const getServices = async (): Promise<ServiceJob[]> => callApi<ServiceJob[]>('/services');
export const addService = async (service: Omit<ServiceJob, 'id'>): Promise<ServiceJob> => callApi<ServiceJob>('/services', 'POST', service);
export const updateService = async (service: ServiceJob): Promise<ServiceJob> => callApi<ServiceJob>(`/services/${service.id}`, 'PUT', service);
export const deleteService = async (id: string): Promise<void> => callApi<void>(`/services/${id}`, 'DELETE');
export const deleteManyServices = async (ids: string[]): Promise<void> => callApi<void>('/services/delete-many', 'POST', { ids });

// --- PAYMENTS API ---
export const getPayments = async (): Promise<Payment[]> => callApi<Payment[]>('/payments');
export const addPayment = async (payment: Omit<Payment, 'id'>): Promise<Payment> => callApi<Payment>('/payments', 'POST', payment);
export const updatePayment = async (payment: Payment): Promise<Payment> => callApi<Payment>(`/payments/${payment.id}`, 'PUT', payment);
export const deletePayment = async (id: string): Promise<void> => callApi<void>(`/payments/${id}`, 'DELETE');
export const deleteManyPayments = async (ids: string[]): Promise<void> => callApi<void>('/payments/delete-many', 'POST', { ids });

// --- PAYMENT METHODS API ---
export const getPaymentMethods = async (): Promise<PaymentMethod[]> => callApi<PaymentMethod[]>('/payment-methods');
export const addPaymentMethod = async (name: string): Promise<PaymentMethod> => callApi<PaymentMethod>('/payment-methods', 'POST', { name });
export const updatePaymentMethod = async (pm: PaymentMethod): Promise<PaymentMethod> => callApi<PaymentMethod>(`/payment-methods/${pm.id}`, 'PUT', pm);
export const deletePaymentMethod = async (id: string): Promise<void> => callApi<void>(`/payment-methods/${id}`, 'DELETE');

// --- EXPENSES API ---
export const getExpenses = async (): Promise<Expense[]> => callApi<Expense[]>('/expenses');
export const addExpense = async (expense: Omit<Expense, 'id'>): Promise<Expense> => callApi<Expense>('/expenses', 'POST', expense);
export const updateExpense = async (expense: Expense): Promise<Expense> => callApi<Expense>(`/expenses/${expense.id}`, 'PUT', expense);
export const deleteExpense = async (id: string): Promise<void> => callApi<void>(`/expenses/${id}`, 'DELETE');
export const deleteManyExpenses = async (ids: string[]): Promise<void> => callApi<void>('/expenses/delete-many', 'POST', { ids });

// --- EXPENSE CATEGORIES API ---
export const getExpenseCategories = async (): Promise<ExpenseCategory[]> => callApi<ExpenseCategory[]>('/expense-categories');
export const addExpenseCategory = async (name: string): Promise<ExpenseCategory> => callApi<ExpenseCategory>('/expense-categories', 'POST', { name });
export const updateExpenseCategory = async (category: ExpenseCategory): Promise<ExpenseCategory> => callApi<ExpenseCategory>(`/expense-categories/${category.id}`, 'PUT', category);
export const deleteExpenseCategory = async (id: string): Promise<void> => callApi<void>(`/expense-categories/${id}`, 'DELETE');


const api = {
    login,
    getUsers, addUser, updateUser, deleteUser, deleteManyUsers,
    getCustomers, addCustomer, updateCustomer, deleteCustomer, deleteManyCustomers,
    getSuppliers, addSupplier, updateSupplier, deleteSupplier, deleteManySuppliers,
    getProducts, addProduct, updateProduct, deleteProduct, deleteManyProducts,
    getSales, addSale, updateSale, deleteSale, deleteManySales,
    getPurchases, addPurchase, updatePurchase, deletePurchase, deleteManyPurchases,
    getServices, addService, updateService, deleteService, deleteManyServices,
    getPayments, addPayment, updatePayment, deletePayment, deleteManyPayments,
    getPaymentMethods, addPaymentMethod, updatePaymentMethod, deletePaymentMethod,
    getExpenses, addExpense, updateExpense, deleteExpense, deleteManyExpenses,
    getExpenseCategories, addExpenseCategory, updateExpenseCategory, deleteExpenseCategory,
};

export default api;