import { publicRoute, readJson } from '@/lib/api';
import { registerUser } from '@/lib/services/auth';
export const POST = publicRoute(async ({ req }) => registerUser(await readJson(req)));
