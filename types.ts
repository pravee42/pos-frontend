// FIX: Define and export all necessary types for the application.
// This file previously contained dummy data, causing circular dependencies and import errors.

export enum UserRole {
    Admin = 'Admin',
    Sales = 'Sales',
    Mechanic = 'Mechanic',
}

export interface User {
    id: string;
    name: string;
    email: string;
    password?: string;
    role: UserRole;
    avatarUrl: string;
}

export interface PaymentMethod {
    id: string;
    name: string;
    balance: number;
}

export interface Product {
    id: string;
    name: string;
    category: 'Bike' | 'Spare Part' | 'Accessory';
    stock: number;
    reorderLevel: number;
    brand: string;
    hsnSacCode: string;
    mrp: number;
    purchase_price: number | string;
    selling_price: number | string;
    cgst: number;
    sgst: number;
    supplierId: string;
    chassisNumber?: string;
    engineNumber?: string;
    color?: string;
}

export interface Customer {
    id: string;
    name: string;
    phone: string;
    email: string;
    address: string;
    gstin: string;
    pan: string;
    folioNumber: string;
    openingBalance: number;
    balance: number;
    servicesCompleted: number;
}

export interface Supplier {
    id: string;
    name: string;
    phone: string;
    email: string;
    address: string;
    gstin: string;
    pan: string;
    folioNumber: string;
    openingBalance: number;
    balance: number;
}

export interface SaleItem {
    productId: string;
    productName: string;
    quantity: number;
    rate: number;
    gst: number;
}

export interface PurchaseItem {
    productId: string;
    productName: string;
    quantity: number;
    rate: number;
    gst: number;
}

export interface PaymentDetail {
    methodId: string;
    amount: number;
}

export interface SaleInvoice {
    id: string;
    date: string;
    customerId: string;
    customerName: string;
    items: SaleItem[];
    subtotal: number;
    gstTotal: number;
    grandTotal: number;
    paymentDetails: PaymentDetail[];
    balance: number;
    status: 'Paid' | 'Partial' | 'Unpaid';
}

export interface Purchase {
    id: string;
    date: string;
    supplierId: string;
    supplierName: string;
    items: PurchaseItem[];
    subtotal: number;
    gstTotal: number;
    grandTotal: number;
    paymentDetails: PaymentDetail[];
    balance: number;
    status: 'Paid' | 'Partial' | 'Unpaid';
}

export interface ServiceCharge {
    name: string;
    rate: number;
    gst: number;
}

export interface ServiceJob {
    id: string;
    date: string;
    jobNo: string;
    customerName: string;
    vehicleModel: string;
    vehicleKM: number;
    serviceType: 'Free' | 'Paid';
    partsUsed: SaleItem[];
    serviceCharges: ServiceCharge[];
    mechanic: string;
    grandTotal: number;
    status: 'Completed' | 'In Progress' | 'Pending';
}

export interface Payment {
    id: string;
    date: string;
    type: 'Customer' | 'Supplier';
    partyName: string;
    amount: number;
    mode: string;
    reference?: string;
}

export interface ExpenseCategory {
    id: string;
    name: string;
}

export interface Expense {
    id: string;
    date: string;
    categoryId: string;
    categoryName: string;
    description: string;
    amount: number;
    paymentMethod: string;
}