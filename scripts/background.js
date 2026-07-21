const STORAGE_KEY = 'customEndpoints';

// ponytail: chrome.scripting.registerContentScripts registrations are wiped on
// every extension reload/update (unlike storage and granted permissions),
// so re-register anything the user previously added whenever the extension starts.
const restoreContentScripts = async () => {
  const { [STORAGE_KEY]: endpoints = [] } = await chrome.storage.sync.get(STORAGE_KEY);
  if (!endpoints.length) return;

  const registered = await chrome.scripting.getRegisteredContentScripts();
  const registeredIds = new Set(registered.map((script) => script.id));
  const missing = endpoints.filter((endpoint) => !registeredIds.has(endpoint.id));
  if (!missing.length) return;

  await chrome.scripting.registerContentScripts(
    missing.map(({ id, pattern }) => ({
      id,
      js: ['scripts/content.js'],
      matches: [pattern],
      runAt: 'document_idle',
    }))
  );
};

chrome.runtime.onInstalled.addListener(restoreContentScripts);
chrome.runtime.onStartup.addListener(restoreContentScripts);
