import { FormEvent, useEffect, useMemo, useState } from 'react';
import { AxiosError } from 'axios';
import { api } from '../services/api';
import { auth } from '../services/auth';
import MessageTester from '../components/MessageTester';
import AppConnectionDetails from '../components/AppConnectionDetails';
import type { AppRecord } from '../types/shared';

interface AppFormState {
  name: string;
  keyword: string;
  endpoint: string;
  rateLimitRpm: string;
  sessionEnabled: boolean;
  sessionTimeoutMinutes: string;
  keywordRequired: boolean;
  defaultApp: boolean;
  fallbackMessage: string;
}

interface AppRoutingDraft {
  sessionEnabled: boolean;
  sessionTimeoutMinutes: string;
  keywordRequired: boolean;
  defaultApp: boolean;
  rateLimitRpm: string;
  fallbackMessage: string;
}

const initialForm: AppFormState = {
  name: '',
  keyword: '',
  endpoint: '',
  rateLimitRpm: '100',
  sessionEnabled: true,
  sessionTimeoutMinutes: '15',
  keywordRequired: true,
  defaultApp: false,
  fallbackMessage: ''
};

const keywordPattern = /^[A-Z0-9_]+$/;
const positiveIntegerPattern = /^\d+$/;

const toRoutingDraft = (app: AppRecord): AppRoutingDraft => ({
  sessionEnabled: app.sessionEnabled,
  sessionTimeoutMinutes: String(app.sessionTimeoutMinutes),
  keywordRequired: app.keywordRequired,
  defaultApp: app.defaultApp,
  rateLimitRpm: String(app.rateLimitRpm),
  fallbackMessage: app.fallbackMessage ?? ''
});

const parsePositiveInteger = (value: string) => {
  const trimmedValue = value.trim();
  if (!positiveIntegerPattern.test(trimmedValue)) return null;
  const parsedValue = Number(trimmedValue);
  return Number.isInteger(parsedValue) && parsedValue > 0 ? parsedValue : null;
};

