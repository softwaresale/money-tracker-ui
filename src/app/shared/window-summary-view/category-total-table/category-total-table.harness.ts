import { BaseHarnessFilters, ComponentHarness, HarnessPredicate } from '@angular/cdk/testing';

import { CategoryChipHarness } from '../../category-chip/category-chip.harness';

/** Filters that can be used to locate a {@link CategoryTotalTableHarness} in the DOM. */
export interface CategoryTotalTableHarnessFilters extends BaseHarnessFilters {
  /** Only find tables that include a category chip matching the given value. */
  category?: string | RegExp;
}

/**
 * Harness for interacting with a single row in a {@link CategoryTotalTableHarness}.
 */
export class CategoryTotalRowHarness extends ComponentHarness {
  static readonly hostSelector = 'tbody tr';

  /** Locates the category chip in the row. */
  private readonly _categoryChip = this.locatorFor(CategoryChipHarness);

  /** Locates the formatted amount cell in the row. */
  private readonly _amount = this.locatorFor('td:nth-of-type(2)');

  /** Gets the harness for the row's category chip. */
  async getCategoryChip(): Promise<CategoryChipHarness> {
    return this._categoryChip();
  }

  /** Gets the rendered category name from the row's category chip. */
  async getCategoryName(): Promise<string> {
    return (await this._categoryChip()).getText();
  }

  /** Gets the formatted total amount in the row. */
  async getAmount(): Promise<string> {
    return (await this._amount()).text();
  }
}

/**
 * Harness for interacting with a {@link CategoryTotalTable} in tests.
 */
export class CategoryTotalTableHarness extends ComponentHarness {
  static readonly hostSelector = 'app-category-total-table';

  /** Locates all rendered rows in the table. */
  private readonly _rows = this.locatorForAll(CategoryTotalRowHarness);

  /** Locates all category chips rendered in the table. */
  private readonly _categoryChips = this.locatorForAll(CategoryChipHarness);

  /** Creates a predicate that can be used to locate category total tables matching the given filters. */
  static with(
    filters: CategoryTotalTableHarnessFilters = {},
  ): HarnessPredicate<CategoryTotalTableHarness> {
    return new HarnessPredicate(CategoryTotalTableHarness, filters).addOption(
      'category',
      filters.category,
      async (harness, category) => (await harness.getCategoryChip(category)) !== null,
    );
  }

  /** Gets all rows in the table. */
  async getRows(): Promise<CategoryTotalRowHarness[]> {
    return this._rows();
  }

  /** Gets the number of rows in the table. */
  async getRowCount(): Promise<number> {
    return (await this._rows()).length;
  }

  /** Gets all category chip harnesses in the table. */
  async getCategoryChips(): Promise<CategoryChipHarness[]> {
    return this._categoryChips();
  }

  /** Gets the category chip matching the given text, or `null` if none matches. */
  async getCategoryChip(text: string | RegExp): Promise<CategoryChipHarness | null> {
    return this.locatorForOptional(CategoryChipHarness.with({ text }))();
  }
}
