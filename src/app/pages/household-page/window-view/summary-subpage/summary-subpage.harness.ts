import { ComponentHarness } from '@angular/cdk/testing';

import { WindowSummaryViewHarness } from '../../../../shared/window-summary-view/window-summary-view.harness';

/**
 * Harness for interacting with a {@link SummarySubpage} in tests.
 */
export class SummarySubpageHarness extends ComponentHarness {
  static readonly hostSelector = 'app-summary-subpage';

  /** Locates the nested summary view when summary data is available. */
  private readonly _summaryView = this.locatorForOptional(WindowSummaryViewHarness);

  /** Locates the loading container when the summary is loading. */
  private readonly _loading = this.locatorForOptional('[data-slot="summary-loading"]');

  /** Locates the loading spinner when the summary is loading. */
  private readonly _spinner = this.locatorForOptional('hlm-spinner');

  /** Locates the error container when loading the summary failed. */
  private readonly _error = this.locatorForOptional('[data-slot="summary-error"]');

  /** Locates the fallback message when no known summary state applies. */
  private readonly _other = this.locatorForOptional('[data-slot="summary-other"]');

  /** Gets the nested summary view harness, or `null` when it is not rendered. */
  async getSummaryView(): Promise<WindowSummaryViewHarness | null> {
    return this._summaryView();
  }

  /** Whether the summary is currently loading. */
  async isLoading(): Promise<boolean> {
    return (await this._loading()) !== null;
  }

  /** Whether a loading spinner is rendered. */
  async hasSpinner(): Promise<boolean> {
    return (await this._spinner()) !== null;
  }

  /** Gets the displayed error message, or `null` if no error is rendered. */
  async getErrorMessage(): Promise<string | null> {
    const error = await this._error();
    return error ? error.text() : null;
  }

  /** Gets the displayed fallback message, or `null` if it is not rendered. */
  async getOtherMessage(): Promise<string | null> {
    const other = await this._other();
    return other ? other.text() : null;
  }
}
