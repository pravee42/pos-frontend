import { Product, Customer, Supplier, SaleInvoice, Purchase, ServiceJob, Payment, User, UserRole, PaymentMethod, ExpenseCategory, Expense } from '../types';

export const users: User[] = [
  { id: 'user-1', name: 'Admin User', email: 'admin@example.com', password: 'password', role: UserRole.Admin, avatarUrl: 'https://picsum.photos/id/1005/40/40' },
  { id: 'user-2', name: 'Sales Person', email: 'sales@example.com', password: 'password', role: UserRole.Sales, avatarUrl: 'https://picsum.photos/id/1011/40/40' },
  { id: 'user-3', name: 'Mechanic Pro', email: 'mechanic@example.com', password: 'password', role: UserRole.Mechanic, avatarUrl: 'https://picsum.photos/id/1025/40/40' },
];

export const paymentMethods: PaymentMethod[] = [
    { id: 'pm-1', name: 'Cash', balance: 50000 },
    { id: 'pm-2', name: 'UPI', balance: 125000 },
    { id: 'pm-3', name: 'Card', balance: 0 },
    { id: 'pm-4', name: 'Credit', balance: 0 },
];

export const products: Product[] = [
  { id: 'prod-1', name: 'Honda Activa 6G', category: 'Bike', stock: 5, reorderLevel: 2, brand: 'Honda', hsnSacCode: '8711', mrp: 96000, purchasePrice: 70000, sellingPrice: 75000, cgst: 14, sgst: 14, supplierId: 'sup-2', chassisNumber: 'ME4NC42AXXD12345', engineNumber: 'NC42E-2345678', color: 'Matte Black' },
  { id: 'prod-2', name: 'Engine Oil (1L)', category: 'Spare Part', stock: 45, reorderLevel: 20, brand: 'Castrol', hsnSacCode: '2710', mrp: 550, purchasePrice: 350, sellingPrice: 450, cgst: 9, sgst: 9, supplierId: 'sup-1' },
  { id: 'prod-3', name: 'Helmet - Steelbird', category: 'Accessory', stock: 30, reorderLevel: 10, brand: 'Steelbird', hsnSacCode: '6506', mrp: 1500, purchasePrice: 900, sellingPrice: 1200, cgst: 6, sgst: 6, supplierId: 'sup-1' },
  { id: 'prod-4', name: 'Brake Pad Set', category: 'Spare Part', stock: 18, reorderLevel: 15, brand: 'Honda Genuine', hsnSacCode: '8714', mrp: 400, purchasePrice: 280, sellingPrice: 350, cgst: 14, sgst: 14, supplierId: 'sup-2' },
  { id: 'prod-5', name: 'TVS Jupiter 125', category: 'Bike', stock: 3, reorderLevel: 2, brand: 'TVS', hsnSacCode: '8711', mrp: 105000, purchasePrice: 80000, sellingPrice: 85000, cgst: 14, sgst: 14, supplierId: 'sup-1', chassisNumber: 'MD625BG4XXL54321', engineNumber: 'JT123E-4567890', color: 'White' },
  { id: 'prod-6', name: 'Side Mirror Set', category: 'Accessory', stock: 25, reorderLevel: 10, brand: 'Generic', hsnSacCode: '8714', mrp: 600, purchasePrice: 400, sellingPrice: 500, cgst: 9, sgst: 9, supplierId: 'sup-1' },
  { id: 'prod-7', name: 'Air Filter', category: 'Spare Part', stock: 8, reorderLevel: 10, brand: 'TVS Genuine', hsnSacCode: '8421', mrp: 180, purchasePrice: 120, sellingPrice: 150, cgst: 9, sgst: 9, supplierId: 'sup-1' },
];

export const customers: Customer[] = [
  { id: 'cust-1', name: 'Suresh Kumar', phone: '9876543210', email: 'suresh.k@example.com', address: '123 Main St, Bangalore, KA 560001', gstin: '29ABCDE1234F1Z5', pan: 'ABCDE1234F', folioNumber: 'CUST-001', openingBalance: 5000, balance: 2500, servicesCompleted: 1 },
  { id: 'cust-2', name: 'Anita Sharma', phone: '9876543211', email: 'anita.s@example.com', address: '456 Park Ave, Mumbai, MH 400001', gstin: '27FGHIJ5678K1Z5', pan: 'FGHIJ5678K', folioNumber: 'CUST-002', openingBalance: 0, balance: 46000, servicesCompleted: 0 },
  { id: 'cust-3', name: 'Rajesh Verma', phone: '9876543212', email: 'rajesh.v@example.com', address: '789 Elm Rd, Delhi, DL 110001', gstin: '07LMNOP9012Q1Z5', pan: 'LMNOP9012Q', folioNumber: 'CUST-003', openingBalance: -1000, balance: -500, servicesCompleted: 0 },
];

export const suppliers: Supplier[] = [
  { id: 'sup-1', name: 'ABC Spares Ltd.', phone: '8765432109', email: 'contact@abcspares.com', address: 'Plot 42, Industrial Area, Pune', gstin: '27AAAAA0000A1Z5', pan: 'AAAAA0000A', folioNumber: 'SUPP-001', openingBalance: 10000, balance: 8260 },
  { id: 'sup-2', name: 'Honda Genuine Parts', phone: '8765432108', email: 'support@honda.co.in', address: 'B-12, Sector 5, Noida', gstin: '09BBBBB1111B1Z5', pan: 'BBBBB1111B', folioNumber: 'SUPP-002', openingBalance: 0, balance: 0 },
];

