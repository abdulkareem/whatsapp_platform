import { useState } from 'react';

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

interface ChatWorkspaceProps {
  selectedContact: Contact | null;
  messages: Message[];
  onSendMessage: (content: string) => void;
}

export default function ChatWorkspace({
  selectedContact,
  messages,
  onSendMessage
}: ChatWorkspaceProps) {
  const [inputValue, setInputValue] = useState('');

  const handleSend = () => {
    if (inputValue.trim()) {
      onSendMessage(inputValue);
      setInputValue('');
    }
  };

  if (!selectedContact) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-500">
        Select a contact to start chatting
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      {/* Chat Header */}
      <div className="border-b bg-white px-6 py-4 flex items-center gap-4">
        <img
          src={selectedContact.avatar}
          alt={selectedContact.name}
          className="w-10 h-10 rounded-full"
        />
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900">{selectedContact.name}</h3>
          <p className="text-xs text-gray-500">Online</p>
        </div>
        <div className="flex gap-3">
          <button className="text-gray-500 hover:text-gray-700 text-lg">🔍</button>
          <button className="text-gray-500 hover:text-gray-700 text-lg">📞</button>
          <button className="text-gray-500 hover:text-gray-700 text-lg">⋮</button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto bg-gray-50 px-6 py-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500">
            <div className="text-center">
              <p className="text-lg mb-2">Start a conversation</p>
              <p className="text-sm">Send your first message to this contact</p>
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.direction === 'outbound' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.direction === 'inbound' && (
                <img
                  src={msg.avatar}
                  alt={msg.senderName}
                  className="w-8 h-8 rounded-full flex-shrink-0"
                />
              )}
              <div
                className={`flex flex-col ${msg.direction === 'outbound' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-xs px-4 py-2 rounded-lg ${
                    msg.direction === 'outbound'
                      ? 'bg-blue-500 text-white rounded-br-none'
                      : 'bg-white border border-gray-200 text-gray-900 rounded-bl-none'
                  }`}
                >
                  <p className="text-sm">{msg.content}</p>
                </div>
                <span className="text-xs text-gray-500 mt-1">
                  {new Date(msg.timestamp).toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
                {msg.direction === 'outbound' && (
                  <span className="text-xs text-gray-500 mt-0.5">
                    {msg.status === 'delivered' && '✓✓'} 
                    {msg.status === 'read' && '✓✓'} 
                    {msg.status === 'sent' && '✓'} 
                    {msg.status === 'pending' && '⏱'}
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Input Area */}
      <div className="border-t bg-white p-4">
        <div className="flex gap-3 items-end">
          <button className="text-gray-500 hover:text-gray-700 text-xl flex-shrink-0">
            📎
          </button>
          <input
            type="text"
            placeholder="Rich text reply box"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            className="flex-1 px-3 py-2 border rounded-lg text-sm focus:outline-none focus:border-blue-500"
          />
          <button
            onClick={() => {
              setInputValue(setInputValue + '😊');
            }}
            className="text-gray-500 hover:text-gray-700 text-xl flex-shrink-0"
          >
            😊
          </button>
          <button
            onClick={handleSend}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex-shrink-0"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
