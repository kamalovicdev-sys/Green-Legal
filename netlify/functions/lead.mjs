import { handleLead } from '../../server/lead-handler.js';

export default async (request, context) =>
  handleLead(request, { env: { ...process.env, ALLOW_LOCALHOST: '' }, ip: context.ip });

export const config = { path: '/api/lead' };
