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

interface CRMSidebarProps {
  contact: Contact | null;
}

export default function CRMSidebar({ contact }: CRMSidebarProps) {
  if (!contact) {
    return (
      <div className="w-64 border-l bg-gray-50 flex items-center justify-center text-gray-500">
        Select a contact to view details
      </div>
    );
  }

  return (
    <div className="w-64 border-l bg-gray-50 overflow-y-auto">
      {/* Contact Header */}
      <div className="p-4 border-b bg-white">
        <h3 className="font-semibold text-gray-900 text-sm mb-3">CRM Contact Sidebar</h3>
        <div className="text-center">
          <img
            src={contact.avatar}
            alt={contact.name}
            className="w-16 h-16 rounded-full mx-auto mb-3"
          />
          <h4 className="font-semibold text-gray-900">{contact.name}</h4>
          <p className="text-xs text-gray-500 mt-1">+1 (555) 123-4567</p>
        </div>
      </div>

      {/* Contact Details */}
      <div className="p-4 space-y-4">
        {/* Email */}
        <div>
          <label className="text-xs font-semibold text-gray-700 uppercase tracking-wider">
            Email
          </label>
          <p className="text-sm text-gray-900 mt-1">{contact.email}</p>
        </div>

        {/* Company */}
        <div>
          <label className="text-xs font-semibold text-gray-700 uppercase tracking-wider">
            Company
          </label>
          <p className="text-sm text-gray-900 mt-1">{contact.company}</p>
        </div>

        {/* Tags */}
        <div>
          <label className="text-xs font-semibold text-gray-700 uppercase tracking-wider">
            Tags
          </label>
          <div className="flex flex-wrap gap-2 mt-2">
            {contact.tags.map((tag) => (
              <span
                key={tag}
                className={`text-xs px-2 py-1 rounded-full font-medium ${
                  tag === 'VIP'
                    ? 'bg-yellow-100 text-yellow-800'
                    : tag === 'New Client'
                      ? 'bg-blue-100 text-blue-800'
                      : tag === 'E-commerce'
                        ? 'bg-purple-100 text-purple-800'
                        : 'bg-gray-200 text-gray-800'
                }`}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Automation */}
        {contact.automation.length > 0 && (
          <div>
            <label className="text-xs font-semibold text-gray-700 uppercase tracking-wider">
              Automation
            </label>
            <div className="space-y-1 mt-2">
              {contact.automation.map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2 text-xs text-gray-900 p-2 bg-white rounded border"
                >
                  <input type="checkbox" defaultChecked className="w-3 h-3" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
            <div className="mt-2 text-xs text-gray-600 p-2 bg-white rounded border">
              <input type="checkbox" className="w-3 h-3 mr-1" />
              <span>Abandoned Cart</span>
            </div>
          </div>
        )}

        {/* Notes */}
        <div>
          <label className="text-xs font-semibold text-gray-700 uppercase tracking-wider">
            Notes
          </label>
          <p className="text-sm text-gray-700 mt-1 p-2 bg-white rounded border">
            {contact.notes}
          </p>
        </div>
      </div>
    </div>
  );
}
