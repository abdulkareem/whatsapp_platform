import { useEffect, useState } from 'react';
import { api } from '../services/api';
import type { MessageLog } from '../types/shared';
import MessageList from '../components/MessageList';
import ChatWorkspace from '../components/ChatWorkspace';
import CRMSidebar from '../components/CRMSidebar';
import WebhookConsole from '../components/WebhookConsole';
import MessageTester from '../components/MessageTester';

interface Contact {
  id: string;
  name: string;
  phone: string;
  email: string;
  company: string;
  tags: string[];
  automation: string[];
  notes: string;
  avatar: string;
}

interface Message {
  id: string;
  sender: string;
  senderName: string;
  content: string;
  timestamp: string;
  direction: 'inbound' | 'outbound';
  status: 'sent' | 'delivered' | 'read' | 'pending';
  avatar: string;
}

export default function DashboardPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [logs, setLogs] = useState<MessageLog[]>([]);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [showTester, setShowTester] = useState(false);

  useEffect(() => {
    // Fetch message logs
    api.get('/api/messages/logs').then((res) => {
      const logsData = res.data as MessageLog[];
      // Transform logs into message format
      const messagesData: Message[] = logsData.map((log) => ({
        id: `${log.id}`,
        sender: log.mobile,
        senderName: `Contact ${log.mobile.slice(-4)}`,
        content: log.message,
        timestamp: log.createdAt,
        direction: log.direction as 'inbound' | 'outbound',
        status: (log.status as 'sent' | 'delivered' | 'read' | 'pending') || 'sent',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + log.mobile
      }));
      setMessages(messagesData);
      setLogs(logsData);

      // Set first contact as selected
      if (messagesData.length > 0) {
        setSelectedContact({
          id: `${messagesData[0].sender}`,
          name: messagesData[0].senderName,
          phone: messagesData[0].sender,
          email: `${messagesData[0].sender}@example.com`,
          company: 'Innovate LLC',
          tags: ['VIP', 'New Client'],
          automation: ['Follow-up Seq A (Active)'],
          notes: 'High priority client, recently onboarded.',
          avatar: messagesData[0].avatar
        });
      }
    });
  }, []);

  const handleSendMessage = (content: string) => {
    if (!selectedContact) return;

    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      sender: 'admin',
      senderName: 'You',
      content,
      timestamp: new Date().toISOString(),
      direction: 'outbound',
      status: 'sent',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin'
    };

    setMessages([...messages, newMessage]);
  };

  const handleTestMessage = (direction: 'inbound' | 'outbound', message: string) => {
    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      sender: direction === 'inbound' ? '+1234567890' : 'admin',
      senderName: direction === 'inbound' ? 'Test Sender' : 'You',
      content: message,
      timestamp: new Date().toISOString(),
      direction,
      status: 'sent',
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${direction}`
    };

    setMessages([...messages, newMessage]);
  };

  return (
    <div className="flex h-screen bg-white">
      {/* Messages List */}
      <MessageList
        messages={messages}
        selectedContactId={selectedContact?.id}
        onSelectContact={(message) => {
          setSelectedContact({
            id: message.sender,
            name: message.senderName,
            phone: message.sender,
            email: `${message.sender}@example.com`,
            company: 'Innovate LLC',
            tags: ['VIP'],
            automation: [],
            notes: 'Contact from message list',
            avatar: message.avatar
          });
        }}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="border-b bg-white px-6 py-4 flex items-center justify-between">
          <div>
            <div className="text-sm text-gray-600">Dashboard / Inbox / {selectedContact?.name || 'Chat'}</div>
            <div className="text-lg font-semibold mt-1">Active Chat Workspace</div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-medium">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              API Connected • 99.9% Health
            </div>
            <button className="text-gray-500 hover:text-gray-700">ℹ️</button>
          </div>
        </div>

        {/* Chat Content Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Chat Workspace */}
          <ChatWorkspace
            selectedContact={selectedContact}
            messages={messages.filter((m) =>
              selectedContact ? m.sender === selectedContact.phone || m.sender === 'admin' : true
            )}
            onSendMessage={handleSendMessage}
          />

          {/* CRM Sidebar */}
          <CRMSidebar contact={selectedContact} />
        </div>

        {/* Footer - Webhook Console */}
        <div className="border-t bg-gray-900 text-white max-h-32 overflow-y-auto">
          <div className="px-4 py-2 flex items-center justify-between bg-gray-800 border-b">
            <span className="text-sm font-semibold">📊 JSON Webhook Log Console</span>
            <button
              onClick={() => setShowTester(!showTester)}
              className="text-xs bg-blue-600 hover:bg-blue-700 px-2 py-1 rounded"
            >
              {showTester ? 'Hide Tester' : 'Show Tester'}
            </button>
          </div>
          <WebhookConsole logs={logs.slice(-5)} />
        </div>
      </div>

      {/* Message Tester Modal */}
      {showTester && (
        <MessageTester
          onTest={handleTestMessage}
          onClose={() => setShowTester(false)}
        />
      )}
    </div>
  );
}
