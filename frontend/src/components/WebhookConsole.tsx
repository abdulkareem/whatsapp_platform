import type { MessageLog } from '../types/shared';

interface WebhookConsoleProps {
  logs: MessageLog[];
}

export default function WebhookConsole({ logs }: WebhookConsoleProps) {
  return (
    <div className="p-3 font-mono text-xs space-y-1 max-h-32 overflow-y-auto">
      {logs.length === 0 ? (
        <div className="text-gray-400">No webhook logs available</div>
      ) : (
        logs.map((log) => (
          <div key={log.id} className="text-gray-300 flex gap-2">
            <span className="text-gray-500 flex-shrink-0">
              {new Date(log.createdAt).toLocaleTimeString()}
            </span>
            <span className="text-blue-400">{log.app}:</span>
            <span className="text-green-400">
              '/JSON webhook Log/Console'
            </span>
            <span className={log.direction === 'inbound' ? 'text-yellow-400' : 'text-cyan-400'}>
              {log.direction === 'inbound' ? '[Inbound]' : '[Outbound]'}
            </span>
            <span className={log.status === 'sent' ? 'text-green-400' : 'text-orange-400'}>
              {log.status}
            </span>
            {log.providerMessageId && (
              <span className="text-gray-400">| {log.providerMessageId.substring(0, 20)}...</span>
            )}
          </div>
        ))
      )}
    </div>
  );
}
