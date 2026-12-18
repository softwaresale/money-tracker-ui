import { ComponentHarness, HarnessPredicate, TestElement } from '@angular/cdk/testing';

/** Harness for the calendar rendered in the paid-on date picker popover. */
class VariableExpenseCalendarHarness extends ComponentHarness {
  static readonly hostSelector = 'hlm-calendar';

  /** Locates the calendar month/year heading. */
  private readonly _heading = this.locatorFor('[brnCalendarHeader]');

  /** Locates all calendar day buttons. */
  private readonly _days = this.locatorForAll('button[brnCalendarCellButton]');

  /** Gets the calendar's current month/year heading. */
  async getHeading(): Promise<string> {
    return (await this._heading()).text();
  }

  /** Clicks the visible day button matching the given day of the month. */
  async clickDay(day: number): Promise<void> {
    for (const button of await this._days()) {
      const isOutsideMonth = (await button.getAttribute('data-outside')) !== null;
      if (!isOutsideMonth && (await button.text()) === String(day)) {
        await button.click();
        return;
      }
    }
    throw new Error(`Could not find a calendar day matching "${day}".`);
  }
}

/**
 * Harness for interacting with a {@link VariableExpenseFormSubpage} in tests.
 */
export class VariableExpenseFormSubpageHarness extends ComponentHarness {
  static readonly hostSelector = 'app-variable-expense-form-subpage';

  /** Locates the description input. */
  private readonly _descriptionInput = this.locatorFor('[data-slot="description-input"]');

  /** Locates the amount input. */
  private readonly _amountInput = this.locatorFor('[data-slot="amount-input"]');

  /** Locates the paid-on date picker trigger button. */
  private readonly _datePickerTrigger = this.locatorFor(
    '[data-slot="date-picker-trigger"] button',
  );

  /** Locates the category select when categories are loaded. */
  private readonly _categorySelect = this.locatorForOptional('hlm-native-select select');

  /** Locates all category select options. */
  private readonly _categoryOptions = this.locatorForAll('hlm-native-select option');

  /** Locates the form submit button. */
  private readonly _submitButton = this.locatorFor('[data-slot="submit-button"]');

  /** Locates the submit spinner while the form is submitting. */
  private readonly _spinner = this.locatorForOptional('[data-slot="submit-button"] hlm-spinner');

  /** Locates the date picker calendar in the document overlay container. */
  private readonly _calendar = this.documentRootLocatorFactory().locatorForOptional(
    VariableExpenseCalendarHarness,
  );

  /** Gets the current description input value. */
  async getDescription(): Promise<string> {
    return (await this._descriptionInput()).getProperty<string>('value');
  }

  /** Replaces the description input value. */
  async setDescription(description: string): Promise<void> {
    const input = await this._descriptionInput();
    await input.clear();
    if (description.length > 0) {
      await input.sendKeys(description);
    }
  }

  /** Gets the current amount input value. */
  async getAmount(): Promise<string> {
    return (await this._amountInput()).getProperty<string>('value');
  }

  /** Replaces the amount input value. */
  async setAmount(amount: number | string): Promise<void> {
    const input = await this._amountInput();
    const value = String(amount);
    await input.clear();
    if (value.length > 0) {
      await input.sendKeys(value);
    }
  }

  /** Gets the paid-on date label shown by the date picker trigger. */
  async getPaidOnDateLabel(): Promise<string> {
    return (await this._datePickerTrigger()).text();
  }

  /** Whether the paid-on date picker popover is open. */
  async isDatePickerOpen(): Promise<boolean> {
    const trigger = await this._datePickerTrigger();
    return (await trigger.getAttribute('aria-expanded')) === 'true';
  }

  /** Opens the paid-on date picker popover. */
  async openDatePicker(): Promise<void> {
    await (await this._datePickerTrigger()).click();
    // Let the overlay render before looking for the calendar.
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    await this._requireCalendar();
  }

  /** Gets the currently displayed calendar month/year heading. */
  async getCalendarHeading(): Promise<string> {
    return (await this._requireCalendar()).getHeading();
  }

  /** Clicks the visible calendar day matching the given day of the month. */
  async clickCalendarDay(day: number): Promise<void> {
    await (await this._requireCalendar()).clickDay(day);
  }

  /** Whether the category select is rendered. */
  async hasCategorySelect(): Promise<boolean> {
    return (await this._categorySelect()) !== null;
  }

  /** Gets the labels of all rendered category select options. */
  async getCategoryOptions(): Promise<string[]> {
    return Promise.all((await this._categoryOptions()).map((option) => option.text()));
  }

  /** Gets the currently selected category option label. */
  async getSelectedCategory(): Promise<string> {
    for (const option of await this._categoryOptions()) {
      if (await option.getProperty<boolean>('selected')) {
        return option.text();
      }
    }
    throw new Error('No category option is selected.');
  }

  /** Selects the category option matching the given label. */
  async selectCategory(text: string | RegExp): Promise<void> {
    const options = await this._categoryOptions();
    for (let index = 0; index < options.length; index++) {
      if (await HarnessPredicate.stringMatches(await options[index].text(), text)) {
        await (await this._requireCategorySelect()).selectOptions(index);
        return;
      }
    }
    throw new Error(`Could not find a category option matching "${text}".`);
  }

  /** Whether the submit button is disabled. */
  async isSubmitDisabled(): Promise<boolean> {
    return (await this._submitButton()).getProperty<boolean>('disabled');
  }

  /** Gets the submit button text. */
  async getSubmitButtonText(): Promise<string> {
    return (await this._submitButton()).text();
  }

  /** Whether the form is currently submitting. */
  async isSubmitting(): Promise<boolean> {
    return (await this._spinner()) !== null;
  }

  /** Submits the form. */
  async clickSubmit(): Promise<void> {
    const button = await this._submitButton();
    if (await button.getProperty<boolean>('disabled')) {
      throw new Error('Cannot submit the form while the submit button is disabled.');
    }
    await button.click();
  }

  /** Gets the category select or throws if it is not rendered. */
  private async _requireCategorySelect(): Promise<TestElement> {
    const select = await this._categorySelect();
    if (!select) {
      throw new Error('The category select is not rendered.');
    }
    return select;
  }

  /** Gets the date picker calendar or throws if it is not open. */
  private async _requireCalendar(): Promise<VariableExpenseCalendarHarness> {
    const calendar = await this._calendar();
    if (!calendar) {
      throw new Error('The date picker calendar is not open.');
    }
    return calendar;
  }
}
