import { payments, paymentMethods, customers, suppliers } from './state';
import { Payment, PaymentMethod } from '../types';

// Helper to update balances
const updateBalances = (payment: Payment, multiplier: 1 | -1) => {
    if (payment.type === 'Customer') {
        const customer = customers.find(c => c.name === payment.partyName);
        if(customer) customer.balance -= payment.amount * multiplier;
    } else {
        const supplier = suppliers.find(s => s.name === payment.partyName);
        if(supplier) supplier.balance -= payment.amount * multiplier;
    }

    const pm = paymentMethods.find(p => p.name === payment.mode);
    if(pm) {
        if(payment.type === 'Customer') pm.balance += payment.amount * multiplier;
        else pm.balance -= payment.amount * multiplier;
    }
}

export const getPayments = async (): Promise<Payment[]> => Promise.resolve(payments);
export const getPaymentMethods = async (): Promise<PaymentMethod[]> => Promise.resolve(paymentMethods);

export const addPayment = async (payment: Omit<Payment, 'id'>): Promise<Payment> => {
    const newPayment = { ...payment, id: `pay-${Date.now()}` };
    payments.push(newPayment);
    updateBalances(newPayment, 1);
    return Promise.resolve(newPayment);
};

export const updatePayment = async (payment: Payment): Promise<Payment> => {
    const index = payments.findIndex(p => p.id === payment.id);
    if (index !== -1) {
        const oldPayment = payments[index];
        updateBalances(oldPayment, -1); // Revert old
        payments[index] = payment;
        updateBalances(payment, 1); // Apply new
        return Promise.resolve(payment);
    }
    throw new Error("Payment not found");
};

export const deletePayment = async (id: string): Promise<void> => {
    const index = payments.findIndex(p => p.id === id);
    if (index !== -1) {
        const paymentToDelete = payments[index];
        updateBalances(paymentToDelete, -1); // Revert
        payments.splice(index, 1);
        return Promise.resolve();
    }
    throw new Error("Payment not found");
};

export const deleteManyPayments = async (ids: string[]): Promise<void> => {
    for (const id of ids) {
        await deletePayment(id);
    }
    return Promise.resolve();
};

export const addPaymentMethod = async (name: string): Promise<PaymentMethod> => {
    const newMethod = { id: `pm-${Date.now()}`, name, balance: 0 };
    paymentMethods.push(newMethod);
    return Promise.resolve(newMethod);
};

export const updatePaymentMethod = async (pm: PaymentMethod): Promise<PaymentMethod> => {
    const index = paymentMethods.findIndex(p => p.id === pm.id);
    if (index !== -1) {
        paymentMethods[index] = pm;
        return Promise.resolve(pm);
    }
    throw new Error("Payment method not found");
};
export const deletePaymentMethod = async (id: string): Promise<void> => {
    const index = paymentMethods.findIndex(p => p.id === id);
    if (index !== -1) {
        paymentMethods.splice(index, 1);
        return Promise.resolve();
    }
    throw new Error("Payment method not found");
};