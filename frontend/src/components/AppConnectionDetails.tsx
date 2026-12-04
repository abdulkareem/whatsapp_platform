import { useState } from 'react';
import type { AppRecord } from '../types/shared';

interface AppConnectionDetailsProps {
  app: AppRecord;
  gatewayBaseUrl: string;
  webhookBaseUrl: string;
}

export default function AppConnectionDetails({
  app,
  gatewayBaseUrl,
  webhookBaseUrl
}: AppConnectionDetailsProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const connectionDetails = {
    apiKey: app.apiKey,
    downstreamWebhookSecret: app.downstreamWebhookSecret,
    apiEndpoint: `${gatewayBaseUrl}/api/apps/${app.id}`,
    webhookEndpoint: `${webhookBaseUrl}/webhook${app.webhookPath || `/app/${app.slug || `app-${app.id}`}`}`,
    webhookPath: app.webhookPath || `/app/${app.slug || `app-${app.id}`}`,
    keyword: app.keyword,
    tenantId: app.id.toString()
  };

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1500);
    });
  };

  const curlExample = `curl -X POST "${connectionDetails.webhookEndpoint}" \\
  -H "Content-Type: application/json" \\
  -H "X-APP-KEY: ${app.apiKey}" \\
  -d '{
    "from": "+1234567890",
    "body": "MESSAGE",
    "timestamp": "'$(date +%s)'"
  }'`;

  const pythonExample = `import requests
import json

url = "${connectionDetails.webhookEndpoint}"
headers = {
    "Content-Type": "application/json",
    "X-APP-KEY": "${app.apiKey}"
}
payload = {
    "from": "+1234567890",
    "body": "MESSAGE",
    "timestamp": int(time.time())
}

response = requests.post(url, json=payload, headers=headers)
print(response.json())`;

  const nodejsExample = `const axios = require('axios');

const url = "${connectionDetails.webhookEndpoint}";
const headers = {
  "Content-Type": "application/json",
  "X-APP-KEY": "${app.apiKey}"
};
const data = {
  from: "+1234567890",
  body: "MESSAGE",
  timestamp: Math.floor(Date.now() / 1000)
};

axios.post(url, data, { headers })
  .then(response => console.log(response.data))
  .catch(error => console.error(error));`;

  const ConfigField = ({
    label,
    value,
    fieldId
  }: {
    label: string;
    value: string;
    fieldId: string;
  }) => (
    <div className="flex items-center gap-2 bg-slate-800 text-slate-100 p-3 rounded-lg group">
      <span className="flex-1 font-mono text-xs break-all select-all">{value}</span>
      <button
        onClick={() => copyToClipboard(value, fieldId)}
        className="shrink-0 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-semibold transition-all"
      >
        {copiedField === fieldId ? '✓' : 'Copy'}
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Multi-Tenancy Info */}
      <div>
        <h4 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
          🏢 Multi-Tenancy Configuration
        </h4>
        <div className="bg-blue-50 border-l-4 border-blue-500 rounded p-4 text-sm text-slate-700">
          <p className="mb-2">
            <strong>Tenant ID:</strong> {app.id}
          </p>
          <p className="text-xs text-slate-600">
            This app operates as a separate tenant in the WhatsApp gateway. All messages routed to this app are isolated and secure.
          </p>
        </div>
      </div>

      {/* Connection Details */}
      <div>
        <h4 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
          🔌 API Connection Details
        </h4>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-2">API Endpoint</label>
            <ConfigField
              label="Endpoint"
              value={connectionDetails.apiEndpoint}
              fieldId="endpoint"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-2">Webhook URL</label>
            <ConfigField
              label="Webhook"
              value={connectionDetails.webhookEndpoint}
              fieldId="webhook"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-2">Webhook Path</label>
            <ConfigField
              label="Path"
              value={connectionDetails.webhookPath}
              fieldId="path"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-2">API Key (Authentication)</label>
            <ConfigField
              label="Key"
              value={connectionDetails.apiKey}
              fieldId="apikey"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-2">Downstream Webhook Secret (Signing)</label>
            <ConfigField
              label="Secret"
              value={connectionDetails.downstreamWebhookSecret}
              fieldId="downstreamSecret"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-2">Routing Keyword</label>
            <ConfigField
              label="Keyword"
              value={connectionDetails.keyword}
              fieldId="keyword"
            />
          </div>
        </div>
      </div>

      {/* JSON Configuration */}
      <div>
        <h4 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
          📋 Configuration Object (JSON)
        </h4>
        <div className="bg-slate-800 text-slate-100 p-4 rounded-lg font-mono text-xs overflow-x-auto">
          <pre className="select-all">{JSON.stringify(
            {
              tenantId: app.id,
              appName: app.name,
              keyword: app.keyword,
              apiKey: app.apiKey,
              downstreamWebhookSecret: app.downstreamWebhookSecret,
              webhookUrl: connectionDetails.webhookEndpoint,
              apiEndpoint: connectionDetails.apiEndpoint,
              sessionEnabled: app.sessionEnabled,
              sessionTimeoutMinutes: app.sessionTimeoutMinutes,
              rateLimitRpm: app.rateLimitRpm
            },
            null,
            2
          )}</pre>
        </div>
        <button
          onClick={() =>
            copyToClipboard(
              JSON.stringify(
                {
                  tenantId: app.id,
                  appName: app.name,
                  keyword: app.keyword,
                  apiKey: app.apiKey,
                  downstreamWebhookSecret: app.downstreamWebhookSecret,
                  webhookUrl: connectionDetails.webhookEndpoint,
                  apiEndpoint: connectionDetails.apiEndpoint,
                  sessionEnabled: app.sessionEnabled,
                  sessionTimeoutMinutes: app.sessionTimeoutMinutes,
                  rateLimitRpm: app.rateLimitRpm
                },
                null,
                2
              ),
              'json'
            )
          }
          className="mt-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded transition-all"
        >
          {copiedField === 'json' ? '✓ Copied JSON' : 'Copy JSON'}
        </button>
      </div>

      {/* Code Examples */}
      <div>
        <h4 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
          💻 Integration Examples
        </h4>

        <div className="space-y-4">
          {/* cURL */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-700">cURL</label>
              <button
                onClick={() => copyToClipboard(curlExample, 'curl')}
                className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-semibold transition-all"
              >
                {copiedField === 'curl' ? '✓ Copied' : 'Copy'}
              </button>
            </div>
            <pre className="bg-slate-800 text-slate-100 p-3 rounded-lg font-mono text-xs overflow-x-auto select-all">
              {curlExample}
            </pre>
          </div>

          {/* Python */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-700">Python</label>
              <button
                onClick={() => copyToClipboard(pythonExample, 'python')}
                className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-semibold transition-all"
              >
                {copiedField === 'python' ? '✓ Copied' : 'Copy'}
              </button>
            </div>
            <pre className="bg-slate-800 text-slate-100 p-3 rounded-lg font-mono text-xs overflow-x-auto select-all">
              {pythonExample}
            </pre>
          </div>

          {/* Node.js */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-700">Node.js</label>
              <button
                onClick={() => copyToClipboard(nodejsExample, 'nodejs')}
                className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-semibold transition-all"
              >
                {copiedField === 'nodejs' ? '✓ Copied' : 'Copy'}
              </button>
            </div>
            <pre className="bg-slate-800 text-slate-100 p-3 rounded-lg font-mono text-xs overflow-x-auto select-all">
              {nodejsExample}
            </pre>
          </div>
        </div>
      </div>

      {/* Required Headers */}
      <div>
        <h4 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
          📡 Required HTTP Headers & Security
        </h4>
        <div className="bg-amber-50 border-l-4 border-amber-500 rounded p-4 text-sm text-slate-700 space-y-3">
          <div>
            <strong>Content-Type:</strong>
            <code className="bg-slate-200 px-2 py-1 rounded text-xs ml-2">application/json</code>
          </div>
          <div>
            <strong>X-APP-KEY:</strong>
            <code className="bg-slate-200 px-2 py-1 rounded text-xs ml-2">{app.apiKey}</code>
            <p className="text-xs text-slate-600 mt-1">Use this key when making requests TO the platform.</p>
          </div>
          <div className="pt-2 border-t border-amber-200">
            <strong>Webhook Signing:</strong>
            <p className="text-xs text-slate-600 mt-1">
              When the platform sends webhooks to your endpoint, it will include an <code className="bg-slate-200 px-1 rounded">X-Webhook-Signature</code> header. 
              Verify this signature using your <strong>Downstream Webhook Secret</strong> to ensure authenticity:
            </p>
            <code className="bg-slate-200 px-2 py-1 rounded text-xs ml-2 block mt-2">{app.downstreamWebhookSecret}</code>
          </div>
        </div>
      </div>

      {/* Message Format */}
      <div>
        <h4 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
          📨 Webhook Message Format
        </h4>
        <div className="bg-slate-800 text-slate-100 p-4 rounded-lg font-mono text-xs overflow-x-auto">
          <pre className="select-all">{JSON.stringify(
            {
              from: "+1234567890",
              to: "+9876543210",
              body: "User message content",
              messageId: "wamid.xxx",
              timestamp: 1234567890,
              tenantId: app.id,
              direction: "inbound"
            },
            null,
            2
          )}</pre>
        </div>
      </div>

      {/* Features Info */}
      <div>
        <h4 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
          ⚙️ App Features & Configuration
        </h4>
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2 text-sm text-slate-700">
          <div className="flex items-center justify-between">
            <span>Keyword Routing:</span>
            <span className={`px-2 py-1 rounded text-xs font-semibold ${app.keywordRequired ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'}`}>
              {app.keywordRequired ? '✓ Required' : '✗ Optional'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span>Session Routing:</span>
            <span className={`px-2 py-1 rounded text-xs font-semibold ${app.sessionEnabled ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'}`}>
              {app.sessionEnabled ? '✓ Enabled' : '✗ Disabled'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span>Session Timeout:</span>
            <span className="px-2 py-1 rounded text-xs font-semibold bg-blue-100 text-blue-800">
              {app.sessionTimeoutMinutes} minutes
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span>Rate Limit:</span>
            <span className="px-2 py-1 rounded text-xs font-semibold bg-blue-100 text-blue-800">
              {app.rateLimitRpm} req/min
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span>Default App:</span>
            <span className={`px-2 py-1 rounded text-xs font-semibold ${app.defaultApp ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'}`}>
              {app.defaultApp ? '✓ Yes' : '✗ No'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
