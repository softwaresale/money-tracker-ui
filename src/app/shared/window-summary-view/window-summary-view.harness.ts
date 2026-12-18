import { ComponentHarness } from '@angular/cdk/testing';

import { CategoryTotalTableHarness } from './category-total-table/category-total-table.harness';
import { LargeFigureHarness } from './large-figure/large-figure.harness';
import { SummaryCardHarness } from './summary-card/summary-card.harness';

/** A rendered row in the "Spending By User" table. */
export interface UserSpendingRow {
  /** The user's full name. */
  user: string;
  /** The user's formatted total spending. */
  amount: string;
}

/** A rendered user section in the "User Spending By Category" card. */
export interface UserCategorySpending {
  /** The user's full name. */
  user: string;
  /** The category totals table rendered for the user. */
  categoryTotals: CategoryTotalTableHarness;
}

/** Harness for interacting with a single row in the "Spending By User" table. */
class UserSpendingRowHarness extends ComponentHarness {
  static readonly hostSelector = '[data-slot="card-content"] > table tbody tr';

  private readonly _user = this.locatorFor('td:nth-of-type(1)');
  private readonly _amount = this.locatorFor('td:nth-of-type(2)');

  async getUser(): Promise<string> {
    return (await this._user()).text();
  }

  async getAmount(): Promise<string> {
    return (await this._amount()).text();
  }
}

/** Harness for interacting with a user section in the "User Spending By Category" card. */
class UserCategorySectionHarness extends ComponentHarness {
  static readonly hostSelector = '[data-slot="card-content"] > div > div';

  private readonly _user = this.locatorFor('h4[hlmH4]');
  private readonly _categoryTotals = this.locatorFor(CategoryTotalTableHarness);

  async getUser(): Promise<string> {
    return (await this._user()).text();
  }

  async getCategoryTotals(): Promise<CategoryTotalTableHarness> {
    return this._categoryTotals();
  }
}

/**
 * Harness for interacting with a {@link WindowSummaryView} in tests.
 */
export class WindowSummaryViewHarness extends ComponentHarness {
  static readonly hostSelector = 'app-window-summary-view';

  /** Locates all summary cards. */
  private readonly _summaryCards = this.locatorForAll(SummaryCardHarness);

  /** Locates the total spending large figure. */
  private readonly _totalSpendingFigure = this.locatorFor(LargeFigureHarness);

  /** Locates all category total tables, including those nested in user sections. */
  private readonly _categoryTotalTables = this.locatorForAll(CategoryTotalTableHarness);

  /** Locates all rows in the "Spending By User" table. */
  private readonly _userSpendingRows = this.locatorForAll(UserSpendingRowHarness);

  /** Locates all user sections in the "User Spending By Category" card. */
  private readonly _userCategorySections = this.locatorForAll(UserCategorySectionHarness);

  /** Gets all summary cards in the view. */
  async getSummaryCards(): Promise<SummaryCardHarness[]> {
    return this._summaryCards();
  }

  /** Gets the summary card matching the given title, or `null` if none matches. */
  async getSummaryCard(title: string | RegExp): Promise<SummaryCardHarness | null> {
    return this.locatorForOptional(SummaryCardHarness.with({ title }))();
  }

  /** Gets the total spending large figure harness. */
  async getTotalSpendingFigure(): Promise<LargeFigureHarness> {
    return this._totalSpendingFigure();
  }

  /** Gets all category total tables rendered in the view. */
  async getCategoryTotalTables(): Promise<CategoryTotalTableHarness[]> {
    return this._categoryTotalTables();
  }

  /** Gets the "Spending By Category" table. */
  async getSpendingByCategoryTable(): Promise<CategoryTotalTableHarness> {
    const [table] = await this._categoryTotalTables();
    if (!table) {
      throw new Error('The "Spending By Category" table is not rendered.');
    }
    return table;
  }

  /** Gets the rows rendered in the "Spending By User" table. */
  async getUserSpendingRows(): Promise<UserSpendingRow[]> {
    const rows = await this._userSpendingRows();
    return Promise.all(
      rows.map(async (row) => ({
        user: await row.getUser(),
        amount: await row.getAmount(),
      })),
    );
  }

  /** Gets the user sections rendered in the "User Spending By Category" card. */
  async getUserCategorySpending(): Promise<UserCategorySpending[]> {
    const sections = await this._userCategorySections();
    return Promise.all(
      sections.map(async (section) => ({
        user: await section.getUser(),
        categoryTotals: await section.getCategoryTotals(),
      })),
    );
  }
}
