import { useState, useEffect, useCallback, useRef } from 'react';
import { Plan } from '../types';
import {
  initializeStore,
  migrateFromLocalStorage,
  getAllPlans,
  getPlan,
  savePlan,
  deletePlan,
  savePlans,
  getMetadata,
  setMetadata,
  getPlansMap,
  destroyPersistence
} from '../utils/localFirstStore';

export interface UseLocalFirstReturn {
  plans: Plan[];
  isLoading: boolean;
  isSyncing: boolean;
  lastSaved: Date | null;
  savePlan: (plan: Plan) => void;
  deletePlan: (name: string) => void;
  getPlan: (name: string) => Plan | undefined;
  updatePlans: (plans: Plan[]) => void;
  getLastCalculatorType: () => string | null;
  setLastCalculatorType: (type: string) => void;
}

/**
 * Custom hook for local-first persistence using Yjs and IndexedDB
 * Manages plan data with CRDT-based state management
 *
 * @returns Object with plans data and CRUD methods
 */
export const useLocalFirst = (): UseLocalFirstReturn => {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const isInitialized = useRef(false);

  // Initialize the store on mount
  useEffect(() => {
    let mounted = true;

    const initialize = async () => {
      try {
        setIsLoading(true);

        // Initialize the IndexedDB persistence
        await initializeStore();

        // Migrate from localStorage if needed
        if (mounted) {
          migrateFromLocalStorage();

          // Load initial plans
          const initialPlans = getAllPlans();
          setPlans(initialPlans);

          // Get last updated time from metadata
          const metadata = getMetadata();
          if (metadata.lastUpdated) {
            setLastSaved(new Date(metadata.lastUpdated));
          }

          isInitialized.current = true;
          setIsLoading(false);
        }
      } catch (error) {
        console.error('Failed to initialize local-first store:', error);
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    initialize();

    return () => {
      mounted = false;
    };
  }, []);

  // Subscribe to changes in the Yjs map
  useEffect(() => {
    if (!isInitialized.current) return;

    const plansMap = getPlansMap();

    const observer = () => {
      setIsSyncing(true);

      // Update the local state with the new plans
      const updatedPlans = getAllPlans();
      setPlans(updatedPlans);

      // Update last saved timestamp
      const metadata = getMetadata();
      if (metadata.lastUpdated) {
        setLastSaved(new Date(metadata.lastUpdated));
      }

      // Clear syncing state after a short delay
      setTimeout(() => {
        setIsSyncing(false);
      }, 300);
    };

    plansMap.observe(observer);

    return () => {
      plansMap.unobserve(observer);
    };
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      destroyPersistence();
    };
  }, []);

  /**
   * Save a plan to the store
   */
  const handleSavePlan = useCallback((plan: Plan) => {
    setIsSyncing(true);
    savePlan(plan);
    // Observer will handle updating the local state
  }, []);

  /**
   * Delete a plan from the store
   */
  const handleDeletePlan = useCallback((name: string) => {
    setIsSyncing(true);
    deletePlan(name);
    // Observer will handle updating the local state
  }, []);

  /**
   * Get a specific plan by name
   */
  const handleGetPlan = useCallback((name: string): Plan | undefined => {
    return getPlan(name);
  }, []);

  /**
   * Update multiple plans at once
   */
  const handleUpdatePlans = useCallback((newPlans: Plan[]) => {
    setIsSyncing(true);
    savePlans(newPlans);
    // Observer will handle updating the local state
  }, []);

  /**
   * Get the last used calculator type from metadata
   */
  const getLastCalculatorType = useCallback((): string | null => {
    const metadata = getMetadata();
    return metadata.lastCalculatorType || null;
  }, []);

  /**
   * Set the last used calculator type in metadata
   */
  const handleSetLastCalculatorType = useCallback((type: string) => {
    setMetadata('lastCalculatorType', type);
  }, []);

  return {
    plans,
    isLoading,
    isSyncing,
    lastSaved,
    savePlan: handleSavePlan,
    deletePlan: handleDeletePlan,
    getPlan: handleGetPlan,
    updatePlans: handleUpdatePlans,
    getLastCalculatorType,
    setLastCalculatorType: handleSetLastCalculatorType,
  };
};

export default useLocalFirst;
