import * as Y from 'yjs';
import { IndexeddbPersistence } from 'y-indexeddb';
import { Plan } from '../types';

// Initialize Y.Doc for the application
const ydoc = new Y.Doc();

// Create a Y.Map for storing plans
// Each plan is stored with its name as key and the plan data as value
const plansMap = ydoc.getMap<Plan>('plans');

// Create a Y.Map for metadata (last updated, version, etc.)
const metadataMap = ydoc.getMap<any>('metadata');

// Initialize IndexedDB persistence
let persistence: IndexeddbPersistence | null = null;

/**
 * Initialize the local-first store with IndexedDB persistence
 * @param dbName - Name of the IndexedDB database
 * @returns Promise that resolves when persistence is ready
 */
export const initializeStore = async (dbName: string = 'meridian-db'): Promise<void> => {
  return new Promise((resolve, reject) => {
    try {
      persistence = new IndexeddbPersistence(dbName, ydoc);

      let resolved = false;

      persistence.on('synced', () => {
        if (!resolved) {
          resolved = true;
          resolve();
        }
      });

      // Set timeout for initialization
      // iOS IndexedDB can be 2-5x slower than Android/desktop
      // Increased from 3s to 10s to prevent race conditions on slower devices
      setTimeout(() => {
        if (!resolved) {
          resolved = true;
          resolve(); // Resolve even if synced event doesn't fire
        }
      }, 10000);
    } catch (error) {
      reject(error);
    }
  });
};

/**
 * Migrate data from localStorage to Yjs store
 * This is called once during initialization if localStorage data exists
 */
export const migrateFromLocalStorage = () => {
  try {
    const storedPlans = localStorage.getItem('savedPlans');
    if (storedPlans) {
      const plans: Plan[] = JSON.parse(storedPlans);

      // Only migrate if Yjs store is empty
      if (plansMap.size === 0) {
        plans.forEach(plan => {
          plansMap.set(plan.name, plan);
        });

        // Update metadata
        metadataMap.set('lastMigrated', new Date().toISOString());
        metadataMap.set('migratedFrom', 'localStorage');
      }
    }

    const calculatorType = localStorage.getItem('calculatorType');
    if (calculatorType && !metadataMap.has('lastCalculatorType')) {
      metadataMap.set('lastCalculatorType', calculatorType);
    }
  } catch (error) {
    console.error('Failed to migrate data from localStorage:', error);
    // Migration failed silently - localStorage data preserved
  }
};

/**
 * Get all saved plans
 * @returns Array of all plans
 */
export const getAllPlans = (): Plan[] => {
  const plans: Plan[] = [];
  plansMap.forEach((plan) => {
    plans.push(plan);
  });
  return plans;
};

/**
 * Get a specific plan by name
 * @param name - Name of the plan to retrieve
 * @returns The plan or undefined if not found
 */
export const getPlan = (name: string): Plan | undefined => {
  return plansMap.get(name);
};

/**
 * Save or update a plan
 * @param plan - Plan to save
 */
export const savePlan = (plan: Plan): void => {
  plansMap.set(plan.name, plan);
  metadataMap.set('lastUpdated', new Date().toISOString());
};

/**
 * Delete a plan by name
 * @param name - Name of the plan to delete
 */
export const deletePlan = (name: string): void => {
  plansMap.delete(name);
  metadataMap.set('lastUpdated', new Date().toISOString());
};

/**
 * Update multiple plans at once (for batch operations)
 * @param plans - Array of plans to save
 */
export const savePlans = (plans: Plan[]): void => {
  plans.forEach(plan => {
    plansMap.set(plan.name, plan);
  });
  metadataMap.set('lastUpdated', new Date().toISOString());
};

/**
 * Clear all plans (use with caution)
 */
export const clearAllPlans = (): void => {
  plansMap.clear();
  metadataMap.set('lastCleared', new Date().toISOString());
};

/**
 * Get metadata about the store
 * @returns Metadata object
 */
export const getMetadata = (): Record<string, any> => {
  const metadata: Record<string, any> = {};
  metadataMap.forEach((value, key) => {
    metadata[key] = value;
  });
  return metadata;
};

/**
 * Set a metadata value
 * @param key - Metadata key
 * @param value - Metadata value
 */
export const setMetadata = (key: string, value: any): void => {
  metadataMap.set(key, value);
};

/**
 * Get the Y.Doc instance (for advanced use cases)
 */
export const getYDoc = (): Y.Doc => {
  return ydoc;
};

/**
 * Get the plans Y.Map (for advanced use cases or observers)
 */
export const getPlansMap = (): Y.Map<Plan> => {
  return plansMap;
};

/**
 * Destroy the persistence (cleanup)
 */
export const destroyPersistence = (): void => {
  if (persistence) {
    persistence.destroy();
    persistence = null;
  }
};

// Export the Y.Doc and maps for direct access if needed
export { ydoc, plansMap, metadataMap };
