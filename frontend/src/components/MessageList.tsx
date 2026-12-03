import { useState } from 'react';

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

interface MessageListProps {
  messages: Message[];
  selectedContactId?: string;
  onSelectContact: (message: Message) => void;
}

export default function MessageList({
  messages,
  selectedContactId,
  onSelectContact
}: MessageListProps) {
  const [searchQuery, setSearchQuery] = useState('');

  // Group messages by sender and get the latest one
  const uniqueContacts = Array.from(
    new Map(messages.map((m) => [m.sender, m])).values()
  ).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const filteredContacts = uniqueContacts.filter((m) =>
    m.senderName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getUnreadCount = (contact: Message) => {
    const contactMessages = messages.filter((m) => m.sender === contact.sender);
    return contactMessages.filter((m) => m.status !== 'read').length;
  };

  return (
    <div className="w-80 border-r bg-white flex flex-col">
      {/* Header */}
      <div className="border-b p-4">
        <h2 className="font-semibold text-lg mb-3">Messages</h2>
        <input
          type="text"
          placeholder="Search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:border-blue-500"
        />
      </div>

      {/* Contacts List */}
      <div className="flex-1 overflow-y-auto">
        {filteredContacts.length === 0 ? (
          <div className="p-4 text-center text-gray-500 text-sm">No messages yet</div>
        ) : (
          filteredContacts.map((contact) => {
            const unreadCount = getUnreadCount(contact);
            const isSelected = selectedContactId === contact.sender;
            const truncatedMessage = contact.content.substring(0, 40) + 
              (contact.content.length > 40 ? '...' : '');

            return (
              <button
                key={contact.sender}
                onClick={() => onSelectContact(contact)}
                className={`w-full text-left border-b px-4 py-3 hover:bg-gray-50 transition-colors ${
                  isSelected ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <img
                    src={contact.avatar}
                    alt={contact.senderName}
                    className="w-10 h-10 rounded-full"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-gray-900">
                        {contact.senderName}
                      </span>
                      <span className="text-xs text-gray-500">
                        {new Date(contact.timestamp).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-xs text-gray-600 truncate">
                        {contact.direction === 'inbound' ? '📩' : '📤'} {truncatedMessage}
                      </span>
                      {unreadCount > 0 && (
                        <span className="ml-2 bg-blue-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0">
                          {unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
