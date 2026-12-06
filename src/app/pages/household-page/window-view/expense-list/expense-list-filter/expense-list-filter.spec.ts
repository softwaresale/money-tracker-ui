import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ExpenseListFilter } from './expense-list-filter';

describe('ExpenseListFilter', () => {
  let component: ExpenseListFilter;
  let fixture: ComponentFixture<ExpenseListFilter>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExpenseListFilter]
    })
      .compileComponents();

    fixture = TestBed.createComponent(ExpenseListFilter);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
