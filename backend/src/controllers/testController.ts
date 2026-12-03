import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../database/prisma';
import { whatsappService } from '../services/whatsappService';
import { messageRouterService } from '../services/messageRouterService';
import { normalizePhone } from '../utils/phoneFormatter';
import { logger } from '../config/logger';

const testInboundMessageSchema = z.object({
  appId: z.coerce.number().int().positive(),
  mobile: z.string().trim().min(5),
  countryCode: z.string().trim().min(1).optional(),
  message: z.string().trim().min(1).max(4096)
});

const testOutboundMessageSchema = z.object({
  appId: z.coerce.number().int().positive(),
  mobile: z.string().trim().min(5),
  countryCode: z.string().trim().min(1).optional(),
  message: z.string().trim().min(1).max(4096)
});

export const testController = {
  async testInboundMessage(req: Request, res: Response) {
    const parsed = testInboundMessageSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        error: 'Invalid request body',
        details: parsed.error.flatten().fieldErrors
      });
    }

    const { appId, mobile, countryCode, message } = parsed.data;
    const normalized = normalizePhone(mobile, countryCode);

    // Verify app exists
    const app = await prisma.app.findUnique({ where: { id: appId } });
    if (!app) {
      return res.status(404).json({ error: 'App not found' });
    }

    try {
      // Log the inbound message
      await prisma.messageLog.create({
        data: {
          mobile: normalized,
          message,
          direction: 'incoming',
          app: app.keyword,
          status: 'received'
        }
      });

      // Route the message through the standard router
      const routeResult = await messageRouterService.routeIncomingMessage(normalized, message);

      logger.info('Test inbound message processed', {
        appId,
        mobile: normalized,
        keyword: app.keyword,
        routeStatus: routeResult.status,
        routedAppId: routeResult.routedAppId
      });

      return res.status(200).json({
        success: true,
        message: 'Test inbound message processed successfully',
        route: routeResult
      });
    } catch (error) {
      let errorMessage = 'Unknown error';
      
      if (error && typeof error === 'object') {
        const axiosError = error as any;
        
        // Try to get detailed error from response
        if (axiosError.response?.data?.message) {
          errorMessage = axiosError.response.data.message;
        } else if (axiosError.response?.data?.error) {
          errorMessage = axiosError.response.data.error;
        } else if (axiosError.message) {
          errorMessage = axiosError.message;
        } else if (error instanceof Error) {
          errorMessage = error.message;
        }
      }
      
      logger.error('Test inbound message failed', {
        appId,
        mobile: normalized,
        error: errorMessage
      });

      return res.status(500).json({
        error: 'Failed to process test inbound message',
        details: errorMessage
      });
    }
  },

  async testOutboundMessage(req: Request, res: Response) {
    const parsed = testOutboundMessageSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        error: 'Invalid request body',
        details: parsed.error.flatten().fieldErrors
      });
    }

    const { appId, mobile, countryCode, message } = parsed.data;
    const normalized = normalizePhone(mobile, countryCode);

    // Verify app exists
    const app = await prisma.app.findUnique({ where: { id: appId } });
    if (!app) {
      return res.status(404).json({ error: 'App not found' });
    }

    try {
      // Send the message via WhatsApp service
      const provider = await whatsappService.sendMessage(normalized, message);
      const providerMessageId = provider?.messages?.[0]?.id;

      // Log the outbound message
      await prisma.messageLog.create({
        data: {
          mobile: normalized,
          message,
          direction: 'outgoing',
          app: app.keyword,
          status: 'sent',
          providerMessageId
        }
      });

      logger.info('Test outbound message sent', {
        appId,
        mobile: normalized,
        keyword: app.keyword,
        providerMessageId
      });

      return res.status(200).json({
        success: true,
        message: 'Test outbound message sent successfully',
        provider
      });
    } catch (error) {
      let errorMessage = 'Unknown error';
      let errorDetails = '';

      if (error && typeof error === 'object') {
        const axiosError = error as any;
        
        // Try to get detailed error from WhatsApp API response
        if (axiosError.response?.data) {
          const errorData = axiosError.response.data;
          if (errorData.error?.message) {
            errorMessage = errorData.error.message;
            errorDetails = JSON.stringify(errorData.error);
          } else {
            errorMessage = JSON.stringify(errorData);
          }
        } else if (axiosError.message) {
          errorMessage = axiosError.message;
        } else if (error instanceof Error) {
          errorMessage = error.message;
        }
      }

      logger.error('Test outbound message failed', {
        appId,
        mobile: normalized,
        error: errorMessage,
        details: errorDetails
      });

      // Log the failed message
      await prisma.messageLog.create({
        data: {
          mobile: normalized,
          message,
          direction: 'outgoing',
          app: app.keyword,
          status: 'failed'
        }
      });

      return res.status(500).json({
        error: 'Failed to send test outbound message',
        details: errorMessage
      });
    }
  }
};
