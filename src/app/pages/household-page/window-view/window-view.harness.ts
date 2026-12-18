import { ComponentHarness, HarnessPredicate, TestElement } from '@angular/cdk/testing';

import {
  ExpenseListHarness,
  ExpenseListHarnessFilters,
} from './expense-list/expense-list.harness';
import { SummarySubpageHarness } from './summary-subpage/summary-subpage.harness';

/** Harness for a single tab trigger in a {@link WindowViewHarness}. */
class WindowViewTabHarness extends ComponentHarness {
  static readonly hostSelector = '[data-slot="tabs-trigger"]';

  /** Gets the trigger's rendered label. */
  async getLabel(): Promise<string> {
    return (await this.host()).text();
  }

  /** Whether this tab is currently selected. */
  async isSelected(): Promise<boolean> {
    return (await (await this.host()).getAttribute('data-state')) === 'active';
  }

  /** Whether this tab is disabled. */
  async isDisabled(): Promise<boolean> {
    return (await (await this.host()).getAttribute('aria-disabled')) === 'true';
  }

  /** Clicks this tab trigger to activate it. */
  async click(): Promise<void> {
    await (await this.host()).click();
  }
}

/**
 * Harness for interacting with a {@link WindowView} in tests.
 */
export class WindowViewHarness extends ComponentHarness {
  static readonly hostSelector = 'app-window-view';

  /** Locates the window date heading. */
  private readonly _heading = this.locatorFor('[data-slot="window-heading"]');

  /** Locates the settle/view-settlement action link. */
  private readonly _settleAction = this.locatorFor('[data-slot="settle-action"]');

  /** Locates all tab triggers. */
  private readonly _tabs = this.locatorForAll(WindowViewTabHarness);

  /** Locates the add-expense action link when it is rendered. */
  private readonly _addExpenseAction = this.locatorForOptional(
    '[data-slot="add-expense-action"]',
  );

  /** Locates the manage-fixed-expenses action link when it is rendered. */
  private readonly _manageFixedExpensesAction = this.locatorForOptional(
    '[data-slot="manage-fixed-expenses-action"]',
  );

  /** Locates the summary subpage when its lazy tab has been activated. */
  private readonly _summarySubpage = this.locatorForOptional(SummarySubpageHarness);

  /** Locates all rendered expense lists. */
  private readonly _expenseLists = this.locatorForAll(ExpenseListHarness);

  /** Gets the window date heading text. */
  async getHeading(): Promise<string> {
    return (await this._heading()).text();
  }

  /** Gets the settle action text. */
  async getSettleActionText(): Promise<string> {
    return (await this._settleAction()).text();
  }

  /** Gets the settle action link target, or `null` if none is set. */
  async getSettleActionHref(): Promise<string | null> {
    return (await this._settleAction()).getAttribute('href');
  }

  /** Clicks the settle/view-settlement action link. */
  async clickSettleAction(): Promise<void> {
    await (await this._settleAction()).click();
  }

  /** Gets all tab triggers. */
  async getTabs(): Promise<WindowViewTabHarness[]> {
    return this._tabs();
  }

  /** Gets the labels of all tabs. */
  async getTabLabels(): Promise<string[]> {
    return Promise.all((await this._tabs()).map((tab) => tab.getLabel()));
  }

  /** Gets the label of the selected tab, or `null` if no tab is selected. */
  async getSelectedTabLabel(): Promise<string | null> {
    for (const tab of await this._tabs()) {
      if (await tab.isSelected()) {
        return tab.getLabel();
      }
    }
    return null;
  }

  /** Whether the tab matching the given label is selected. */
  async isTabSelected(label: string | RegExp): Promise<boolean> {
    const tab = await this._getTab(label);
    return tab.isSelected();
  }

  /** Whether the tab matching the given label is disabled. */
  async isTabDisabled(label: string | RegExp): Promise<boolean> {
    const tab = await this._getTab(label);
    return tab.isDisabled();
  }

