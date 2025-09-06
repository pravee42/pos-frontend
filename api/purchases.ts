import { purchases, suppliers, paymentMethods, products } from './state';
import { Purchase } from '../types';

// Helper to update balances related to a purchase
const updatePurchaseBalances = (purchase: Purchase, multiplier: 1 | -1) => {
    const supplier = suppliers.find(s => s.id === purchase.supplierId);
    if (supplier) {
        supplier.balance += purchase.grandTotal * multiplier;
        purchase.paymentDetails.forEach(p => {
            supplier.balance -= p.amount * multiplier;
        });
    }

    purchase.paymentDetails.forEach(p => {
        const pm = paymentMethods.find(m => m.id === p.methodId);
        if (pm) {
            pm.balance -= p.amount * multiplier;
        }
    });

    // Update stock
    purchase.items.forEach(item => {
        const product = products.find(p => p.id === item.productId);
        if(product) {
            product.stock += item.quantity * multiplier;
        }
    });
};

export const getPurchases = async (): Promise<Purchase[]> => Promise.resolve(purchases);

export const addPurchase = async (purchase: Purchase): Promise<Purchase> => {
    const newPurchase = { ...purchase, id: `PUR-${Date.now()}` };
    purchases.push(newPurchase);
    updatePurchaseBalances(newPurchase, 1);
    return Promise.resolve(newPurchase);
};

export const updatePurchase = async (purchase: Purchase): Promise<Purchase> => {
    const index = purchases.findIndex(p => p.id === purchase.id);
    if (index !== -1) {
        const oldPurchase = purchases[index];
        updatePurchaseBalances(oldPurchase, -1); // Revert old
        purchases[index] = purchase;
        updatePurchaseBalances(purchase, 1); // Apply new
        return Promise.resolve(purchase);
    }
    throw new Error("Purchase not found");
};

export const deletePurchase = async (id: string): Promise<void> => {
    const index = purchases.findIndex(p => p.id === id);
    if (index !== -1) {
        const purchaseToDelete = purchases[index];
        updatePurchaseBalances(purchaseToDelete, -1); // Revert
        purchases.splice(index, 1);
        return Promise.resolve();
    }
    throw new Error("Purchase not found");
};

export const deleteManyPurchases = async (ids: string[]): Promise<void> => {
    for (const id of ids) {
        await deletePurchase(id);
    }
    return Promise.resolve();
};