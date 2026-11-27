import { useNavigate } from 'react-router-dom';
import useSessionContext from './useSessionContext';
import useBackgroundPublisherContext from './useBackgroundPublisherContext';
import signOutFromDemoGate from '../features/DemoGate/helpers/signOutFromDemoGate';
import { env } from '../env';

/**
 * Leaves the meeting: disconnects the session, releases the background publisher, and opens the goodbye page.
 * @returns {() => void} Leaves the meeting when called
 */
const useLeaveMeeting = (): (() => void) => {
  const navigate = useNavigate();
  const { disconnect, sessionKey } = useSessionContext();
  const { destroyBackgroundPublisher } = useBackgroundPublisherContext();

  return () => {
    if (disconnect) {
      disconnect();
      destroyBackgroundPublisher();
    }

    const navigateToGoodbye = () => void navigate(`/goodbye/${sessionKey ?? ''}`);

    if (env.DEMO_GATE_ENABLED) {
      void signOutFromDemoGate().finally(navigateToGoodbye);
      return;
    }

    navigateToGoodbye();
  };
};

export default useLeaveMeeting;
