import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  AppUser,
  ExpenseCategoryMetadata,
  WindowSummary,
  WindowSummaryCategoryTotal,
  WindowSummaryResource,
} from '@api-client';

import { SummarySubpage } from './summary-subpage';
import { SummarySubpageHarness } from './summary-subpage.harness';

interface MockSummaryState {
  value?: WindowSummary;
  loading?: boolean;
  error?: Error;
}

describe('SummarySubpage', () => {
  let fixture: ComponentFixture<SummarySubpage>;
  let harness: SummarySubpageHarness;
  let summaryState: WritableSignal<MockSummaryState>;
  let getWindowSummaryByGuid: ReturnType<typeof vi.fn>;

  const jane: AppUser = { uid: 'user-1', givenName: 'Jane', familyName: 'Doe' };
  const john: AppUser = { uid: 'user-2', givenName: 'John', familyName: 'Smith' };

  const groceries: ExpenseCategoryMetadata = {
    guid: 'category-1',
    name: 'Groceries',
    description: 'Food and household essentials',
    color: '#2E7D32',
  };

  const rent: ExpenseCategoryMetadata = {
    guid: 'category-2',
    name: 'Rent',
    description: 'Monthly housing cost',
    color: '#0000FF',
  };

  const categoryTotals: WindowSummaryCategoryTotal[] = [
    { category: groceries, total: { dollars: 250, cents: 50 } },
    { category: rent, total: { dollars: 1250, cents: 0 } },
  ];

  const summary: WindowSummary = {
    total: { dollars: 1500, cents: 50 },
    byCategory: categoryTotals,
    byUser: [
      { user: jane, total: { dollars: 800, cents: 25 } },
      { user: john, total: { dollars: 700, cents: 25 } },
    ],
    userCategory: [
      {
        user: jane,
        categories: [
          { category: groceries, total: { dollars: 150, cents: 25 } },
          { category: rent, total: { dollars: 650, cents: 0 } },
        ],
      },
      {
        user: john,
        categories: [
          { category: groceries, total: { dollars: 100, cents: 25 } },
          { category: rent, total: { dollars: 600, cents: 0 } },
        ],
      },
    ],
  };

  beforeEach(async () => {
    summaryState = signal<MockSummaryState>({ loading: true });
    getWindowSummaryByGuid = vi.fn(() => ({
      hasValue: () => summaryState().value !== undefined,
      value: () => summaryState().value,
      isLoading: () => summaryState().loading ?? false,
      error: () => summaryState().error,
    }));

    await TestBed.configureTestingModule({
      imports: [SummarySubpage],
      providers: [
        {
          provide: WindowSummaryResource,
          useValue: { getWindowSummaryByGuid },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SummarySubpage);
    fixture.componentRef.setInput('windowId', 'window-1');
    fixture.detectChanges();

    harness = await TestbedHarnessEnvironment.harnessForFixture(
      fixture,
      SummarySubpageHarness,
    );
  });

  it('requests summary data using the window id input signal', () => {
    expect(getWindowSummaryByGuid).toHaveBeenCalledTimes(1);

    const [windowGuid] = getWindowSummaryByGuid.mock.calls[0];
    expect(typeof windowGuid).toBe('function');
    expect((windowGuid as () => string)()).toBe('window-1');

    fixture.componentRef.setInput('windowId', 'window-2');
    expect((windowGuid as () => string)()).toBe('window-2');
  });

  it('shows a loading spinner while the summary is loading', async () => {
    expect(await harness.isLoading()).toBe(true);
    expect(await harness.hasSpinner()).toBe(true);
    expect(await harness.getSummaryView()).toBeNull();
    expect(await harness.getErrorMessage()).toBeNull();
    expect(await harness.getOtherMessage()).toBeNull();
  });

  it('renders the summary view when summary data is available', async () => {
    summaryState.set({ value: summary });
    fixture.detectChanges();

    const summaryView = await harness.getSummaryView();
    expect(summaryView).not.toBeNull();
    expect(await (await summaryView!.getTotalSpendingFigure()).getAmount()).toBe('$1500.50');
    expect((await summaryView!.getSummaryCards()).length).toBe(4);
    expect(await summaryView!.getUserSpendingRows()).toEqual([
      { user: 'Jane Doe', amount: '$800.25' },
      { user: 'John Smith', amount: '$700.25' },
    ]);
    expect(await harness.isLoading()).toBe(false);
    expect(await harness.hasSpinner()).toBe(false);
    expect(await harness.getErrorMessage()).toBeNull();
  });

  it('renders the error message when loading the summary fails', async () => {
    summaryState.set({ error: new Error('Failed to load summary') });
    fixture.detectChanges();

    expect(await harness.getErrorMessage()).toBe('Failed to load summary');
    expect(await harness.getSummaryView()).toBeNull();
    expect(await harness.isLoading()).toBe(false);
    expect(await harness.getOtherMessage()).toBeNull();
  });

  it('renders the fallback state when the resource has no value, loading, or error', async () => {
    summaryState.set({});
    fixture.detectChanges();

    expect(await harness.getOtherMessage()).toBe('Other state encountered');
    expect(await harness.getSummaryView()).toBeNull();
    expect(await harness.isLoading()).toBe(false);
    expect(await harness.getErrorMessage()).toBeNull();
  });

  it('updates the rendered state as the resource state changes', async () => {
    summaryState.set({ loading: true });
    fixture.detectChanges();
    expect(await harness.isLoading()).toBe(true);
    expect(await harness.getSummaryView()).toBeNull();

    summaryState.set({ value: summary });
    fixture.detectChanges();
    expect(await harness.getSummaryView()).not.toBeNull();
    expect(await harness.isLoading()).toBe(false);

    summaryState.set({ error: new Error('Request timed out') });
    fixture.detectChanges();
    expect(await harness.getErrorMessage()).toBe('Request timed out');
    expect(await harness.getSummaryView()).toBeNull();
  });
});
