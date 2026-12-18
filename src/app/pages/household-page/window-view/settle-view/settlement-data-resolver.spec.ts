import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  convertToParamMap,
  ResolveFn,
  RouterStateSnapshot,
} from '@angular/router';
import { WindowSettle, WindowSettlementService } from '@api-client';
import { firstValueFrom, Observable, of } from 'rxjs';

import { settlementDataResolver } from './settlement-data-resolver';

describe('settlementDataResolver', () => {
  let getWindowSettlementData: ReturnType<typeof vi.fn>;

  const settleData: WindowSettle = {
    window: { guid: 'window-1', startDate: '2026-01-15T12:00:00' },
    payments: [],
    breakdown: [],
  };

  const executeResolver: ResolveFn<WindowSettle> = (...resolverParameters) =>
    TestBed.runInInjectionContext(() => settlementDataResolver(...resolverParameters));

  function routeWithWindowId(windowId?: string): ActivatedRouteSnapshot {
    return {
      paramMap: convertToParamMap(windowId ? { windowId } : {}),
    } as ActivatedRouteSnapshot;
  }

  beforeEach(() => {
    getWindowSettlementData = vi.fn();

    TestBed.configureTestingModule({
      providers: [
        {
          provide: WindowSettlementService,
          useValue: { getWindowSettlementData },
        },
      ],
    });
  });

  it('loads settlement data for the window id in the route', async () => {
    getWindowSettlementData.mockReturnValue(of(settleData));

    const result = executeResolver(
      routeWithWindowId('window-1'),
      {} as RouterStateSnapshot,
    );

    expect(getWindowSettlementData).toHaveBeenCalledWith('window-1');
    await expect(firstValueFrom(result as Observable<WindowSettle>)).resolves.toEqual(settleData);
  });

  it('throws when the route has no window id', () => {
    expect(() =>
      executeResolver(routeWithWindowId(), {} as RouterStateSnapshot),
    ).toThrow('no windowId found in route');
    expect(getWindowSettlementData).not.toHaveBeenCalled();
  });
});
