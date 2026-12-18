import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ExpenseCategoryMetadata } from '@api-client';

import { CategoryChip } from './category-chip';
import { CategoryChipHarness } from './category-chip.harness';

describe('CategoryChip', () => {
  let fixture: ComponentFixture<CategoryChip>;
  let harness: CategoryChipHarness;

  const category: ExpenseCategoryMetadata = {
    guid: 'category-1',
    name: 'Groceries',
    description: 'Food and household essentials',
    color: '#2E7D32',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CategoryChip],
    }).compileComponents();

    fixture = TestBed.createComponent(CategoryChip);
    fixture.componentRef.setInput('category', category);
    fixture.detectChanges();

    harness = await TestbedHarnessEnvironment.harnessForFixture(fixture, CategoryChipHarness);
  });

  it('should render the category name', async () => {
    expect(await harness.getText()).toBe('Groceries');
  });

  it('should render the category color on the indicator', async () => {
    expect(await harness.getBackgroundColor()).toBe('rgb(46, 125, 50)');
  });

  it('should update when the category changes', async () => {
    fixture.componentRef.setInput('category', {
      ...category,
      name: 'Rent',
      color: '#0000FF',
    });
    fixture.detectChanges();

    expect(await harness.getText()).toBe('Rent');
    expect(await harness.getBackgroundColor()).toBe('rgb(0, 0, 255)');
  });
});
