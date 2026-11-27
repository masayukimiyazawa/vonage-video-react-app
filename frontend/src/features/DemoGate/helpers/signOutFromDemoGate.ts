const DEMO_GATE_LOGOUT_PATH = '/demo-gate/logout';

async function signOutFromDemoGate(): Promise<void> {
  await fetch(DEMO_GATE_LOGOUT_PATH, {
    method: 'POST',
    credentials: 'include',
    redirect: 'manual',
  });
}

export default signOutFromDemoGate;
