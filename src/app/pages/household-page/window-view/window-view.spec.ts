import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  AppUser,
  ExpenseCategoryMetadata,
  ExpenseWindow,
  FixedExpenseInstance,
  VariableExpense,
  VariableExpenseService,
  WindowSummary,
  WindowSummaryResource,
} from '@api-client';
import { toast } from '@spartan-ng/brain/sonner';
import { of, throwError } from 'rxjs';

import { WindowView } from './window-view';
import { WindowViewHarness } from './window-view.harness';
import { SummarySubpageHarness } from './summary-subpage/summary-subpage.harness';

describe('WindowView', () => {
  let fixture: ComponentFixture<WindowView>;
  let harness: WindowViewHarness;
  let deleteVariableExpenseByGUID: ReturnType<typeof vi.fn>;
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

  const weeklyShop: VariableExpense = {
    guid: 'expense-1',
    description: 'Weekly shop',
    paidOn: '2026-01-05T12:00:00',
    amount: { dollars: 42, cents: 5 },
    paidBy: jane,
    category: groceries,
  };

  const rentPayment: VariableExpense = {
    guid: 'expense-2',
    description: 'Rent payment',
    paidOn: '2026-01-10T12:00:00',
    amount: { dollars: 1200, cents: 0 },
    paidBy: john,
    category: rent,
  };

  const cornerStore: VariableExpense = {
    guid: 'expense-3',
    description: 'Corner store',
    paidOn: '2026-01-12T12:00:00',
    amount: { dollars: 10, cents: 25 },
    paidBy: jane,
    category: groceries,
  };

  const internet: FixedExpenseInstance = {
    guid: 'fixed-1',
    description: 'Internet',
    amount: { dollars: 60, cents: 0 },
    paidBy: jane,
    category: rent,
  };

  const expenseWindow: ExpenseWindow = {
    guid: 'window-1',
    startDate: '2026-01-01T12:00:00',
    variableExpenses: [weeklyShop, rentPayment, cornerStore],
    fixedExpenses: [internet],
  };

  const summary: WindowSummary = {
    total: { dollars: 1252, cents: 30 },
    byCategory: [
      { category: groceries, total: { dollars: 52, cents: 30 } },
      { category: rent, total: { dollars: 1200, cents: 0 } },
    ],
    byUser: [
      { user: jane, total: { dollars: 52, cents: 30 } },
      { user: john, total: { dollars: 1200, cents: 0 } },
    ],
    userCategory: [
      {
        user: jane,
        categories: [{ category: groceries, total: { dollars: 52, cents: 30 } }],
      },
      {
        user: john,
        categories: [{ category: rent, total: { dollars: 1200, cents: 0 } }],
      },
    ],
  };

  beforeEach(async () => {
    deleteVariableExpenseByGUID = vi.fn();
    getWindowSummaryByGuid = vi.fn(() => ({
      hasValue: () => true,
      value: () => summary,
      isLoading: () => false,
      error: () => undefined,
    }));

    await TestBed.configureTestingModule({
      imports: [WindowView],
      providers: [
        provideRouter([]),
        {
          provide: VariableExpenseService,
          useValue: { deleteVariableExpenseByGUID },
        },
        {
          provide: WindowSummaryResource,
          useValue: { getWindowSummaryByGuid },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(WindowView);
    fixture.componentRef.setInput('expenseWindow', expenseWindow);
    fixture.detectChanges();

    harness = await TestbedHarnessEnvironment.harnessForFixture(fixture, WindowViewHarness);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the unpaid window heading, actions, tabs, and nested expense lists', async () => {
    expect(await harness.getHeading()).toBe('Expenses Since Jan 1, 2026');
    expect(await harness.getSettleActionText()).toContain('Settle Up');
    expect(await harness.getSettleActionHref()).toContain('settle');

    expect(await harness.getTabLabels()).toEqual([
      'Summary',
      'Variable Expenses',
      'Fixed Expenses',
    ]);
    expect(await harness.getSelectedTabLabel()).toBe('Variable Expenses');
    expect(await harness.isTabSelected('Summary')).toBe(false);
    expect(await harness.isTabDisabled('Summary')).toBe(false);
    expect(await harness.isTabDisabled('Variable Expenses')).toBe(false);
    expect(await harness.isTabDisabled('Fixed Expenses')).toBe(false);

    expect(await harness.getAddExpenseActionText()).toContain('Add Expense');
    expect(await harness.getAddExpenseActionHref()).toContain('expense-form');
    expect(await harness.isAddExpenseActionDisabled()).toBe(false);
    expect(await harness.getManageFixedExpensesActionText()).toContain(
      'Manage Fixed Expenses',
    );

    expect(await harness.getSummarySubpage()).toBeNull();
    expect((await harness.getExpenseLists()).length).toBe(2);

    const variableList = await harness.getVariableExpenseList();
    expect(await variableList.getTitle()).toBe('Variable Expenses');
    expect(await variableList.getExpenseCount()).toBe(3);
    const variableItem = await variableList.getExpense('Weekly shop');
    expect(variableItem).not.toBeNull();
    expect(await variableItem!.getAmount()).toBe('$42.05');
    expect(await variableItem!.getPaidBy()).toBe('Jane Doe');
    expect(await variableItem!.getPaidOn()).toBe('Jan 5, 2026');
    expect(await (await variableItem!.getCategoryChip())!.getText()).toBe('Groceries');

    const fixedList = await harness.getFixedExpenseList();
    expect(await fixedList.getTitle()).toBe('Fixed Expenses');
    expect(await fixedList.getExpenseCount()).toBe(1);
    const fixedItem = await fixedList.getExpense('Internet');
    expect(fixedItem).not.toBeNull();
    expect(await fixedItem!.getAmount()).toBe('$60.00');
    expect(await fixedItem!.getPaidBy()).toBe('Jane Doe');
    expect(await fixedItem!.getPaidOn()).toBeNull();
    expect(await fixedItem!.hasActions()).toBe(false);
  });

  it('renders the paid window state and disables adding variable expenses', async () => {
    fixture.componentRef.setInput('expenseWindow', {
      ...expenseWindow,
      paidDate: '2026-01-15T12:00:00',
    });
    fixture.detectChanges();

    expect(await harness.getHeading()).toBe(
      'Expenses from Jan 1, 2026 to Jan 15, 2026',
    );
    expect(await harness.getSettleActionText()).toContain('View Settlement');
    expect(await harness.isAddExpenseActionDisabled()).toBe(true);
    await expect(harness.clickAddExpenseAction()).rejects.toThrow(
      'Cannot add an expense because the action is disabled.',
    );
  });

  it('lazily renders the delegated summary subpage when the Summary tab is selected', async () => {
    expect(await harness.getSummarySubpage()).toBeNull();

    await harness.selectTab('Summary');

    expect(await harness.isTabSelected('Summary')).toBe(true);
    expect(await harness.isTabSelected('Variable Expenses')).toBe(false);
    const summarySubpage = await harness.getSummarySubpage();
    expect(summarySubpage).not.toBeNull();
    expect(summarySubpage).toBeInstanceOf(SummarySubpageHarness);

    const summaryView = await summarySubpage!.getSummaryView();
    expect(summaryView).not.toBeNull();
    expect(await (await summaryView!.getTotalSpendingFigure()).getAmount()).toBe(
      '$1252.30',
    );
    expect(await summarySubpage!.isLoading()).toBe(false);

    const [windowGuid] = getWindowSummaryByGuid.mock.calls[0];
    expect(typeof windowGuid).toBe('function');
    expect((windowGuid as () => string)()).toBe('window-1');

    await harness.selectTab('Fixed Expenses');
    expect(await harness.isTabSelected('Fixed Expenses')).toBe(true);
    expect(await harness.isTabSelected('Summary')).toBe(false);

    await harness.selectTab('Variable Expenses');
    expect(await harness.getSelectedTabLabel()).toBe('Variable Expenses');
  });

  it('delegates variable expense filtering to the nested filter harness', async () => {
    const variableList = await harness.getVariableExpenseList();
    const filter = await variableList.getFilter();
    expect(filter).not.toBeNull();

    const fixedList = await harness.getFixedExpenseList();
    expect(await fixedList.getFilter()).toBeNull();

    await filter!.openSheet();
    expect(await filter!.getUserOptions()).toEqual(['Jane Doe', 'John Smith']);
    expect(await filter!.getCategoryOptions()).toEqual(['Groceries', 'Rent']);

    await filter!.clickUserOption('Jane Doe');
    await filter!.clickCategoryOption('Groceries');
    await filter!.applyFilters();
    await vi.waitFor(async () => {
      expect(await filter!.isSheetOpen()).toBe(false);
    });

    expect(await variableList.getExpenseCount()).toBe(2);
    expect(await variableList.getExpense('Weekly shop')).not.toBeNull();
    expect(await variableList.getExpense('Corner store')).not.toBeNull();
    expect(await variableList.getExpense('Rent payment')).toBeNull();
    expect(await variableList.getHiddenExpenseCount()).toBe(1);
    expect(await variableList.getHiddenExpenseMessage()).toBe(
      '1 expenses hidden by filters.',
    );
  });

  it('deletes a variable expense through the delegated expense item harness', async () => {
    deleteVariableExpenseByGUID.mockReturnValue(of(undefined));
    const toastSuccess = vi.spyOn(toast, 'success');

    const variableList = await harness.getVariableExpenseList();
    const item = await variableList.getExpense('Weekly shop');
    expect(item).not.toBeNull();

    await item!.openActionsMenu();
    await item!.clickDeleteAction();

    expect(deleteVariableExpenseByGUID).toHaveBeenCalledWith('expense-1');
    expect(toastSuccess).toHaveBeenCalledWith('successfully delete expense');
    await vi.waitFor(async () => {
      expect(await variableList.getExpenseCount()).toBe(2);
    });
    expect(await variableList.getExpense('Weekly shop')).toBeNull();
    expect(await variableList.getExpense('Rent payment')).not.toBeNull();
    expect(await variableList.getExpense('Corner store')).not.toBeNull();
  });

  it('keeps the expense and reports errors when deletion fails', async () => {
    const error = new Error('Delete failed');
    deleteVariableExpenseByGUID.mockReturnValue(throwError(() => error));
    const toastError = vi.spyOn(toast, 'error');
    const consoleLog = vi.spyOn(console, 'log').mockImplementation(() => {});

    const variableList = await harness.getVariableExpenseList();
    const item = await variableList.getExpense('Rent payment');
    expect(item).not.toBeNull();

    await item!.openActionsMenu();
    await item!.clickDeleteAction();

    expect(deleteVariableExpenseByGUID).toHaveBeenCalledWith('expense-2');
    expect(consoleLog).toHaveBeenCalledWith(error);
    expect(toastError).toHaveBeenCalledWith(`Failed to delete expense: ${error}`);
    expect(await variableList.getExpenseCount()).toBe(3);
    expect(await variableList.getExpense('Rent payment')).not.toBeNull();
  });

  it('updates the view when the expense window input changes', async () => {
    await harness.selectTab('Summary');
    await harness.getSummarySubpage();
    const [windowGuid] = getWindowSummaryByGuid.mock.calls[0];
    expect((windowGuid as () => string)()).toBe('window-1');

    const updatedWindow: ExpenseWindow = {
      guid: 'window-2',
      startDate: '2026-02-01T12:00:00',
      variableExpenses: [
        {
          ...weeklyShop,
          guid: 'expense-4',
          description: 'February shop',
          paidOn: '2026-02-03T12:00:00',
        },
      ],
      fixedExpenses: [],
    };

    fixture.componentRef.setInput('expenseWindow', updatedWindow);
    fixture.detectChanges();

    expect((windowGuid as () => string)()).toBe('window-2');
    expect(await harness.getHeading()).toBe('Expenses Since Feb 1, 2026');
    const variableList = await harness.getVariableExpenseList();
    expect(await variableList.getExpenseCount()).toBe(1);
    expect(await variableList.getExpense('February shop')).not.toBeNull();
    const fixedList = await harness.getFixedExpenseList();
    expect(await fixedList.getExpenseCount()).toBe(0);
    expect(await fixedList.getEmptyMessage()).toBe(
      'No fixed expenses expenses recorded.',
    );
  });
});
