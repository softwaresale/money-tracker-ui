import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  AppUser,
  ExpenseCategoryMetadata,
  WindowSettleUserCategoryContribution,
} from '@api-client';

import { UserContributionCard } from './user-contribution-card';
import { UserContributionCardHarness } from './user-contribution-card.harness';

describe('UserContributionCard', () => {
  let fixture: ComponentFixture<UserContributionCard>;
  let harness: UserContributionCardHarness;

  const jane: AppUser = { uid: 'user-1', givenName: 'Jane', familyName: 'Doe' };
  const john: AppUser = { uid: 'user-2', givenName: 'John', familyName: 'Smith' };

  const groceries: ExpenseCategoryMetadata = {
    guid: 'category-1',
    name: 'Groceries',
    description: 'Food and household essentials',
    color: '#2E7D32',
  };

  const rent: ExpenseCategoryMetadata = {
    guid: 'category-2',
    name: 'Rent',
    description: 'Monthly housing cost',
    color: '#0000FF',
  };

  const contribution: WindowSettleUserCategoryContribution = {
    user: jane,
    category: groceries,
    categoryTotal: { dollars: 200, cents: 0 },
    userTotal: { dollars: 100, cents: 50 },
    userPercent: 25,
    userResponsibility: { dollars: 25, cents: 0 },
    userContribution: {
      amount: { dollars: 75, cents: 50 },
      contribType: 'over',
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserContributionCard],
    }).compileComponents();

    fixture = TestBed.createComponent(UserContributionCard);
    fixture.componentRef.setInput('userContribution', contribution);
    fixture.detectChanges();

    harness = await TestbedHarnessEnvironment.harnessForFixture(
      fixture,
      UserContributionCardHarness,
    );
  });

  it('renders the user, category chip, totals, and contribution', async () => {
    expect(await harness.getUserName()).toBe('Jane Doe');

    const chip = await harness.getCategoryChip();
    expect(await chip.getText()).toBe('Groceries');
    expect(await chip.getBackgroundColor()).toBe('rgb(46, 125, 50)');

    expect(await harness.getTotalAmount()).toBe('$100.50');
    expect(await harness.getResponsibilityAmount()).toBe('$25.00');
    expect(await harness.getContributionType()).toBe('over');
    expect(await harness.getContributionAmount()).toBe('$75.50');
  });

  it('updates when the userContribution input changes', async () => {
    fixture.componentRef.setInput('userContribution', {
      ...contribution,
      user: john,
      category: rent,
      userTotal: { dollars: 1200, cents: 0 },
      userResponsibility: { dollars: 600, cents: 0 },
      userContribution: {
        amount: { dollars: 600, cents: 0 },
        contribType: 'under',
      },
    });
    fixture.detectChanges();

    expect(await harness.getUserName()).toBe('John Smith');
    expect(await (await harness.getCategoryChip()).getText()).toBe('Rent');
    expect(await (await harness.getCategoryChip()).getBackgroundColor()).toBe('rgb(0, 0, 255)');
    expect(await harness.getTotalAmount()).toBe('$1200.00');
    expect(await harness.getResponsibilityAmount()).toBe('$600.00');
    expect(await harness.getContributionType()).toBe('under');
    expect(await harness.getContributionAmount()).toBe('$600.00');
  });
});
