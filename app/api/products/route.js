import { route } from '@/lib/api';
import { queryProducts } from '@/lib/data';

export const GET = route(async (request) => queryProducts(Object.fromEntries(new URL(request.url).searchParams)));
