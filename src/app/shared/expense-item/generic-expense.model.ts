import { FixedExpenseInstance, VariableExpense } from "@api-client";

export type GenericExpense = { type: 'variable' } & VariableExpense | { type: 'fixed' } & FixedExpenseInstance;