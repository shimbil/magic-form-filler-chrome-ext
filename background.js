// Background service worker for Magic Form Filler

const DEFAULT_SETTINGS = {
  excludePasswords: true,
  autoFillOnLoad: false,
  contextMenuEnabled: true,
  enableContentEditable: true
};

function getHostnameFromUrl(url) {
  try {
    const u = new URL(url);
    if (u.protocol !== 'http:' && u.protocol !== 'https:' && u.protocol !== 'file:') return null;
    return u.hostname || 'local';
  } catch (e) {
    return null;
  }
}

async function getSettings() {
  const res = await chrome.storage.local.get(['settings']);
  return { ...DEFAULT_SETTINGS, ...(res.settings || {}) };
}

async function sendToTab(tab, message) {
  try {
    return await chrome.tabs.sendMessage(tab.id, message);
  } catch (err) {
    const msg = String((err && err.message) || '');
    const isMissingReceiver =
      msg.includes('Could not establish connection') ||
      msg.includes('Receiving end does not exist');
    if (!isMissingReceiver || !getHostnameFromUrl(tab.url) || !chrome.scripting) {
      throw err;
    }
    try {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id, allFrames: true },
        files: ['content.js']
      });
    } catch (injectErr) {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['content.js']
      });
    }
    await new Promise(resolve => setTimeout(resolve, 40));
    return await chrome.tabs.sendMessage(tab.id, message);
  }
}

let isRebuildingMenu = false;
let pendingRebuild = false;

async function rebuildContextMenu() {
  if (isRebuildingMenu) {
    pendingRebuild = true;
    return;
  }
  isRebuildingMenu = true;

  try {
    await chrome.contextMenus.removeAll();
    const settings = await getSettings();
    if (!settings.contextMenuEnabled) return;

    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    const tab = tabs[0];
    const hostname = tab && tab.url ? getHostnameFromUrl(tab.url) : null;

    const keys = ['presets_global'];
    if (hostname) keys.push(`presets_${hostname}`);
    const storage = await chrome.storage.local.get(keys);

    const sitePresets = hostname ? (storage[`presets_${hostname}`] || {}) : {};
    const globalPresets = storage.presets_global || {};

    chrome.contextMenus.create({
      id: 'magic-filler-root',
      title: 'Magic Filler',
      contexts: ['page', 'editable']
    });

    const siteNames = Object.keys(sitePresets).sort();
    const globalNames = Object.keys(globalPresets).sort();

    siteNames.forEach((name) => {
      chrome.contextMenus.create({
        id: `fill::site::${name}`,
        parentId: 'magic-filler-root',
        title: `Fill: ${name}`,
        contexts: ['page', 'editable']
      });
    });

    globalNames.forEach((name) => {
      chrome.contextMenus.create({
        id: `fill::global::${name}`,
        parentId: 'magic-filler-root',
        title: `Fill (Global): ${name}`,
        contexts: ['page', 'editable']
      });
    });

    if (siteNames.length > 0 || globalNames.length > 0) {
      chrome.contextMenus.create({
        id: 'magic-filler-sep',
        parentId: 'magic-filler-root',
        type: 'separator',
        contexts: ['page', 'editable']
      });
    }

    chrome.contextMenus.create({
      id: 'magic-filler-fake',
      parentId: 'magic-filler-root',
      title: 'Fake Fill Form',
      contexts: ['page', 'editable']
    });

    chrome.contextMenus.create({
      id: 'magic-filler-clear',
      parentId: 'magic-filler-root',
      title: 'Clear Form',
      contexts: ['page', 'editable']
    });
  } catch (err) {
    console.warn('[MagicFormFiller] Context menu rebuild error:', err);
  } finally {
    isRebuildingMenu = false;
    if (pendingRebuild) {
      pendingRebuild = false;
      rebuildContextMenu();
    }
  }
}

chrome.runtime.onInstalled.addListener(async () => {
  const res = await chrome.storage.local.get(['settings']);
  if (!res.settings) {
    await chrome.storage.local.set({ settings: DEFAULT_SETTINGS });
  }
  await rebuildContextMenu();
});

chrome.runtime.onStartup.addListener(() => {
  rebuildContextMenu();
});

chrome.tabs.onActivated.addListener(() => {
  rebuildContextMenu();
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (tab.active && (changeInfo.status === 'complete' || changeInfo.url)) {
    rebuildContextMenu();
  }
});

chrome.storage.onChanged.addListener(() => {
  rebuildContextMenu();
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!tab || !tab.id) return;

  try {
    if (info.menuItemId === 'magic-filler-fake') {
      await sendToTab(tab, { action: 'FAKE_FILL_DATA' });
      return;
    }

    if (info.menuItemId === 'magic-filler-clear') {
      await sendToTab(tab, { action: 'CLEAR_FORM_DATA' });
      return;
    }

    if (typeof info.menuItemId === 'string' && info.menuItemId.startsWith('fill::')) {
      const [, scope, ...rest] = info.menuItemId.split('::');
      const name = rest.join('::');
      const hostname = getHostnameFromUrl(tab.url);
      const storageKey = scope === 'global' ? 'presets_global' : (hostname ? `presets_${hostname}` : null);
      if (!storageKey) return;

      const res = await chrome.storage.local.get([storageKey]);
      const preset = (res[storageKey] || {})[name];
      if (preset) {
        await sendToTab(tab, { action: 'FILL_FORM_DATA', data: preset });
      }
    }
  } catch (err) {
    console.warn('[MagicFormFiller] Context menu action failed:', err);
  }
});

chrome.commands.onCommand.addListener(async (command) => {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  const tab = tabs[0];
  if (!tab || !tab.id) return;

  try {
    if (command === 'fake-fill') {
      await sendToTab(tab, { action: 'FAKE_FILL_DATA' });
    } else if (command === 'clear-form') {
      await sendToTab(tab, { action: 'CLEAR_FORM_DATA' });
    } else if (command === 'fill-default-preset') {
      const hostname = getHostnameFromUrl(tab.url);
      if (!hostname) return;
      const siteKey = `presets_${hostname}`;
      const defaultKey = `defaultPreset_${hostname}`;
      const res = await chrome.storage.local.get([siteKey, 'presets_global', defaultKey]);
      const sitePresets = res[siteKey] || {};
      const globalPresets = res.presets_global || {};

      let dataToFill = null;
      const def = res[defaultKey];
      if (def && def.scope === 'global' && globalPresets[def.name]) {
        dataToFill = globalPresets[def.name];
      } else if (def && sitePresets[def.name]) {
        dataToFill = sitePresets[def.name];
      } else {
        const firstSite = Object.keys(sitePresets).sort()[0];
        const firstGlobal = Object.keys(globalPresets).sort()[0];
        dataToFill = firstSite ? sitePresets[firstSite] : (firstGlobal ? globalPresets[firstGlobal] : null);
      }

      if (dataToFill) {
        await sendToTab(tab, { action: 'FILL_FORM_DATA', data: dataToFill });
      }
    }
  } catch (err) {
    console.warn('[MagicFormFiller] Shortcut command failed:', err);
  }
});
