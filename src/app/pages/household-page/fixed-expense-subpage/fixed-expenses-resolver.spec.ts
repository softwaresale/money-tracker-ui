import { TestBed } from '@angular/core/testing';
import { ResolveFn } from '@angular/router';
import { FixedExpense } from '@api-client';

import { fixedExpensesResolver } from './fixed-expenses-resolver';

describe('fixedExpensesResolver', () => {
  const executeResolver: ResolveFn<FixedExpense[]> = (...resolverParameters) => 
      TestBed.runInInjectionContext(() => fixedExpensesResolver(...resolverParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(executeResolver).toBeTruthy();
  });
});
