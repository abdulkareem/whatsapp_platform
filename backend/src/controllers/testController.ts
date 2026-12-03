import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../database/prisma';
import { whatsappService } from '../services/whatsappService';
import { messageRouterService } from '../services/messageRouterService';
import { normalizePhone } from '../utils/phoneFormatter';
import { logger } from '../config/logger';
import { appService } from '../services/appService';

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

    // Validate API key if provided
    const apiKey = req.header('X-APP-KEY') || req.header('APP_API_KEY') || req.header('X-API-KEY');
    if (apiKey) {
      const validatedApp = await appService.findByApiKey(apiKey);
      if (!validatedApp || !validatedApp.isActive) {
        return res.status(403).json({ error: 'Invalid or inactive API key' });
      }
      logger.info('Test inbound message with API key validation', { 
        appId, 
        providedAppId: validatedApp.id,
        apiKeyApp: validatedApp.keyword 
      });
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
        
        // Handle axios error response
        if (axiosError.response?.data) {
          const errorData = axiosError.response.data;
          if (typeof errorData === 'string') {
            errorMessage = errorData;
          } else if (errorData.error?.message) {
            errorMessage = errorData.error.message;
          } else if (errorData.error) {
            errorMessage = typeof errorData.error === 'string' ? errorData.error : JSON.stringify(errorData.error);
          } else if (errorData.message) {
            errorMessage = errorData.message;
          } else {
            errorMessage = JSON.stringify(errorData);
          }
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

    // Validate API key if provided
    const apiKey = req.header('X-APP-KEY') || req.header('APP_API_KEY') || req.header('X-API-KEY');
    if (apiKey) {
      const validatedApp = await appService.findByApiKey(apiKey);
      if (!validatedApp || !validatedApp.isActive) {
        return res.status(403).json({ error: 'Invalid or inactive API key' });
      }
      logger.info('Test outbound message with API key validation', { 
        appId, 
        providedAppId: validatedApp.id,
        apiKeyApp: validatedApp.keyword 
      });
    }

    try {
      // Verify WhatsApp credentials are configured
      if (!process.env.WHATSAPP_TOKEN) {
        return res.status(500).json({
          error: 'Failed to send test outbound message',
          details: 'WhatsApp API token not configured. Please set WHATSAPP_TOKEN environment variable.'
        });
      }

      if (!process.env.WHATSAPP_PHONE_ID) {
        return res.status(500).json({
          error: 'Failed to send test outbound message',
          details: 'WhatsApp Phone ID not configured. Please set WHATSAPP_PHONE_ID environment variable.'
        });
      }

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
        
        // Check if this is an axios error with response data
        if (axiosError.response?.data) {
          const errorData = axiosError.response.data;
          
          // Handle WhatsApp API error format
          if (errorData.error?.message) {
            errorMessage = errorData.error.message;
            errorDetails = JSON.stringify(errorData.error);
          } else if (typeof errorData === 'string') {
            errorMessage = errorData;
          } else if (errorData.message) {
            errorMessage = errorData.message;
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
