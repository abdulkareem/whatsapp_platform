import { useState } from 'react';
import { api } from '../services/api';

interface MessageTesterProps {
  onTest: (direction: 'inbound' | 'outbound', message: string) => void;
  onClose: () => void;
  appId?: number;
  appKeyword?: string;
  appApiKey?: string;
}

interface TestResult {
  id: string;
  direction: 'inbound' | 'outbound';
  status: 'pending' | 'success' | 'error';
  message: string;
  response?: Record<string, unknown>;
  error?: string;
  timestamp: string;
}

export default function MessageTester({ onTest, onClose, appId, appKeyword, appApiKey }: MessageTesterProps) {
  const [inboundMessage, setInboundMessage] = useState('');
  const [outboundMessage, setOutboundMessage] = useState('');
  const [inboundPhone, setInboundPhone] = useState('+1234567890');
  const [outboundPhone, setOutboundPhone] = useState('+1234567890');
  const [countryCode, setCountryCode] = useState('+1');
  const [apiKey, setApiKey] = useState(appApiKey || '');
  const [results, setResults] = useState<TestResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [showApiKeySection, setShowApiKeySection] = useState(false);

  const handleSendInbound = async () => {
    if (!inboundMessage.trim()) return;

    const testId = `test-${Date.now()}`;
    const newResult: TestResult = {
      id: testId,
      direction: 'inbound',
      status: 'pending',
      message: inboundMessage,
      timestamp: new Date().toISOString(),
    };
    
    setResults((prev) => [newResult, ...prev]);
    setLoading(true);

    try {
      let response;
      
      if (appId) {
        // Use test endpoint when app ID is provided
        const headers: Record<string, string> = {};
        if (apiKey) {
          headers['X-APP-KEY'] = apiKey;
        }
        
        response = await api.post('/api/test/inbound', {
          appId,
          mobile: inboundPhone,
          countryCode: countryCode,
          message: inboundMessage
        }, { headers });
      } else {
        // Legacy: Send direct webhook
        response = await api.post('/webhook', {
          object: 'whatsapp_business_account',
          entry: [{
            changes: [{
              value: {
                messages: [{
                  id: `wamid.TEST_${Date.now()}`,
                  type: 'text',
                  from: inboundPhone.replace(/\D/g, ''),
                  text: { body: inboundMessage },
                  timestamp: Math.floor(Date.now() / 1000)
                }]
              }
            }]
          }]
        });
      }

      setResults((prev) =>
        prev.map((r) =>
          r.id === testId
            ? {
                ...r,
                status: 'success',
                response: response.data,
              }
            : r
        )
      );

      setInboundMessage('');
      onTest('inbound', inboundMessage);
    } catch (error) {
      let errorMessage = 'Unknown error';
      
      if (error instanceof Error) {
        // Try to get error details from axios response
        const axiosError = error as any;
        if (axiosError.response?.data?.details) {
          errorMessage = axiosError.response.data.details;
        } else if (axiosError.response?.data?.error) {
          errorMessage = axiosError.response.data.error;
        } else {
          errorMessage = error.message;
        }
      }
      
      setResults((prev) =>
        prev.map((r) =>
          r.id === testId
            ? {
                ...r,
                status: 'error',
                error: errorMessage,
              }
            : r
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSendOutbound = async () => {
    if (!outboundMessage.trim()) return;

    const testId = `test-${Date.now()}`;
    const newResult: TestResult = {
      id: testId,
      direction: 'outbound',
      status: 'pending',
      message: outboundMessage,
      timestamp: new Date().toISOString(),
    };
    
    setResults((prev) => [newResult, ...prev]);
    setLoading(true);

    try {
      let response;
      
      if (appId) {
        // Use test endpoint when app ID is provided
        const headers: Record<string, string> = {};
        if (apiKey) {
          headers['X-APP-KEY'] = apiKey;
        }
        
        response = await api.post('/api/test/outbound', {
          appId,
          mobile: outboundPhone,
          countryCode: countryCode,
          message: outboundMessage
        }, { headers });
      } else {
        // Legacy: Send via authenticated API (requires X-APP-KEY header)
        const headers: Record<string, string> = {};
        if (apiKey) {
          headers['X-APP-KEY'] = apiKey;
        }
        
        response = await api.post('/api/messages/send', {
          mobile: outboundPhone,
          countryCode: countryCode,
          message: outboundMessage,
          type: 'text'
        }, { headers });
      }

      setResults((prev) =>
        prev.map((r) =>
          r.id === testId
            ? {
                ...r,
                status: 'success',
                response: response.data,
              }
            : r
        )
      );

      setOutboundMessage('');
      onTest('outbound', outboundMessage);
    } catch (error) {
      let errorMessage = 'Unknown error';
      
      if (error instanceof Error) {
        // Try to get error details from axios response
        const axiosError = error as any;
        if (axiosError.response?.data?.details) {
          errorMessage = axiosError.response.data.details;
        } else if (axiosError.response?.data?.error) {
          errorMessage = axiosError.response.data.error;
        } else {
          errorMessage = error.message;
        }
      }
      
      setResults((prev) =>
        prev.map((r) =>
          r.id === testId
            ? {
                ...r,
                status: 'error',
                error: errorMessage,
              }
            : r
        )
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-screen overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold flex items-center gap-2 flex-1">
            <span>📨</span> Message Tester & Debugger
            {appKeyword && (
              <span className="text-sm font-normal bg-blue-800 px-2 py-1 rounded ml-2">
                App: {appKeyword}
              </span>
            )}
          </h2>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 text-2xl"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* API Key Configuration Section */}
          <div className="border rounded-lg bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <button
              onClick={() => setShowApiKeySection(!showApiKeySection)}
              className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-purple-200 transition-colors"
            >
              <span className="font-semibold text-gray-900 flex items-center gap-2">
                <span>🔑</span> API Key Configuration
                <span className="text-xs bg-purple-200 text-purple-900 px-2 py-1 rounded font-normal">
                  {apiKey ? 'Configured' : 'Optional'}
                </span>
              </span>
              <span className="text-lg">{showApiKeySection ? '▼' : '▶'}</span>
            </button>
            
            {showApiKeySection && (
              <div className="p-4 border-t border-purple-200 bg-white">
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      App API Key (X-APP-KEY)
                    </label>
                    <input
                      type="password"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder="Enter API key to test with specific app credentials"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                    <p className="text-xs text-gray-600 mt-2">
                      💡 Tip: Get your API key from the app settings. Use this to test messages with specific app credentials.
                    </p>
                  </div>

                  <div className="bg-purple-50 p-3 rounded text-sm text-gray-700 border border-purple-200">
                    <p className="font-semibold mb-2">📖 How to use API Keys:</p>
                    <ul className="space-y-1 text-xs">
                      <li>• <strong>For Testing:</strong> Enter your app's API key to test sending/receiving with that app's credentials</li>
                      <li>• <strong>For Integration:</strong> Other apps can send messages to your app by including X-APP-KEY header</li>
                      <li>• <strong>Examples:</strong> header 'X-APP-KEY: your_api_key_here'</li>
                      <li>• <strong>Share Key:</strong> Copy your API key to share with other apps for integration</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Inbound Message Section */}
          <div className="border rounded-lg p-4 bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <span>📩</span> Test Inbound Message
              <span className="text-xs bg-blue-200 text-blue-900 px-2 py-1 rounded font-normal">
                Webhook Simulation
              </span>
            </h3>

            <div className="space-y-3 bg-white p-4 rounded-lg">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Sender Phone Number
                </label>
                <input
                  type="tel"
                  value={inboundPhone}
                  onChange={(e) => setInboundPhone(e.target.value)}
                  placeholder="+1234567890"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Message Content
                </label>
                <textarea
                  value={inboundMessage}
                  onChange={(e) => setInboundMessage(e.target.value)}
                  placeholder="Type a test message..."
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleSendInbound}
                  disabled={loading || !inboundMessage.trim()}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all"
                >
                  {loading ? '⏳ Sending...' : '📨 Send Inbound'}
                </button>
              </div>

              <div className="p-3 bg-blue-100 border border-blue-300 rounded text-xs text-blue-900">
                <strong>How it works:</strong> This simulates a real WhatsApp message coming from a customer to test inbound routing and webhook processing.
              </div>
            </div>
          </div>

          {/* Outbound Message Section */}
          <div className="border rounded-lg p-4 bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <span>📤</span> Test Outbound Message
              <span className="text-xs bg-green-200 text-green-900 px-2 py-1 rounded font-normal">
                Send Test
              </span>
            </h3>

            <div className="space-y-3 bg-white p-4 rounded-lg">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Country Code
                  </label>
                  <input
                    type="text"
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    placeholder="+1"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Recipient Phone Number
                  </label>
                  <input
                    type="tel"
                    value={outboundPhone}
                    onChange={(e) => setOutboundPhone(e.target.value)}
                    placeholder="1234567890"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Message Content
                </label>
                <textarea
                  value={outboundMessage}
                  onChange={(e) => setOutboundMessage(e.target.value)}
                  placeholder="Type a test message to send..."
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleSendOutbound}
                  disabled={loading || !outboundMessage.trim()}
                  className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all"
                >
                  {loading ? '⏳ Sending...' : '📤 Send Outbound'}
                </button>
              </div>

              <div className="p-3 bg-green-100 border border-green-300 rounded text-xs text-green-900">
                <strong>How it works:</strong> This sends an actual message via WhatsApp API to the specified phone number. Ensure the number is properly formatted.
              </div>
            </div>
          </div>

          {/* Results Section */}
          {results.length > 0 && (
            <div className="border rounded-lg p-4 bg-gray-50">
              <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <span>📋</span> Test Results ({results.length})
              </h4>

              <div className="space-y-3 max-h-80 overflow-y-auto">
                {results.map((result) => (
                  <div
                    key={result.id}
                    className={`border rounded-lg p-3 ${
                      result.status === 'success'
                        ? 'bg-green-50 border-green-300'
                        : result.status === 'error'
                        ? 'bg-red-50 border-red-300'
                        : 'bg-gray-100 border-gray-300'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span>
                          {result.status === 'success'
                            ? '✅'
                            : result.status === 'error'
                            ? '❌'
                            : '⏳'}
                        </span>
                        <span className="font-semibold text-sm">
                          {result.direction === 'inbound' ? '📩 Inbound' : '📤 Outbound'} -{' '}
                          {result.status.toUpperCase()}
                        </span>
                      </div>
                      <span className="text-xs text-gray-500">
                        {new Date(result.timestamp).toLocaleTimeString()}
                      </span>
                    </div>

                    <p className="text-sm text-gray-700 mb-2">{result.message}</p>

                    {result.error && (
                      <div className="bg-red-100 border border-red-300 rounded p-2 text-xs text-red-800 font-mono">
                        Error: {result.error}
                      </div>
                    )}

                    {result.response && (
                      <details className="text-xs text-gray-600">
                        <summary className="cursor-pointer font-semibold hover:text-gray-900">
                          View Response
                        </summary>
                        <pre className="mt-2 p-2 bg-gray-800 text-gray-100 rounded overflow-x-auto text-xs">
                          {JSON.stringify(result.response, null, 2)}
                        </pre>
                      </details>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* API Info */}
          <div className="border-l-4 border-purple-500 bg-purple-50 p-4 rounded">
            <h4 className="font-semibold text-purple-900 mb-2">📚 API Reference</h4>
            <div className="space-y-1 text-xs text-purple-800 font-mono">
              <p>📩 Inbound: POST /webhook</p>
              <p>📤 Outbound: POST /api/messages/send</p>
              <p>📊 Status: GET /api/messages/logs</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t bg-gray-50 px-6 py-3 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
