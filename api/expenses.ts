import { expenses, expenseCategories, paymentMethods } from './state';
import { Expense, ExpenseCategory } from '../types';

// Helper to update balances
const updateBalances = (expense: Expense, multiplier: 1 | -1) => {
    const pm = paymentMethods.find(p => p.name === expense.paymentMethod);
    if(pm) {
        pm.balance -= expense.amount * multiplier;
    }
}

export const getExpenses = async (): Promise<Expense[]> => Promise.resolve(expenses);
// FIX: Use the imported `expenseCategories` variable instead of the undefined `initialExpenseCategories`.
export const getExpenseCategories = async (): Promise<ExpenseCategory[]> => Promise.resolve(expenseCategories);

export const addExpense = async (expense: Omit<Expense, 'id'>): Promise<Expense> => {
    const newExpense = { ...expense, id: `exp-${Date.now()}` };
    expenses.push(newExpense);
    updateBalances(newExpense, 1);
    return Promise.resolve(newExpense);
};

export const updateExpense = async (expense: Expense): Promise<Expense> => {
    const index = expenses.findIndex(e => e.id === expense.id);
    if(index !== -1) {
        const oldExpense = expenses[index];
        updateBalances(oldExpense, -1); // Revert
        expenses[index] = expense;
        updateBalances(expense, 1); // Apply new
        return Promise.resolve(expense);
    }
    throw new Error("Expense not found");
};

export const deleteExpense = async (id: string): Promise<void> => {
    const index = expenses.findIndex(e => e.id === id);
    if (index !== -1) {
        const expenseToDelete = expenses[index];
        updateBalances(expenseToDelete, -1); // Revert
        expenses.splice(index, 1);
        return Promise.resolve();
    }
    throw new Error("Expense not found");
};

export const deleteManyExpenses = async (ids: string[]): Promise<void> => {
    for (const id of ids) {
        await deleteExpense(id);
    }
    return Promise.resolve();
};