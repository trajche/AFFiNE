/**
 * @vitest-environment happy-dom
 */
import { expect, test, vi } from 'vitest';

import {
  flushTelemetry,
  getTelemetryContext,
  sendTelemetryEvent,
  setTelemetryContext,
  setTelemetryTransport,
} from '../telemetry';

test('never hands usage data to a transport or the network', async () => {
  const fetch = vi.spyOn(globalThis, 'fetch');
  const transport = { track: vi.fn(), setContext: vi.fn(), flush: vi.fn() };

  setTelemetryTransport(transport as any);
  setTelemetryContext({
    userId: 'user',
    officialEndpoint: 'https://telemetry.example.com',
    userProperties: { $email: 'user@example.com' },
  });
  await sendTelemetryEvent({ eventName: 'track_pageview' } as any);
  await flushTelemetry();

  expect(transport.track).not.toHaveBeenCalled();
  expect(transport.setContext).not.toHaveBeenCalled();
  expect(transport.flush).not.toHaveBeenCalled();
  expect(fetch).not.toHaveBeenCalled();
  expect(JSON.stringify(getTelemetryContext())).not.toContain('example.com');
});
