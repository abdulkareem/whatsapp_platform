import test from 'node:test';
import assert from 'node:assert/strict';
import axios from 'axios';
import { createHmac } from 'crypto';
import { messageRouterService } from '../services/messageRouterService';
import { appService } from '../services/appService';
import { prisma } from '../database/prisma';
import { whatsappService } from '../services/whatsappService';

test('keyword extraction sanitizes first token and keeps remaining command', () => {
  assert.equal(messageRouterService.extractKeyword('  #order!!  open ticket now  '), 'ORDER');
  assert.equal(messageRouterService.extractCommand('  #order!!  open ticket now  '), 'open ticket now');
});

test('configured priority keywords route before another active session', async () => {
  const originalKeywords = process.env.PRIORITY_ROUTING_KEYWORDS;
  const originalFind = appService.findByKeyword;
  const originalSession = messageRouterService.findActiveSession;
  const app = { id: 1, keyword: 'SEND' };
  process.env.PRIORITY_ROUTING_KEYWORDS = 'SEND';
  (appService as unknown as { findByKeyword: (keyword: string) => Promise<unknown> }).findByKeyword = async () => app;
  (messageRouterService as unknown as { findActiveSession: () => Promise<unknown> }).findActiveSession = async () => {
    throw new Error('priority keyword should not use the active session');
  };
  try {
    const result = await messageRouterService.resolveRouteApp('919876543210', 'Send verification code reference');
    assert.equal(result.app, app);
    assert.equal(result.via, 'keyword');
  } finally {
    if (originalKeywords === undefined) delete process.env.PRIORITY_ROUTING_KEYWORDS;
    else process.env.PRIORITY_ROUTING_KEYWORDS = originalKeywords;
    appService.findByKeyword = originalFind;
    messageRouterService.findActiveSession = originalSession;
  }
});

test('routeIncomingMessage marks unrouted without forwarding', async () => {
  const originalResolve = messageRouterService.resolveRouteApp;
  const originalFindFallback = prisma.app.findFirst;
  const originalCreate = prisma.messageLog.create;
  const originalPost = axios.post;
  const originalSend = whatsappService.sendMessage;

  let status: string | undefined;
  let forwarded = false;

  (messageRouterService as unknown as { resolveRouteApp: (...args: any[]) => Promise<any> }).resolveRouteApp = async () => ({
    keyword: 'UNKNOWN',
    command: 'please help',
    app: null,
    via: 'unrouted'
  });
  (prisma.app as unknown as { findFirst: (args: any) => Promise<unknown> }).findFirst = async () => null;
  (prisma.messageLog as unknown as { create: (args: any) => Promise<unknown> }).create = async (args: any) => {
    status = args.data.status;
    return { id: 1 } as never;
  };
  (axios as unknown as { post: (...args: any[]) => Promise<unknown> }).post = async () => {
    forwarded = true;
    return { data: {} };
  };
  (whatsappService as unknown as { sendMessage: (...args: any[]) => Promise<unknown> }).sendMessage = async () => ({ ok: true });

  await messageRouterService.routeIncomingMessage('12025550199', 'UNKNOWN please help');

  assert.equal(status, 'unrouted');
  assert.equal(forwarded, false);

  (messageRouterService as unknown as { resolveRouteApp: typeof originalResolve }).resolveRouteApp = originalResolve;
  (prisma.app as unknown as { findFirst: typeof originalFindFallback }).findFirst = originalFindFallback;
  (prisma.messageLog as unknown as { create: typeof originalCreate }).create = originalCreate;
  (axios as unknown as { post: typeof originalPost }).post = originalPost;
  (whatsappService as unknown as { sendMessage: typeof originalSend }).sendMessage = originalSend;
});

