export interface AppRecord {
  id: number;
  name: string;
  keyword: string;
  endpoint: string;
  apiKey: string;
  downstreamWebhookSecret: string;
  rateLimitRpm: number;
  isActive: boolean;
  sessionEnabled: boolean;
  sessionTimeoutMinutes: number;
  keywordRequired: boolean;
  defaultApp: boolean;
  fallbackMessage?: string | null;
  slug?: string | null;
  webhookPath?: string | null;
}

export interface MessageLog {
  id: number;
  mobile: string;
  message: string;
  direction: string;
  app: string;
  status: string;
  providerMessageId?: string | null;
  createdAt: string;
}

export interface WhatsAppInboundPayload {
  entry?: Array<{
    changes?: Array<{
      value?: {
        messages?: Array<{
          id?: string;
          from?: string;
          text?: { body?: string };
          timestamp?: string;
        }>;
      };
    }>;
  }>;
  messages?: Array<{
    from?: string;
    text?: { body?: string };
  }>;
}
