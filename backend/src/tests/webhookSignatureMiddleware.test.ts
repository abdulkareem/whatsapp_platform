import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import { webhookSignatureMiddleware } from '../middleware/webhookSignatureMiddleware';

test('Meta webhook authentication verifies the exact raw body and fails closed', () => {
  const oldAppSecret = process.env.WHATSAPP_APP_SECRET;
  const oldDownstreamSecret = process.env.DOWNSTREAM_WEBHOOK_SECRET;
  const secret = 'meta-test-secret';
  process.env.WHATSAPP_APP_SECRET = secret;
  process.env.DOWNSTREAM_WEBHOOK_SECRET = 'downstream-test-secret';
  try {
    const raw = Buffer.from('{ "message": "hello" }');
    const valid = `sha256=${createHmac('sha256', secret).update(raw).digest('hex')}`;
    const run = (signature?: string, body: Buffer | undefined = raw) => {
      let status = 200;
      let nextCalled = false;
      const req = { rawBody: body, header: () => signature } as unknown as Request;
      const res = {
        status(code: number) { status = code; return this; },
        json() { return this; }
      } as unknown as Response;
      webhookSignatureMiddleware(req, res, (() => { nextCalled = true; }) as NextFunction);
      return { status, nextCalled };
    };
    assert.deepEqual(run(valid), { status: 200, nextCalled: true });
    assert.deepEqual(run('sha256=bad'), { status: 401, nextCalled: false });
    assert.deepEqual(run(valid, Buffer.from('{"message":"hello"}')), { status: 401, nextCalled: false });
    delete process.env.WHATSAPP_APP_SECRET;
    assert.deepEqual(run(valid), { status: 503, nextCalled: false });
  } finally {
    if (oldAppSecret === undefined) delete process.env.WHATSAPP_APP_SECRET;
    else process.env.WHATSAPP_APP_SECRET = oldAppSecret;
    if (oldDownstreamSecret === undefined) delete process.env.DOWNSTREAM_WEBHOOK_SECRET;
    else process.env.DOWNSTREAM_WEBHOOK_SECRET = oldDownstreamSecret;
  }
});
