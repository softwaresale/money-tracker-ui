import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { CategoriesSubpage } from './categories-subpage';

describe('CategoriesSubpage', () => {
  let component: CategoriesSubpage;
  let fixture: ComponentFixture<CategoriesSubpage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CategoriesSubpage],
      providers: [provideRouter([])],
    })
    .compileComponents();

    fixture = TestBed.createComponent(CategoriesSubpage);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('categories', []);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
