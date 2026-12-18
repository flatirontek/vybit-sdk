/**
 * Shared normalization functions for Vybit API parameters.
 * Used by MCP server and CLI to apply defaults before API calls.
 */

/**
 * Apply defaults for geofence configuration.
 * - Auto-generates displayRadius from radius if not provided
 * - Defaults subscribable to 'yes'
 * - Leaves timeThrottle alone: when it is left out the server applies its default of 12 hours
 */
export function normalizeGeofence(geofence: any): any {
  if (geofence.radius !== undefined && !geofence.displayRadius) {
    geofence.displayRadius = String(geofence.radius);
  }
  if (!geofence.subscribable) geofence.subscribable = 'yes';
  return geofence;
}
