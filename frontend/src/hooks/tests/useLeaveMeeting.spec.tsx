import type { ReactNode } from 'react';
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { makeTestProvider, providers } from '@test/providers';
import { setupWindowNavigatorMock } from '@web-test/fixtures';
import { env } from '../../env';
import useLeaveMeeting from '../useLeaveMeeting';

const mockNavigate = vi.fn();
const mockFetch = vi.fn<Parameters<typeof fetch>, ReturnType<typeof fetch>>();

vi.mock('@vonage/client-sdk-video');

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');

  return { ...actual, useNavigate: () => mockNavigate };
});

function renderLeaveMeeting({
  disconnect = vi.fn(),
  destroyBackgroundPublisher = vi.fn(),
}: {
  disconnect?: () => void;
  destroyBackgroundPublisher?: () => void;
} = {}) {
  const { wrapper: ProvidersWrapper } = makeTestProvider(
    [
      providers.runtime,
      providers.user,
      providers.session,
      providers.publisher,
      providers.backgroundPublisher,
    ],
    {
      runtimeContext: {},
      userContext: {},
      publisherContext: {},
      sessionContext: {
        __interceptor: (context) => {
          if (context) {
            context.disconnect = disconnect;
            context.sessionKey = 'test-session-key';
          }
        },
      },
      backgroundPublisherContext: {
        __interceptor: (context) => {
          if (context) context.destroyBackgroundPublisher = destroyBackgroundPublisher;
        },
      },
    }
  );

  const RouterWrapper = ({ children }: { children: ReactNode }) => (
    <ProvidersWrapper>{children}</ProvidersWrapper>
  );

  return renderHook(() => useLeaveMeeting(), { wrapper: RouterWrapper });
}

describe('useLeaveMeeting', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', mockFetch);
    mockFetch.mockResolvedValue(new Response(null, { status: 200 }));
    setupWindowNavigatorMock();
    vi.spyOn(globalThis.navigator.permissions, 'query').mockResolvedValue({
      state: 'granted',
    } as PermissionStatus);
    env.DEMO_GATE_ENABLED = false;
  });

  it('clears the demo gate cookie before navigating to goodbye', async () => {
    expect.assertions(4);
    env.DEMO_GATE_ENABLED = true;
    const disconnect = vi.fn();
    const destroyBackgroundPublisher = vi.fn();
    const { result } = renderLeaveMeeting({ disconnect, destroyBackgroundPublisher });

    await act(async () => {
      result.current();
      await Promise.resolve();
    });

    expect(mockFetch).toHaveBeenCalledWith('/demo-gate/logout', {
      method: 'POST',
      credentials: 'include',
      redirect: 'manual',
    });
    expect(disconnect).toHaveBeenCalledOnce();
    expect(destroyBackgroundPublisher).toHaveBeenCalledOnce();
    expect(mockNavigate).toHaveBeenCalledWith('/goodbye/test-session-key');
  });

  it('navigates without signing out when the demo gate is disabled', () => {
    const { result } = renderLeaveMeeting();

    act(() => result.current());

    expect(mockFetch).not.toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith('/goodbye/test-session-key');
  });
});
