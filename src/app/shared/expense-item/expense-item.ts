import { Component, computed, input, output, ChangeDetectionStrategy } from '@angular/core';
import { HlmItemImports } from '@spartan-ng/helm/item';
import { DollarAmountPipe } from '../dollar-amount-pipe';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { CategoryChip } from "../category-chip/category-chip";
import { HlmIcon } from "@spartan-ng/helm/icon";
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideMoreVertical } from '@ng-icons/lucide';
import { HlmButton } from "@spartan-ng/helm/button";
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { GenericExpense } from './generic-expense.model';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-expense-item',
  imports: [HlmItemImports, DollarAmountPipe, HlmBadgeImports, CategoryChip, HlmIcon, NgIcon, HlmButton, HlmDropdownMenuImports, DatePipe],
  templateUrl: './expense-item.html',
  styleUrl: './expense-item.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [
    provideIcons({
      menu: lucideMoreVertical,
    })
  ],
})
export class ExpenseItem {

  readonly expense = input.required<GenericExpense>();
  readonly showActions = input(true);

  readonly deleteRequested = output();

  readonly description = computed(() => this.expense().category?.name ?? 'No Category');

  readonly paidOnDate = computed<string | undefined>(() => {
    const expense = this.expense();
    return expense.type === 'variable' ? expense.paidOn : undefined;
  });

  requestItemDeletion() {
    this.deleteRequested.emit();
  }
}
