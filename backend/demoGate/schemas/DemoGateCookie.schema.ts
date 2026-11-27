import { z } from 'zod';

const DemoGateCookieSchema = z.object({
  expiresAt: z.number().int().positive(),
});

export type DemoGateCookie = z.infer<typeof DemoGateCookieSchema>;

export default DemoGateCookieSchema;
