import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  AppUser,
  ExpenseCategoryMetadata,
  WindowSummary,
  WindowSummaryCategoryTotal,
} from '@api-client';

import { WindowSummaryView } from './window-summary-view';
import { WindowSummaryViewHarness } from './window-summary-view.harness';

describe('WindowSummaryView', () => {
  let fixture: ComponentFixture<WindowSummaryView>;
  let harness: WindowSummaryViewHarness;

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

  const allCategoryTotals: WindowSummaryCategoryTotal[] = [
    { category: groceries, total: { dollars: 250, cents: 50 } },
    { category: rent, total: { dollars: 1250, cents: 0 } },
  ];

  const summary: WindowSummary = {
    total: { dollars: 1500, cents: 50 },
    byCategory: allCategoryTotals,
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
    await TestBed.configureTestingModule({
      imports: [WindowSummaryView],
    }).compileComponents();

    fixture = TestBed.createComponent(WindowSummaryView);
    fixture.componentRef.setInput('summary', summary);
    fixture.detectChanges();

    harness = await TestbedHarnessEnvironment.harnessForFixture(
      fixture,
      WindowSummaryViewHarness,
    );
  });

  it('renders the summary cards', async () => {
    const cards = await harness.getSummaryCards();

    expect(cards.length).toBe(4);
    expect(
      await (await harness.getSummaryCard('Total Spending'))!.getDescription(),
    ).toBe('Total dollars spent this window by all parties');
    expect(await harness.getSummaryCard('Spending By Category')).not.toBeNull();
    expect(await harness.getSummaryCard('Spending By User')).not.toBeNull();
    expect(await harness.getSummaryCard('User Spending By Category')).not.toBeNull();
    expect(await harness.getSummaryCard('Missing Card')).toBeNull();
  });

  it('renders the total spending figure', async () => {
    const figure = await harness.getTotalSpendingFigure();

    expect(await figure.getAmount()).toBe('$1500.50');
  });

  it('renders the category totals table using category chip harnesses', async () => {
    const table = await harness.getSpendingByCategoryTable();
    const rows = await table.getRows();

    expect(await table.getRowCount()).toBe(2);
    expect(await rows[0].getCategoryName()).toBe('Groceries');
    expect(await rows[0].getAmount()).toBe('$250.50');
    expect(await (await rows[1].getCategoryChip()).getBackgroundColor()).toBe('rgb(0, 0, 255)');
    expect(await rows[1].getAmount()).toBe('$1250.00');
  });

  it('renders the spending by user rows', async () => {
    expect(await harness.getUserSpendingRows()).toEqual([
      { user: 'Jane Doe', amount: '$800.25' },
      { user: 'John Smith', amount: '$700.25' },
    ]);
  });

  it('renders a category totals table for each user', async () => {
    const userSpending = await harness.getUserCategorySpending();
    const allTables = await harness.getCategoryTotalTables();

    expect(allTables.length).toBe(3);
    expect(userSpending.length).toBe(2);
    expect(userSpending[0].user).toBe('Jane Doe');
    expect(await (await userSpending[0].categoryTotals.getCategoryChip('Rent'))!.getText()).toBe(
      'Rent',
    );
    expect(await (await userSpending[1].categoryTotals.getRows())[0].getAmount()).toBe('$100.25');
  });
});
