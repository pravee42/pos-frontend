import { suppliers } from './state';
import { Supplier } from '../types';

export const getSuppliers = async (): Promise<Supplier[]> => Promise.resolve(suppliers);

export const addSupplier = async (supplier: Omit<Supplier, 'id' | 'balance'>): Promise<Supplier> => {
    const newSupplier: Supplier = {
        ...supplier,
        id: `supp-${Date.now()}`,
        balance: supplier.openingBalance || 0,
    };
    suppliers.push(newSupplier);
    return Promise.resolve(newSupplier);
};
export const updateSupplier = async (supplier: Supplier): Promise<Supplier> => {
    const index = suppliers.findIndex(s => s.id === supplier.id);
    if (index !== -1) {
        suppliers[index] = supplier;
        return Promise.resolve(supplier);
    }
    throw new Error("Supplier not found");
};
export const deleteSupplier = async (id: string): Promise<void> => {
    const index = suppliers.findIndex(s => s.id === id);
    if (index !== -1) {
        suppliers.splice(index, 1);
        return Promise.resolve();
    }
    throw new Error("Supplier not found");
};
export const deleteManySuppliers = async (ids: string[]): Promise<void> => {
    ids.forEach(id => {
        const index = suppliers.findIndex(c => c.id === id);
        if (index !== -1) {
            suppliers.splice(index, 1);
        }
    });
    return Promise.resolve();
};