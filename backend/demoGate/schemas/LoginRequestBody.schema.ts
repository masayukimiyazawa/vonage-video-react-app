import { z } from 'zod';

const LoginRequestBodySchema = z.object({
  userName: z.string().min(1).max(200),
  password: z.string().min(1).max(200),
  returnTo: z.string().max(2048).optional(),
});

export type LoginRequestBody = z.infer<typeof LoginRequestBodySchema>;

export default LoginRequestBodySchema;
