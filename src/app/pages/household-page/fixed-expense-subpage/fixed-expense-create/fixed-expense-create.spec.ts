import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  ExpenseCategoryResource,
  FixedExpenseService,
  HouseholdResource,
} from '@api-client';

import { FixedExpenseCreate } from './fixed-expense-create';

describe('FixedExpenseCreate', () => {
  let component: FixedExpenseCreate;
  let fixture: ComponentFixture<FixedExpenseCreate>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FixedExpenseCreate],
      providers: [
        provideRouter([]),
        {
          provide: ExpenseCategoryResource,
          useValue: {
            getExpenseCategoriesForHousehold: vi.fn(() => ({
              value: () => [],
            })),
          },
        },
        {
          provide: HouseholdResource,
          useValue: {
            getHouseholdMembers: vi.fn(() => ({
              value: () => [],
            })),
          },
        },
        {
          provide: FixedExpenseService,
          useValue: {
            createFixedExpenseForHousehold: vi.fn(),
          },
        },
      ],
    })
    .compileComponents();

    fixture = TestBed.createComponent(FixedExpenseCreate);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('householdId', 'household-1');
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
