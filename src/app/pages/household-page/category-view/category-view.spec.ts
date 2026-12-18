import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ExpenseCategory } from '@api-client';

import { CategoryView } from './category-view';

describe('CategoryView', () => {
  let component: CategoryView;
  let fixture: ComponentFixture<CategoryView>;

  const category: ExpenseCategory = {
    guid: 'category-1',
    name: 'Groceries',
    description: 'Food and household essentials',
    color: '#2E7D32',
    percentages: [],
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CategoryView]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CategoryView);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('category', category);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
