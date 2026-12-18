import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AppUser, ExpenseCategoryMetadata } from '@api-client';

import { GenericExpense } from '../../../../shared/expense-item/generic-expense.model';
import { ExpenseList } from './expense-list';
import { ExpenseListHarness } from './expense-list.harness';
import { ExpenseListFilterContext } from './expense-list-filter/expense-list-filter.model';

describe('ExpenseList', () => {
  let fixture: ComponentFixture<ExpenseList>;
  let harness: ExpenseListHarness;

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

  const weeklyShop: GenericExpense = {
    type: 'variable',
    guid: 'expense-1',
    description: 'Weekly shop',
    paidOn: '2026-01-15T12:00:00',
    amount: { dollars: 42, cents: 5 },
    paidBy: jane,
    category: groceries,
  };

  const rentPayment: GenericExpense = {
    type: 'variable',
    guid: 'expense-2',
    description: 'Rent payment',
    paidOn: '2026-01-20T12:00:00',
    amount: { dollars: 1200, cents: 0 },
    paidBy: john,
    category: rent,
  };

  const expenses: GenericExpense[] = [weeklyShop, rentPayment];

  const filterContext: ExpenseListFilterContext = {
    users: [jane, john],
    categories: [groceries, rent],
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExpenseList],
    }).compileComponents();

    fixture = TestBed.createComponent(ExpenseList);
    fixture.componentRef.setInput('title', 'Variable');
    fixture.componentRef.setInput('expenses', expenses);
    fixture.componentRef.setInput('filterContext', filterContext);
    fixture.detectChanges();

    harness = await TestbedHarnessEnvironment.harnessForFixture(fixture, ExpenseListHarness);
  });

  it('renders the title and all expense items', async () => {
    expect(await harness.getTitle()).toBe('Variable');
    expect(await harness.getExpenseCount()).toBe(2);
    expect(await harness.getEmptyMessage()).toBeNull();
    expect(await harness.getNoVisibleMessage()).toBeNull();
    expect(await harness.getHiddenExpenseCount()).toBe(0);
    expect(await harness.getHiddenExpenseMessage()).toBeNull();

    const item = await harness.getExpense('Weekly shop');
    expect(item).not.toBeNull();
    expect(await item!.getAmount()).toBe('$42.05');
    expect(await item!.getPaidBy()).toBe('Jane Doe');
    expect(await item!.getPaidOn()).toBe('Jan 15, 2026');
    expect(await (await item!.getCategoryChip())!.getText()).toBe('Groceries');
  });

  it('exposes the filter harness only when filter context is provided', async () => {
    expect(await harness.getFilter()).not.toBeNull();

    fixture.componentRef.setInput('filterContext', undefined);
    fixture.detectChanges();

    expect(await harness.getFilter()).toBeNull();
  });

  it('shows an empty message when there are no expenses', async () => {
    fixture.componentRef.setInput('expenses', []);
    fixture.componentRef.setInput('title', 'Fixed');
    fixture.detectChanges();

    expect(await harness.getExpenseCount()).toBe(0);
    expect(await harness.getEmptyMessage()).toBe('No fixed expenses recorded.');
    expect(await harness.getNoVisibleMessage()).toBeNull();
    expect(await harness.getHiddenExpenseCount()).toBe(0);
  });

  it('filters expenses by user using the exposed filter harness', async () => {
    const filter = await harness.getFilter();
    expect(filter).not.toBeNull();

    await filter!.openSheet();
    await filter!.clickUserOption('Jane Doe');
    await filter!.applyFilters();
    await vi.waitFor(async () => {
      expect(await filter!.isSheetOpen()).toBe(false);
    });

    expect(await harness.getExpenseCount()).toBe(1);
    expect(await harness.getExpense('Weekly shop')).not.toBeNull();
    expect(await harness.getExpense('Rent payment')).toBeNull();
    expect(await harness.getNoVisibleMessage()).toBeNull();
    expect(await harness.getHiddenExpenseCount()).toBe(1);
    expect(await harness.getHiddenExpenseMessage()).toBe('1 expenses hidden by filters.');
  });

  it('filters expenses by category using the exposed filter harness', async () => {
    const filter = await harness.getFilter();
    expect(filter).not.toBeNull();

    await filter!.openSheet();
    await filter!.clickCategoryOption('Rent');
    await filter!.applyFilters();
    await vi.waitFor(async () => {
      expect(await filter!.isSheetOpen()).toBe(false);
    });

    expect(await harness.getExpenseCount()).toBe(1);
    expect(await harness.getExpense('Rent payment')).not.toBeNull();
    expect(await harness.getExpense('Weekly shop')).toBeNull();
    expect(await harness.getHiddenExpenseCount()).toBe(1);
  });

  it('shows a no-visible message when filters hide every expense', async () => {
    const filter = await harness.getFilter();
    expect(filter).not.toBeNull();

    await filter!.openSheet();
    await filter!.clickUserOption('Jane Doe');
    await filter!.clickCategoryOption('Rent');
    await filter!.applyFilters();
    await vi.waitFor(async () => {
      expect(await filter!.isSheetOpen()).toBe(false);
    });

    expect(await harness.getExpenseCount()).toBe(0);
    expect(await harness.getNoVisibleMessage()).toBe('No expenses visible.');
    expect(await harness.getHiddenExpenseCount()).toBe(2);
    expect(await harness.getHiddenExpenseMessage()).toBe('2 expenses hidden by filters.');
  });

  it('restores all expenses when the filter is reset', async () => {
    const filter = await harness.getFilter();
    expect(filter).not.toBeNull();

    await filter!.openSheet();
    await filter!.clickUserOption('Jane Doe');
    await filter!.applyFilters();
    await vi.waitFor(async () => {
      expect(await filter!.isSheetOpen()).toBe(false);
    });
    expect(await harness.getExpenseCount()).toBe(1);

    await filter!.openSheet();
    await filter!.resetFilters();

    expect(await harness.getExpenseCount()).toBe(2);
    expect(await harness.getHiddenExpenseCount()).toBe(0);
    expect(await harness.getHiddenExpenseMessage()).toBeNull();
  });

  it('forwards the showActions input to expense items', async () => {
    const items = await harness.getExpenses();
    expect(await items[0].hasActions()).toBe(true);

    fixture.componentRef.setInput('showActions', false);
    fixture.detectChanges();

    const updatedItems = await harness.getExpenses();
    expect(await updatedItems[0].hasActions()).toBe(false);
    expect(await updatedItems[1].hasActions()).toBe(false);
  });

  it('emits expenseDeleteRequested when an expense item requests deletion', async () => {
    const expenseDeleteRequested = vi.fn();
    fixture.componentInstance.expenseDeleteRequested.subscribe(expenseDeleteRequested);

    const item = await harness.getExpense('Weekly shop');
    expect(item).not.toBeNull();
    await item!.openActionsMenu();
    await item!.clickDeleteAction();

    expect(expenseDeleteRequested).toHaveBeenCalledTimes(1);
    expect(expenseDeleteRequested).toHaveBeenCalledWith(weeklyShop);
  });
});
