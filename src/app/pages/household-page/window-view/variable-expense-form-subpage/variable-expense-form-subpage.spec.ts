import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { submit } from '@angular/forms/signals';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from '@edgeflare/ngx-oidc';
import {
  AppUser,
  ExpenseCategoryMetadata,
  ExpenseCategoryResource,
  VariableExpense,
  VariableExpenseService,
} from '@api-client';
import { toast } from '@spartan-ng/brain/sonner';
import { of, Subject, throwError } from 'rxjs';

import { VariableExpenseFormSubpage } from './variable-expense-form-subpage';
import { VariableExpenseFormSubpageHarness } from './variable-expense-form-subpage.harness';

interface MockCategoriesState {
  loading?: boolean;
  value?: ExpenseCategoryMetadata[];
}

describe('VariableExpenseFormSubpage', () => {
  let fixture: ComponentFixture<VariableExpenseFormSubpage>;
  let harness: VariableExpenseFormSubpageHarness;
  let router: Router;
  let categoriesState: WritableSignal<MockCategoriesState>;
  let getExpenseCategoriesForHousehold: ReturnType<typeof vi.fn>;
  let createVariableExpense: ReturnType<typeof vi.fn>;

  const defaultNow = new Date(2026, 0, 15, 12, 0, 0);

  const jane: AppUser = { uid: 'user-1', givenName: 'Jane', familyName: 'Doe' };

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

  const categories: ExpenseCategoryMetadata[] = [groceries, rent];

  const createdExpense: VariableExpense = {
    guid: 'expense-1',
    description: 'Weekly shop',
    paidOn: defaultNow.toISOString(),
    amount: { dollars: 42, cents: 5 },
    paidBy: jane,
    category: groceries,
  };

  beforeEach(async () => {
    vi.spyOn(Date, 'now').mockReturnValue(defaultNow.getTime());

    categoriesState = signal<MockCategoriesState>({
      loading: false,
      value: categories,
    });
    getExpenseCategoriesForHousehold = vi.fn(() => ({
      isLoading: () => categoriesState().loading ?? false,
      value: () => categoriesState().value,
    }));
    createVariableExpense = vi.fn();

    await TestBed.configureTestingModule({
      imports: [VariableExpenseFormSubpage],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: { user: signal({ profile: { sub: 'user-1' } }) },
        },
        {
          provide: ExpenseCategoryResource,
          useValue: { getExpenseCategoriesForHousehold },
        },
        {
          provide: VariableExpenseService,
          useValue: { createVariableExpense },
        },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(VariableExpenseFormSubpage);
    fixture.componentRef.setInput('householdId', 'household-1');
    fixture.componentRef.setInput('windowId', 'window-1');
    fixture.detectChanges();

    harness = await TestbedHarnessEnvironment.harnessForFixture(
      fixture,
      VariableExpenseFormSubpageHarness,
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders default values, categories, and the initial submit state', async () => {
    expect(getExpenseCategoriesForHousehold).toHaveBeenCalledTimes(1);

    const [householdGuid] = getExpenseCategoriesForHousehold.mock.calls[0];
    expect(typeof householdGuid).toBe('function');
    expect((householdGuid as () => string)()).toBe('household-1');

    fixture.componentRef.setInput('householdId', 'household-2');
    expect((householdGuid as () => string)()).toBe('household-2');

    expect(await harness.getDescription()).toBe('');
    expect(await harness.getAmount()).toBe('0');
    expect(await harness.getPaidOnDateLabel()).toBe(defaultNow.toDateString());
    expect(await harness.hasCategorySelect()).toBe(true);
    expect(await harness.getCategoryOptions()).toEqual([
      'Select a category',
      'Groceries',
      'Rent',
    ]);
    expect(await harness.getSelectedCategory()).toBe('Select a category');
    expect(await harness.isSubmitDisabled()).toBe(true);
    expect(await harness.isSubmitting()).toBe(false);
    expect(await harness.getSubmitButtonText()).toContain('Save Expense');
  });

  it('hides the category select while categories are loading', async () => {
    categoriesState.set({ loading: true });
    fixture.detectChanges();

    expect(await harness.hasCategorySelect()).toBe(false);

    categoriesState.set({ loading: false, value: categories });
    fixture.detectChanges();

    expect(await harness.hasCategorySelect()).toBe(true);
    expect(await harness.getCategoryOptions()).toEqual([
      'Select a category',
      'Groceries',
      'Rent',
    ]);
  });

  it('validates the description and amount before enabling submission', async () => {
    expect(await harness.isSubmitDisabled()).toBe(true);

    await harness.setDescription('Weekly shop');
    expect(await harness.isSubmitDisabled()).toBe(false);

    await harness.setDescription('a'.repeat(41));
    expect(await harness.isSubmitDisabled()).toBe(true);

    await harness.setDescription('a'.repeat(40));
    expect(await harness.isSubmitDisabled()).toBe(false);

    await harness.setAmount(-1);
    expect(await harness.isSubmitDisabled()).toBe(true);

    await harness.setAmount(0.5);
    expect(await harness.isSubmitDisabled()).toBe(false);
    expect(await harness.getAmount()).toBe('0.5');
  });

  it('selects a category', async () => {
    await harness.selectCategory('Groceries');

    expect(await harness.getSelectedCategory()).toBe('Groceries');

    await harness.selectCategory(/Rent/);

    expect(await harness.getSelectedCategory()).toBe('Rent');
  });

  it('updates the paid-on date when a calendar day is selected', async () => {
    expect(await harness.getPaidOnDateLabel()).toBe(defaultNow.toDateString());

    await harness.openDatePicker();
    expect(await harness.isDatePickerOpen()).toBe(true);
    expect(await harness.getCalendarHeading()).toBe(
      new Date(2026, 0, 1).toLocaleDateString(undefined, {
        month: 'long',
        year: 'numeric',
      }),
    );

    await harness.clickCalendarDay(20);

    expect(await harness.getPaidOnDateLabel()).toBe(
      new Date(2026, 0, 20).toDateString(),
    );
    await vi.waitFor(async () => {
      expect(await harness.isDatePickerOpen()).toBe(false);
    });
  });

  it('submits a variable expense and navigates on success', async () => {
    createVariableExpense.mockReturnValue(of(createdExpense));
    const toastSuccess = vi.spyOn(toast, 'success');

    await harness.setDescription('Weekly shop');
    await harness.setAmount(42.05);
    await harness.selectCategory('Groceries');
    expect(await harness.isSubmitDisabled()).toBe(false);

    await harness.clickSubmit();

    await vi.waitFor(() => {
      expect(createVariableExpense).toHaveBeenCalledTimes(1);
    });
    expect(createVariableExpense).toHaveBeenCalledWith('window-1', {
      description: 'Weekly shop',
      amount: { dollars: 42, cents: 5 },
      paidOn: defaultNow.toISOString(),
      categoryGuid: 'category-1',
      paidByUserID: 'user-1',
    });
    expect(toastSuccess).toHaveBeenCalledWith('Successully created expense');
    await vi.waitFor(() => {
      expect(router.navigate).toHaveBeenCalledWith(
        ['/', 'households', 'household-1', 'window', 'window-1'],
        { queryParams: { reload: true } },
      );
    });
    await vi.waitFor(async () => {
      expect(await harness.isSubmitting()).toBe(false);
    });
  });

  it('shows a submitting state and ignores duplicate submits while pending', async () => {
    const pendingExpense = new Subject<VariableExpense>();
    createVariableExpense.mockReturnValue(pendingExpense.asObservable());

    await harness.setDescription('Weekly shop');
    await harness.setAmount(10);
    await harness.selectCategory('Groceries');
    await harness.clickSubmit();

    await vi.waitFor(() => {
      expect(createVariableExpense).toHaveBeenCalledTimes(1);
    });
    expect(await harness.isSubmitting()).toBe(true);

    await harness.clickSubmit();
    expect(createVariableExpense).toHaveBeenCalledTimes(1);

    pendingExpense.next(createdExpense);
    pendingExpense.complete();

    await vi.waitFor(async () => {
      expect(await harness.isSubmitting()).toBe(false);
    });
    expect(router.navigate).toHaveBeenCalledWith(
      ['/', 'households', 'household-1', 'window', 'window-1'],
      { queryParams: { reload: true } },
    );
  });

  it('reports an error and does not navigate when creation fails', async () => {
    const error = new Error('Request failed');
    createVariableExpense.mockReturnValue(throwError(() => error));
    const toastError = vi.spyOn(toast, 'error');
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    await harness.setDescription('Weekly shop');
    await harness.setAmount(10);
    await harness.selectCategory('Groceries');

    await expect(submit(fixture.componentInstance.form)).rejects.toThrow('Request failed');

    expect(createVariableExpense).toHaveBeenCalledTimes(1);
    expect(consoleError).toHaveBeenCalledWith(`failed to create expense: ${error}`);
    expect(toastError).toHaveBeenCalledWith(`Failed to create expense: ${error}`);
    expect(router.navigate).not.toHaveBeenCalled();
    expect(await harness.isSubmitting()).toBe(false);
    expect(await harness.isSubmitDisabled()).toBe(false);
  });
});
