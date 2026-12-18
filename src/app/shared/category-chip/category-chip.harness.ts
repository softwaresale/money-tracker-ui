import { BaseHarnessFilters, ComponentHarness, HarnessPredicate } from '@angular/cdk/testing';

/** Filters that can be used to locate a {@link CategoryChipHarness} in the DOM. */
export interface CategoryChipHarnessFilters extends BaseHarnessFilters {
  /** Only find instances whose label text matches the given value. */
  text?: string | RegExp;
}

/**
 * Harness for interacting with a {@link CategoryChip} in tests.
 */
export class CategoryChipHarness extends ComponentHarness {
  static readonly hostSelector = 'app-category-chip';

  /** Locates the color indicator dot of the chip. */
  private readonly _colorDot = this.locatorFor('#color-dot');

  /**
   * Creates a predicate that can be used to locate category chips matching the given filters.
   */
  static with(filters: CategoryChipHarnessFilters = {}): HarnessPredicate<CategoryChipHarness> {
    return new HarnessPredicate(CategoryChipHarness, filters).addOption(
      'text',
      filters.text,
      (harness, text) => HarnessPredicate.stringMatches(harness.getText(), text),
    );
  }

  /** Gets the label text of the category chip. */
  async getText(): Promise<string> {
    return (await this.host()).text();
  }

  /**
   * Gets the computed background color of the chip's color indicator dot.
   * The value is returned in the format produced by `getComputedStyle` (for example `rgb(255, 0, 0)`).
   */
  async getBackgroundColor(): Promise<string> {
    return (await this._colorDot()).getCssValue('background-color');
  }
}
