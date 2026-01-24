/**
 * Optimistic Store Wrapper for Zustand
 * Provides optimistic updates with background sync and rollback capabilities
 */

interface OptimisticAction<T = any> {
  id: string;
  apply: () => T;
  rollback: () => void;
  sync: () => Promise<void>;
  timestamp: number;
}

interface OptimisticStoreConfig {
  debounceMs?: number;
  maxRetries?: number;
  retryDelayMs?: number;
}

export class OptimisticStore {
  private queue: OptimisticAction[] = [];
  private processing = false;
  private isOnline = true;
  private config: Required<OptimisticStoreConfig>;
  private debounceTimer?: NodeJS.Timeout;

  constructor(config: OptimisticStoreConfig = {}) {
    this.config = {
      debounceMs: 500,
      maxRetries: 3,
      retryDelayMs: 1000,
      ...config,
    };

    // Listen for online/offline events
    if (typeof window !== "undefined") {
      window.addEventListener("online", () => {
        this.isOnline = true;
        this.processQueue();
      });
      window.addEventListener("offline", () => {
        this.isOnline = false;
      });
    }
  }

  /**
   * Execute an optimistic update
   * @param action The optimistic action to perform
   * @returns The result of the apply function
   */
  optimisticUpdate<T>(
    action: Omit<OptimisticAction<T>, "id" | "timestamp">,
  ): T {
    const fullAction: OptimisticAction<T> = {
      ...action,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    };

    // Apply the change immediately
    const result = fullAction.apply();

    // Add to queue for background sync
    this.queue.push(fullAction);

    // Debounce processing
    this.scheduleProcessing();

    return result;
  }

  /**
   * Force immediate sync of all pending actions
   */
  async forceSync(): Promise<void> {
    this.clearDebounce();
    await this.processQueue();
  }

  /**
   * Clear all pending actions (e.g., on logout)
   */
  clearQueue(): void {
    this.queue = [];
    this.clearDebounce();
  }

  private scheduleProcessing(): void {
    this.clearDebounce();
    this.debounceTimer = setTimeout(() => {
      this.processQueue();
    }, this.config.debounceMs);
  }

  private clearDebounce(): void {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = undefined;
    }
  }

  private async processQueue(): Promise<void> {
    if (this.processing || !this.isOnline || this.queue.length === 0) {
      return;
    }

    this.processing = true;

    try {
      // Process actions in order
      const actions = [...this.queue];
      this.queue = [];

      for (const action of actions) {
        await this.processAction(action);
      }
    } finally {
      this.processing = false;
    }
  }

  private async processAction(action: OptimisticAction): Promise<void> {
    let retries = 0;

    while (retries <= this.config.maxRetries) {
      try {
        await action.sync();
        // Success - action is complete
        return;
      } catch (error) {
        retries++;

        if (retries > this.config.maxRetries) {
          // Max retries exceeded - rollback
          console.warn(
            `Optimistic update failed after ${retries} retries, rolling back:`,
            action.id,
          );
          action.rollback();
          return;
        }

        // Wait before retry
        await new Promise((resolve) =>
          setTimeout(resolve, this.config.retryDelayMs * retries),
        );
      }
    }
  }
}

// Global instance for the app
export const optimisticStore = new OptimisticStore();
