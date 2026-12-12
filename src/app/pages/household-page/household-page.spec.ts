import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { HouseholdPage } from './household-page';

describe('HouseholdPage', () => {
  let component: HouseholdPage;
  let fixture: ComponentFixture<HouseholdPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HouseholdPage],
      providers: [provideRouter([])],
    })
    .compileComponents();

    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(HouseholdPage);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('householdId', 'household-1');
    fixture.componentRef.setInput('household', {
      guid: 'household-1',
      name: 'Test household',
      currentWindow: {
        guid: 'window-1',
        startDate: '2026-01-01',
        variableExpenses: [],
        fixedExpenses: [],
      },
      recentWindows: [],
    });
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
