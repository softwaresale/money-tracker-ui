import { ComponentHarness } from '@angular/cdk/testing';

import {
  PaymentCardHarness,
  PaymentCardHarnessFilters,
} from './payment-card/payment-card.harness';
import {
  UserContributionCardHarness,
  UserContributionCardHarnessFilters,
} from './user-contribution-card/user-contribution-card.harness';

/**
 * Harness for interacting with a {@link SettleView} in tests.
 */
export class SettleViewHarness extends ComponentHarness {
  static readonly hostSelector = 'app-settle-view';

  /** Locates the heading showing the window start date. */
  private readonly _heading = this.locatorFor('[data-slot="settle-view-heading"]');

  /** Locates the payments section heading. */
  private readonly _paymentsHeading = this.locatorFor('[data-slot="payments-heading"]');

  /** Locates the user contributions section heading. */
  private readonly _contributionsHeading = this.locatorFor(
    '[data-slot="contributions-heading"]',
  );

  /** Locates the settle action button when it is shown. */
  private readonly _settleButton = this.locatorForOptional(
    '[data-slot="settle-window-button"]',
  );

  /** Locates the loading spinner when settling is in progress. */
  private readonly _spinner = this.locatorForOptional('hlm-spinner');

  /** Locates all payment card harnesses. */
  private readonly _paymentCards = this.locatorForAll(PaymentCardHarness);

  /** Locates all user contribution card harnesses. */
  private readonly _contributionCards = this.locatorForAll(UserContributionCardHarness);

  /** Gets the heading showing the window start date. */
  async getHeading(): Promise<string> {
    return (await this._heading()).text();
  }

  /** Gets the payments section heading. */
  async getPaymentsHeading(): Promise<string> {
    return (await this._paymentsHeading()).text();
  }

  /** Gets the user contributions section heading. */
  async getContributionsHeading(): Promise<string> {
    return (await this._contributionsHeading()).text();
  }

  /** Whether the settle action button is rendered. */
  async hasSettleAction(): Promise<boolean> {
    return (await this._settleButton()) !== null;
  }

  /** Gets the text of the settle action button, or `null` if it is hidden. */
  async getSettleButtonText(): Promise<string | null> {
    const button = await this._settleButton();
    return button ? button.text() : null;
  }

  /** Whether the settle action button is disabled. */
  async isSettleActionDisabled(): Promise<boolean> {
    const button = await this._requireSettleButton();
    return button.getProperty<boolean>('disabled');
  }

  /** Whether the settling request is currently in progress. */
  async isLoading(): Promise<boolean> {
    return (await this._spinner()) !== null;
  }

  /** Clicks the settle action button. */
  async clickSettleButton(): Promise<void> {
    const button = await this._requireSettleButton();
    if (await button.getProperty<boolean>('disabled')) {
      throw new Error('Cannot settle the window while the settle action is disabled.');
    }
    await button.click();
  }

  /** Gets all rendered payment card harnesses. */
  async getPaymentCards(): Promise<PaymentCardHarness[]> {
    return this._paymentCards();
  }

  /** Gets the number of rendered payment cards. */
  async getPaymentCount(): Promise<number> {
    return (await this._paymentCards()).length;
  }

  /** Gets a payment card matching the given filters, or `null` if none matches. */
  async getPaymentCard(
    filters: PaymentCardHarnessFilters = {},
  ): Promise<PaymentCardHarness | null> {
    return this.locatorForOptional(PaymentCardHarness.with(filters))();
  }

  /** Gets all rendered user contribution card harnesses. */
  async getContributionCards(): Promise<UserContributionCardHarness[]> {
    return this._contributionCards();
  }

  /** Gets the number of rendered user contribution cards. */
  async getContributionCount(): Promise<number> {
    return (await this._contributionCards()).length;
  }

  /** Gets a user contribution card matching the given filters, or `null` if none matches. */
  async getContributionCard(
    filters: UserContributionCardHarnessFilters = {},
  ): Promise<UserContributionCardHarness | null> {
    return this.locatorForOptional(UserContributionCardHarness.with(filters))();
  }

  /** Gets the settle action button or throws if it is hidden. */
  private async _requireSettleButton() {
    const button = await this._settleButton();
    if (!button) {
      throw new Error(
        'Cannot access the settle action because the window is already settled.',
      );
    }
    return button;
  }
}
