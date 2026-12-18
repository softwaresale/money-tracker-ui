import { BaseHarnessFilters, ComponentHarness, HarnessPredicate } from '@angular/cdk/testing';

import { CategoryChipHarness } from '../category-chip/category-chip.harness';

/** Filters that can be used to locate an {@link ExpenseItemHarness} in the DOM. */
export interface ExpenseItemHarnessFilters extends BaseHarnessFilters {
  /** Only find instances whose description matches the given value. */
  description?: string | RegExp;
}

/**
 * Harness for interacting with an {@link ExpenseItem} in tests.
 */
export class ExpenseItemHarness extends ComponentHarness {
  static readonly hostSelector = 'app-expense-item';

  /** Locates the displayed expense description. */
  private readonly _description = this.locatorFor(
    '[data-slot="item-content"]:first-of-type [data-slot="item-title"]',
  );

  /** Locates the displayed expense amount. */
  private readonly _amount = this.locatorFor(
    '[data-slot="item-content"]:nth-of-type(2) [data-slot="item-title"]',
  );

  /** Locates the payer and paid-on date line. */
  private readonly _details = this.locatorFor('[data-slot="item-description"]');

  /** Locates the actions menu trigger when actions are shown. */
  private readonly _actionsTrigger = this.locatorForOptional(
    '[data-slot="item-actions"] button',
  );

  /** Locates the destructive action in the open actions menu. */
  private readonly _deleteAction = this.documentRootLocatorFactory().locatorForOptional(
    '[data-slot="dropdown-menu-item"][data-variant="destructive"]',
  );

  /** Creates a predicate that can be used to locate expense items matching the given filters. */
  static with(filters: ExpenseItemHarnessFilters = {}): HarnessPredicate<ExpenseItemHarness> {
    return new HarnessPredicate(ExpenseItemHarness, filters).addOption(
      'description',
      filters.description,
      (harness, description) =>
        HarnessPredicate.stringMatches(harness.getDescription(), description),
    );
  }

  /** Gets the description of the expense. */
  async getDescription(): Promise<string> {
    return (await this._description()).text();
  }

  /** Gets the formatted amount of the expense. */
  async getAmount(): Promise<string> {
    return (await this._amount()).text();
  }

  /** Gets the full name of the user who paid the expense. */
  async getPaidBy(): Promise<string> {
    const { paidBy } = await this._getDetailsParts();
    return paidBy;
  }

  /**
   * Gets the rendered paid-on date of the expense, or `null` if the expense has no date
   * (for example fixed expenses).
   */
  async getPaidOn(): Promise<string | null> {
    const { paidOn } = await this._getDetailsParts();
    return paidOn;
  }

  /** Gets the category chip harness if the expense has a category, otherwise `null`. */
  async getCategoryChip(): Promise<CategoryChipHarness | null> {
    return this.locatorForOptional(CategoryChipHarness)();
  }

  /** Whether the expense item's actions menu trigger is rendered. */
  async hasActions(): Promise<boolean> {
    return (await this._actionsTrigger()) !== null;
  }

  /** Opens the actions menu for the expense item. */
  async openActionsMenu(): Promise<void> {
    const trigger = await this._actionsTrigger();
    if (!trigger) {
      throw new Error('Cannot open the actions menu because the expense item hides actions.');
    }
    await trigger.click();
    // Let the overlay render and the trigger's deferred positioning complete before returning.
    await this._deleteAction();
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
  }

  /** Gets the text of the delete action in the open actions menu, or `null` if it is not open. */
  async getDeleteActionText(): Promise<string | null> {
    const action = await this._deleteAction();
    return action ? action.text() : null;
  }

  /** Clicks the delete action in the open actions menu. */
  async clickDeleteAction(): Promise<void> {
    const action = await this._deleteAction();
    if (!action) {
      throw new Error('The delete action is not available. Open the actions menu first.');
    }
    await action.click();
  }

  /** Splits the payer/date details line into its individual rendered parts. */
  private async _getDetailsParts(): Promise<{ paidBy: string; paidOn: string | null }> {
    const [paidBy = '', paidOn] = (await (await this._details()).text()).split('•');
    return {
      paidBy: paidBy.trim(),
      paidOn: paidOn ? paidOn.trim() : null,
    };
  }
}
