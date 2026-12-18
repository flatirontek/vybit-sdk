/**
 * normalizeGeofence: the defaults the MCP server and CLI apply before sending a geofence to the API.
 * timeThrottle is in hours, and when it is left out the server applies its own default (12 hours).
 */

import { normalizeGeofence } from '../normalize';

describe('normalizeGeofence', () => {
  it('fills displayRadius and subscribable and leaves a missing timeThrottle to the server', () => {
    const g = normalizeGeofence({ lat: 40.03, lon: -105.26, radius: 200, radiusUnits: 'meters', type: 'enter' });
    expect(g.displayRadius).toBe('200');
    expect(g.subscribable).toBe('yes');
    expect(g).not.toHaveProperty('timeThrottle');
  });

  it('keeps the values the caller set, including a timeThrottle of "0"', () => {
    const g = normalizeGeofence({
      lat: 40.03, lon: -105.26, radius: 1, radiusUnits: 'miles', displayRadius: '1 mi',
      type: 'exit', timeThrottle: '0', subscribable: 'no',
    });
    expect(g).toMatchObject({ displayRadius: '1 mi', timeThrottle: '0', subscribable: 'no' });
  });
});
