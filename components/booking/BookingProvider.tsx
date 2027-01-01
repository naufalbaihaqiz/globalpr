"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  BOOKING_STORAGE_KEY,
  parseStoredBooking,
  reconcileQuantitiesWithItems,
  type StoredBookingState,
} from "@/lib/booking-storage";
import {
  DEFAULT_PICKUP_TIME,
  DEFAULT_RETURN_TIME,
  MAX_RENTAL_DAYS,
  addDaysToIsoDate,
  clampQuantityToStock,
} from "@/lib/pricing";
import type { Item } from "@/lib/types";

const EMPTY_BOOKING_STATE: StoredBookingState = {
  quantities: {},
  startDate: "",
  endDate: "",
  fullName: "",
  pickupTime: DEFAULT_PICKUP_TIME,
  returnTime: DEFAULT_RETURN_TIME,
  purpose: "",
};

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedState: StoredBookingState = EMPTY_BOOKING_STATE;

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function readSnapshot(): StoredBookingState {
  if (typeof window === "undefined") {
    return EMPTY_BOOKING_STATE;
  }

  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(BOOKING_STORAGE_KEY);
  } catch {
    return cachedState;
  }

  if (raw === cachedRaw) {
    return cachedState;
  }

  cachedRaw = raw;
  cachedState = parseStoredBooking(raw);
  return cachedState;
}

function writeBookingState(nextState: StoredBookingState) {
  if (typeof window === "undefined") {
    return;
  }

  const serialized = JSON.stringify(nextState);
  cachedRaw = serialized;
  cachedState = nextState;

  try {
    window.localStorage.setItem(BOOKING_STORAGE_KEY, serialized);
  } catch {
    // Abaikan jika penyimpanan browser penuh atau mode privat membatasi localStorage.
  }

  emitChange();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);

  const handleStorage = (event: StorageEvent) => {
    if (event.key === BOOKING_STORAGE_KEY || event.key === null) {
      listener();
    }
  };

  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }

  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

interface BookingContextValue {
  quantities: Record<string, number>;
  startDate: string;
  endDate: string;
  fullName: string;
  pickupTime: string;
  returnTime: string;
  purpose: string;
  totalSelectedUnits: number;
  selectedItemCount: number;
  setItemQuantity: (itemId: string, quantity: number, stock: number) => void;
  incrementItem: (itemId: string, stock: number) => void;
  decrementItem: (itemId: string, stock: number) => void;
  removeItem: (itemId: string) => void;
  clearItems: () => void;
  setStartDate: (date: string) => void;
  setEndDate: (date: string) => void;
  setFullName: (value: string) => void;
  setPickupTime: (value: string) => void;
  setReturnTime: (value: string) => void;
  setPurpose: (value: string) => void;
  reconcileWithCatalog: (
    items: ReadonlyArray<Pick<Item, "id" | "name" | "stock" | "is_active">>,
  ) => string[];
}

const BookingContext = createContext<BookingContextValue | null>(null);

export function BookingProvider({ children }: { children: ReactNode }) {
  const state = useSyncExternalStore(
    subscribe,
    readSnapshot,
    () => EMPTY_BOOKING_STATE,
  );

  const setItemQuantity = useCallback(
    (itemId: string, quantity: number, stock: number) => {
      const current = readSnapshot();
      const clamped = clampQuantityToStock(quantity, stock);
      const nextQuantities = { ...current.quantities };

      if (clamped <= 0) {
        delete nextQuantities[itemId];
      } else {
        nextQuantities[itemId] = clamped;
      }

      writeBookingState({
        ...current,
        quantities: nextQuantities,
      });
    },
    [],
  );

  const incrementItem = useCallback(
    (itemId: string, stock: number) => {
      const currentQty = readSnapshot().quantities[itemId] ?? 0;
      setItemQuantity(itemId, currentQty + 1, stock);
    },
    [setItemQuantity],
  );

  const decrementItem = useCallback(
    (itemId: string, stock: number) => {
      const currentQty = readSnapshot().quantities[itemId] ?? 0;
      setItemQuantity(itemId, currentQty - 1, stock);
    },
    [setItemQuantity],
  );

  const removeItem = useCallback((itemId: string) => {
    const current = readSnapshot();
    if (!(itemId in current.quantities)) {
      return;
    }

    const nextQuantities = { ...current.quantities };
    delete nextQuantities[itemId];

    writeBookingState({
      ...current,
      quantities: nextQuantities,
    });
  }, []);

  const clearItems = useCallback(() => {
    const current = readSnapshot();
    writeBookingState({
      ...current,
      quantities: {},
    });
  }, []);

  const setStartDate = useCallback((startDate: string) => {
    const current = readSnapshot();
    const maxEndDate = addDaysToIsoDate(startDate, MAX_RENTAL_DAYS - 1);
    let nextEndDate = current.endDate;

    if (!nextEndDate || nextEndDate < startDate) {
      nextEndDate = startDate;
    } else if (maxEndDate && nextEndDate > maxEndDate) {
      nextEndDate = maxEndDate;
    }

    writeBookingState({
      ...current,
      startDate,
      endDate: nextEndDate,
    });
  }, []);

  const setEndDate = useCallback((endDate: string) => {
    const current = readSnapshot();
    writeBookingState({
      ...current,
      endDate,
    });
  }, []);

  const setFullName = useCallback((fullName: string) => {
    const current = readSnapshot();
    writeBookingState({
      ...current,
      fullName,
    });
  }, []);

  const setPickupTime = useCallback((pickupTime: string) => {
    const current = readSnapshot();
    writeBookingState({
      ...current,
      pickupTime,
    });
  }, []);

  const setReturnTime = useCallback((returnTime: string) => {
    const current = readSnapshot();
    writeBookingState({
      ...current,
      returnTime,
    });
  }, []);

  const setPurpose = useCallback((purpose: string) => {
    const current = readSnapshot();
    writeBookingState({
      ...current,
      purpose,
    });
  }, []);

  const reconcileWithCatalog = useCallback(
    (
      items: ReadonlyArray<Pick<Item, "id" | "name" | "stock" | "is_active">>,
    ): string[] => {
      const current = readSnapshot();
      const result = reconcileQuantitiesWithItems(current.quantities, items);
      if (result.changed) {
        writeBookingState({
          ...current,
          quantities: result.nextQuantities,
        });
      }
      return result.adjustments;
    },
    [],
  );

  const value = useMemo<BookingContextValue>(() => {
    const entries = Object.values(state.quantities);
    const totalSelectedUnits = entries.reduce((sum, qty) => sum + qty, 0);

    return {
      quantities: state.quantities,
      startDate: state.startDate,
      endDate: state.endDate,
      fullName: state.fullName,
      pickupTime: state.pickupTime,
      returnTime: state.returnTime,
      purpose: state.purpose,
      totalSelectedUnits,
      selectedItemCount: entries.length,
      setItemQuantity,
      incrementItem,
      decrementItem,
      removeItem,
      clearItems,
      setStartDate,
      setEndDate,
      setFullName,
      setPickupTime,
      setReturnTime,
      setPurpose,
      reconcileWithCatalog,
    };
  }, [
    state,
    setItemQuantity,
    incrementItem,
    decrementItem,
    removeItem,
    clearItems,
    setStartDate,
    setEndDate,
    setFullName,
    setPickupTime,
    setReturnTime,
    setPurpose,
    reconcileWithCatalog,
  ]);

  return (
    <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
  );
}

export function useBooking(): BookingContextValue {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error("useBooking harus dipanggil di dalam BookingProvider.");
  }
  return context;
}
