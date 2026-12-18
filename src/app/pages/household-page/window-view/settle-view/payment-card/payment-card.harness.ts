import { BaseHarnessFilters, ComponentHarness, HarnessPredicate } from '@angular/cdk/testing';

/** Filters that can be used to locate a {@link PaymentCardHarness} in the DOM. */
export interface PaymentCardHarnessFilters extends BaseHarnessFilters {
  /** Only find instances whose payer matches the given value. */
  payer?: string | RegExp;
  /** Only find instances whose payee matches the given value. */
  payee?: string | RegExp;
}

/**
 * Harness for interacting with a {@link PaymentCard} in tests.
 */
export class PaymentCardHarness extends ComponentHarness {
  static readonly hostSelector = 'app-payment-card';

  /** Locates the payer's displayed name. */
  private readonly _payer = this.locatorFor('[data-slot="payment-payer"]');

  /** Locates the payee's displayed name. */
  private readonly _payee = this.locatorFor('[data-slot="payment-payee"]');

  /** Locates the displayed payment amount. */
  private readonly _amount = this.locatorFor('[data-slot="payment-amount"]');

  /** Creates a predicate that can be used to locate payment cards matching the given filters. */
  static with(filters: PaymentCardHarnessFilters = {}): HarnessPredicate<PaymentCardHarness> {
    return new HarnessPredicate(PaymentCardHarness, filters)
      .addOption(
        'payer',
        filters.payer,
        (harness, payer) => HarnessPredicate.stringMatches(harness.getPayer(), payer),
      )
      .addOption(
        'payee',
        filters.payee,
        (harness, payee) => HarnessPredicate.stringMatches(harness.getPayee(), payee),
      );
  }

  /** Gets the payer's full name. */
  async getPayer(): Promise<string> {
    return (await this._payer()).text();
  }

  /** Gets the payee's full name. */
  async getPayee(): Promise<string> {
    return (await this._payee()).text();
  }

  /** Gets the formatted payment amount. */
  async getAmount(): Promise<string> {
    return (await this._amount()).text();
  }
}
