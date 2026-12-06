import { Component, computed, inject, input, linkedSignal, signal, ChangeDetectionStrategy } from '@angular/core';
import { ExpenseWindow, FixedExpenseInstance, VariableExpense, VariableExpenseService } from '@api-client';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmTypographyImports } from "@spartan-ng/helm/typography";
import { ExpenseList } from "./expense-list/expense-list";
import { DatePipe } from '@angular/common';
import { HlmTabsImports } from '@spartan-ng/helm/tabs';
import { RouterLink } from "@angular/router";
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleDollarSign, lucideEye, lucidePen, lucidePlusCircle } from '@ng-icons/lucide';
import { HlmIcon } from "@spartan-ng/helm/icon";
import { ActionBox, ActionBoxAction } from "../../../shared/action-box/action-box";
import { SummarySubpage } from "./summary-subpage/summary-subpage";
import { toast } from '@spartan-ng/brain/sonner';
import { GenericExpense } from '../../../shared/expense-item/generic-expense.model';
import { ExpenseListFilterContext } from './expense-list/expense-list-filter/expense-list-filter.model';

@Component({
  selector: 'app-window-view',
  imports: [HlmButton, HlmTypographyImports, ExpenseList, DatePipe, HlmTabsImports, RouterLink, HlmIcon, NgIcon, ActionBox, ActionBoxAction, SummarySubpage],
  templateUrl: './window-view.html',
  styleUrl: './window-view.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [
    provideIcons({
      add: lucidePlusCircle,
      settle: lucideCircleDollarSign,
      edit: lucidePen,
      view: lucideEye,
    })
  ]
})
export class WindowView {

  private readonly variableExpenseService = inject(VariableExpenseService);

  readonly expenseWindow = input.required<ExpenseWindow>();

  readonly variableExpenses = linkedSignal<GenericExpense[]>(() => this.expenseWindow().variableExpenses.map(expense => ({ type: 'variable', ...expense })));

  readonly fixedExpenses = computed<GenericExpense[]>(() => this.expenseWindow().fixedExpenses.map(expense => ({ type: 'fixed', ...expense })));
  
  protected readonly windowId = computed(() => this.expenseWindow().guid);

  protected readonly paid = computed(() => !!(this.expenseWindow().paidDate));

  protected readonly variableExpenseFilterContext = computed<ExpenseListFilterContext>(() => {

    const appUsers = this.expenseWindow().variableExpenses.map(expense => expense.paidBy);
    const categories = this.expenseWindow().variableExpenses.map(expense => expense.category).filter(category => !!category);

    return {
      users: uniqueBy(appUsers, 'uid'),
      categories: uniqueBy(categories, 'guid'),
    };
  });

  deleteVariableExpense(expense: VariableExpense | FixedExpenseInstance) {
    const deleteGuid = expense.guid;
    this.variableExpenseService.deleteVariableExpenseByGUID(deleteGuid).subscribe({
      next: () => {
        toast.success('successfully delete expense');
        this.variableExpenses.update(expenses => expenses.filter(expense => expense.guid !== deleteGuid))
      },
      error: err => {
        console.log(err);
        toast.error(`Failed to delete expense: ${err}`);
      }
    })
  }
}

function uniqueBy<T, K extends keyof T>(array: T[], key: K): T[] {
  const seen = new Set<T[K]>();
  return array.filter(item => {
    const value = item[key];
    if (seen.has(value)) {
      return false;
    }

    seen.add(value);
    return true;
  });
}
