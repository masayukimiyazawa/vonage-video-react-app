export type FeedbackConfig = {
  url?: string;
  apiUrl?: string;
  token?: string;
  key?: string;
  componentId?: string;
  iOSComponentId?: string;
  androidComponentId?: string;
  epicLink?: string;
  epicUrl?: string;
  severityId?: string;
};

export type LoggerConfig = {
  gollumUrl?: string;
  loggerVerbose: boolean;
};

export type VonageConfig = {
  provider: 'vonage';
  applicationId: string;
  privateKey: string;
  videoHost?: string;
};

export type OpentokConfig = {
  provider: 'opentok';
  apiKey: string;
  apiSecret: string;
};

export type { AuthConfig } from '../middleware/authMiddleware/schemas/AuthConfig.schema';
export type { DemoGateConfig } from '../demoGate/config/DemoGateConfig.schema';

import type { AuthConfig } from '../middleware/authMiddleware/schemas/AuthConfig.schema';
import type { DemoGateConfig } from '../demoGate/config/DemoGateConfig.schema';
import type { CorsConfig } from '../middleware/corsMiddleware/schemas/CorsConfig.schema';

export type Config = (VonageConfig | OpentokConfig) &
  FeedbackConfig &
  LoggerConfig &
  AuthConfig &
  CorsConfig & {
    sessionKeySecret: string;
    legacySessionKeysEnabled: boolean;
  };

export type ConfigWithDemoGate = Config & DemoGateConfig;
