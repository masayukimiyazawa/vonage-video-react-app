import { z } from 'zod';
import {
  DEFAULT_DEMO_GATE_COOKIE_MAX_AGE_SECONDS,
  DEFAULT_DEMO_GATE_COOKIE_NAME,
} from '../constants';

const DemoGateConfigSchema = z.discriminatedUnion('enabled', [
  z.object({
    enabled: z.literal(false),
  }),
  z.object({
    enabled: z.literal(true),
    userName: z.string().min(1),
    password: z.string().min(1),
    cookieName: z.string().min(1).default(DEFAULT_DEMO_GATE_COOKIE_NAME),
    cookieSecret: z.string().refine((value) => Buffer.from(value, 'base64').length === 32, {
      message: 'must be 32 bytes encoded as base64 (generate one with `yarn generate:secret`)',
    }),
    cookieMaxAgeSeconds: z.coerce
      .number()
      .int()
      .positive()
      .default(DEFAULT_DEMO_GATE_COOKIE_MAX_AGE_SECONDS),
  }),
]);

export type DemoGateConfig = z.infer<typeof DemoGateConfigSchema>;

export type EnabledDemoGateConfig = Extract<DemoGateConfig, { enabled: true }>;

export default DemoGateConfigSchema;
