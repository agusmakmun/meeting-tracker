const STORAGE_KEY = 'customEndpoints';

const input = document.getElementById('endpoint-input');
const form = document.getElementById('endpoint-form');
const errorEl = document.getElementById('endpoint-error');
const listEl = document.getElementById('endpoint-list');

const scriptIdFor = (hostname) => `lasuite-${hostname}`;

const getEndpoints = async () => {
  const { [STORAGE_KEY]: endpoints = [] } = await chrome.storage.sync.get(STORAGE_KEY);
  return endpoints;
};

const render = (endpoints) => {
  listEl.innerHTML = '';
  if (!endpoints.length) {
    const empty = document.createElement('li');
    empty.className = 'empty';
    empty.textContent = 'No sites added yet';
    listEl.appendChild(empty);
    return;
  }
  endpoints.forEach(({ hostname }) => {
    const li = document.createElement('li');
    li.textContent = hostname;

    const removeBtn = document.createElement('button');
    removeBtn.className = 'remove';
    removeBtn.textContent = '×';
    removeBtn.title = `Remove ${hostname}`;
    removeBtn.setAttribute('aria-label', `Remove ${hostname}`);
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
    errorEl.textContent = 'Enter a full URL, e.g. https://meet.example.org';
    return;
  }

  // Google Meet is handled by the manifest content script; registering it
  // again would inject content.js twice.
  if (url.hostname === 'meet.google.com') {
    errorEl.textContent = 'Google Meet is already supported. No need to add it.';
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

form.addEventListener('submit', (event) => {
  event.preventDefault();
  addEndpoint();
});
document.getElementById('version').textContent = `v${chrome.runtime.getManifest().version}`;
getEndpoints().then(render);
