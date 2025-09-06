import { sales, customers, paymentMethods, products } from './state';
import { SaleInvoice } from '../types';

// Helper to update balances related to a sale
const updateSaleBalances = (sale: SaleInvoice, multiplier: 1 | -1) => {
    const customer = customers.find(c => c.id === sale.customerId);
    if (customer) {
        customer.balance += sale.grandTotal * multiplier;
        sale.paymentDetails.forEach(p => {
            customer.balance -= p.amount * multiplier;
        });
    }
    sale.paymentDetails.forEach(p => {
        const pm = paymentMethods.find(m => m.id === p.methodId);
        if (pm) {
            pm.balance += p.amount * multiplier;
        }
    });
    // Update stock
    sale.items.forEach(item => {
        const product = products.find(p => p.id === item.productId);
        if(product) {
            product.stock -= item.quantity * multiplier;
        }
    })
};

export const getSales = async (): Promise<SaleInvoice[]> => Promise.resolve(sales);

export const addSale = async (sale: SaleInvoice): Promise<SaleInvoice> => {
    const newSale = { ...sale, id: `SALE-${Date.now()}` };
    sales.push(newSale);
    updateSaleBalances(newSale, 1);
    return Promise.resolve(newSale);
};

export const updateSale = async (sale: SaleInvoice): Promise<SaleInvoice> => {
    const index = sales.findIndex(s => s.id === sale.id);
    if (index !== -1) {
        const oldSale = sales[index];
        updateSaleBalances(oldSale, -1); // Revert old
        sales[index] = sale;
        updateSaleBalances(sale, 1); // Apply new
        return Promise.resolve(sale);
    }
    throw new Error("Sale not found");
};

export const deleteSale = async (id: string): Promise<void> => {
    const index = sales.findIndex(s => s.id === id);
    if (index !== -1) {
        const saleToDelete = sales[index];
        updateSaleBalances(saleToDelete, -1); // Revert
        sales.splice(index, 1);
        return Promise.resolve();
    }
    throw new Error("Sale not found");
};

export const deleteManySales = async (ids: string[]): Promise<void> => {
    for(const id of ids) {
        await deleteSale(id);
    }
    return Promise.resolve();
};