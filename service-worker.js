importScripts('shared/constants.js');

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  const type = message && message.type;
  if (!type) {
    sendResponse({ error: 'Unknown type' });
    return true;
  }

  switch (type) {
    case GET_LAST_SCHEMA: {
      chrome.storage.local.get([LAST_SCHEMA_KEY], (result) => {
        sendResponse({ schema: result[LAST_SCHEMA_KEY] ?? null });
      });
      return true;
    }

    case SAVE_SCHEMA: {
      const schema = message.schema;
      if (schema == null || typeof schema !== 'object') {
        sendResponse({ error: 'Invalid schema' });
        return true;
      }
      chrome.storage.local.set({ [LAST_SCHEMA_KEY]: schema }, () => {
        sendResponse({ ok: true });
      });
      return true;
    }

    case GET_PREFS: {
      chrome.storage.local.get([PREFS_KEY], (result) => {
        sendResponse({ prefs: result[PREFS_KEY] ?? {} });
      });
      return true;
    }

    case SET_PREFS: {
      const prefs = message.prefs;
      if (prefs == null || typeof prefs !== 'object') {
        sendResponse({ error: 'Invalid prefs' });
        return true;
      }
      chrome.storage.local.set({ [PREFS_KEY]: prefs }, () => {
        sendResponse({ ok: true });
      });
      return true;
    }

    default:
      sendResponse({ error: 'Unknown type' });
  }
  return true;
});
