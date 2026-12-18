import { BaseHarnessFilters, ComponentHarness, HarnessPredicate } from '@angular/cdk/testing';

/** Filters that can be used to locate a {@link SummaryCardHarness} in the DOM. */
export interface SummaryCardHarnessFilters extends BaseHarnessFilters {
  /** Only find instances whose title matches the given value. */
  title?: string | RegExp;
  /** Only find instances whose description matches the given value. */
  description?: string | RegExp;
}

/**
 * Harness for interacting with a {@link SummaryCard} in tests.
 */
export class SummaryCardHarness extends ComponentHarness {
  static readonly hostSelector = 'app-summary-card';

  /** Locates the card title. */
  private readonly _title = this.locatorFor('[data-slot="card-title"]');

  /** Locates the card description. */
  private readonly _description = this.locatorFor('[data-slot="card-description"]');

  /** Locates the card content area. */
  private readonly _content = this.locatorFor('[data-slot="card-content"]');

  /** Creates a predicate that can be used to locate summary cards matching the given filters. */
  static with(filters: SummaryCardHarnessFilters = {}): HarnessPredicate<SummaryCardHarness> {
    return new HarnessPredicate(SummaryCardHarness, filters)
      .addOption(
        'title',
        filters.title,
        (harness, title) => HarnessPredicate.stringMatches(harness.getTitle(), title),
      )
      .addOption(
        'description',
        filters.description,
        (harness, description) =>
          HarnessPredicate.stringMatches(harness.getDescription(), description),
      );
  }

  /** Gets the rendered card title. */
  async getTitle(): Promise<string> {
    return (await this._title()).text();
  }

  /** Gets the rendered card description. */
  async getDescription(): Promise<string> {
    return (await this._description()).text();
  }

  /** Gets the text content projected into the card. */
  async getContentText(): Promise<string> {
    return (await this._content()).text();
  }
}