  /** Selects and clicks the tab matching the given label. */
  async selectTab(label: string | RegExp): Promise<void> {
    await (await this._getTab(label)).click();
  }

  /** Gets the summary subpage harness, or `null` before its lazy tab is activated. */
  async getSummarySubpage(): Promise<SummarySubpageHarness | null> {
    return this._summarySubpage();
  }

  /** Gets all rendered expense list harnesses. */
  async getExpenseLists(): Promise<ExpenseListHarness[]> {
    return this._expenseLists();
  }

  /** Gets an expense list matching the given filters, or `null` if none matches. */
  async getExpenseList(
    filters: ExpenseListHarnessFilters = {},
  ): Promise<ExpenseListHarness | null> {
    return this.locatorForOptional(ExpenseListHarness.with(filters))();
  }

  /** Gets the variable expense list. */
  async getVariableExpenseList(): Promise<ExpenseListHarness> {
    return this._requireExpenseList('Variable Expenses');
  }

  /** Gets the fixed expense list. */
  async getFixedExpenseList(): Promise<ExpenseListHarness> {
    return this._requireExpenseList('Fixed Expenses');
  }

  /** Whether the add-expense action is rendered. */
  async hasAddExpenseAction(): Promise<boolean> {
    return (await this._addExpenseAction()) !== null;
  }

  /** Gets the add-expense action text, or `null` if it is not rendered. */
  async getAddExpenseActionText(): Promise<string | null> {
    const action = await this._addExpenseAction();
    return action ? action.text() : null;
  }

  /** Gets the add-expense action link target, or `null` if none is set. */
  async getAddExpenseActionHref(): Promise<string | null> {
    const action = await this._addExpenseAction();
    return action ? action.getAttribute('href') : null;
  }

  /** Whether the add-expense action is disabled. */
  async isAddExpenseActionDisabled(): Promise<boolean> {
    const action = await this._requireAddExpenseAction();
    return this._isLinkActionDisabled(action);
  }

  /** Clicks the add-expense action link. */
  async clickAddExpenseAction(): Promise<void> {
    const action = await this._requireAddExpenseAction();
    if (await this._isLinkActionDisabled(action)) {
      throw new Error('Cannot add an expense because the action is disabled.');
    }
    await action.click();
  }

  /** Whether the manage-fixed-expenses action is rendered. */
  async hasManageFixedExpensesAction(): Promise<boolean> {
    return (await this._manageFixedExpensesAction()) !== null;
  }

  /** Gets the manage-fixed-expenses action text, or `null` if it is not rendered. */
  async getManageFixedExpensesActionText(): Promise<string | null> {
    const action = await this._manageFixedExpensesAction();
    return action ? action.text() : null;
  }

  /** Finds a tab trigger by its rendered label. */
  private async _getTab(label: string | RegExp): Promise<WindowViewTabHarness> {
    for (const tab of await this._tabs()) {
      if (await HarnessPredicate.stringMatches(tab.getLabel(), label)) {
        return tab;
      }
    }
    throw new Error(`Could not find a tab matching "${label}".`);
  }

  /** Finds an expense list by its title or throws if none matches. */
  private async _requireExpenseList(title: string): Promise<ExpenseListHarness> {
    const list = await this.getExpenseList({ title });
    if (!list) {
      throw new Error(`Could not find an expense list titled "${title}".`);
    }
    return list;
  }

  /** Gets the add-expense action or throws if it is not rendered. */
  private async _requireAddExpenseAction(): Promise<TestElement> {
    const action = await this._addExpenseAction();
    if (!action) {
      throw new Error('The add-expense action is not rendered.');
    }
    return action;
  }

  /** Whether a link-based button action has its disabled state applied. */
  private async _isLinkActionDisabled(action: TestElement): Promise<boolean> {
    return (await action.getAttribute('data-disabled')) !== null;
  }
}
