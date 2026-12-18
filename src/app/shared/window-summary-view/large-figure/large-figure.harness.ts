import { BaseHarnessFilters, ComponentHarness, HarnessPredicate } from '@angular/cdk/testing';

/** Filters that can be used to locate a {@link LargeFigureHarness} in the DOM. */
export interface LargeFigureHarnessFilters extends BaseHarnessFilters {
  /** Only find instances whose formatted amount matches the given value. */
  amount?: string | RegExp;
}

/**
 * Harness for interacting with a {@link LargeFigure} in tests.
 */
export class LargeFigureHarness extends ComponentHarness {
  static readonly hostSelector = 'app-large-figure';

  /** Locates the displayed large figure amount. */
  private readonly _amount = this.locatorFor('[hlmH1]');

  /** Creates a predicate that can be used to locate large figures matching the given filters. */
  static with(filters: LargeFigureHarnessFilters = {}): HarnessPredicate<LargeFigureHarness> {
    return new HarnessPredicate(LargeFigureHarness, filters).addOption(
      'amount',
      filters.amount,
      (harness, amount) => HarnessPredicate.stringMatches(harness.getAmount(), amount),
    );
  }

  /** Gets the formatted amount shown by the large figure. */
  async getAmount(): Promise<string> {
    return (await this._amount()).text();
  }
}
