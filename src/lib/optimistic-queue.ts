/**
 * Optimistic Sync Queue
 * Processes actions in background without blocking UI
 */

interface OptimisticAction {
  sync: () => Promise<void>;
  rollback: () => void;
}

class OptimisticQueue {
  private queue: OptimisticAction[] = [];
  private syncing = false;

  enqueue(action: OptimisticAction) {
    this.queue.push(action);
    this.process();
  }

  private async process() {
    if (this.syncing || !navigator.onLine) return;

    this.syncing = true;

    while (this.queue.length) {
      const action = this.queue[0];
      try {
        await action.sync();
        this.queue.shift();
      } catch {
        action.rollback();
        break; // Stop processing on first failure
      }
    }

    this.syncing = false;
  }
}

// Listen for online events
if (typeof window !== "undefined") {
  window.addEventListener("online", () => {
    // Access private method - in real implementation, make it public
    (globalThis as any).optimisticQueue?.process?.();
  });
}

export const optimisticQueue = new OptimisticQueue();
