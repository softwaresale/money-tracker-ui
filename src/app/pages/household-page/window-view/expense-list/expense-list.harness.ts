import { BaseHarnessFilters, ComponentHarness, HarnessPredicate } from '@angular/cdk/testing';

import { ExpenseItemHarness } from '../../../../shared/expense-item/expense-item.harness';
import { ExpenseListFilterHarness } from './expense-list-filter/expense-list-filter.harness';

/** Filters that can be used to locate an {@link ExpenseListHarness} in the DOM. */
export interface ExpenseListHarnessFilters extends BaseHarnessFilters {
  /** Only find instances whose title matches the given value. */
  title?: string | RegExp;
}

/**
 * Harness for interacting with an {@link ExpenseList} in tests.
 */
export class ExpenseListHarness extends ComponentHarness {
  static readonly hostSelector = 'app-expense-list';

  /** Locates the list title. */
  private readonly _title = this.locatorFor('[data-slot="expense-list-title"]');

  /** Creates a predicate that can be used to locate expense lists matching the given filters. */
  static with(filters: ExpenseListHarnessFilters = {}): HarnessPredicate<ExpenseListHarness> {
    return new HarnessPredicate(ExpenseListHarness, filters).addOption(
      'title',
      filters.title,
      (harness, title) => HarnessPredicate.stringMatches(harness.getTitle(), title),
    );
  }

  /** Locates all rendered expense items. */
  private readonly _expenses = this.locatorForAll(ExpenseItemHarness);

  /** Locates the filter harness when filter context is provided. */
  private readonly _filter = this.locatorForOptional(ExpenseListFilterHarness);

  /** Locates the empty-list message when there are no expenses. */
  private readonly _emptyMessage = this.locatorForOptional('[data-slot="expense-list-empty"]');

  /** Locates the no-visible-expenses message when filters hide every expense. */
  private readonly _noVisibleMessage = this.locatorForOptional(
    '[data-slot="expense-list-no-visible"]',
  );

  /** Locates the hidden-expenses count message when filters hide expenses. */
  private readonly _hiddenCountMessage = this.locatorForOptional(
    '[data-slot="expense-list-hidden-count"]',
  );

  /** Gets the rendered list title. */
  async getTitle(): Promise<string> {
    return (await this._title()).text();
  }

  /** Gets all rendered expense item harnesses. */
  async getExpenses(): Promise<ExpenseItemHarness[]> {
    return this._expenses();
  }

  /** Gets the number of rendered expense items. */
  async getExpenseCount(): Promise<number> {
    return (await this._expenses()).length;
  }

  /** Gets the expense item matching the given description, or `null` if none matches. */
  async getExpense(description: string | RegExp): Promise<ExpenseItemHarness | null> {
    return this.locatorForOptional(ExpenseItemHarness.with({ description }))();
  }

  /** Gets the expense list filter harness when filter context is provided, otherwise `null`. */
  async getFilter(): Promise<ExpenseListFilterHarness | null> {
    return this._filter();
  }

  /** Gets the empty-list message, or `null` if the list has expenses. */
  async getEmptyMessage(): Promise<string | null> {
    const message = await this._emptyMessage();
    return message ? message.text() : null;
  }

  /** Gets the no-visible-expenses message, or `null` if at least one expense is visible. */
  async getNoVisibleMessage(): Promise<string | null> {
    const message = await this._noVisibleMessage();
    return message ? message.text() : null;
  }

  /** Gets the hidden-expenses message, or `null` if no expenses are hidden. */
  async getHiddenExpenseMessage(): Promise<string | null> {
    const message = await this._hiddenCountMessage();
    return message ? message.text() : null;
  }

  /** Gets the number of expenses hidden by filters, or `0` if none are hidden. */
  async getHiddenExpenseCount(): Promise<number> {
    const message = await this.getHiddenExpenseMessage();
    const count = message?.match(/\d+/)?.[0];
    return count ? Number(count) : 0;
  }
}
