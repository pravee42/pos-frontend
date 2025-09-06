import { customers } from './state';
import { Customer } from '../types';

export const getCustomers = async (): Promise<Customer[]> => Promise.resolve(customers);

export const addCustomer = async (customer: Omit<Customer, 'id' | 'balance' | 'servicesCompleted'>): Promise<Customer> => {
    const newCustomer: Customer = {
        ...customer,
        id: `cust-${Date.now()}`,
        balance: customer.openingBalance || 0,
        servicesCompleted: 0
    };
    customers.push(newCustomer);
    return Promise.resolve(newCustomer);
};

export const updateCustomer = async (customer: Customer): Promise<Customer> => {
    const index = customers.findIndex(c => c.id === customer.id);
    if (index !== -1) {
        customers[index] = customer;
        return Promise.resolve(customer);
    }
    throw new Error("Customer not found");
};

export const deleteCustomer = async (id: string): Promise<void> => {
    const index = customers.findIndex(c => c.id === id);
    if (index !== -1) {
        customers.splice(index, 1);
        return Promise.resolve();
    }
    throw new Error("Customer not found");
};

export const deleteManyCustomers = async (ids: string[]): Promise<void> => {
    ids.forEach(id => {
        const index = customers.findIndex(c => c.id === id);
        if (index !== -1) {
            customers.splice(index, 1);
        }
    });
    return Promise.resolve();
};