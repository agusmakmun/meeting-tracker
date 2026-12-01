const trackedParticipants = new Map();
let sidebarStatusRef = false;

const isGoogleMeet = location.hostname === 'meet.google.com';

// ponytail: two known DOMs (Google Meet, LaSuite Meet). Custom endpoints added
// via the popup are LaSuite instances, so anything non-Google uses the LaSuite config.
// Google Meet aria-labels are localized ("Participants" / "Peserta" / ...), so
// match on data-participant-id instead and treat "list rendered" as panel open.
const googleListSelector = '[role="list"]:has(> [role="listitem"][data-participant-id])';
const config = isGoogleMeet
  ? {
      participantsSelector: '[role="listitem"][data-participant-id]',
      getTrigger: () => document.body,
      isOpen: () => !!document.querySelector(googleListSelector),
      getNameElement: (item) => item.querySelector('span'),
      getId: (item) => item.querySelector('img').src,
      getAnchor: (item) => item.querySelector('[avatar-tooltip-id]'),
      getList: () => document.querySelector(googleListSelector),
    }
  : {
      participantsSelector: '[role="listitem"]:has([data-attr="participants-mute"])',
      getTrigger: () =>
        document.querySelector('[data-attr^="controls-participants-"]'),
      isOpen: (trigger) => trigger.getAttribute('aria-expanded') === 'true',
      getNameElement: (item) => item.querySelector('p.tov_ellipsis'),
      getId: (item) => item.id,
      getAnchor: (item) => item,
      getList: () => document.querySelector('[role="list"]:has([data-attr="participants-mute"])'),
    };

const TRACKED_KEY = 'meetingTrackerParticipants';

const loadTracked = () => {
  try {
    JSON.parse(sessionStorage.getItem(TRACKED_KEY) || '[]')
      .forEach(([id, name]) => trackedParticipants.set(id, name));
  } catch {}
};

const saveTracked = () => {
  sessionStorage.setItem(TRACKED_KEY, JSON.stringify([...trackedParticipants]));
};

const cleanupMarker = () => {
  document.querySelectorAll('.daily-tracker-checkbox, .tracker-clear-btn').forEach((el) => el.remove());

  document.querySelectorAll(config.participantsSelector).forEach((participant) => {
    const nameElement = config.getNameElement(participant);
    if (nameElement) nameElement.style.textDecoration = 'none';
  });
};

// Idempotent: makes sure every visible participant has exactly one checkbox.
// Safe to call as often as needed (every mutation, plus a periodic safety
// net) since it never rebuilds what's already correct - avoids the
// duplicate/disappear races a nuke-and-rebuild-on-a-timer approach hits
// when React re-renders the roster outside our control.
const syncMarkers = () => {
  const liveIds = new Set();

  document.querySelectorAll(config.participantsSelector).forEach((participant) => {
    const anchor = config.getAnchor(participant);
    const nameElement = config.getNameElement(participant);
    if (!anchor || !nameElement) return;

    const participantId = config.getId(participant);
    const participantName = nameElement.innerText;
    liveIds.add(participantId);

    nameElement.style.textDecoration = trackedParticipants.has(participantId)
      ? 'line-through'
      : 'none';

    const existing = anchor.querySelector('.daily-tracker-checkbox');
    if (existing) {
      if (existing.dataset.participantId === participantId) {
        existing.checked = trackedParticipants.has(participantId);
        return;
      }
      existing.remove();
    }

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.classList.add('daily-tracker-checkbox');
    checkbox.dataset.participantId = participantId;
    checkbox.value = participantName;
    checkbox.style.marginRight = '10px';
    checkbox.checked = trackedParticipants.has(participantId);

    checkbox.addEventListener('change', (event) => {
      if (event.target.checked) {
        trackedParticipants.set(participantId, participantName);
        nameElement.style.textDecoration = 'line-through';
      } else {
        trackedParticipants.delete(participantId);
        nameElement.style.textDecoration = 'none';
      }
      saveTracked();
    });

    anchor.prepend(checkbox);

    if (!anchor.dataset.trackerClickBound) {
      anchor.dataset.trackerClickBound = '1';
      anchor.addEventListener('click', (e) => {
        if (e.target.closest('button, input[type="checkbox"]')) return;
        anchor.querySelector('.daily-tracker-checkbox')?.click();
      });
    }
  });

  // Participant left the call: drop their leftover checkbox, if any.
  document.querySelectorAll('.daily-tracker-checkbox').forEach((checkbox) => {
    if (!liveIds.has(checkbox.dataset.participantId)) checkbox.remove();
  });

  const list = config.getList();
  if (list && !list.previousElementSibling?.classList.contains('tracker-clear-btn')) {
    const btn = document.createElement('button');
    btn.className = 'tracker-clear-btn';
    btn.textContent = 'Clear All Checked';
    btn.style.cssText = 'display:block;width:100%;padding:0.4rem;margin-bottom:0.25rem;border:1px solid #d1d5db;border-radius:0.25rem;background:#fff;color:#dc2626;cursor:pointer;font-size:0.8rem;';
    btn.addEventListener('click', () => {
      trackedParticipants.clear();
      saveTracked();
      syncMarkers();
    });
    list.before(btn);
  }
};

const checkSidebarState = () => {
  const trigger = config.getTrigger();
  if (!trigger) return;

  if (!config.isOpen(trigger)) {
    if (sidebarStatusRef) {
      sidebarStatusRef = false;
      cleanupMarker();
    }
    return;
  }

  sidebarStatusRef = true;
  syncMarkers();
};

const observer = new MutationObserver(() => checkSidebarState());

observer.observe(document.body, {
  childList: true,
  subtree: true,
  attributes: true,
  attributeFilter: ['aria-expanded', 'aria-pressed'],
});

loadTracked();

// Injected after the panel may already be open (e.g. added as a custom
// endpoint mid-call), so check state immediately instead of waiting for
// the next mutation to reveal it.
checkSidebarState();

// ponytail: safety net for re-renders that don't trip the observer above;
// syncMarkers is cheap and idempotent, so polling it is fine for normal
// meeting sizes. Tighten to a real event hook if this ever shows up as hot.
setInterval(() => {
  if (sidebarStatusRef) syncMarkers();
}, 1000);
