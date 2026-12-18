import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SummaryCard } from './summary-card';
import { SummaryCardHarness } from './summary-card.harness';

@Component({
  imports: [SummaryCard],
  template: `
    <app-summary-card
      title="Spending By Category"
      description="Total spending by each category"
    />
  `,
})
class SummaryCardHost {}

describe('SummaryCard', () => {
  let fixture: ComponentFixture<SummaryCard>;
  let harness: SummaryCardHarness;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SummaryCard, SummaryCardHost],
    }).compileComponents();

    fixture = TestBed.createComponent(SummaryCard);
    fixture.componentRef.setInput('title', 'Total Spending');
    fixture.componentRef.setInput('description', 'Total dollars spent this window by all parties');
    fixture.detectChanges();

    harness = await TestbedHarnessEnvironment.harnessForFixture(fixture, SummaryCardHarness);
  });

  it('renders the title and description', async () => {
    expect(await harness.getTitle()).toBe('Total Spending');
    expect(await harness.getDescription()).toBe('Total dollars spent this window by all parties');
  });

  it('defaults the description to an empty string', async () => {
    fixture.componentRef.setInput('title', 'Another Card');
    fixture.componentRef.setInput('description', '');
    fixture.detectChanges();

    expect(await harness.getTitle()).toBe('Another Card');
    expect(await harness.getDescription()).toBe('');
  });

  it('can be located by title and description filters', async () => {
    const hostFixture = TestBed.createComponent(SummaryCardHost);
    hostFixture.detectChanges();
    const rootLoader = TestbedHarnessEnvironment.loader(hostFixture);

    expect(
      await rootLoader.getHarnessOrNull(SummaryCardHarness.with({ title: 'Spending By Category' })),
    ).not.toBeNull();
    expect(
      await rootLoader.getHarnessOrNull(
        SummaryCardHarness.with({ description: /by each category/ }),
      ),
    ).not.toBeNull();
    expect(
      await rootLoader.getHarnessOrNull(SummaryCardHarness.with({ title: 'Missing Card' })),
    ).toBeNull();
  });
});
