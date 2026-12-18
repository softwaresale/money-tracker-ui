import {
  ComponentHarness,
  HarnessPredicate,
  TestElement,
} from '@angular/cdk/testing';

/**
 * Harness for a toggle group inside an {@link ExpenseListFilterHarness}'s sheet.
 */
class ExpenseListFilterToggleGroupHarness extends ComponentHarness {
  static readonly hostSelector = '[data-slot="toggle-group"]';

  /** Locates all toggle options in the group. */
  private readonly _options = this.locatorForAll('[data-slot="toggle-group-item"]');

  /** Gets the labels of all options in the group. */
  async getOptions(): Promise<string[]> {
    return Promise.all((await this._options()).map((option) => option.text()));
  }

  /** Clicks the option matching the given label. */
  async clickOption(text: string | RegExp): Promise<void> {
    await (await this._getOption(text)).click();
  }

  /** Whether the option matching the given label is selected. */
  async isOptionSelected(text: string | RegExp): Promise<boolean> {
    const option = await this._getOption(text);
    return (await option.getAttribute('data-state')) === 'on';
  }

  /** Gets the labels of all selected options in the group. */
  async getSelectedOptions(): Promise<string[]> {
    const options = await this._options();
    const selected: string[] = [];
    for (const option of options) {
      if ((await option.getAttribute('data-state')) === 'on') {
        selected.push(await option.text());
      }
    }
    return selected;
  }

  /** Finds an option by its rendered label. */
  private async _getOption(text: string | RegExp): Promise<TestElement> {
    for (const option of await this._options()) {
      if (await HarnessPredicate.stringMatches(option.text(), text)) {
        return option;
      }
    }
    throw new Error(`Could not find an option matching "${text}".`);
  }
}

/**
 * Harness for the filter sheet rendered in an overlay.
 */
class ExpenseListFilterSheetHarness extends ComponentHarness {
  static readonly hostSelector = '[data-slot="sheet-content"]';

  /** Locates the sheet title. */
  private readonly _title = this.locatorFor('[data-slot="sheet-title"]');

  /** Locates the user and category toggle groups. */
  private readonly _toggleGroups = this.locatorForAll(ExpenseListFilterToggleGroupHarness);

  /** Locates the action buttons in the sheet footer. */
  private readonly _footerButtons = this.locatorForAll('[data-slot="sheet-footer"] button');

  /** Gets the sheet title. */
  async getTitle(): Promise<string> {
    return (await this._title()).text();
  }

  /** Gets the labels of the user filter options. */
  async getUserOptions(): Promise<string[]> {
    return (await this._getUserGroup()).getOptions();
  }

  /** Gets the labels of the category filter options. */
  async getCategoryOptions(): Promise<string[]> {
    return (await this._getCategoryGroup()).getOptions();
  }

  /** Clicks a user filter option. */
  async clickUserOption(text: string | RegExp): Promise<void> {
    await (await this._getUserGroup()).clickOption(text);
  }

  /** Clicks a category filter option. */
  async clickCategoryOption(text: string | RegExp): Promise<void> {
    await (await this._getCategoryGroup()).clickOption(text);
  }

  /** Whether a user filter option is selected. */
  async isUserOptionSelected(text: string | RegExp): Promise<boolean> {
    return (await this._getUserGroup()).isOptionSelected(text);
  }

  /** Whether a category filter option is selected. */
  async isCategoryOptionSelected(text: string | RegExp): Promise<boolean> {
    return (await this._getCategoryGroup()).isOptionSelected(text);
  }

  /** Gets the labels of the selected user filter options. */
  async getSelectedUserOptions(): Promise<string[]> {
    return (await this._getUserGroup()).getSelectedOptions();
  }

  /** Gets the labels of the selected category filter options. */
  async getSelectedCategoryOptions(): Promise<string[]> {
    return (await this._getCategoryGroup()).getSelectedOptions();
  }

  /** Clicks the reset filters button. */
  async clickResetFilters(): Promise<void> {
    await (await this._getFooterButton('Reset Filters')).click();
  }

  /** Clicks the apply filters button. */
  async clickApplyFilters(): Promise<void> {
    await (await this._getFooterButton('Apply Filters')).click();
  }

  /** Gets the user filter toggle group. */
  private async _getUserGroup(): Promise<ExpenseListFilterToggleGroupHarness> {
    const [users] = await this._toggleGroups();
    if (!users) {
      throw new Error('The user filter toggle group is not rendered.');
    }
    return users;
  }

