import { route, body, rateLimit, ApiError } from '@/lib/api';
import { login } from '@/lib/auth';

export const POST = route(async (request) => {
  rateLimit(request, 'login', 10);
  const { email, password } = await body(request);
  if (!(await login(email || '', password || ''))) throw new ApiError('Incorrect email or password.', 401);
});
