import { TestBed } from '@angular/core/testing';
import { ResolveFn } from '@angular/router';
import { ExpenseCategoryMetadata } from '@api-client';

import { categoriesResolver } from './categories-resolver';

describe('categoriesResolver', () => {
  const executeResolver: ResolveFn<ExpenseCategoryMetadata[]> = (...resolverParameters) => 
      TestBed.runInInjectionContext(() => categoriesResolver(...resolverParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(executeResolver).toBeTruthy();
  });
});
