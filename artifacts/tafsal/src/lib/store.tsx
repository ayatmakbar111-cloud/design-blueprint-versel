import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  useGetMe, getGetMeQueryKey, getListOrdersQueryKey, getGetStatsQueryKey, useSaveFavorites, useSaveMeasurements,
  type BagDesign, type Design, type Measurements, type Visit, type User, type Session, type Order,
} from '@workspace/api-client-react';
import { supabase } from '@/lib/supabase';

export type CartLine = {
  key: string;
  productId?: number;
  design?: Design;
  bagDesign?: BagDesign;
  color?: string;
  fabric?: string;
  quantity: number;
  unitPrice: number;
  nameEn: string;
  nameAr: string;
  image?: string;
  tint?: boolean;
};

type Store = {
  user: User | null;
  meLoading: boolean;
  cart: CartLine[];
  addLine: (l: Omit<CartLine, 'key'>, replaceKey?: string) => void;
  setQty: (key: string, q: number) => void;
  removeLine: (key: string) => void;
  clearCart: () => void;
  subtotal: number;
  count: number;
  bump: number;
  drawerOpen: boolean;
  setDrawerOpen: (o: boolean) => void;
  favorites: number[];
  toggleFavorite: (id: number) => boolean;
  measurements: Measurements | null;
  saveMeasurements: (m: Measurements) => Promise<void>;
  visit: Visit | null;
  setVisit: (v: Visit | null) => void;
  clearPrivate: () => void;
  rememberOrder: (o: Order) => void;
  findOrder: (id: number) => Order | undefined;
};

const Ctx = createContext<Store | null>(null);

function read<T>(k: string, d: T): T {
  try {
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : d;
  } catch {
    return d;
  }
}
function usePersist<T>(k: string, d: T) {
  const [v, setV] = useState<T>(() => read(k, d));
  useEffect(() => {
    localStorage.setItem(k, JSON.stringify(v));
  }, [k, v]);
  return [v, setV] as const;
}

const sameLine = (a: Omit<CartLine, 'key'>, b: CartLine) =>
  a.bagDesign
    ? !!b.bagDesign && a.productId === b.productId && JSON.stringify(a.bagDesign) === JSON.stringify(b.bagDesign)
    : a.design
      ? !b.bagDesign && !!b.design && JSON.stringify(a.design) === JSON.stringify(b.design)
      : !b.design && !b.bagDesign && a.productId === b.productId && a.color === b.color;

export function StoreProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const me = useGetMe();
  const user = me.data?.user ?? null;
  const [cart, setCart] = usePersist<CartLine[]>('tafsal.cart', []);
  const [localFavs, setLocalFavs] = usePersist<number[]>('tafsal.favs', []);
  const [localMeas, setLocalMeas] = usePersist<Measurements | null>('tafsal.meas', null);
  const [visit, setVisit] = usePersist<Visit | null>('tafsal.visit', null);
  const [bump, setBump] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        qc.setQueryData<Session>(getGetMeQueryKey(), { user: null });
        qc.removeQueries({ queryKey: getListOrdersQueryKey() });
        qc.removeQueries({ queryKey: getGetStatsQueryKey() });
      }
      window.setTimeout(() => {
        void qc.invalidateQueries({ queryKey: getGetMeQueryKey() });
      }, 0);
    });
    return () => subscription.unsubscribe();
  }, [qc]);

  const saveFavs = useSaveFavorites();
  const saveMeas = useSaveMeasurements();
  const favMutate = useRef(saveFavs.mutate);
  favMutate.current = saveFavs.mutate;
  const measMutate = useRef(saveMeas.mutateAsync);
  measMutate.current = saveMeas.mutateAsync;

  const patchUser = useCallback(
    (patch: Partial<User>) => qc.setQueryData<Session>(getGetMeQueryKey(), (old) => (old?.user ? { user: { ...old.user, ...patch } } : old)),
    [qc],
  );

  // Merge guest data into the account on sign-in
  const mergedFor = useRef<string | null>(null);
  useEffect(() => {
    if (!user) {
      mergedFor.current = null;
      return;
    }
    if (mergedFor.current === user.id) return;
    mergedFor.current = user.id;
    const union = Array.from(new Set([...user.favorites, ...localFavs]));
    if (union.length !== user.favorites.length) {
      patchUser({ favorites: union });
      favMutate.current({ data: { favorites: union } });
    }
    setLocalFavs([]);
    if (!user.measurements && localMeas) {
      measMutate.current({ data: localMeas }).then(() => patchUser({ measurements: localMeas })).catch(() => undefined);
    }
  }, [user, localFavs, localMeas, patchUser, setLocalFavs]);

  const favorites = user ? user.favorites : localFavs;

  const toggleFavorite = useCallback(
    (id: number) => {
      const has = favorites.includes(id);
      const next = has ? favorites.filter((f) => f !== id) : [...favorites, id];
      if (user) {
        const prev = favorites;
        patchUser({ favorites: next });
        favMutate.current({ data: { favorites: next } }, { onError: () => patchUser({ favorites: prev }) });
      } else setLocalFavs(next);
      return !has;
    },
    [favorites, user, patchUser, setLocalFavs],
  );

  const saveMeasurements = useCallback(
    async (m: Measurements) => {
      setLocalMeas(m);
      if (user) {
        await measMutate.current({ data: m });
        patchUser({ measurements: m });
      }
    },
    [user, patchUser, setLocalMeas],
  );

  const addLine = useCallback(
    (l: Omit<CartLine, 'key'>, replaceKey?: string) => {
      setCart((c) => {
        if (replaceKey && c.some((x) => x.key === replaceKey)) return c.map((x) => (x.key === replaceKey ? { ...l, key: replaceKey } : x));
        const ex = c.find((x) => sameLine(l, x));
        if (ex) return c.map((x) => (x === ex ? { ...x, quantity: Math.min(20, x.quantity + l.quantity) } : x));
        return [...c, { ...l, key: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}` }];
      });
      setBump((b) => b + 1);
      setDrawerOpen(true);
    },
    [setCart],
  );

  const value = useMemo<Store>(() => {
    const subtotal = cart.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
    return {
      user,
      meLoading: me.isLoading,
      cart,
      addLine,
      setQty: (key, q) => setCart((c) => c.map((x) => (x.key === key ? { ...x, quantity: Math.max(1, Math.min(20, q)) } : x))),
      removeLine: (key) => setCart((c) => c.filter((x) => x.key !== key)),
      clearCart: () => setCart([]),
      subtotal,
      count: cart.reduce((s, l) => s + l.quantity, 0),
      bump,
      drawerOpen,
      setDrawerOpen,
      favorites,
      toggleFavorite,
      measurements: user?.measurements ?? localMeas,
      saveMeasurements,
      visit,
      setVisit,
      clearPrivate: () => {
        setLocalFavs([]);
        setLocalMeas(null);
        setVisit(null);
        localStorage.removeItem('tafsal.orders');
      },
      rememberOrder: (o) => {
        const all = read<Record<string, Order>>('tafsal.orders', {});
        all[o.id] = o;
        localStorage.setItem('tafsal.orders', JSON.stringify(all));
      },
      findOrder: (id) => read<Record<string, Order>>('tafsal.orders', {})[id],
    };
  }, [user, me.isLoading, cart, addLine, bump, drawerOpen, favorites, toggleFavorite, localMeas, saveMeasurements, visit, setCart, setLocalFavs, setLocalMeas, setVisit]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('StoreProvider missing');
  return v;
}
