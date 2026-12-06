import { Component, input, output, ChangeDetectionStrategy, computed, signal } from '@angular/core';
import { ExpenseItem } from '../../../../shared/expense-item/expense-item';
import { HlmLead } from '@spartan-ng/helm/typography';
import { GenericExpense } from '../../../../shared/expense-item/generic-expense.model';
import { ExpenseListFilter } from './expense-list-filter/expense-list-filter';
import { ExpenseListFilterContext, filterGenericExpense, GenericExpenseFilter } from './expense-list-filter/expense-list-filter.model';

@Component({
  selector: 'app-expense-list',
  imports: [ExpenseItem, HlmLead, ExpenseListFilter],
  templateUrl: './expense-list.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './expense-list.css',
})
export class ExpenseList {

  readonly title = input.required<string>();
  readonly expenses = input.required<GenericExpense[]>();
  readonly showActions = input(true);
  readonly filterContext = input<ExpenseListFilterContext>();

  readonly expenseDeleteRequested = output<GenericExpense>();

  private readonly filter = signal<GenericExpenseFilter>({});

  protected readonly hasExpenses = computed(() => this.expenses().length > 0);
  protected readonly filteredExpenses = computed(() => this.expenses().filter(expense => filterGenericExpense(expense, this.filter())));
  protected readonly filteredOutItemCount = computed(() => {
    const allCount = this.expenses().length;
    const visibleCount = this.filteredExpenses().length;
    return allCount - visibleCount;
  });

  requestExpenseDeletion(expense: GenericExpense) { 
    this.expenseDeleteRequested.emit(expense);
  }

  updateExpenseListFilter(filter: GenericExpenseFilter) {
    this.filter.set(filter);
  }
}
