import { useState } from 'react';

interface MessageTesterProps {
  onTest: (direction: 'inbound' | 'outbound', message: string) => void;
  onClose: () => void;
}

export default function MessageTester({ onTest, onClose }: MessageTesterProps) {
  const [inboundMessage, setInboundMessage] = useState('');
  const [outboundMessage, setOutboundMessage] = useState('');
  const [inboundPhone, setInboundPhone] = useState('+1234567890');
  const [outboundPhone, setOutboundPhone] = useState('+1234567890');

  const handleSendInbound = () => {
    if (inboundMessage.trim()) {
      onTest('inbound', inboundMessage);
      setInboundMessage('');
    }
  };

  const handleSendOutbound = () => {
    if (outboundMessage.trim()) {
      onTest('outbound', outboundMessage);
      setOutboundMessage('');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-screen overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-blue-600 text-white px-6 py-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">📨 Message Tester</h2>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 text-2xl"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Inbound Message Section */}
          <div className="border rounded-lg p-4 bg-gray-50">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <span>📩 Test Inbound Message</span>
              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                Webhook Simulation
              </span>
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Sender Phone Number
                </label>
                <input
                  type="text"
                  value={inboundPhone}
                  onChange={(e) => setInboundPhone(e.target.value)}
                  placeholder="+1234567890"
                  className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:border-blue-500"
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
                  className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:border-blue-500 resize-none"
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleSendInbound}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
                >
                  Send Inbound Message
                </button>
              </div>

              <div className="p-3 bg-blue-100 border border-blue-200 rounded text-xs text-blue-800">
                <strong>Note:</strong> This simulates a webhook payload from WhatsApp API as if a customer sent a message.
              </div>
            </div>
          </div>

          {/* Outbound Message Section */}
          <div className="border rounded-lg p-4 bg-gray-50">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <span>📤 Test Outbound Message</span>
              <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                Send Test
              </span>
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Recipient Phone Number
                </label>
                <input
                  type="text"
                  value={outboundPhone}
                  onChange={(e) => setOutboundPhone(e.target.value)}
                  placeholder="+1234567890"
                  className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:border-green-500"
                />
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
                  className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:border-green-500 resize-none"
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleSendOutbound}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
                >
                  Send Outbound Message
                </button>
              </div>

              <div className="p-3 bg-green-100 border border-green-200 rounded text-xs text-green-800">
                <strong>Note:</strong> This sends an actual message via WhatsApp API to the recipient.
              </div>
            </div>
          </div>

          {/* API Endpoint Info */}
          <div className="border-l-4 border-purple-500 bg-purple-50 p-4 rounded">
            <h4 className="font-semibold text-purple-900 mb-2">API Endpoints</h4>
            <div className="space-y-1 text-xs text-purple-800 font-mono">
              <p>📩 Inbound: POST /api/webhook/inbound</p>
              <p>📤 Outbound: POST /api/messages/send</p>
              <p>📊 Status: GET /api/messages/logs</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t bg-gray-50 px-6 py-3 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
