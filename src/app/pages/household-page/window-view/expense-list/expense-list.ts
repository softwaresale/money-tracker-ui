import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { ExpenseItem } from '../../../../shared/expense-item/expense-item';
import { HlmLead } from '@spartan-ng/helm/typography';
import { GenericExpense } from '../../../../shared/expense-item/generic-expense.model';

@Component({
  selector: 'app-expense-list',
  imports: [ExpenseItem, HlmLead],
  templateUrl: './expense-list.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './expense-list.css',
})
export class ExpenseList {

  readonly title = input.required<string>();
  readonly expenses = input.required<GenericExpense[]>();
  readonly showActions = input(true);

  readonly expenseDeleteRequested = output<GenericExpense>();

  requestExpenseDeletion(expense: GenericExpense) { 
    this.expenseDeleteRequested.emit(expense);
  }
}
