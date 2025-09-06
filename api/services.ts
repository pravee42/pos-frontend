import { services, customers, products } from './state';
import { ServiceJob } from '../types';

// Helper to update balances related to a service job
const updateServiceBalances = (service: ServiceJob, multiplier: 1 | -1) => {
    if (service.status === 'Completed') {
        const customer = customers.find(c => c.name === service.customerName);
        if (customer) {
            customer.balance += service.grandTotal * multiplier;
        }
    }
    // Update stock for parts used
    service.partsUsed.forEach(item => {
        const product = products.find(p => p.id === item.productId);
        if(product) {
            product.stock -= item.quantity * multiplier;
        }
    });
};

export const getServices = async (): Promise<ServiceJob[]> => Promise.resolve(services);

export const addService = async (service: ServiceJob): Promise<ServiceJob> => {
    const newService = { ...service, id: `SRV-${Date.now()}` };
    services.push(newService);
    updateServiceBalances(newService, 1);
    return Promise.resolve(newService);
};

export const updateService = async (service: ServiceJob): Promise<ServiceJob> => {
    const index = services.findIndex(s => s.id === service.id);
    if (index !== -1) {
        const oldService = services[index];
        updateServiceBalances(oldService, -1); // Revert old
        services[index] = service;
        updateServiceBalances(service, 1); // Apply new
        return Promise.resolve(service);
    }
    throw new Error("Service not found");
};

export const deleteService = async (id: string): Promise<void> => {
    const index = services.findIndex(s => s.id === id);
    if (index !== -1) {
        const serviceToDelete = services[index];
        updateServiceBalances(serviceToDelete, -1); // Revert
        services.splice(index, 1);
        return Promise.resolve();
    }
    throw new Error("Service not found");
};

export const deleteManyServices = async (ids: string[]): Promise<void> => {
    for (const id of ids) {
        await deleteService(id);
    }
    return Promise.resolve();
};