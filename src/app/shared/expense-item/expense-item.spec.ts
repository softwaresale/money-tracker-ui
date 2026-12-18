import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  AppUser,
  ExpenseCategoryMetadata,
  FixedExpenseInstance,
  VariableExpense,
} from '@api-client';

import { ExpenseItem } from './expense-item';
import { ExpenseItemHarness } from './expense-item.harness';
import { GenericExpense } from './generic-expense.model';

describe('ExpenseItem', () => {
  let fixture: ComponentFixture<ExpenseItem>;
  let harness: ExpenseItemHarness;

  const payer: AppUser = {
    uid: 'user-1',
    givenName: 'Jane',
    familyName: 'Doe',
  };

  const category: ExpenseCategoryMetadata = {
    guid: 'category-1',
    name: 'Groceries',
    description: 'Food and household essentials',
    color: '#2E7D32',
  };

  const variableExpense: VariableExpense = {
    guid: 'expense-1',
    description: 'Weekly shop',
    paidOn: '2026-01-15T12:00:00',
    amount: { dollars: 42, cents: 5 },
    paidBy: payer,
    category,
  };

  const fixedExpense: FixedExpenseInstance = {
    guid: 'expense-2',
    description: 'Rent',
    amount: { dollars: 1200, cents: 0 },
    paidBy: payer,
    category,
  };

  async function createHarness(expense: GenericExpense, showActions?: boolean) {
    fixture = TestBed.createComponent(ExpenseItem);
    fixture.componentRef.setInput('expense', expense);
    if (showActions !== undefined) {
      fixture.componentRef.setInput('showActions', showActions);
    }
    fixture.detectChanges();

    harness = await TestbedHarnessEnvironment.harnessForFixture(fixture, ExpenseItemHarness);
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExpenseItem],
    }).compileComponents();
  });

  it('renders a variable expense with its details, date, and category', async () => {
    await createHarness({ type: 'variable', ...variableExpense });

    expect(await harness.getDescription()).toBe('Weekly shop');
    expect(await harness.getAmount()).toBe('$42.05');
    expect(await harness.getPaidBy()).toBe('Jane Doe');
    expect(await harness.getPaidOn()).toBe('Jan 15, 2026');

    const categoryChip = await harness.getCategoryChip();
    expect(categoryChip).not.toBeNull();
    expect(await categoryChip!.getText()).toBe('Groceries');
  });

  it('renders a fixed expense without a paid-on date', async () => {
    await createHarness({ type: 'fixed', ...fixedExpense });

    expect(await harness.getDescription()).toBe('Rent');
    expect(await harness.getAmount()).toBe('$1200.00');
    expect(await harness.getPaidBy()).toBe('Jane Doe');
    expect(await harness.getPaidOn()).toBeNull();

    const categoryChip = await harness.getCategoryChip();
    expect(categoryChip).not.toBeNull();
    expect(await categoryChip!.getText()).toBe('Groceries');
  });

  it('hides the category chip when the expense has no category', async () => {
    const { category: _category, ...expenseWithoutCategory } = variableExpense;
    await createHarness({ type: 'variable', ...expenseWithoutCategory });

    expect(await harness.getDescription()).toBe('Weekly shop');
    expect(await harness.getAmount()).toBe('$42.05');
    expect(await harness.getCategoryChip()).toBeNull();
  });

  it('updates when the expense input changes', async () => {
    await createHarness({ type: 'variable', ...variableExpense });

    fixture.componentRef.setInput('expense', {
      type: 'fixed',
      ...fixedExpense,
      category: { ...category, name: 'Housing' },
    });
    fixture.detectChanges();

    expect(await harness.getDescription()).toBe('Rent');
    expect(await harness.getAmount()).toBe('$1200.00');
    expect(await harness.getPaidOn()).toBeNull();
    expect(await (await harness.getCategoryChip())!.getText()).toBe('Housing');
  });

  it('shows actions by default and emits deleteRequested when delete is clicked', async () => {
    const deleteRequested = vi.fn();
    await createHarness({ type: 'variable', ...variableExpense });
    fixture.componentInstance.deleteRequested.subscribe(deleteRequested);

    expect(await harness.hasActions()).toBe(true);
    expect(await harness.getDeleteActionText()).toBeNull();

    await harness.openActionsMenu();
    expect(await harness.getDeleteActionText()).toBe('Delete Item');

    await harness.clickDeleteAction();
    expect(deleteRequested).toHaveBeenCalledTimes(1);
  });

  it('hides actions when showActions is false', async () => {
    await createHarness({ type: 'variable', ...variableExpense }, false);

    expect(await harness.hasActions()).toBe(false);
    await expect(harness.openActionsMenu()).rejects.toThrow(
      'Cannot open the actions menu because the expense item hides actions.',
    );
    expect(await harness.getDeleteActionText()).toBeNull();
  });
});
