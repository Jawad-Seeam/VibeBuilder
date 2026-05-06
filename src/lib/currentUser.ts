import { useAuthStore } from '@/state/store/auth';

/**
 * Gets the current logged-in user's unique ID for workspace isolation.
 * Used for `ownerId` in GraphQL operations.
 */
export const getOwnerId = (): string => {
  const { user } = useAuthStore.getState();
  if (!user) {
    throw new Error('User is not authenticated or user data is missing.');
  }
  // Fall back to userName if itemId is not populated, but itemId is preferred
  return user.itemId || user.userName;
};

/**
 * Hook to get the current logged-in user's unique ID Reactively.
 */
export const useOwnerId = (): string => {
  const user = useAuthStore((state) => state.user);
  if (!user) {
    // In a guarded route this shouldn't be rendered, but provide a fallback string just in case
    return '';
  }
  return user.itemId || user.userName;
};
