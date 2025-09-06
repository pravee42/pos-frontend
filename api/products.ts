import { products } from './state';
import { Product } from '../types';

export const getProducts = async (): Promise<Product[]> => Promise.resolve(products);

export const addProduct = async (product: Omit<Product, 'id'>): Promise<Product> => {
    const newProduct = { ...product, id: `prod-${Date.now()}` };
    products.push(newProduct);
    return Promise.resolve(newProduct);
};

export const updateProduct = async (product: Product): Promise<Product> => {
    const index = products.findIndex(p => p.id === product.id);
    if (index !== -1) {
        products[index] = product;
        return Promise.resolve(product);
    }
    throw new Error("Product not found");
};

export const deleteProduct = async (id: string): Promise<void> => {
    const index = products.findIndex(p => p.id === id);
    if (index !== -1) {
        products.splice(index, 1);
        return Promise.resolve();
    }
    throw new Error("Product not found");
};

export const deleteManyProducts = async (ids: string[]): Promise<void> => {
    ids.forEach(id => {
        const index = products.findIndex(p => p.id === id);
        if (index !== -1) {
            products.splice(index, 1);
        }
    });
    return Promise.resolve();
};