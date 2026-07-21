const STORAGE_KEY = 'customEndpoints';
const DEFAULT_ENDPOINT = 'https://meet.hysn.io/';

const input = document.getElementById('endpoint-input');
const addBtn = document.getElementById('endpoint-add');
const errorEl = document.getElementById('endpoint-error');
const listEl = document.getElementById('endpoint-list');

const scriptIdFor = (hostname) => `lasuite-${hostname}`;

const getEndpoints = async () => {
  const { [STORAGE_KEY]: endpoints = [] } = await chrome.storage.sync.get(STORAGE_KEY);
  return endpoints;
};

const render = (endpoints) => {
  listEl.innerHTML = '';
  endpoints.forEach(({ hostname }) => {
    const li = document.createElement('li');
    li.style = 'display: flex; justify-content: space-between; align-items: center; padding: 0.25rem 0;';
    li.textContent = hostname;

    const removeBtn = document.createElement('button');
    removeBtn.textContent = 'Remove';
    removeBtn.style = 'border: none; background: none; color: #dc2626; cursor: pointer; font-size: 0.8rem;';
    removeBtn.addEventListener('click', () => removeEndpoint(hostname));

    li.appendChild(removeBtn);
    listEl.appendChild(li);
  });
};

const addEndpoint = async () => {
  errorEl.textContent = '';

  let url;
  try {
    url = new URL(input.value.trim());
  } catch {
    errorEl.textContent = 'Enter a full URL, e.g. https://meet.hysn.io/';
    return;
  }

  const pattern = `${url.origin}/*`;
  const granted = await chrome.permissions.request({ origins: [pattern] });
  if (!granted) {
    errorEl.textContent = 'Permission denied for that site.';
    return;
  }

  const id = scriptIdFor(url.hostname);
  await chrome.scripting.unregisterContentScripts({ ids: [id] }).catch(() => {});
  await chrome.scripting.registerContentScripts([
    { id, js: ['scripts/content.js'], matches: [pattern], runAt: 'document_idle' },
  ]);

  // ponytail: newly-registered content scripts only apply on future navigations,
  // so also inject into any matching tab that's already open.
  const tabs = await chrome.tabs.query({ url: pattern });
  await Promise.all(
    tabs.map((tab) =>
      chrome.scripting
        .executeScript({ target: { tabId: tab.id }, files: ['scripts/content.js'] })
        .catch(() => {})
    )
  );

  const endpoints = await getEndpoints();
  const next = [
    ...endpoints.filter((e) => e.hostname !== url.hostname),
    { hostname: url.hostname, pattern, id },
  ];
  await chrome.storage.sync.set({ [STORAGE_KEY]: next });
  input.value = '';
  render(next);
};

const removeEndpoint = async (hostname) => {
  const endpoints = await getEndpoints();
  const entry = endpoints.find((e) => e.hostname === hostname);
  if (!entry) return;

  await chrome.scripting.unregisterContentScripts({ ids: [entry.id] }).catch(() => {});
  await chrome.permissions.remove({ origins: [entry.pattern] }).catch(() => {});

  const next = endpoints.filter((e) => e.hostname !== hostname);
  await chrome.storage.sync.set({ [STORAGE_KEY]: next });
  render(next);
};

addBtn.addEventListener('click', addEndpoint);
getEndpoints().then((endpoints) => {
  render(endpoints);
  // ponytail: prefill with the known default only until the user has added
  // something themselves; after that, leave the field blank for the next entry.
  if (endpoints.length === 0) input.value = DEFAULT_ENDPOINT;
});
