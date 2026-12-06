import { AppUser, ExpenseCategoryMetadata } from "@api-client"
import { GenericExpense } from "../../../../../shared/expense-item/generic-expense.model";

export type ExpenseListFilterContext = {
    users: AppUser[];
    categories: ExpenseCategoryMetadata[];
}

export type GenericExpenseFilter = {
    usersIDs?: string[];
    categorieGuids?: string[];
}

export const filterGenericExpense = (expense: GenericExpense, filter: GenericExpenseFilter): boolean => {
    
    if (filter.usersIDs) {
        if (!filter.usersIDs.includes(expense.paidBy.uid)) {
            return false;
        }
    }

    if (filter.categorieGuids && expense.category) {
        if (!filter.categorieGuids.includes(expense.category.guid)) {
            return false;
        }
    }

    return true;
}