  /** Gets the category filter toggle group. */
  private async _getCategoryGroup(): Promise<ExpenseListFilterToggleGroupHarness> {
    const [, categories] = await this._toggleGroups();
    if (!categories) {
      throw new Error('The category filter toggle group is not rendered.');
    }
    return categories;
  }

  /** Finds a footer action button by its label. */
  private async _getFooterButton(text: string | RegExp): Promise<TestElement> {
    for (const button of await this._footerButtons()) {
      if (await HarnessPredicate.stringMatches(button.text(), text)) {
        return button;
      }
    }
    throw new Error(`Could not find a footer button matching "${text}".`);
  }
}

/**
 * Harness for interacting with an {@link ExpenseListFilter} in tests.
 */
export class ExpenseListFilterHarness extends ComponentHarness {
  static readonly hostSelector = 'app-expense-list-filter';

  /** Locates the button that opens the filter sheet. */
  private readonly _trigger = this.locatorFor('[data-slot="sheet-trigger"]');

  /** Locates the active filter count badge when it is rendered. */
  private readonly _badge = this.locatorForOptional('[data-slot="badge"]');

  /** Locates the filter sheet in the document overlay container. */
  private readonly _sheet = this.documentRootLocatorFactory().locatorForOptional(
    ExpenseListFilterSheetHarness,
  );

  /** Whether the filter trigger button is disabled. */
  async isTriggerDisabled(): Promise<boolean> {
    return (await this._trigger()).getProperty<boolean>('disabled');
  }

  /** Gets the active filter badge text, or `null` if no badge is shown. */
  async getActiveFilterBadgeText(): Promise<string | null> {
    const badge = await this._badge();
    return badge ? badge.text() : null;
  }

  /** Gets the active filter count, or `0` if no filters are active. */
  async getActiveFilterCount(): Promise<number> {
    const badgeText = await this.getActiveFilterBadgeText();
    const count = badgeText?.match(/\d+/)?.[0];
    return count ? Number(count) : 0;
  }

  /** Whether the filter sheet is currently open. */
  async isSheetOpen(): Promise<boolean> {
    return (await this._sheet()) !== null;
  }

  /** Opens the filter sheet. */
  async openSheet(): Promise<void> {
    await (await this._trigger()).click();
    await this._sheet();
    // Let the overlay render and the trigger's deferred positioning complete before returning.
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
  }

  /** Gets the title displayed in the open filter sheet. */
  async getSheetTitle(): Promise<string> {
    return (await this._requireSheet()).getTitle();
  }

  /** Gets the labels of the user filter options in the open sheet. */
  async getUserOptions(): Promise<string[]> {
    return (await this._requireSheet()).getUserOptions();
  }

  /** Gets the labels of the category filter options in the open sheet. */
  async getCategoryOptions(): Promise<string[]> {
    return (await this._requireSheet()).getCategoryOptions();
  }

  /** Clicks a user filter option in the open sheet. */
  async clickUserOption(text: string | RegExp): Promise<void> {
    await (await this._requireSheet()).clickUserOption(text);
  }

  /** Clicks a category filter option in the open sheet. */
  async clickCategoryOption(text: string | RegExp): Promise<void> {
    await (await this._requireSheet()).clickCategoryOption(text);
  }

  /** Whether a user filter option is selected. */
  async isUserOptionSelected(text: string | RegExp): Promise<boolean> {
    return (await this._requireSheet()).isUserOptionSelected(text);
  }

  /** Whether a category filter option is selected. */
  async isCategoryOptionSelected(text: string | RegExp): Promise<boolean> {
    return (await this._requireSheet()).isCategoryOptionSelected(text);
  }

  /** Gets the labels of the selected user filter options. */
  async getSelectedUserOptions(): Promise<string[]> {
    return (await this._requireSheet()).getSelectedUserOptions();
  }

  /** Gets the labels of the selected category filter options. */
  async getSelectedCategoryOptions(): Promise<string[]> {
    return (await this._requireSheet()).getSelectedCategoryOptions();
  }

  /** Clicks the reset filters button in the open sheet. */
  async resetFilters(): Promise<void> {
    await (await this._requireSheet()).clickResetFilters();
  }

  /** Clicks the apply filters button in the open sheet. */
  async applyFilters(): Promise<void> {
    await (await this._requireSheet()).clickApplyFilters();
  }

  /** Gets the open filter sheet or throws if it is not open. */
  private async _requireSheet(): Promise<ExpenseListFilterSheetHarness> {
    const sheet = await this._sheet();
    if (!sheet) {
      throw new Error('The filter sheet is not open. Call openSheet() first.');
    }
    return sheet;
  }
}
