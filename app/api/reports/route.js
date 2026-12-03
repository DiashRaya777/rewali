import { route, readJson } from '@/lib/api';
import { createReport } from '@/lib/services/reports';
export const POST = route(async ({ req, user }) => createReport(user, await readJson(req)));
