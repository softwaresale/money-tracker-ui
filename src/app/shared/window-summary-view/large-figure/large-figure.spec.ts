import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DollarAmount } from '@api-client';

import { LargeFigure } from './large-figure';
import { LargeFigureHarness } from './large-figure.harness';

@Component({
  imports: [LargeFigure],
  template: '<app-large-figure [amount]="amount" />',
})
class LargeFigureHost {
  readonly amount: DollarAmount = { dollars: 1500, cents: 5 };
}

describe('LargeFigure', () => {
  let fixture: ComponentFixture<LargeFigure>;
  let harness: LargeFigureHarness;

  const amount: DollarAmount = { dollars: 1500, cents: 5 };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LargeFigure, LargeFigureHost],
    }).compileComponents();

    fixture = TestBed.createComponent(LargeFigure);
    fixture.componentRef.setInput('amount', amount);
    fixture.detectChanges();

    harness = await TestbedHarnessEnvironment.harnessForFixture(fixture, LargeFigureHarness);
  });

  it('renders the formatted amount', async () => {
    expect(await harness.getAmount()).toBe('$1500.05');
  });

  it('updates when the amount input changes', async () => {
    fixture.componentRef.setInput('amount', { dollars: 0, cents: 0 });
    fixture.detectChanges();

    expect(await harness.getAmount()).toBe('$0.00');
  });

  it('can be located by amount filter', async () => {
    const hostFixture = TestBed.createComponent(LargeFigureHost);
    hostFixture.detectChanges();
    const rootLoader = TestbedHarnessEnvironment.loader(hostFixture);

    expect(
      await rootLoader.getHarnessOrNull(LargeFigureHarness.with({ amount: '$1500.05' })),
    ).not.toBeNull();
    expect(
      await rootLoader.getHarnessOrNull(LargeFigureHarness.with({ amount: '$1.00' })),
    ).toBeNull();
  });
});
