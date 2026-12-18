import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { FixedExpenseSubpage } from './fixed-expense-subpage';

describe('FixedExpenseSubpage', () => {
  let component: FixedExpenseSubpage;
  let fixture: ComponentFixture<FixedExpenseSubpage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FixedExpenseSubpage],
      providers: [provideRouter([])],
    })
    .compileComponents();

    fixture = TestBed.createComponent(FixedExpenseSubpage);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('fixedExpenses', []);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