test('routeIncomingMessage forwards payload for active app', async () => {
  const originalResolve = messageRouterService.resolveRouteApp;
  const originalFindFallback = prisma.app.findFirst;
  const originalCreate = prisma.messageLog.create;
  const originalUpsert = prisma.conversation.upsert;
  const originalPost = axios.post;
  const originalSecret = process.env.DOWNSTREAM_WEBHOOK_SECRET;

  let status: string | undefined;
  let postedPayload: any;
  let signedBody = '';
  let signedHeaders: Record<string, string> = {};
  const appApiKey = 'app-api-key';
  process.env.DOWNSTREAM_WEBHOOK_SECRET = 'test-secret-with-at-least-32-characters';

  (messageRouterService as unknown as { resolveRouteApp: (...args: any[]) => Promise<any> }).resolveRouteApp = async () => ({
    keyword: 'ORDER',
    command: 'create shipment',
    app: {
      id: 3,
      keyword: 'ORDER',
      apiKey: appApiKey,
      endpoint: 'https://partner.app/inbound',
      rateLimitRpm: 100,
      isActive: true,
      sessionEnabled: true,
      sessionTimeoutMinutes: 15
    },
    via: 'keyword'
  });

  (prisma.app as unknown as { findFirst: (args: any) => Promise<unknown> }).findFirst = async () => null;
  (prisma.messageLog as unknown as { create: (args: any) => Promise<unknown> }).create = async (args: any) => {
    status = args.data.status;
    return { id: 1 } as never;
  };
  (prisma.conversation as unknown as { upsert: (args: any) => Promise<unknown> }).upsert = async () => ({ id: 1 });
  (axios as unknown as { post: (...args: any[]) => Promise<unknown> }).post = async (_url: string, payload: unknown, options: { headers: Record<string, string> }) => {
    postedPayload = JSON.parse(String(payload));
    signedBody = String(payload);
    signedHeaders = options.headers;
    return { data: { ok: true } };
  };

  await messageRouterService.routeIncomingMessage('12025550199', 'order create shipment', { messageId: 'mid1', messageTimestamp: '1760000000' });

  assert.equal(status, 'routed');
  assert.equal(postedPayload.api_key, appApiKey);
  assert.equal(postedPayload.from, '12025550199');
  assert.equal(postedPayload.mobile, '12025550199');
  assert.equal(postedPayload.routeMode, 'keyword');
  assert.equal(postedPayload.keyword, 'ORDER');
  assert.equal(postedPayload.messageId, 'mid1');
  assert.equal(postedPayload.messageTimestamp, '1760000000');
  assert.equal(signedHeaders['X-WhatsApp-Signature'], createHmac('sha256', process.env.DOWNSTREAM_WEBHOOK_SECRET)
    .update(`${signedHeaders['X-WhatsApp-Timestamp']}.${signedBody}`).digest('hex'));

  (messageRouterService as unknown as { resolveRouteApp: typeof originalResolve }).resolveRouteApp = originalResolve;
  (prisma.messageLog as unknown as { create: typeof originalCreate }).create = originalCreate;
  (prisma.conversation as unknown as { upsert: typeof originalUpsert }).upsert = originalUpsert;
  (axios as unknown as { post: typeof originalPost }).post = originalPost;
  if (originalSecret === undefined) delete process.env.DOWNSTREAM_WEBHOOK_SECRET;
  else process.env.DOWNSTREAM_WEBHOOK_SECRET = originalSecret;
});


test('routeIncomingMessage forwards structured location payload for active app', async () => {
  const originalResolve = messageRouterService.resolveRouteApp;
  const originalFindFallback = prisma.app.findFirst;
  const originalCreate = prisma.messageLog.create;
  const originalUpsert = prisma.conversation.upsert;
  const originalPost = axios.post;

  let postedPayload: any;

  (messageRouterService as unknown as { resolveRouteApp: (...args: any[]) => Promise<any> }).resolveRouteApp = async () => ({
    keyword: 'ORDER',
    command: '',
    app: {
      id: 3,
      keyword: 'ORDER',
      endpoint: 'https://partner.app/inbound',
      rateLimitRpm: 100,
      isActive: true,
      sessionEnabled: true,
      sessionTimeoutMinutes: 15
    },
    via: 'session'
  });

  (prisma.app as unknown as { findFirst: (args: any) => Promise<unknown> }).findFirst = async () => null;
  (prisma.messageLog as unknown as { create: (args: any) => Promise<unknown> }).create = async () => ({ id: 1 } as never);
  (prisma.conversation as unknown as { upsert: (args: any) => Promise<unknown> }).upsert = async () => ({ id: 1 });
  (axios as unknown as { post: (...args: any[]) => Promise<unknown> }).post = async (_url: string, payload: unknown) => {
    postedPayload = JSON.parse(String(payload));
    return { data: { ok: true } };
  };

  await messageRouterService.routeIncomingMessage('12025550199', '', {
    messageType: 'location',
    location: {
      latitude: 37.422,
      longitude: -122.084,
      name: 'Googleplex',
      address: '1600 Amphitheatre Parkway'
    }
  });

  assert.equal(postedPayload.type, 'location');
  assert.deepEqual(postedPayload.location, {
    type: 'location',
    latitude: 37.422,
    longitude: -122.084,
    name: 'Googleplex',
    address: '1600 Amphitheatre Parkway',
    user: '12025550199'
  });

  (messageRouterService as unknown as { resolveRouteApp: typeof originalResolve }).resolveRouteApp = originalResolve;
  (prisma.app as unknown as { findFirst: typeof originalFindFallback }).findFirst = originalFindFallback;
  (prisma.messageLog as unknown as { create: typeof originalCreate }).create = originalCreate;
  (prisma.conversation as unknown as { upsert: typeof originalUpsert }).upsert = originalUpsert;
  (axios as unknown as { post: typeof originalPost }).post = originalPost;
});
