import { tiltify } from '@/tiltify/extension/index.extension';

import { WebhookCommPoint } from './webhook';

export const webhook = new WebhookCommPoint(tiltify, tiltify.client);
