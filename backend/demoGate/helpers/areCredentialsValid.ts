import { createHash, timingSafeEqual } from 'node:crypto';
import type { EnabledDemoGateConfig } from '../config/DemoGateConfig.schema';

function areCredentialsValid({
  userName,
  password,
  demoGateConfig,
}: {
  userName: string;
  password: string;
  demoGateConfig: EnabledDemoGateConfig;
}): boolean {
  const expectedUserName = createHash('sha256').update(demoGateConfig.userName).digest();
  const actualUserName = createHash('sha256').update(userName).digest();
  const expectedPassword = createHash('sha256').update(demoGateConfig.password).digest();
  const actualPassword = createHash('sha256').update(password).digest();

  const isUserNameValid = timingSafeEqual(expectedUserName, actualUserName);
  const isPasswordValid = timingSafeEqual(expectedPassword, actualPassword);

  return isUserNameValid && isPasswordValid;
}

export default areCredentialsValid;