export default function AppManagementPage() {
  const [apps, setApps] = useState<AppRecord[]>([]);
  const [routingDrafts, setRoutingDrafts] = useState<Record<number, AppRoutingDraft>>({});
  const [form, setForm] = useState<AppFormState>(initialForm);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedApiKeyId, setCopiedApiKeyId] = useState<number | null>(null);
  const [busyAppId, setBusyAppId] = useState<number | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [expandedAppId, setExpandedAppId] = useState<number | null>(null);
  const [testerAppId, setTesterAppId] = useState<number | null>(null);
  const [testerAppKeyword, setTesterAppKeyword] = useState<string | null>(null);
  const [testerAppApiKey, setTesterAppApiKey] = useState<string | null>(null);
  const [showConnectionDetails, setShowConnectionDetails] = useState<number | null>(null);
  const [editingWebhookId, setEditingWebhookId] = useState<number | null>(null);
  const [webhookDrafts, setWebhookDrafts] = useState<Record<number, string>>({});
  const [editingKeywordId, setEditingKeywordId] = useState<number | null>(null);
  const [keywordDrafts, setKeywordDrafts] = useState<Record<number, string>>({});

  const gatewayBaseUrl = window.location.origin;
  const webhookBaseUrl = window.location.origin;

  const loadApps = async () => {
    const response = await api.get('/api/apps');
    const loadedApps = response.data as AppRecord[];
    setApps(loadedApps);
    setRoutingDrafts((current) => {
      const nextDrafts: Record<number, AppRoutingDraft> = {};
      for (const app of loadedApps) {
        nextDrafts[app.id] = current[app.id] ?? toRoutingDraft(app);
      }
      return nextDrafts;
    });
  };

  useEffect(() => {
    void loadApps();
  }, []);

  const canSubmit = useMemo(() => {
    const trimmedName = form.name.trim();
    const trimmedKeyword = form.keyword.trim();
    const trimmedEndpoint = form.endpoint.trim();
    const normalizedRateLimit = Number(form.rateLimitRpm);
    const sessionTimeout = Number(form.sessionTimeoutMinutes);

    return (
      Boolean(trimmedName) &&
      Boolean(trimmedEndpoint) &&
      keywordPattern.test(trimmedKeyword) &&
      Number.isInteger(normalizedRateLimit) &&
      normalizedRateLimit > 0 &&
      Number.isInteger(sessionTimeout) &&
      sessionTimeout > 0
    );
  }, [form]);

  const createApp = async (event: FormEvent) => {
    event.preventDefault();
    setStatus(null);
    setError(null);

    try {
      const token = auth.getToken();
      await api.post(
        '/api/apps',
        {
          name: form.name.trim(),
          keyword: form.keyword.trim().toUpperCase(),
          endpoint: form.endpoint.trim(),
          rateLimitRpm: Number(form.rateLimitRpm),
          sessionEnabled: form.sessionEnabled,
          sessionTimeoutMinutes: Number(form.sessionTimeoutMinutes),
          keywordRequired: form.keywordRequired,
          defaultApp: form.defaultApp,
          fallbackMessage: form.fallbackMessage.trim() || null
        },
        { headers: { 'X-ADMIN-TOKEN': token ?? '' } }
      );

      setStatus('✅ External app connected successfully!');
      setForm(initialForm);
      setShowCreateForm(false);
      await loadApps();
    } catch (error) {
      if (error instanceof AxiosError) {
        const statusCode = error.response?.status;
        const backendError = error.response?.data?.error;
        if (statusCode === 401 || statusCode === 403) {
          auth.clearToken();
          setError('Admin session expired. Please login again.');
          return;
        }
        if (backendError) {
          setError(`Failed to connect app: ${backendError}`);
          return;
        }
      }
      setError('Failed to connect app. Verify endpoint URL and admin session.');
    }
  };

  const updateRoutingConfig = async (app: AppRecord) => {
    setStatus(null);
    setError(null);

    const draft = routingDrafts[app.id] ?? toRoutingDraft(app);
    const sessionTimeoutMinutes = parsePositiveInteger(draft.sessionTimeoutMinutes);
    const rateLimitRpm = parsePositiveInteger(draft.rateLimitRpm);

    if (!sessionTimeoutMinutes || !rateLimitRpm) {
      setError('Session timeout and rate limit must be valid numbers greater than 0.');
      return;
    }

    try {
      const token = auth.getToken();
      await api.patch(
        `/api/apps/${app.id}/config`,
        {
          rateLimitRpm,
          sessionEnabled: draft.sessionEnabled,
          sessionTimeoutMinutes,
          keywordRequired: draft.keywordRequired,
          defaultApp: draft.defaultApp,
          fallbackMessage: draft.fallbackMessage.trim() || null
        },
        { headers: { 'X-ADMIN-TOKEN': token ?? '' } }
      );

      setStatus(`✅ Routing config updated for ${app.name}.`);
      await loadApps();
    } catch (error) {
      if (error instanceof AxiosError) {
        const statusCode = error.response?.status;
        if (statusCode === 401 || statusCode === 403) {
          auth.clearToken();
          setError('Admin session expired.');
          return;
        }
      }
      setError(`Failed to update routing for ${app.name}.`);
    }
  };

  const copyApiKey = async (id: number, apiKey: string) => {
    try {
      await navigator.clipboard.writeText(apiKey);
      setCopiedApiKeyId(id);
      setTimeout(() => setCopiedApiKeyId(null), 1500);
    } catch {
      setError('Unable to copy API key.');
    }
  };

  const toggleAppStatus = async (app: AppRecord, isActive: boolean) => {
    setStatus(null);
    setError(null);
    setBusyAppId(app.id);

    try {
      const token = auth.getToken();
      await api.patch(
        `/api/apps/${app.id}/status`,
        { isActive },
        { headers: { 'X-ADMIN-TOKEN': token ?? '' } }
      );

      setStatus(`✅ ${app.name} is now ${isActive ? 'active' : 'inactive'}.`);
      await loadApps();
    } catch {
      setError(`Failed to update status for ${app.name}.`);
    } finally {
      setBusyAppId(null);
    }
  };

  const deleteApp = async (app: AppRecord) => {
    const confirmed = window.confirm(`Delete app "${app.name}" and revoke its API key?`);
    if (!confirmed) return;

    setStatus(null);
    setError(null);
    setBusyAppId(app.id);

    try {
      const token = auth.getToken();
      await api.delete(`/api/apps/${app.id}`, {
        headers: { 'X-ADMIN-TOKEN': token ?? '' }
      });

      setStatus(`✅ ${app.name} deleted successfully.`);
      await loadApps();
    } catch {
      setError(`Failed to delete ${app.name}.`);
    } finally {
      setBusyAppId(null);
    }
  };

  const rotateApiKey = async (app: AppRecord) => {
    const confirmed = window.confirm(`Generate a new API key for "${app.name}"?`);
    if (!confirmed) return;

    setStatus(null);
    setError(null);
    setBusyAppId(app.id);

    try {
      const token = auth.getToken();
      await api.post(
        `/api/apps/${app.id}/rotate-key`,
        {},
        { headers: { 'X-ADMIN-TOKEN': token ?? '' } }
      );

      setStatus(`✅ New API key generated for ${app.name}.`);
      await loadApps();
    } catch {
      setError(`Failed to rotate API key for ${app.name}.`);
    } finally {
      setBusyAppId(null);
    }
  };

  const updateRoutingDraft = (id: number, updates: Partial<AppRoutingDraft>) => {
    const sourceApp = apps.find((app) => app.id === id);
    if (!sourceApp) return;

    setRoutingDrafts((current) => ({
      ...current,
      [id]: {
        ...(current[id] ?? toRoutingDraft(sourceApp)),
        ...updates
      }
    }));
  };

  const updateWebhookEndpoint = async (app: AppRecord, newEndpoint: string) => {
    setStatus(null);
    setError(null);

    const trimmedEndpoint = newEndpoint.trim();
    if (!trimmedEndpoint) {
      setError('Webhook endpoint cannot be empty.');
      return;
    }

    setBusyAppId(app.id);

    try {
      const token = auth.getToken();
      await api.patch(
        `/api/apps/${app.id}/config`,
        { endpoint: trimmedEndpoint },
        { headers: { 'X-ADMIN-TOKEN': token ?? '' } }
      );

      setStatus(`✅ Webhook endpoint updated for ${app.name}.`);
      setEditingWebhookId(null);
      setWebhookDrafts((current) => {
        const updated = { ...current };
        delete updated[app.id];
        return updated;
      });
      await loadApps();
    } catch (error) {
      if (error instanceof AxiosError) {
        const statusCode = error.response?.status;
        if (statusCode === 401 || statusCode === 403) {
          auth.clearToken();
          setError('Admin session expired.');
          return;
        }
        const backendError = error.response?.data?.error;
        if (backendError) {
          setError(backendError);
          setBusyAppId(null);
          return;
        }
      }
      setError(`Failed to update webhook endpoint for ${app.name}.`);
    } finally {
      setBusyAppId(null);
    }
  };

  const updateKeyword = async (app: AppRecord, newKeyword: string) => {
    setStatus(null);
    setError(null);

    const trimmedKeyword = newKeyword.trim().toUpperCase();
    if (!trimmedKeyword) {
      setError('Keyword cannot be empty.');
      return;
    }

    if (!keywordPattern.test(trimmedKeyword)) {
      setError('Keyword must only contain uppercase letters, numbers, and underscores.');
      return;
    }

    if (trimmedKeyword === app.keyword) {
      setError('New keyword must be different from the current keyword.');
      return;
    }

    setBusyAppId(app.id);

    try {
      const token = auth.getToken();
      await api.patch(
        `/api/apps/${app.id}/config`,
        { keyword: trimmedKeyword },
        { headers: { 'X-ADMIN-TOKEN': token ?? '' } }
      );

      setStatus(`✅ Keyword updated for ${app.name}.`);
      setEditingKeywordId(null);
      setKeywordDrafts((current) => {
        const updated = { ...current };
        delete updated[app.id];
        return updated;
      });
      await loadApps();
    } catch (error) {
      if (error instanceof AxiosError) {
        const statusCode = error.response?.status;
        if (statusCode === 401 || statusCode === 403) {
          auth.clearToken();
          setError('Admin session expired.');
          return;
        }
        const backendError = error.response?.data?.error;
        if (backendError) {
          setError(backendError);
          setBusyAppId(null);
          return;
        }
      }
      setError(`Failed to update keyword for ${app.name}.`);
    } finally {
      setBusyAppId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">🚀 App Management</h1>
          <p className="text-slate-600">Connect and configure external apps, manage routing logic, and control API access</p>
        </div>

        {/* Status Messages */}
        {status && (
          <div className="mb-6 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-emerald-800">
            {status}
          </div>
        )}
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800 flex items-center gap-2">
            <span>⚠️</span>
            {error}
          </div>
        )}

        {/* Create App Form Card */}
        {!showCreateForm ? (
          <div className="mb-8">
            <button
              onClick={() => setShowCreateForm(true)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-lg transition-all"
            >
              <span>➕</span> Connect New App
            </button>
          </div>
        ) : (
          <div className="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-900">Connect External App</h2>
              <button
                onClick={() => setShowCreateForm(false)}
                className="text-slate-500 hover:text-slate-700 text-2xl"
              >
                ✕
              </button>
            </div>

            <form onSubmit={createApp} className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                {/* App Name */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">App Name</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g., Orders Service"
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                {/* Keyword */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    🔑 Keyword (Message Routing Trigger) <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    maxLength={24}
                    pattern="[A-Z0-9_]+"
                    value={form.keyword}
                    onChange={(e) => setForm({ ...form, keyword: e.target.value.toUpperCase().replace(/\s+/g, '') })}
                    placeholder="e.g., ORDER, INVOICE, HELP, SUPPORT"
                    className="w-full px-4 py-2 border-2 border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase font-semibold text-lg"
                    required
                  />
                  <div className="mt-3 p-3 bg-blue-50 border-l-4 border-blue-500 rounded text-sm text-slate-700">
                    <p className="font-semibold mb-2">💡 How Keywords Work:</p>
                    <ul className="space-y-1 text-xs">
                      <li>• <strong>Message Routing:</strong> When someone messages with your keyword (e.g., "ORDER"), this app receives the message</li>
                      <li>• <strong>Format:</strong> Uppercase letters, numbers, and underscores only (e.g., ORDER_STATUS, INV123)</li>
                      <li>• <strong>Example:</strong> User sends "ORDER 12345" → Routed to app with keyword "ORDER"</li>
                      <li>• <strong>Multi-word:</strong> Use underscores for multiple words (CUSTOMER_SUPPORT)</li>
                      <li>• <strong>Unique:</strong> Each app should have a unique keyword to avoid conflicts</li>
                    </ul>
                  </div>
                </div>

                {/* Endpoint URL */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Webhook Endpoint URL</label>
                  <input
                    type="url"
                    value={form.endpoint}
                    onChange={(e) => setForm({ ...form, endpoint: e.target.value })}
                    placeholder="https://your-app.com/webhook"
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                {/* Rate Limit */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Rate Limit (req/min)</label>
                  <input
                    type="number"
                    min={1}
                    value={form.rateLimitRpm}
                    onChange={(e) => setForm({ ...form, rateLimitRpm: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                {/* Session Timeout */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Session Timeout (minutes)</label>
                  <input
                    type="number"
                    min={1}
                    value={form.sessionTimeoutMinutes}
                    onChange={(e) => setForm({ ...form, sessionTimeoutMinutes: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              {/* Routing Options */}
              <div className="border-t pt-6">
                <h3 className="text-sm font-bold text-slate-900 mb-4">Routing Configuration</h3>
                <div className="grid gap-4 md:grid-cols-2">
                  <label className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.sessionEnabled}
                      onChange={(e) => setForm({ ...form, sessionEnabled: e.target.checked })}
                      className="w-5 h-5 text-blue-600"
                    />
                    <span className="font-medium text-slate-700">Enable Session Routing</span>
                  </label>

                  <label className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.keywordRequired}
                      onChange={(e) => setForm({ ...form, keywordRequired: e.target.checked })}
                      className="w-5 h-5 text-blue-600"
                    />
                    <span className="font-medium text-slate-700">Require Keyword</span>
                  </label>

                  <label className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.defaultApp}
                      onChange={(e) => setForm({ ...form, defaultApp: e.target.checked })}
                      className="w-5 h-5 text-blue-600"
                    />
                    <span className="font-medium text-slate-700">Set as Default App</span>
                  </label>
                </div>
              </div>

              {/* Fallback Message */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Fallback Message (Optional)</label>
                <textarea
                  value={form.fallbackMessage}
                  onChange={(e) => setForm({ ...form, fallbackMessage: e.target.value })}
                  placeholder="Message sent if routing fails..."
                  rows={3}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              {/* Submit Button */}
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="flex-1 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white font-semibold rounded-lg transition-all"
                >
                  Connect App
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="px-6 py-3 border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold rounded-lg transition-all"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Apps Grid */}
        <div className="space-y-4">
          {apps.length === 0 ? (
            <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-12 text-center">
              <p className="text-slate-600 text-lg">No apps connected yet. Create one to get started!</p>
            </div>
          ) : (
            apps.map((app) => {
              const routingDraft = routingDrafts[app.id] ?? toRoutingDraft(app);
              const canSaveRouting =
                parsePositiveInteger(routingDraft.sessionTimeoutMinutes) !== null &&
                parsePositiveInteger(routingDraft.rateLimitRpm) !== null;
              const isExpanded = expandedAppId === app.id;

              return (
                <div
                  key={app.id}
                  className="rounded-xl border border-slate-200 bg-white shadow-md hover:shadow-lg transition-all overflow-hidden"
                >
                  {/* Card Header */}
                  <div
                    className="p-6 cursor-pointer hover:bg-slate-50 flex items-center justify-between"
                    onClick={() => setExpandedAppId(isExpanded ? null : app.id)}
                  >
                      <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className={`w-3 h-3 rounded-full ${app.isActive ? 'bg-green-500' : 'bg-red-500'}`}></div>
                        <h3 className="text-xl font-bold text-slate-900">{app.name}</h3>
                        {editingKeywordId === app.id ? (
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={keywordDrafts[app.id] ?? app.keyword}
                              onChange={(e) => setKeywordDrafts((current) => ({ ...current, [app.id]: e.target.value.toUpperCase() }))}
                              placeholder="KEYWORD"
                              maxLength={20}
                              className="px-3 py-1 text-xs font-mono font-semibold border border-blue-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase"
                            />
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                void updateKeyword(app, keywordDrafts[app.id] ?? app.keyword);
                              }}
                              disabled={busyAppId === app.id}
                              className="px-2 py-1 bg-green-600 hover:bg-green-700 disabled:bg-slate-400 text-white text-xs font-semibold rounded transition-all"
                            >
                              Save
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingKeywordId(null);
                                setKeywordDrafts((current) => {
                                  const updated = { ...current };
                                  delete updated[app.id];
                                  return updated;
                                });
                              }}
                              className="px-2 py-1 bg-slate-400 hover:bg-slate-500 text-white text-xs font-semibold rounded transition-all"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded-full">
                              {app.keyword}
                            </span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingKeywordId(app.id);
                                setKeywordDrafts((current) => ({ ...current, [app.id]: app.keyword }));
                              }}
                              className="px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded transition-all"
                            >
                              ✏️
                            </button>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {editingWebhookId === app.id ? (
                          <div className="flex gap-2 w-full">
                            <input
                              type="text"
                              value={webhookDrafts[app.id] ?? app.endpoint}
                              onChange={(e) => setWebhookDrafts((current) => ({ ...current, [app.id]: e.target.value }))}
                              placeholder="https://your-app.com/webhook"
                              className="flex-1 px-3 py-1 text-sm font-mono border border-blue-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                void updateWebhookEndpoint(app, webhookDrafts[app.id] ?? app.endpoint);
                              }}
                              disabled={busyAppId === app.id}
                              className="px-3 py-1 bg-green-600 hover:bg-green-700 disabled:bg-slate-400 text-white text-xs font-semibold rounded transition-all"
                            >
                              Save
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingWebhookId(null);
                                setWebhookDrafts((current) => {
                                  const updated = { ...current };
                                  delete updated[app.id];
                                  return updated;
                                });
                              }}
                              className="px-3 py-1 bg-slate-400 hover:bg-slate-500 text-white text-xs font-semibold rounded transition-all"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <>
                            <p className="text-sm text-slate-600 font-mono flex-1">{app.endpoint}</p>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingWebhookId(app.id);
                                setWebhookDrafts((current) => ({ ...current, [app.id]: app.endpoint }));
                              }}
                              className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded transition-all"
                            >
                              ✏️ Edit
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                    <span className="text-2xl text-slate-400">{isExpanded ? '▼' : '▶'}</span>
                  </div>

                  {/* Expanded Content */}
                  {isExpanded && (
                    <div className="border-t border-slate-200 p-6 space-y-6 bg-slate-50">
                      {/* Keyword Information Section */}
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                          🔑 Keyword: <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-mono">{app.keyword}</span>
                        </h4>
                        <div className="bg-white p-4 rounded-lg border border-blue-200">
                          <div className="text-sm text-slate-700 space-y-2">
                            <p><strong>How it works:</strong> When a user sends a message starting with this keyword (e.g., "{app.keyword}"), the message is automatically routed to this app's endpoint.</p>
                            <p className="text-xs text-slate-600"><strong>Example:</strong> User sends "{app.keyword} 12345" → Message forwarded to your webhook with the full message content.</p>
                            <p className="text-xs text-slate-600"><strong>Configuration:</strong> This app {app.keywordRequired ? '✓ requires' : '✗ does not require'} messages to start with the keyword.</p>
                          </div>
                        </div>
                      </div>

                      {/* API Key Section */}
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 mb-3">API Key</h4>
                        <div className="flex items-center gap-2 bg-slate-800 text-slate-100 p-3 rounded-lg font-mono text-xs">
                          <span className="flex-1 truncate">{app.apiKey}</span>
                          <button
                            onClick={() => void copyApiKey(app.id, app.apiKey)}
                            className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-semibold transition-all"
                          >
                            {copiedApiKeyId === app.id ? '✓ Copied' : 'Copy'}
                          </button>
                        </div>
                      </div>

                      {/* Connection Details Section */}
                      {showConnectionDetails === app.id ? (
                        <div className="bg-white border-t-4 border-blue-500 rounded-lg p-6">
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                              🔌 Connection & Integration Details
                            </h3>
                            <button
                              onClick={() => setShowConnectionDetails(null)}
                              className="text-slate-500 hover:text-slate-700 text-2xl"
                            >
                              ✕
                            </button>
                          </div>
                          <AppConnectionDetails
                            app={app}
                            gatewayBaseUrl={gatewayBaseUrl}
                            webhookBaseUrl={webhookBaseUrl}
                          />
                        </div>
                      ) : null}

                      {/* Routing Configuration */}
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 mb-4">Routing Configuration</h4>
                        <div className="grid gap-4 md:grid-cols-2">
                          <label className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-lg hover:border-blue-300 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={routingDraft.sessionEnabled}
                              onChange={(e) => updateRoutingDraft(app.id, { sessionEnabled: e.target.checked })}
                              className="w-5 h-5 text-blue-600"
                            />
                            <div>
                              <div className="font-medium text-slate-700">Session Routing</div>
                              <div className="text-xs text-slate-500">Enable stateful conversations</div>
                            </div>
                          </label>

                          <label className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-lg hover:border-blue-300 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={routingDraft.keywordRequired}
                              onChange={(e) => updateRoutingDraft(app.id, { keywordRequired: e.target.checked })}
                              className="w-5 h-5 text-blue-600"
                            />
                            <div>
                              <div className="font-medium text-slate-700">Require Keyword</div>
                              <div className="text-xs text-slate-500">Message must start with keyword</div>
                            </div>
                          </label>

                          <label className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-lg hover:border-blue-300 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={routingDraft.defaultApp}
                              onChange={(e) => updateRoutingDraft(app.id, { defaultApp: e.target.checked })}
                              className="w-5 h-5 text-blue-600"
                            />
                            <div>
                              <div className="font-medium text-slate-700">Default App</div>
                              <div className="text-xs text-slate-500">Fallback for unmatched keywords</div>
                            </div>
                          </label>

                          {/* Session Timeout */}
                          <div className="bg-white border border-slate-200 p-3 rounded-lg">
                            <label className="text-xs font-semibold text-slate-700 block mb-2">Session Timeout (min)</label>
                            <input
                              type="number"
                              min={1}
                              value={routingDraft.sessionTimeoutMinutes}
                              onChange={(e) => updateRoutingDraft(app.id, { sessionTimeoutMinutes: e.target.value })}
                              className="w-full px-3 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>

                          {/* Rate Limit */}
                          <div className="bg-white border border-slate-200 p-3 rounded-lg">
                            <label className="text-xs font-semibold text-slate-700 block mb-2">Rate Limit (req/min)</label>
                            <input
                              type="number"
                              min={1}
                              value={routingDraft.rateLimitRpm}
                              onChange={(e) => updateRoutingDraft(app.id, { rateLimitRpm: e.target.value })}
                              className="w-full px-3 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Fallback Message */}
                      <div>
                        <label className="text-xs font-semibold text-slate-700 block mb-2">Fallback Message</label>
                        <textarea
                          value={routingDraft.fallbackMessage}
                          onChange={(e) => updateRoutingDraft(app.id, { fallbackMessage: e.target.value })}
                          rows={2}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        />
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-wrap gap-3 pt-4 border-t border-slate-200">
                        <button
                          onClick={() => void updateRoutingConfig(app)}
                          disabled={!canSaveRouting}
                          className="px-6 py-2 bg-green-600 hover:bg-green-700 disabled:bg-slate-400 text-white font-semibold rounded-lg transition-all"
                        >
                          ✓ Save Routing
                        </button>
                        <button
                          onClick={() => setShowConnectionDetails(showConnectionDetails === app.id ? null : app.id)}
                          className="px-6 py-2 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold rounded-lg transition-all"
                        >
                          🔌 Connection Details
                        </button>
                        <button
                          onClick={() => {
                            setTesterAppId(app.id);
                            setTesterAppKeyword(app.keyword);
                            setTesterAppApiKey(app.apiKey);
                          }}
                          className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition-all"
                        >
                          📨 Test Messages
                        </button>
                        <button
                          onClick={() => void toggleAppStatus(app, !app.isActive)}
                          disabled={busyAppId === app.id}
                          className={`px-6 py-2 font-semibold rounded-lg transition-all ${
                            app.isActive
                              ? 'bg-orange-600 hover:bg-orange-700 text-white'
                              : 'bg-blue-600 hover:bg-blue-700 text-white'
                          } disabled:bg-slate-400`}
                        >
                          {app.isActive ? '⊗ Deactivate' : '✓ Activate'}
                        </button>
                        <button
                          onClick={() => void rotateApiKey(app)}
                          disabled={busyAppId === app.id}
                          className="px-6 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-400 text-white font-semibold rounded-lg transition-all"
                        >
                          🔄 Rotate Key
                        </button>
                        <button
                          onClick={() => void deleteApp(app)}
                          disabled={busyAppId === app.id}
                          className="px-6 py-2 bg-red-600 hover:bg-red-700 disabled:bg-slate-400 text-white font-semibold rounded-lg transition-all"
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Message Tester Modal */}
      {testerAppId && (
        <MessageTester
          appId={testerAppId}
          appKeyword={testerAppKeyword ?? undefined}
          appApiKey={testerAppApiKey ?? undefined}
          onTest={() => {
            // Reload messages after test
          }}
          onClose={() => {
            setTesterAppId(null);
            setTesterAppKeyword(null);
            setTesterAppApiKey(null);
          }}
        />
      )}
    </div>
  );
}
