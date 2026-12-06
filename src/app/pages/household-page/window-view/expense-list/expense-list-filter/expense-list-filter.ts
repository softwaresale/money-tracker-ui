import { Component, computed, input, linkedSignal, output, signal } from '@angular/core';
import { HlmSheet, HlmSheetTrigger, HlmSheetContent, HlmSheetPortal, HlmSheetHeader, HlmSheetTitle, HlmSheetFooter, HlmSheetClose } from '@spartan-ng/helm/sheet';
import { HlmToggleGroupImports } from '@spartan-ng/helm/toggle-group';
import { HlmButton } from '@spartan-ng/helm/button';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { HlmIcon } from '@spartan-ng/helm/icon';
import { lucideListFilter } from '@ng-icons/lucide';
import { ExpenseListFilterContext, GenericExpenseFilter } from './expense-list-filter.model';
import { form } from '@angular/forms/signals';
import { HlmFieldLabel } from '@spartan-ng/helm/field';
import { HlmBadge } from '@spartan-ng/helm/badge';

@Component({
  imports: [HlmSheet, HlmButton, NgIcon, HlmIcon, HlmSheetTrigger, HlmSheetContent, HlmSheetPortal, HlmSheetHeader, HlmSheetTitle, HlmSheetFooter, HlmToggleGroupImports, HlmFieldLabel, HlmSheetClose, HlmBadge],
  selector: 'app-expense-list-filter',
  styleUrl: './expense-list-filter.css',
  templateUrl: './expense-list-filter.html',
  providers: [
    provideIcons({
      filter: lucideListFilter,
    })
  ]
})
export class ExpenseListFilter {
  readonly context = input.required<ExpenseListFilterContext>();
  readonly filterChanged = output<GenericExpenseFilter>();
  readonly disabled = input(false);

  protected readonly selectedUsers = signal<string[]>([]);
  protected readonly selectedCategories = signal<string[]>([]);
  
  protected readonly activeFilterCount = computed(() => {
    return Object.entries(this.filterValue()).filter(([ key, value ]) => value !== undefined).length;
  });

  private readonly filterValue = computed<GenericExpenseFilter>(() => {

    const selectedUserIDs = this.selectedUsers();
    const selectedCategorieIDs = this.selectedCategories();

    return {
      usersIDs: nonEmptyList(selectedUserIDs),
      categorieGuids: nonEmptyList(selectedCategorieIDs),
    };
  });

  protected submitForm() {
    this.filterChanged.emit(this.filterValue());
  }

  protected clearFilter() {
    this.selectedUsers.set([]);
    this.selectedCategories.set([]);

    this.submitForm();
  }
}

const nonEmptyList = <T>(items: T[]): T[] | undefined => items.length > 0 ? items : undefined;
