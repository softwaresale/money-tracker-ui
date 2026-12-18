import { BaseHarnessFilters, ComponentHarness, HarnessPredicate } from '@angular/cdk/testing';

import { CategoryChipHarness } from '../../../../../shared/category-chip/category-chip.harness';

/** Filters that can be used to locate a {@link UserContributionCardHarness} in the DOM. */
export interface UserContributionCardHarnessFilters extends BaseHarnessFilters {
  /** Only find instances whose user name matches the given value. */
  user?: string | RegExp;
}

/**
 * Harness for interacting with a {@link UserContributionCard} in tests.
 */
export class UserContributionCardHarness extends ComponentHarness {
  static readonly hostSelector = 'app-user-contribution-card';

  /** Locates the user's displayed name. */
  private readonly _userName = this.locatorFor('[data-slot="card-title"]');

  /** Locates the displayed total amount cell. */
  private readonly _total = this.locatorFor('[data-slot="user-contribution-total"]');

  /** Locates the displayed responsibility amount cell. */
  private readonly _responsibility = this.locatorFor(
    '[data-slot="user-contribution-responsibility"]',
  );

  /** Locates the displayed contribution type and amount cell. */
  private readonly _delta = this.locatorFor('[data-slot="user-contribution-delta"]');

  /** Creates a predicate that can be used to locate contribution cards matching the given filters. */
  static with(
    filters: UserContributionCardHarnessFilters = {},
  ): HarnessPredicate<UserContributionCardHarness> {
    return new HarnessPredicate(UserContributionCardHarness, filters).addOption(
      'user',
      filters.user,
      (harness, user) => HarnessPredicate.stringMatches(harness.getUserName(), user),
    );
  }

  /** Gets the user's full name. */
  async getUserName(): Promise<string> {
    return (await this._userName()).text();
  }

  /** Gets the harness for the card's category chip. */
  async getCategoryChip(): Promise<CategoryChipHarness> {
    return this.locatorFor(CategoryChipHarness)();
  }

  /** Gets the formatted total amount for the user. */
  async getTotalAmount(): Promise<string> {
    return (await this._total()).text();
  }

  /** Gets the formatted responsibility amount for the user. */
  async getResponsibilityAmount(): Promise<string> {
    return (await this._responsibility()).text();
  }

  /** Gets the contribution type rendered on the card (for example `under` or `over`). */
  async getContributionType(): Promise<string> {
    const { type } = await this._getDeltaParts();
    return type;
  }

  /** Gets the formatted contribution amount rendered on the card. */
  async getContributionAmount(): Promise<string> {
    const { amount } = await this._getDeltaParts();
    return amount;
  }

  /** Splits the contribution cell into its rendered type and amount parts. */
  private async _getDeltaParts(): Promise<{ type: string; amount: string }> {
    const [type = '', ...amountParts] = (await (await this._delta()).text()).split(/\s+/);
    return {
      type,
      amount: amountParts.join(' '),
    };
  }
}
