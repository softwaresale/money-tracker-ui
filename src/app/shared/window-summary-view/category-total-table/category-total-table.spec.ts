import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ExpenseCategoryMetadata, WindowSummaryCategoryTotal } from '@api-client';

import { CategoryTotalTable } from './category-total-table';
import { CategoryTotalTableHarness } from './category-total-table.harness';

@Component({
  imports: [CategoryTotalTable],
  template: '<app-category-total-table [categoryTotals]="categoryTotals" />',
})
class CategoryTotalTableHost {
  readonly categoryTotals: WindowSummaryCategoryTotal[] = [
    {
      category: {
        guid: 'category-1',
        name: 'Groceries',
        description: 'Food and household essentials',
        color: '#2E7D32',
      },
      total: { dollars: 200, cents: 25 },
    },
    {
      category: {
        guid: 'category-2',
        name: 'Rent',
        description: 'Monthly housing cost',
        color: '#0000FF',
      },
      total: { dollars: 1200, cents: 0 },
    },
  ];
}

describe('CategoryTotalTable', () => {
  let fixture: ComponentFixture<CategoryTotalTable>;
  let harness: CategoryTotalTableHarness;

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
    { category: groceries, total: { dollars: 200, cents: 25 } },
    { category: rent, total: { dollars: 1200, cents: 0 } },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CategoryTotalTable, CategoryTotalTableHost],
    }).compileComponents();

    fixture = TestBed.createComponent(CategoryTotalTable);
    fixture.componentRef.setInput('categoryTotals', categoryTotals);
    fixture.detectChanges();

    harness = await TestbedHarnessEnvironment.harnessForFixture(
      fixture,
      CategoryTotalTableHarness,
    );
  });

  it('renders a row for each category total', async () => {
    const rows = await harness.getRows();

    expect(await harness.getRowCount()).toBe(2);
    expect(await rows[0].getCategoryName()).toBe('Groceries');
    expect(await rows[0].getAmount()).toBe('$200.25');
    expect(await rows[1].getCategoryName()).toBe('Rent');
    expect(await rows[1].getAmount()).toBe('$1200.00');
  });

  it('reuses the category chip harness', async () => {
    const rows = await harness.getRows();
    const chip = await rows[0].getCategoryChip();

    expect(await chip.getText()).toBe('Groceries');
    expect(await chip.getBackgroundColor()).toBe('rgb(46, 125, 50)');
    expect(await harness.getCategoryChip('Rent')).not.toBeNull();
    expect(await harness.getCategoryChip('Utilities')).toBeNull();
  });

  it('can be located by a category filter', async () => {
    const hostFixture = TestBed.createComponent(CategoryTotalTableHost);
    hostFixture.detectChanges();
    const rootLoader = TestbedHarnessEnvironment.loader(hostFixture);

    expect(
      await rootLoader.getHarnessOrNull(CategoryTotalTableHarness.with({ category: 'Rent' })),
    ).not.toBeNull();
    expect(
      await rootLoader.getHarnessOrNull(CategoryTotalTableHarness.with({ category: 'Utilities' })),
    ).toBeNull();
  });

  it('updates when the categoryTotals input changes', async () => {
    fixture.componentRef.setInput('categoryTotals', [
      { category: rent, total: { dollars: 1250, cents: 50 } },
    ]);
    fixture.detectChanges();

    expect(await harness.getRowCount()).toBe(1);
    expect(await (await harness.getCategoryChip('Rent'))!.getText()).toBe('Rent');
    expect(await (await harness.getRows())[0].getAmount()).toBe('$1250.50');
  });
});
