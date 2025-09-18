import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

interface ActiveStateStore {
  // Phase 1: Inactivity Detection
  lastActiveAt: number;
  inactivityTimeoutMs: number;
  isInactive: boolean;

  // Phase 2: Modal and Countdown
  showInactivityModal: boolean;
  countdownSeconds: number;
  countdownEndTime: number | null;

  // Actions
  setLastActive: () => void;
  setInactivityTimeout: (timeoutMs: number) => void;
  startInactivityCountdown: (seconds?: number) => void;
  stopInactivityCountdown: () => void;
  resetInactivity: () => void;

  // Internal methods
  _checkInactivity: () => void;
  _updateCountdown: () => void;
}

const STORAGE_KEY = "widget-inactivity-state";
const DEFAULT_COUNTDOWN_SECONDS = 30;
const DEFAULT_INACTIVITY_TIMEOUT = 5 * 60 * 1000; // 5 minutes

// Cross-tab sync helpers
const saveToStorage = (data: {
  countdownEndTime: number | null;
  showModal: boolean;
}) => {
  // Check if we're in a browser environment
  if (typeof window === "undefined") {
    return;
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.warn("Failed to save inactivity state to localStorage:", error);
  }
};

const loadFromStorage = () => {
  // Check if we're in a browser environment
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch (error) {
    console.warn("Failed to load inactivity state from localStorage:", error);
    return null;
  }
};

export const useActiveStateStore = create<ActiveStateStore>()(
  subscribeWithSelector((set, get) => {
    let inactivityCheckInterval: NodeJS.Timeout | null = null;
    let countdownInterval: NodeJS.Timeout | null = null;

    // Initialize from localStorage for cross-tab sync
    const storedState = loadFromStorage();
    const now = Date.now();

    let initialShowModal = false;
    let initialCountdownSeconds = 0;
    let initialCountdownEndTime = null;

    if (storedState?.countdownEndTime && storedState.countdownEndTime > now) {
      initialShowModal = storedState.showModal;
      initialCountdownEndTime = storedState.countdownEndTime;
      initialCountdownSeconds = Math.ceil(
        (storedState.countdownEndTime - now) / 1000
      );
    }

    const store: ActiveStateStore = {
      lastActiveAt: now,
      inactivityTimeoutMs: DEFAULT_INACTIVITY_TIMEOUT,
      isInactive: false,
      showInactivityModal: initialShowModal,
      countdownSeconds: initialCountdownSeconds,
      countdownEndTime: initialCountdownEndTime,

      setLastActive: () => {
        const currentTime = Date.now();
        set({
          lastActiveAt: currentTime,
          isInactive: false,
        });

        // Reset modal if user becomes active
        const { showInactivityModal } = get();
        if (showInactivityModal) {
          get().stopInactivityCountdown();
        }
      },

      setInactivityTimeout: (timeoutMs: number) => {
        set({ inactivityTimeoutMs: timeoutMs });
      },

      startInactivityCountdown: (seconds = DEFAULT_COUNTDOWN_SECONDS) => {
        const endTime = Date.now() + seconds * 1000;

        set({
          showInactivityModal: true,
          countdownSeconds: seconds,
          countdownEndTime: endTime,
        });

        // Save to localStorage for cross-tab sync
        saveToStorage({
          countdownEndTime: endTime,
          showModal: true,
        });

        // Clear existing countdown interval
        if (countdownInterval) {
          clearInterval(countdownInterval);
        }

        // Start countdown interval
        countdownInterval = setInterval(() => {
          get()._updateCountdown();
        }, 1000);
      },

      stopInactivityCountdown: () => {
        set({
          showInactivityModal: false,
          countdownSeconds: 0,
          countdownEndTime: null,
        });

        // Clear from localStorage
        saveToStorage({
          countdownEndTime: null,
          showModal: false,
        });

        if (countdownInterval) {
          clearInterval(countdownInterval);
          countdownInterval = null;
        }
      },

      resetInactivity: () => {
        const currentTime = Date.now();
        set({
          lastActiveAt: currentTime,
          isInactive: false,
          showInactivityModal: false,
          countdownSeconds: 0,
          countdownEndTime: null,
        });

        // Clear from localStorage
        saveToStorage({
          countdownEndTime: null,
          showModal: false,
        });

        if (countdownInterval) {
          clearInterval(countdownInterval);
          countdownInterval = null;
        }
      },

      _checkInactivity: () => {
        const { lastActiveAt, inactivityTimeoutMs, isInactive } = get();
        const now = Date.now();
        const timeSinceLastActive = now - lastActiveAt;

        if (!isInactive && timeSinceLastActive >= inactivityTimeoutMs) {
          set({ isInactive: true });
          // Trigger countdown when inactivity is detected (10 seconds to match original behavior)
          get().startInactivityCountdown(10);
        }
      },

      _updateCountdown: () => {
        const { countdownEndTime, showInactivityModal } = get();

        if (!countdownEndTime || !showInactivityModal) {
          return;
        }

        const now = Date.now();
        const remainingMs = countdownEndTime - now;

        if (remainingMs <= 0) {
          // Countdown finished
          set({
            countdownSeconds: 0,
            showInactivityModal: false,
            countdownEndTime: null,
          });

          saveToStorage({
            countdownEndTime: null,
            showModal: false,
          });

          if (countdownInterval) {
            clearInterval(countdownInterval);
            countdownInterval = null;
          }
        } else {
          const remainingSeconds = Math.ceil(remainingMs / 1000);
          set({ countdownSeconds: remainingSeconds });
        }
      },
    };

    // Start inactivity checking interval
    inactivityCheckInterval = setInterval(() => {
      store._checkInactivity();
    }, 1000);

    // Start countdown if we have a stored countdown
    if (initialCountdownEndTime && initialShowModal) {
      countdownInterval = setInterval(() => {
        store._updateCountdown();
      }, 1000);
    }

    // Listen for storage changes (cross-tab sync)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const newState = JSON.parse(e.newValue);
          const now = Date.now();

          if (newState.countdownEndTime && newState.countdownEndTime > now) {
            const remainingSeconds = Math.ceil(
              (newState.countdownEndTime - now) / 1000
            );
            set({
              showInactivityModal: newState.showModal,
              countdownSeconds: remainingSeconds,
              countdownEndTime: newState.countdownEndTime,
            });

            // Start countdown if not already running
            if (!countdownInterval && newState.showModal) {
              countdownInterval = setInterval(() => {
                store._updateCountdown();
              }, 1000);
            }
          } else if (!newState.countdownEndTime) {
            set({
              showInactivityModal: false,
              countdownSeconds: 0,
              countdownEndTime: null,
            });

            if (countdownInterval) {
              clearInterval(countdownInterval);
              countdownInterval = null;
            }
          }
        } catch (error) {
          console.warn("Failed to parse storage change:", error);
        }
      }
    };

    // Only add event listener in browser environment
    if (typeof window !== "undefined") {
      window.addEventListener("storage", handleStorageChange);
    }

    // Cleanup function
    const cleanup = () => {
      if (inactivityCheckInterval) {
        clearInterval(inactivityCheckInterval);
      }
      if (countdownInterval) {
        clearInterval(countdownInterval);
      }
      if (typeof window !== "undefined") {
        window.removeEventListener("storage", handleStorageChange);
      }
    };

    // Store cleanup function for potential future use
    (store as any)._cleanup = cleanup;

    return store;
  })
);
