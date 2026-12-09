import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type Dispatch,
  type ReactNode,
} from 'react';
import { fetchDeliveryDays, fetchProducts, fetchPromoRules, toCatalog } from '@/api/mockApi';
import { sanitiseLines } from '@/domain/cart';
import { computeTotals, findWindow, type Totals } from '@/domain/pricing';
import type { PromoRule } from '@/domain/promo';
import type { CartLine, Catalog, DeliveryDay, Product } from '@/domain/types';
import {
  checkoutReducer,
  initialState,
  type CheckoutAction,
  type CheckoutState,
} from './checkoutReducer';

const STORAGE_KEY = 'checkout-kit:cart';

type LoadStatus = 'loading' | 'ready' | 'error';

export interface CheckoutContextValue {
  state: CheckoutState;
  dispatch: Dispatch<CheckoutAction>;
  status: LoadStatus;
  products: Product[];
  catalog: Catalog;
  rules: PromoRule[];
  deliveryDays: DeliveryDay[];
  totals: Totals;
  reload: () => void;
}

const CheckoutContext = createContext<CheckoutContextValue | null>(null);

function readStoredCart(): { lines: CartLine[]; promoCode: string | null } | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { lines?: unknown; promoCode?: unknown };
    if (!Array.isArray(parsed.lines)) return null;
    return {
      lines: parsed.lines as CartLine[],
      promoCode: typeof parsed.promoCode === 'string' ? parsed.promoCode : null,
    };
  } catch {
    return null;
  }
}

export interface CheckoutProviderProps {
  children: ReactNode;
  /** Lets tests and stories start from a known state. */
  initial?: Partial<CheckoutState>;
  /** Persist the cart in localStorage (off in tests). */
  persist?: boolean;
  now?: Date;
}

export function CheckoutProvider({
  children,
  initial,
  persist = true,
  now,
}: CheckoutProviderProps) {
  const [state, dispatch] = useReducer(checkoutReducer, { ...initialState, ...initial });
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [products, setProducts] = useState<Product[]>([]);
  const [rules, setRules] = useState<PromoRule[]>([]);
  const [deliveryDays, setDeliveryDays] = useState<DeliveryDay[]>([]);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    Promise.all([fetchProducts(), fetchPromoRules(), fetchDeliveryDays(now)])
      .then(([p, r, d]) => {
        if (cancelled) return;
        setProducts(p);
        setRules(r);
        setDeliveryDays(d);
        if (persist) {
          const stored = readStoredCart();
          if (stored) {
            dispatch({
              type: 'hydrate',
              lines: sanitiseLines(stored.lines, toCatalog(p)),
              promoCode: stored.promoCode,
            });
          }
        }
        setStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });
    return () => {
      cancelled = true;
    };
    // `now` is a test seam; re-fetching when it changes identity is not wanted.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt, persist]);

  useEffect(() => {
    if (!persist || status !== 'ready') return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ lines: state.lines, promoCode: state.promoCode }),
      );
    } catch {
      // Private mode or full storage: the cart simply won't survive a reload.
    }
  }, [persist, status, state.lines, state.promoCode]);

  const catalog = useMemo(() => toCatalog(products), [products]);
  const slotSurcharge = findWindow(deliveryDays, state.slot)?.surcharge ?? 0;

  const totals = useMemo(
    () =>
      computeTotals({
        lines: state.lines,
        catalog,
        promoCode: state.promoCode,
        rules,
        slotSurcharge,
        now,
      }),
    [state.lines, state.promoCode, catalog, rules, slotSurcharge, now],
  );

  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  const value = useMemo<CheckoutContextValue>(
    () => ({ state, dispatch, status, products, catalog, rules, deliveryDays, totals, reload }),
    [state, status, products, catalog, rules, deliveryDays, totals, reload],
  );

  return <CheckoutContext.Provider value={value}>{children}</CheckoutContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components -- the hook belongs with its provider
export function useCheckout(): CheckoutContextValue {
  const ctx = useContext(CheckoutContext);
  if (!ctx) throw new Error('useCheckout must be used inside <CheckoutProvider>.');
  return ctx;
}
