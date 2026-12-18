import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import {
  AppUser,
  ExpenseCategoryMetadata,
  ExpenseWindowMetadata,
  WindowSettle,
  WindowSettlePayment,
  WindowSettleUserCategoryContribution,
  WindowSettlementService,
} from '@api-client';
import { toast } from '@spartan-ng/brain/sonner';
import { of, Subject, throwError } from 'rxjs';

import { SettleView } from './settle-view';
import { SettleViewHarness } from './settle-view.harness';

describe('SettleView', () => {
  let fixture: ComponentFixture<SettleView>;
  let harness: SettleViewHarness;
  let router: Router;
  let settleWindowAndCreateNew: ReturnType<typeof vi.fn>;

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

  const payments: WindowSettlePayment[] = [
    { payer: jane, payee: john, amount: { dollars: 25, cents: 50 } },
    { payer: john, payee: jane, amount: { dollars: 10, cents: 0 } },
  ];

  const breakdown: WindowSettleUserCategoryContribution[] = [
    {
      user: jane,
      category: groceries,
      categoryTotal: { dollars: 200, cents: 0 },
      userTotal: { dollars: 100, cents: 50 },
      userPercent: 25,
      userResponsibility: { dollars: 25, cents: 0 },
      userContribution: { amount: { dollars: 75, cents: 50 }, contribType: 'over' },
    },
    {
      user: john,
      category: rent,
      categoryTotal: { dollars: 1200, cents: 0 },
      userTotal: { dollars: 1200, cents: 0 },
      userPercent: 50,
      userResponsibility: { dollars: 600, cents: 0 },
      userContribution: { amount: { dollars: 600, cents: 0 }, contribType: 'under' },
    },
  ];

  const settleData: WindowSettle = {
    window: { guid: 'window-1', startDate: '2026-01-15T12:00:00' },
    payments,
    breakdown,
  };

  beforeEach(async () => {
    settleWindowAndCreateNew = vi.fn();

    await TestBed.configureTestingModule({
      imports: [SettleView],
      providers: [
        provideRouter([]),
        { provide: WindowSettlementService, useValue: { settleWindowAndCreateNew } },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(SettleView);
    fixture.componentRef.setInput('householdId', 'household-1');
    fixture.componentRef.setInput('windowId', 'window-1');
    fixture.componentRef.setInput('settleData', settleData);
    fixture.detectChanges();

    harness = await TestbedHarnessEnvironment.harnessForFixture(fixture, SettleViewHarness);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the window date, section headings, and nested cards', async () => {
    expect(await harness.getHeading()).toBe('Expenses from Jan 15, 2026');
    expect(await harness.getPaymentsHeading()).toBe('Payments');
    expect(await harness.getContributionsHeading()).toBe('User Contributions');
    expect(await harness.getSettleButtonText()).toContain('Close Window and Begin New');

    expect(await harness.getPaymentCount()).toBe(2);
    const payment = await harness.getPaymentCard({ payer: 'Jane Doe', payee: 'John Smith' });
    expect(payment).not.toBeNull();
    expect(await payment!.getAmount()).toBe('$25.50');
    expect(await harness.getPaymentCard({ payer: 'Missing User' })).toBeNull();

    expect(await harness.getContributionCount()).toBe(2);
    const contribution = await harness.getContributionCard({ user: 'Jane Doe' });
    expect(contribution).not.toBeNull();
    expect(await (await contribution!.getCategoryChip()).getText()).toBe('Groceries');
    expect(await contribution!.getTotalAmount()).toBe('$100.50');
    expect(await contribution!.getResponsibilityAmount()).toBe('$25.00');
    expect(await contribution!.getContributionType()).toBe('over');
    expect(await contribution!.getContributionAmount()).toBe('$75.50');
    expect(await harness.getContributionCard({ user: 'Missing User' })).toBeNull();
  });

  it('hides the settle action when the window has been paid', async () => {
    fixture.componentRef.setInput('settleData', {
      ...settleData,
      window: {
        ...settleData.window,
        paidDate: '2026-01-20T12:00:00',
      },
    });
    fixture.detectChanges();

    expect(await harness.hasSettleAction()).toBe(false);
    expect(await harness.getSettleButtonText()).toBeNull();
    await expect(harness.clickSettleButton()).rejects.toThrow(
      'Cannot access the settle action because the window is already settled.',
    );
  });

  it('settles the window and navigates to the created window on success', async () => {
    const createdWindow: ExpenseWindowMetadata = {
      guid: 'window-2',
      startDate: '2026-01-16T12:00:00',
    };
    settleWindowAndCreateNew.mockReturnValue(of(createdWindow));
    const toastSuccess = vi.spyOn(toast, 'success');

    await harness.clickSettleButton();

    expect(settleWindowAndCreateNew).toHaveBeenCalledWith('window-1');
    expect(toastSuccess).toHaveBeenCalledWith('Successfully closed window');
    expect(router.navigate).toHaveBeenCalledWith([
      '/households',
      'household-1',
      'window',
      'window-2',
    ]);
    expect(await harness.isLoading()).toBe(false);
    expect(await harness.isSettleActionDisabled()).toBe(false);
  });

  it('shows a loading state while settling and prevents duplicate submissions', async () => {
    const pendingWindow = new Subject<ExpenseWindowMetadata>();
    settleWindowAndCreateNew.mockReturnValue(pendingWindow.asObservable());

    await harness.clickSettleButton();

    expect(await harness.isLoading()).toBe(true);
    expect(await harness.isSettleActionDisabled()).toBe(true);
    await expect(harness.clickSettleButton()).rejects.toThrow(
      'Cannot settle the window while the settle action is disabled.',
    );
    expect(settleWindowAndCreateNew).toHaveBeenCalledTimes(1);

    pendingWindow.next({ guid: 'window-2', startDate: '2026-01-16T12:00:00' });
    pendingWindow.complete();

    await vi.waitFor(async () => {
      expect(await harness.isLoading()).toBe(false);
    });
    expect(router.navigate).toHaveBeenCalledWith([
      '/households',
      'household-1',
      'window',
      'window-2',
    ]);
  });

  it('clears the loading state and reports errors when settling fails', async () => {
    const error = new Error('Failed to settle window');
    settleWindowAndCreateNew.mockReturnValue(throwError(() => error));
    const toastError = vi.spyOn(toast, 'error');
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    await harness.clickSettleButton();

    expect(settleWindowAndCreateNew).toHaveBeenCalledWith('window-1');
    expect(toastError).toHaveBeenCalledWith(error);
    expect(consoleError).toHaveBeenCalledWith(error);
    expect(router.navigate).not.toHaveBeenCalled();
    expect(await harness.isLoading()).toBe(false);
    expect(await harness.isSettleActionDisabled()).toBe(false);
  });
});
