import { ExpenseCategory } from '@prisma/client';
export declare class AddExpenseItemDto {
    category: ExpenseCategory;
    description: string;
    amount: number;
    currency?: string;
    incurredAt: string;
}
