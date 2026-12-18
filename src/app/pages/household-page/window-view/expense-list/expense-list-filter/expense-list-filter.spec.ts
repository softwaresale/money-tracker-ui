import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AppUser, ExpenseCategoryMetadata } from '@api-client';

import { ExpenseListFilter } from './expense-list-filter';
import { ExpenseListFilterHarness } from './expense-list-filter.harness';
import { ExpenseListFilterContext } from './expense-list-filter.model';

describe('ExpenseListFilter', () => {
  let fixture: ComponentFixture<ExpenseListFilter>;
  let harness: ExpenseListFilterHarness;

  const users: AppUser[] = [
    { uid: 'user-1', givenName: 'Jane', familyName: 'Doe' },
    { uid: 'user-2', givenName: 'John', familyName: 'Smith' },
  ];

  const categories: ExpenseCategoryMetadata[] = [
    {
      guid: 'category-1',
      name: 'Groceries',
      description: 'Food and household essentials',
      color: '#2E7D32',
    },
    {
      guid: 'category-2',
      name: 'Rent',
      description: 'Monthly housing cost',
      color: '#0000FF',
    },
  ];

  const context: ExpenseListFilterContext = { users, categories };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExpenseListFilter],
    }).compileComponents();

    fixture = TestBed.createComponent(ExpenseListFilter);
    fixture.componentRef.setInput('context', context);
    fixture.detectChanges();

    harness = await TestbedHarnessEnvironment.harnessForFixture(
      fixture,
      ExpenseListFilterHarness,
    );
  });

  it('renders the user and category options in the filter sheet', async () => {
    expect(await harness.isSheetOpen()).toBe(false);

    await harness.openSheet();

    expect(await harness.isSheetOpen()).toBe(true);
    expect(await harness.getSheetTitle()).toBe('Filter Expenses');
    expect(await harness.getUserOptions()).toEqual(['Jane Doe', 'John Smith']);
    expect(await harness.getCategoryOptions()).toEqual(['Groceries', 'Rent']);
  });

  it('disables the trigger when the disabled input is true', async () => {
    expect(await harness.isTriggerDisabled()).toBe(false);

    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    expect(await harness.isTriggerDisabled()).toBe(true);

    fixture.componentRef.setInput('disabled', false);
    fixture.detectChanges();
    expect(await harness.isTriggerDisabled()).toBe(false);
  });

  it('tracks selected options and the active filter count', async () => {
    expect(await harness.getActiveFilterCount()).toBe(0);
    expect(await harness.getActiveFilterBadgeText()).toBeNull();

    await harness.openSheet();
    await harness.clickUserOption('Jane Doe');

    expect(await harness.isUserOptionSelected('Jane Doe')).toBe(true);
    expect(await harness.isUserOptionSelected('John Smith')).toBe(false);
    expect(await harness.getSelectedUserOptions()).toEqual(['Jane Doe']);
    expect(await harness.getActiveFilterCount()).toBe(1);
    expect(await harness.getActiveFilterBadgeText()).toBe('1 filter(s)');

    await harness.clickCategoryOption('Groceries');

    expect(await harness.isCategoryOptionSelected('Groceries')).toBe(true);
    expect(await harness.getSelectedCategoryOptions()).toEqual(['Groceries']);
    expect(await harness.getActiveFilterCount()).toBe(2);
    expect(await harness.getActiveFilterBadgeText()).toBe('2 filter(s)');

    await harness.clickUserOption('Jane Doe');
    await harness.clickCategoryOption('Groceries');

    expect(await harness.getSelectedUserOptions()).toEqual([]);
    expect(await harness.getSelectedCategoryOptions()).toEqual([]);
    expect(await harness.getActiveFilterCount()).toBe(0);
    expect(await harness.getActiveFilterBadgeText()).toBeNull();
  });

  it('emits the selected filter values when filters are applied', async () => {
    const filterChanged = vi.fn();
    fixture.componentInstance.filterChanged.subscribe(filterChanged);

    await harness.openSheet();
    await harness.clickUserOption('Jane Doe');
    await harness.clickUserOption('John Smith');
    await harness.clickCategoryOption('Groceries');
    await harness.applyFilters();

    expect(filterChanged).toHaveBeenCalledTimes(1);
    expect(filterChanged).toHaveBeenCalledWith({
      usersIDs: ['user-1', 'user-2'],
      categorieGuids: ['category-1'],
    });
  });

  it('emits an empty filter when no options are selected', async () => {
    const filterChanged = vi.fn();
    fixture.componentInstance.filterChanged.subscribe(filterChanged);

    await harness.openSheet();
    await harness.applyFilters();

    expect(filterChanged).toHaveBeenCalledTimes(1);
    expect(filterChanged).toHaveBeenCalledWith({
      usersIDs: undefined,
      categorieGuids: undefined,
    });
  });

  it('resets selections and emits an empty filter when reset is clicked', async () => {
    const filterChanged = vi.fn();
    fixture.componentInstance.filterChanged.subscribe(filterChanged);

    await harness.openSheet();
    await harness.clickUserOption('Jane Doe');
    await harness.clickCategoryOption('Groceries');
    await harness.resetFilters();

    expect(await harness.isUserOptionSelected('Jane Doe')).toBe(false);
    expect(await harness.isCategoryOptionSelected('Groceries')).toBe(false);
    expect(await harness.getSelectedUserOptions()).toEqual([]);
    expect(await harness.getSelectedCategoryOptions()).toEqual([]);
    expect(await harness.getActiveFilterCount()).toBe(0);
    expect(filterChanged).toHaveBeenCalledTimes(1);
    expect(filterChanged).toHaveBeenCalledWith({
      usersIDs: undefined,
      categorieGuids: undefined,
    });
  });

  it('closes the filter sheet after applying filters', async () => {
    await harness.openSheet();
    await harness.applyFilters();

    await vi.waitFor(async () => {
      expect(await harness.isSheetOpen()).toBe(false);
    });
  });
});
