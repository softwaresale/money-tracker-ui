import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AppUser, WindowSettlePayment } from '@api-client';

import { PaymentCard } from './payment-card';
import { PaymentCardHarness } from './payment-card.harness';

describe('PaymentCard', () => {
  let fixture: ComponentFixture<PaymentCard>;
  let harness: PaymentCardHarness;

  const jane: AppUser = { uid: 'user-1', givenName: 'Jane', familyName: 'Doe' };
  const john: AppUser = { uid: 'user-2', givenName: 'John', familyName: 'Smith' };

  const payment: WindowSettlePayment = {
    payer: jane,
    payee: john,
    amount: { dollars: 25, cents: 5 },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentCard],
    }).compileComponents();

    fixture = TestBed.createComponent(PaymentCard);
    fixture.componentRef.setInput('payment', payment);
    fixture.detectChanges();

    harness = await TestbedHarnessEnvironment.harnessForFixture(fixture, PaymentCardHarness);
  });

  it('renders the payer, payee, and formatted amount', async () => {
    expect(await harness.getPayer()).toBe('Jane Doe');
    expect(await harness.getPayee()).toBe('John Smith');
    expect(await harness.getAmount()).toBe('$25.05');
  });

  it('updates when the payment input changes', async () => {
    fixture.componentRef.setInput('payment', {
      payer: john,
      payee: jane,
      amount: { dollars: 0, cents: 0 },
    });
    fixture.detectChanges();

    expect(await harness.getPayer()).toBe('John Smith');
    expect(await harness.getPayee()).toBe('Jane Doe');
    expect(await harness.getAmount()).toBe('$0.00');
  });
});
