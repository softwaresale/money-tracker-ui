import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { HouseholdDashboard } from './household-dashboard';

describe('HouseholdDashboard', () => {
  let component: HouseholdDashboard;
  let fixture: ComponentFixture<HouseholdDashboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HouseholdDashboard],
      providers: [provideRouter([])],
    })
    .compileComponents();

    fixture = TestBed.createComponent(HouseholdDashboard);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('userHouseholds', [
      { guid: 'household-1', name: 'Test Household' },
    ]);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