export const sales: SaleInvoice[] = [
  {
    id: 'SALE-001', date: '2023-10-26', customerId: 'cust-1', customerName: 'Suresh Kumar',
    items: [{ productId: 'prod-2', productName: 'Engine Oil (1L)', quantity: 1, rate: 450, gst: 18 }],
    subtotal: 450, gstTotal: 81, grandTotal: 531, 
    paymentDetails: [{ methodId: 'pm-2', amount: 531 }],
    balance: 0,
    status: 'Paid',
  },
  {
    id: 'SALE-002', date: '2023-10-25', customerId: 'cust-2', customerName: 'Anita Sharma',
    items: [{ productId: 'prod-1', productName: 'Honda Activa 6G', quantity: 1, rate: 75000, gst: 28 }],
    subtotal: 75000, gstTotal: 21000, grandTotal: 96000,
    paymentDetails: [{ methodId: 'pm-3', amount: 50000 }],
    balance: 46000,
    status: 'Partial',
  },
];

export const purchases: Purchase[] = [
  {
    id: 'PUR-001', date: '2023-10-20', supplierId: 'sup-1', supplierName: 'ABC Spares Ltd.',
    items: [{ productId: 'prod-2', productName: 'Engine Oil (1L)', quantity: 20, rate: 350, gst: 18 }],
    subtotal: 7000, gstTotal: 1260, grandTotal: 8260,
    paymentDetails: [],
    balance: 8260,
    status: 'Unpaid',
  },
  {
    id: 'PUR-002', date: '2023-10-28', supplierId: 'sup-2', supplierName: 'Honda Genuine Parts',
    items: [{ productId: 'prod-4', productName: 'Brake Pad Set', quantity: 50, rate: 280, gst: 18 }],
    subtotal: 14000, gstTotal: 2520, grandTotal: 16520,
    paymentDetails: [{methodId: 'pm-1', amount: 10000}, {methodId: 'pm-2', amount: 6520}],
    balance: 0,
    status: 'Paid',
  },
];

export const services: ServiceJob[] = [
  {
    id: 'SRV-001', date: '2023-10-22', jobNo: 'SRV1001', customerName: 'Suresh Kumar', vehicleModel: 'Honda Activa',
    vehicleKM: 900, serviceType: 'Free',
    partsUsed: [{ productId: 'prod-4', productName: 'Brake Pad Set', quantity: 1, rate: 350, gst: 18 }],
    serviceCharges: [{ name: '1st Free Service', rate: 0, gst: 0 }],
    mechanic: 'Mechanic Pro', grandTotal: 413, status: 'Completed',
  },
  {
    id: 'SRV-002', date: '2023-10-28', jobNo: 'SRV1002', customerName: 'Rajesh Verma', vehicleModel: 'TVS Jupiter',
    vehicleKM: 2500, serviceType: 'Paid',
    partsUsed: [],
    serviceCharges: [{ name: 'Washing', rate: 250, gst: 18 }],
    mechanic: 'Mechanic Pro', grandTotal: 295, status: 'In Progress',
  },
];

export const payments: Payment[] = [
  { id: 'PAY-001', date: '2023-10-26', type: 'Customer', partyName: 'Suresh Kumar', amount: 531, mode: 'UPI', reference: 'SALE-001' },
  { id: 'PAY-002', date: '2023-10-25', type: 'Customer', partyName: 'Anita Sharma', amount: 50000, mode: 'Card', reference: 'SALE-002' },
  { id: 'PAY-003', date: '2023-10-29', type: 'Supplier', partyName: 'Honda Genuine Parts', amount: 16520, mode: 'UPI', reference: 'PUR-002' },
  { id: 'PAY-004', date: '2023-10-30', type: 'Customer', partyName: 'Suresh Kumar', amount: 413, mode: 'Cash', reference: 'SRV-001' },
];

export const expenseCategories: ExpenseCategory[] = [
  { id: 'exp-cat-1', name: 'Rent' },
  { id: 'exp-cat-2', name: 'Salaries' },
  { id: 'exp-cat-3', name: 'Utilities' },
  { id: 'exp-cat-4', name: 'Marketing' },
];

export const expenses: Expense[] = [
  { id: 'exp-1', date: '2023-10-01', categoryId: 'exp-cat-1', categoryName: 'Rent', description: 'Shop Rent for October', amount: 20000, paymentMethod: 'UPI' },
  { id: 'exp-2', date: '2023-10-05', categoryId: 'exp-cat-3', categoryName: 'Utilities', description: 'Electricity Bill', amount: 3500, paymentMethod: 'UPI' },
  { id: 'exp-3', date: '2023-10-30', categoryId: 'exp-cat-2', categoryName: 'Salaries', description: 'Salaries for October', amount: 50000, paymentMethod: 'Cash' },
];

export const monthlySalesData = [
    { name: 'Jan', sales: 4000, purchases: 2400 },
    { name: 'Feb', sales: 3000, purchases: 1398 },
    { name: 'Mar', sales: 2000, purchases: 9800 },
    { name: 'Apr', sales: 2780, purchases: 3908 },
    { name: 'May', sales: 1890, purchases: 4800 },
    { name: 'Jun', sales: 2390, purchases: 3800 },
    { name: 'Jul', sales: 3490, purchases: 4300 },
];
  
export const paymentModesData = [
    { name: 'Cash', value: 400 },
    { name: 'UPI', value: 300 },
    { name: 'Card', value: 300 },
    { name: 'Credit', value: 200 },
];