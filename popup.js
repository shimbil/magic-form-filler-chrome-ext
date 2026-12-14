/**
 * Magic Form Filler - Browser Action Popup Controller
 * UI & interaction patterns matched 1:1 to Magic Mail Thunderbird Addon.
 * Developer: Al Shimbil Khan <shimbilmax@gmail.com> | +8801516711976
 */

document.addEventListener('DOMContentLoaded', async () => {
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const DEFAULT_SETTINGS = {
    excludePasswords: true,
    autoFillOnLoad: false,
    contextMenuEnabled: true,
    enableContentEditable: true
  };

  const THEME_ICON_SHAPES = {
    moon: [
      ['path', { d: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z' }]
    ],
    sun: [
      ['circle', { cx: '12', cy: '12', r: '5' }],
      ['line', { x1: '12', y1: '1', x2: '12', y2: '3' }],
      ['line', { x1: '12', y1: '21', x2: '12', y2: '23' }],
      ['line', { x1: '4.22', y1: '4.22', x2: '5.64', y2: '5.64' }],
      ['line', { x1: '18.36', y1: '18.36', x2: '19.78', y2: '19.78' }],
      ['line', { x1: '1', y1: '12', x2: '3', y2: '12' }],
      ['line', { x1: '21', y1: '12', x2: '23', y2: '12' }],
      ['line', { x1: '4.22', y1: '19.78', x2: '5.64', y2: '18.36' }],
      ['line', { x1: '18.36', y1: '5.64', x2: '19.78', y2: '4.22' }]
    ]
  };

  function createSvgIcon(shapes, className = 'icon-svg', viewBox = '0 0 24 24') {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', className);
    svg.setAttribute('viewBox', viewBox);
    (shapes || []).forEach(([tag, attrs]) => {
      const node = document.createElementNS(SVG_NS, tag);
      Object.entries(attrs || {}).forEach(([key, val]) => {
        node.setAttribute(key, String(val));
      });
      svg.appendChild(node);
    });
    return svg;
  }

  const presetsCard = document.getElementById('presets-card');
  const presetsList = document.getElementById('presets-list');
  const popupBody = document.querySelector('.popup-body');
  const presetsCountBadge = document.getElementById('presetsCountBadge');
  const currentSitePill = document.getElementById('currentSitePill');
  const presetNameInput = document.getElementById('preset-name');
  const toggleCreateBtn = document.getElementById('toggle-create-btn');
  const creationBody = document.getElementById('creation-body');
  const presetSearchWrap = document.querySelector('.preset-search-wrap');
  const presetSearchInput = document.getElementById('preset-search');
  const clearSearchBtn = document.getElementById('clear-search-btn');
  const saveBtn = document.getElementById('save-btn');
  const fakeFillBtn = document.getElementById('fake-fill-btn');
  const clearFormBtn = document.getElementById('clear-form-btn');
  const popupAlert = document.getElementById('popupAlert');

  const scopeSiteBtn = document.getElementById('scopeSiteBtn');
  const scopeGlobalBtn = document.getElementById('scopeGlobalBtn');

  const themeToggle = document.getElementById('theme-toggle');
  const themeToggleIcon = document.getElementById('themeToggleIcon');
  const langToggle = document.getElementById('lang-toggle');
  const langText = langToggle.querySelector('.lang-text');

  const settingsToggle = document.getElementById('settings-toggle');
  const settingsBackBtn = document.getElementById('settingsBackBtn');
  const footerToggleBtn = document.getElementById('footerToggleBtn');
  const mainView = document.getElementById('main-view');
  const settingsPanel = document.getElementById('settings-panel');

  const settingExcludePasswords = document.getElementById('setting-exclude-passwords');
  const settingAutoFillLoad = document.getElementById('setting-autofill-load');
  const settingContextMenu = document.getElementById('setting-context-menu');
  const settingContentEditable = document.getElementById('setting-contenteditable');

  const exportBtn = document.getElementById('export-btn');
  const importBtn = document.getElementById('import-btn');
  const importFile = document.getElementById('import-file');

  // --- I18n Data ---
  const translations = {
    en: {
      subtitle: 'Smart Form Presets',
      inputPlaceholder: 'Name your preset...',
      searchPlaceholder: 'Search presets...',
      saveBtn: 'Save Preset',
      newPresetBtn: 'New Preset',
      saveScopeLabel: 'Save to:',
      saveShort: 'Save',
      fakeBtnShort: 'Fake',
      clearBtnShort: 'Clear',
      fakeFillTitle: 'Fake Fill Form',
      clearFormTitle: 'Clear Form',
      yourPresets: 'Your Presets',
      noPresets: 'No presets found. Create one above!',
      noMatchingPresets: 'No matching presets found.',
      cannotSave: 'Cannot save site presets for this page.',
      field: 'field',
      fields: 'fields',
      fillForm: 'Fill Form',
      fillBtnShort: 'Fill',
      deletePreset: 'Delete Preset',
      updatePreset: 'Update with current form data',
      setDefault: 'Set as default auto-fill preset',
      unsetDefault: 'Remove default auto-fill',
      defaultSet: 'Default auto-fill set to',
      defaultCleared: 'Default auto-fill cleared.',
      confirmDeletePrompt: 'Delete this preset?',
      confirmUpdatePrompt: 'Resave all fields from current page?',
      cancel: 'Cancel',
      saveChanges: 'Save Changes',
      confirmDeleteBtn: 'Delete',
      confirmUpdateBtn: 'Update',
      presetSaved: 'Preset saved successfully.',
      presetUpdated: 'Preset changes saved.',
      presetDeleted: 'Preset deleted.',
      failedCollect: 'Failed to collect form data.',
      refreshPage: 'Refresh the page to use Magic Filler.',
      filled: 'Filled',
      fakeFilled: 'Fake data filled!',
      formCleared: 'Form cleared!',
      errorFilling: 'Error filling form.',
      errorUpdating: 'Error updating preset.',
      updated: 'Updated',
      enterName: 'Please enter a preset name.',
      nameExists: 'A preset with this name already exists.',
      export: 'Export',
      import: 'Import',
      exportTitle: 'Export Presets',
      importTitle: 'Import Presets',
      importSuccess: 'Presets imported successfully.',
      importError: 'Invalid file format.',
      noDataToExport: 'No data to export.',
      dataManagement: 'Data Management',
      preferences: 'Preferences',
      excludePasswordsTitle: 'Exclude Password Fields',
      excludePasswordsDesc: 'Skip password inputs when saving or updating presets.',
      autoFillLoadTitle: 'Auto-Fill on Page Load',
      autoFillLoadDesc: 'Automatically fill a site\'s default preset when opened.',
      contextMenuTitle: 'Right-Click Context Menu',
      contextMenuDesc: 'Show presets, Fake Fill, and Clear Form on right-click.',
      contentEditableTitle: 'Rich Text Editors',
      contentEditableDesc: 'Capture and fill contenteditable fields alongside inputs.',
      shortcuts: 'Keyboard Shortcuts',
      shortcutFake: 'Fake Fill',
      shortcutDefault: 'Fill Default Preset',
      shortcutClear: 'Clear Form',
      viewData: 'View Form Data',
      editPreset: 'Edit Preset',
      syncFromPage: 'Sync from Page',
      developer: 'Developer',
      devPhone: 'Phone',
      devEmail: 'Email',
      settings: 'Settings',
      backToPresets: 'Back to Presets',
      noFieldsData: 'No fields captured.',
      globalBadge: 'Global',
      defaultBadge: 'Default'
    },
    bn: {
      subtitle: 'স্মার্ট ফর্ম প্রিসেট',
      inputPlaceholder: 'প্রিসেটের নাম দিন...',
      searchPlaceholder: 'প্রিসেট খুঁজুন...',
      saveBtn: 'সংরক্ষণ করুন',
      newPresetBtn: 'নতুন প্রিসেট',
      saveScopeLabel: 'সংরক্ষণ:',
      saveShort: 'সেভ',
      fakeBtnShort: 'ফেক',
      clearBtnShort: 'ক্লিয়ার',
      fakeFillTitle: 'নমুনা ডাটা পূরণ করুন',
      clearFormTitle: 'ফর্ম পরিষ্কার করুন',
      yourPresets: 'আপনার প্রিসেটসমূহ',
      noPresets: 'কোন প্রিসেট পাওয়া যায়নি। নতুন একটি তৈরি করুন!',
      noMatchingPresets: 'কোনো মিল পাওয়া যায়নি।',
      cannotSave: 'এই পেজের জন্য সাইট প্রিসেট সেভ করা যাবে না।',
      field: 'টি ফিল্ড',
      fields: 'টি ফিল্ড',
      fillForm: 'ফর্ম পূরণ করুন',
      fillBtnShort: 'পূরণ',
      deletePreset: 'মুছে ফেলুন',
      updatePreset: 'বর্তমান তথ্য দিয়ে আপডেট করুন',
      setDefault: 'ডিফল্ট অটো-ফিল হিসেবে সেট করুন',
      unsetDefault: 'ডিফল্ট অটো-ফিল সরান',
      defaultSet: 'ডিফল্ট অটো-ফিল সেট হয়েছে:',
      defaultCleared: 'ডিফল্ট অটো-ফিল সরানো হয়েছে।',
      confirmDeletePrompt: 'এই প্রিসেটটি মুছবেন?',
      confirmUpdatePrompt: 'বর্তমান পেজের সব ফিল্ড দিয়ে আপডেট করবেন?',
      cancel: 'বাতিল',
      saveChanges: 'পরিবর্তন সেভ করুন',
      confirmDeleteBtn: 'মুছুন',
      confirmUpdateBtn: 'আপডেট',
      presetSaved: 'প্রিসেট সফলভাবে সংরক্ষিত হয়েছে।',
      presetUpdated: 'প্রিসেট পরিবর্তন সংরক্ষিত হয়েছে।',
      presetDeleted: 'প্রিসেট মুছে ফেলা হয়েছে।',
      failedCollect: 'ফর্ম ডাটা সংগ্রহ করতে ব্যর্থ হয়েছে।',
      refreshPage: 'ম্যাজিক ফিলার ব্যবহার করতে পেজটি রিফ্রেশ করুন।',
      filled: 'পূরণ করা হয়েছে',
      fakeFilled: 'নমুনা ডাটা পূরণ করা হয়েছে!',
      formCleared: 'ফর্ম পরিষ্কার করা হয়েছে!',
      errorFilling: 'ফর্ম পূরণে ত্রুটি হয়েছে।',
      errorUpdating: 'প্রিসেট আপডেটে ত্রুটি হয়েছে।',
      updated: 'আপডেট করা হয়েছে',
      enterName: 'দয়া করে একটি প্রিসেট নাম দিন।',
      nameExists: 'এই নামে একটি প্রিসেট আগে থেকেই আছে।',
      export: 'এক্সপোর্ট',
      import: 'ইমপোর্ট',
      exportTitle: 'প্রিসেট এক্সপোর্ট করুন',
      importTitle: 'প্রিসেট ইমপোর্ট করুন',
      importSuccess: 'প্রিসেট সফলভাবে ইমপোর্ট করা হয়েছে।',
      importError: 'ভুল ফাইল ফরম্যাট।',
      noDataToExport: 'এক্সপোর্ট করার মত কোন তথ্য নেই।',
      dataManagement: 'ডাটা ম্যানেজমেন্ট',
      preferences: 'পছন্দসমূহ',
      excludePasswordsTitle: 'পাসওয়ার্ড ফিল্ড বাদ দিন',
      excludePasswordsDesc: 'প্রিসেট সেভ বা আপডেট করার সময় পাসওয়ার্ড বাদ রাখুন।',
      autoFillLoadTitle: 'পেজ লোডে অটো-ফিল',
      autoFillLoadDesc: 'পেজ খুললে স্বয়ংক্রিয়ভাবে ডিফল্ট প্রিসেট পূরণ করুন।',
      contextMenuTitle: 'রাইট-ক্লিক কন্টেক্সট মেনু',
      contextMenuDesc: 'রাইট-ক্লিক মেনুতে প্রিসেট, ফেক ফিল ও ক্লিয়ার দেখান।',
      contentEditableTitle: 'রিচ টেক্সট এডিটর',
      contentEditableDesc: 'সাধারণ ইনপুটের সাথে contenteditable ফিল্ডও সেভ করুন।',
      shortcuts: 'কীবোর্ড শর্টকাট',
      shortcutFake: 'ফেক ফিল',
      shortcutDefault: 'ডিফল্ট প্রিসেট পূরণ',
      shortcutClear: 'ফর্ম পরিষ্কার',
      viewData: 'ফর্ম ডাটা দেখুন',
      editPreset: 'প্রিসেট এডিট করুন',
      syncFromPage: 'পেজ থেকে আপডেট',
      developer: 'ডেভেলপার',
      devPhone: 'ফোন',
      devEmail: 'ইমেইল',
      settings: 'সেটিংস',
      backToPresets: 'প্রিসেটে ফিরুন',
      noFieldsData: 'কোন ফিল্ড পাওয়া যায়নি।',
      globalBadge: 'গ্লোবাল',
      defaultBadge: 'ডিফল্ট'
    }
  };

  let currentLang = 'en';
  let currentTheme = 'light';
  let isSettingsOpen = false;
  let isCreationExpanded = null; // null = auto (collapsed if site presets exist)
  let selectedScope = 'site'; // 'site' | 'global'
  let searchQuery = '';
  let expandedItem = null; // { key: `${scope}::${name}`, mode: 'view' | 'edit' }
  let openMenuKey = null;
  let confirmAction = null; // { key: `${scope}::${name}`, scope, name, type: 'delete' | 'update' }
  let alertTimer = null;
  let settings = { ...DEFAULT_SETTINGS };

  const t = (key) => translations[currentLang][key] || key;

  function showPopupAlert(message, type = 'info') {
    if (!popupAlert) return;
    if (alertTimer) clearTimeout(alertTimer);
    popupAlert.textContent = message;
    popupAlert.className = `alert alert-${type}`;
    alertTimer = setTimeout(() => {
      popupAlert.classList.add('hidden');
    }, 2600);
  }

  function setCreationExpanded(expanded, focusInput = false) {
    isCreationExpanded = expanded;
    if (creationBody) creationBody.classList.toggle('hidden', !expanded);
    if (toggleCreateBtn) toggleCreateBtn.setAttribute('aria-expanded', String(expanded));
    if (expanded && focusInput && presetNameInput) {
      presetNameInput.focus();
    }
  }

  if (toggleCreateBtn) {
    toggleCreateBtn.addEventListener('click', () => {
      const next = !(isCreationExpanded === true);
      setCreationExpanded(next, next);
    });
  }

  // --- Settings View Toggle ---
  function setSettingsOpen(open) {
    isSettingsOpen = open;
    if (open && openMenuKey) {
      openMenuKey = null;
      document.querySelectorAll('body > .preset-more-menu').forEach(el => el.remove());
    }
    mainView.classList.toggle('hidden', open);
    settingsPanel.classList.toggle('hidden', !open);
    settingsToggle.classList.toggle('active', open);
    footerToggleBtn.textContent = open ? t('backToPresets') : t('settings');
  }

  settingsToggle.addEventListener('click', () => setSettingsOpen(!isSettingsOpen));
  if (settingsBackBtn) {
    settingsBackBtn.addEventListener('click', () => setSettingsOpen(false));
  }
  footerToggleBtn.addEventListener('click', () => setSettingsOpen(!isSettingsOpen));

  document.addEventListener('click', (e) => {
    if (openMenuKey && !e.target.closest('.preset-more-wrap') && !e.target.closest('.preset-more-menu')) {
      openMenuKey = null;
      renderPresets();
    }
  });

  if (popupBody) {
    popupBody.addEventListener('scroll', () => {
      if (openMenuKey) {
        openMenuKey = null;
        renderPresets();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (openMenuKey || confirmAction || expandedItem) {
      openMenuKey = null;
      confirmAction = null;
      expandedItem = null;
      renderPresets();
    } else if (isSettingsOpen) {
      setSettingsOpen(false);
    }
  });

  // --- Preferences Logic ---
  function syncSettingsUI() {
    if (settingExcludePasswords) settingExcludePasswords.checked = Boolean(settings.excludePasswords);
    if (settingAutoFillLoad) settingAutoFillLoad.checked = Boolean(settings.autoFillOnLoad);
    if (settingContextMenu) settingContextMenu.checked = Boolean(settings.contextMenuEnabled);
    if (settingContentEditable) settingContentEditable.checked = Boolean(settings.enableContentEditable);
  }

  async function saveSetting(key, value) {
    settings[key] = value;
    await chrome.storage.local.set({ settings });
  }

  chrome.storage.local.get(['settings'], (res) => {
    settings = { ...DEFAULT_SETTINGS, ...(res.settings || {}) };
    syncSettingsUI();
  });

  if (settingExcludePasswords) {
    settingExcludePasswords.addEventListener('change', (e) => saveSetting('excludePasswords', e.target.checked));
  }
  if (settingAutoFillLoad) {
    settingAutoFillLoad.addEventListener('change', (e) => saveSetting('autoFillOnLoad', e.target.checked));
  }
  if (settingContextMenu) {
    settingContextMenu.addEventListener('change', (e) => saveSetting('contextMenuEnabled', e.target.checked));
  }
  if (settingContentEditable) {
    settingContentEditable.addEventListener('change', (e) => saveSetting('enableContentEditable', e.target.checked));
  }

  // --- Scope Switch ---
  function setScope(scope) {
    selectedScope = scope === 'global' ? 'global' : 'site';
    scopeSiteBtn.classList.toggle('active', selectedScope === 'site');
    scopeGlobalBtn.classList.toggle('active', selectedScope === 'global');
  }

  scopeSiteBtn.addEventListener('click', () => setScope('site'));
  scopeGlobalBtn.addEventListener('click', () => setScope('global'));

  // --- Search ---
  presetSearchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value.trim().toLowerCase();
    if (clearSearchBtn) clearSearchBtn.classList.toggle('hidden', !searchQuery);
    renderPresets();
  });

  if (clearSearchBtn) {
    clearSearchBtn.addEventListener('click', () => {
      searchQuery = '';
      presetSearchInput.value = '';
      clearSearchBtn.classList.add('hidden');
      presetSearchInput.focus();
      renderPresets();
    });
  }

  // --- Language Logic ---
  function updateLanguage(lang) {
    currentLang = lang;
    langText.textContent = lang.toUpperCase();

    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      el.textContent = t(key);
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      el.placeholder = t(el.getAttribute('data-i18n-placeholder'));
    });

    document.querySelectorAll('[data-i18n-title]').forEach(el => {
      el.title = t(el.getAttribute('data-i18n-title'));
    });

    footerToggleBtn.textContent = isSettingsOpen ? t('backToPresets') : t('settings');
    renderPresets();
  }

  chrome.storage.local.get(['lang'], (result) => {
    if (result.lang && translations[result.lang]) {
      updateLanguage(result.lang);
    } else {
      updateLanguage('en');
    }
  });

  langToggle.addEventListener('click', () => {
    const newLang = currentLang === 'en' ? 'bn' : 'en';
    updateLanguage(newLang);
    chrome.storage.local.set({ lang: newLang });
  });

  // --- Theme Logic ---
  function applyTheme(theme) {
    const effective = theme === 'dark' ? 'dark' : 'light';
    currentTheme = effective;
    document.body.setAttribute('data-theme', effective);
    const shapes = effective === 'dark' ? THEME_ICON_SHAPES.sun : THEME_ICON_SHAPES.moon;
    if (themeToggleIcon) {
      themeToggleIcon.replaceChildren(createSvgIcon(shapes));
    }
  }

  chrome.storage.local.get(['theme'], (result) => {
    applyTheme(result.theme === 'dark' ? 'dark' : 'light');
  });

  themeToggle.addEventListener('click', () => {
    const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
    chrome.storage.local.set({ theme: nextTheme });
  });

  // --- Support Copy Buttons ---
  document.querySelectorAll('.support-copy-btn[data-copy]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy;
      const labelEl = btn.querySelector('.copy-btn-label');
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        }
        if (labelEl) {
          const prev = labelEl.textContent;
          labelEl.textContent = 'Copied';
          setTimeout(() => {
            labelEl.textContent = prev;
          }, 1600);
        }
        showPopupAlert(`Copied ${btn.dataset.copyLabel || 'value'}.`, 'success');
      } catch (err) {
        console.warn('Clipboard copy failed', err);
      }
    });
  });

  // --- Helpers ---
  async function getActiveTab() {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    return tabs[0];
  }

  function getHostname(url) {
    try {
      const u = new URL(url);
      if (u.protocol !== 'http:' && u.protocol !== 'https:' && u.protocol !== 'file:') return null;
      return u.hostname || 'local';
    } catch (e) {
      return null;
    }
  }

  function getStorageKey(url, scope = 'site') {
    if (scope === 'global') return 'presets_global';
    const host = getHostname(url);
    return host ? `presets_${host}` : null;
  }

  async function sendToTab(tab, message) {
    try {
      return await chrome.tabs.sendMessage(tab.id, message);
    } catch (err) {
      const msg = String((err && err.message) || '');
      const isMissingReceiver =
        msg.includes('Could not establish connection') ||
        msg.includes('Receiving end does not exist');
      if (!isMissingReceiver || !getHostname(tab.url) || !chrome.scripting) {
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

  // --- Rendering ---
  async function renderPresets() {
    const tab = await getActiveTab();
    if (!tab || !tab.url) return;

    const hostname = getHostname(tab.url);
    if (currentSitePill) {
      if (hostname) {
        currentSitePill.textContent = hostname;
        currentSitePill.title = hostname;
        currentSitePill.classList.remove('hidden');
      } else {
        currentSitePill.classList.add('hidden');
      }
    }
    const siteKey = hostname ? `presets_${hostname}` : null;
    const defaultKey = hostname ? `defaultPreset_${hostname}` : null;

    const keysToFetch = ['presets_global'];
    if (siteKey) keysToFetch.push(siteKey);
    if (defaultKey) keysToFetch.push(defaultKey);

    const result = await chrome.storage.local.get(keysToFetch);
    const sitePresets = siteKey ? (result[siteKey] || {}) : {};
    const globalPresets = result.presets_global || {};
    const defaultPreset = defaultKey ? result[defaultKey] : null;

    if (isCreationExpanded === null) {
      const hasSitePresets = Object.keys(sitePresets).length > 0;
      setCreationExpanded(!hasSitePresets, !hasSitePresets);
    }

    const allItems = [
      ...Object.keys(sitePresets).sort().map(name => ({ scope: 'site', name, data: sitePresets[name] })),
      ...Object.keys(globalPresets).sort().map(name => ({ scope: 'global', name, data: globalPresets[name] }))
    ];

    const filteredItems = searchQuery
      ? allItems.filter(item => item.name.toLowerCase().includes(searchQuery))
      : allItems;

    presetsCountBadge.textContent = String(allItems.length);
    if (presetsCard) {
      presetsCard.classList.remove('hidden');
    }
    if (presetSearchWrap) {
      presetSearchWrap.classList.toggle('hidden', allItems.length < 3 && !searchQuery);
    }
    document.querySelectorAll('body > .preset-more-menu').forEach(el => el.remove());
    presetsList.replaceChildren();

    if (!siteKey && allItems.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      const iconWrap = document.createElement('div');
      iconWrap.className = 'empty-state-icon';
      iconWrap.appendChild(createSvgIcon([
        ['rect', { x: '3', y: '11', width: '18', height: '11', rx: '2', ry: '2' }],
        ['path', { d: 'M7 11V7a5 5 0 0 1 10 0v4' }]
      ], 'icon-svg icon-svg-lg'));
      const msg = document.createElement('div');
      msg.textContent = t('cannotSave');
      empty.append(iconWrap, msg);
      presetsList.appendChild(empty);
      return;
    }

    if (filteredItems.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      const iconWrap = document.createElement('div');
      iconWrap.className = 'empty-state-icon';
      iconWrap.appendChild(createSvgIcon([
        ['path', { d: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' }],
        ['polyline', { points: '14 2 14 8 20 8' }]
      ], 'icon-svg icon-svg-lg'));
      const msg = document.createElement('div');
      msg.textContent = searchQuery ? t('noMatchingPresets') : t('noPresets');
      empty.append(iconWrap, msg);
      presetsList.appendChild(empty);
      return;
    }

    filteredItems.forEach(({ scope, name, data: presetData }, idx) => {
      const itemKey = `${scope}::${name}`;
      const isDefault = Boolean(defaultPreset && defaultPreset.name === name && defaultPreset.scope === scope);

      const item = document.createElement('div');
      item.className = 'preset-item';
      if (openMenuKey === itemKey) item.classList.add('menu-open');

      const topRow = document.createElement('div');
      topRow.className = 'preset-item-top';

      // Info Section (click-to-fill)
      const info = document.createElement('div');
      info.className = 'preset-info';
      info.title = t('fillForm');
      info.addEventListener('click', () => fillPreset(name, presetData));

      const nameEl = document.createElement('div');
      nameEl.className = 'preset-name';
      nameEl.textContent = name;
      if (scope === 'global') {
        const gBadge = document.createElement('span');
        gBadge.className = 'preset-scope-badge';
        gBadge.textContent = t('globalBadge');
        nameEl.appendChild(gBadge);
      }
      if (isDefault) {
        const dBadge = document.createElement('span');
        dBadge.className = 'preset-scope-badge';
        dBadge.textContent = t('defaultBadge');
        nameEl.appendChild(dBadge);
      }

      const metaEl = document.createElement('div');
      metaEl.className = 'preset-meta';
      const fieldCount = Object.keys(presetData).length;
      const fieldLabel = fieldCount !== 1 ? t('fields') : t('field');
      metaEl.textContent = `${fieldCount} ${fieldLabel}`;

      info.append(nameEl, metaEl);

      // Actions Section: Fill first, View, Three-dot menu (Edit, Sync, Default, Delete)
      const actions = document.createElement('div');
      actions.className = 'preset-actions';

      // 1. Fill Button (First)
      const fillBtn = document.createElement('button');
      fillBtn.type = 'button';
      fillBtn.className = 'btn-primary btn-sm fill-action';
      fillBtn.title = t('fillForm');
      fillBtn.appendChild(createSvgIcon([
        ['polygon', { points: '5 3 19 12 5 21 5 3' }]
      ], 'icon-svg icon-svg-sm'));
      const fillLabel = document.createElement('span');
      fillLabel.textContent = t('fillBtnShort');
      fillBtn.appendChild(fillLabel);
      fillBtn.addEventListener('click', () => fillPreset(name, presetData));
      actions.appendChild(fillBtn);

      // 2. View Button (Eye)
      const viewBtn = document.createElement('button');
      viewBtn.type = 'button';
      viewBtn.className = 'btn-icon btn-sm view-action';
      if (expandedItem && expandedItem.key === itemKey && expandedItem.mode === 'view') {
        viewBtn.classList.add('active');
      }
      viewBtn.title = t('viewData');
      viewBtn.appendChild(createSvgIcon([
        ['path', { d: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z' }],
        ['circle', { cx: '12', cy: '12', r: '3' }]
      ], 'icon-svg icon-svg-sm'));
      viewBtn.addEventListener('click', () => {
        const isSameView = expandedItem && expandedItem.key === itemKey && expandedItem.mode === 'view';
        expandedItem = isSameView ? null : { key: itemKey, mode: 'view' };
        openMenuKey = null;
        confirmAction = null;
        renderPresets();
      });
      actions.appendChild(viewBtn);

      // 3. Three-Dot More Menu
      const moreWrap = document.createElement('div');
      moreWrap.className = 'preset-more-wrap';

      const moreBtn = document.createElement('button');
      moreBtn.type = 'button';
      moreBtn.className = 'btn-icon btn-sm more-action';
      if (openMenuKey === itemKey) moreBtn.classList.add('active');
      moreBtn.title = 'More actions';
      moreBtn.appendChild(createSvgIcon([
        ['circle', { cx: '12', cy: '5', r: '1.5', fill: 'currentColor' }],
        ['circle', { cx: '12', cy: '12', r: '1.5', fill: 'currentColor' }],
        ['circle', { cx: '12', cy: '19', r: '1.5', fill: 'currentColor' }]
      ], 'icon-svg icon-svg-sm'));
      moreBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openMenuKey = openMenuKey === itemKey ? null : itemKey;
        renderPresets();
      });
      moreWrap.appendChild(moreBtn);

      if (openMenuKey === itemKey) {
        const menu = document.createElement('div');
        menu.className = 'preset-more-menu';

        // Edit Preset
        const editMenuItem = document.createElement('button');
        editMenuItem.type = 'button';
        editMenuItem.className = 'preset-menu-item';
        editMenuItem.appendChild(createSvgIcon([
          ['path', { d: 'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7' }],
          ['path', { d: 'M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z' }]
        ], 'icon-svg icon-svg-sm'));
        editMenuItem.appendChild(document.createTextNode(t('editPreset')));
        editMenuItem.addEventListener('click', () => {
          openMenuKey = null;
          confirmAction = null;
          expandedItem = { key: itemKey, mode: 'edit' };
          renderPresets();
        });
        menu.appendChild(editMenuItem);

        // Sync from Page
        const syncMenuItem = document.createElement('button');
        syncMenuItem.type = 'button';
        syncMenuItem.className = 'preset-menu-item';
        syncMenuItem.appendChild(createSvgIcon([
          ['polyline', { points: '23 4 23 10 17 10' }],
          ['path', { d: 'M20.49 15a9 9 0 1 1-2.12-9.36L23 10' }]
        ], 'icon-svg icon-svg-sm'));
        syncMenuItem.appendChild(document.createTextNode(t('syncFromPage')));
        syncMenuItem.addEventListener('click', () => {
          openMenuKey = null;
          confirmAction = { key: itemKey, scope, name, type: 'update' };
          expandedItem = null;
          renderPresets();
        });
        menu.appendChild(syncMenuItem);

        // Set / Unset Default
        if (defaultKey) {
          const defaultMenuItem = document.createElement('button');
          defaultMenuItem.type = 'button';
          defaultMenuItem.className = `preset-menu-item${isDefault ? ' is-default' : ''}`;
          defaultMenuItem.appendChild(createSvgIcon([
            ['polygon', {
              points: '12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2',
              fill: isDefault ? 'currentColor' : 'none'
            }]
          ], 'icon-svg icon-svg-sm'));
          defaultMenuItem.appendChild(document.createTextNode(isDefault ? t('unsetDefault') : t('setDefault')));
          defaultMenuItem.addEventListener('click', () => {
            openMenuKey = null;
            toggleDefaultPreset(defaultKey, scope, name, isDefault);
          });
          menu.appendChild(defaultMenuItem);
        }

        const divider = document.createElement('div');
        divider.className = 'preset-menu-divider';
        menu.appendChild(divider);

        // Delete
        const deleteMenuItem = document.createElement('button');
        deleteMenuItem.type = 'button';
        deleteMenuItem.className = 'preset-menu-item danger';
        deleteMenuItem.appendChild(createSvgIcon([
          ['polyline', { points: '3 6 5 6 21 6' }],
          ['path', { d: 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' }]
        ], 'icon-svg icon-svg-sm'));
        deleteMenuItem.appendChild(document.createTextNode(t('deletePreset')));
        deleteMenuItem.addEventListener('click', () => {
          openMenuKey = null;
          confirmAction = { key: itemKey, scope, name, type: 'delete' };
          expandedItem = null;
          renderPresets();
        });
        menu.appendChild(deleteMenuItem);

        document.body.appendChild(menu);
        requestAnimationFrame(() => {
          const btnRect = moreBtn.getBoundingClientRect();
          const menuHeight = menu.offsetHeight || 130;
          menu.style.right = `${Math.max(6, window.innerWidth - btnRect.right)}px`;
          if (btnRect.bottom + 4 + menuHeight > window.innerHeight - 6) {
            menu.style.top = `${Math.max(6, btnRect.top - menuHeight - 4)}px`;
          } else {
            menu.style.top = `${btnRect.bottom + 4}px`;
          }
        });
      }

      actions.appendChild(moreWrap);
      topRow.append(info, actions);
      item.appendChild(topRow);

      // Inline Read-Only View Drawer
      if (expandedItem && expandedItem.key === itemKey && expandedItem.mode === 'view') {
        const drawer = document.createElement('div');
        drawer.className = 'preset-detail-drawer';
        const entries = Object.entries(presetData);
        if (entries.length === 0) {
          const emptyNote = document.createElement('div');
          emptyNote.className = 'text-muted';
          emptyNote.style.fontSize = '10.5px';
          emptyNote.textContent = t('noFieldsData');
          drawer.appendChild(emptyNote);
        } else {
          entries.forEach(([fieldKey, details]) => {
            const parts = fieldKey.split(':');
            const labelId = parts.slice(1).join(':');
            let val = details.value;
            if (details.isPassword) val = '••••••••';
            else if (details.type === 'checkbox') val = details.value ? 'Checked' : 'Unchecked';
            else if (details.type === 'radio') val = `Selected: ${details.value}`;
            else if (Array.isArray(details.value)) val = details.value.join(', ');

            const row = document.createElement('div');
            row.className = 'preset-view-row';

            const kEl = document.createElement('span');
            kEl.className = 'preset-detail-key';
            kEl.textContent = labelId;
            kEl.title = fieldKey;

            const vEl = document.createElement('span');
            vEl.className = 'preset-view-val';
            vEl.textContent = String(val ?? '');
            vEl.title = details.isPassword ? '' : String(val ?? '');

            row.append(kEl, vEl);
            drawer.appendChild(row);
          });
        }
        item.appendChild(drawer);
      }

      // Inline Detail & Editor Drawer
      if (expandedItem && expandedItem.key === itemKey && expandedItem.mode === 'edit') {
        const drawer = document.createElement('div');
        drawer.className = 'preset-detail-drawer';

        // Rename input
        const renameRow = document.createElement('div');
        renameRow.className = 'preset-rename-row';
        const renameInput = document.createElement('input');
        renameInput.type = 'text';
        renameInput.className = 'preset-rename-input';
        renameInput.value = name;
        renameRow.appendChild(renameInput);
        drawer.appendChild(renameRow);

        const draftData = JSON.parse(JSON.stringify(presetData));
        const entries = Object.entries(draftData);

        if (entries.length === 0) {
          const emptyNote = document.createElement('div');
          emptyNote.className = 'text-muted';
          emptyNote.style.fontSize = '10.5px';
          emptyNote.textContent = t('noFieldsData');
          drawer.appendChild(emptyNote);
        } else {
          entries.forEach(([fieldKey, details]) => {
            const parts = fieldKey.split(':');
            const labelId = parts.slice(1).join(':');

            const row = document.createElement('div');
            row.className = 'preset-detail-row';

            const kEl = document.createElement('span');
            kEl.className = 'preset-detail-key';
            kEl.textContent = labelId;
            kEl.title = fieldKey;

            let valControl;
            if (details.type === 'checkbox') {
              valControl = document.createElement('input');
              valControl.type = 'checkbox';
              valControl.checked = Boolean(details.value);
              valControl.addEventListener('change', () => {
                draftData[fieldKey].value = valControl.checked;
              });
            } else {
              valControl = document.createElement('input');
              valControl.type = details.isPassword ? 'password' : 'text';
              valControl.className = 'preset-detail-input';
              valControl.value = Array.isArray(details.value) ? details.value.join(', ') : String(details.value ?? '');
              valControl.addEventListener('input', () => {
                if (details.type === 'multiselect') {
                  draftData[fieldKey].value = valControl.value.split(',').map(s => s.trim()).filter(Boolean);
                } else {
                  draftData[fieldKey].value = valControl.value;
                }
              });
            }

            const removeFieldBtn = document.createElement('button');
            removeFieldBtn.type = 'button';
            removeFieldBtn.className = 'btn-icon btn-sm preset-field-remove-btn';
            removeFieldBtn.title = 'Remove field';
            removeFieldBtn.textContent = '×';
            removeFieldBtn.addEventListener('click', () => {
              delete draftData[fieldKey];
              row.remove();
              const remaining = Object.keys(draftData).length;
              metaEl.textContent = `${remaining} ${remaining !== 1 ? t('fields') : t('field')}`;
            });

            row.append(kEl, valControl, removeFieldBtn);
            drawer.appendChild(row);
          });
        }

        const drawerActions = document.createElement('div');
        drawerActions.className = 'preset-drawer-actions';

        const closeDrawerBtn = document.createElement('button');
        closeDrawerBtn.type = 'button';
        closeDrawerBtn.className = 'btn-ghost btn-sm';
        closeDrawerBtn.textContent = t('cancel');
        closeDrawerBtn.addEventListener('click', () => {
          expandedItem = null;
          renderPresets();
        });

        const saveChangesBtn = document.createElement('button');
        saveChangesBtn.type = 'button';
        saveChangesBtn.className = 'btn-primary btn-sm';
        saveChangesBtn.textContent = t('saveChanges');
        saveChangesBtn.addEventListener('click', async () => {
          const newName = renameInput.value.trim();
          if (!newName) {
            showPopupAlert(t('enterName'), 'danger');
            return;
          }
          await saveEditedPreset(scope, name, newName, draftData, defaultKey, isDefault);
        });

        drawerActions.append(closeDrawerBtn, saveChangesBtn);
        drawer.appendChild(drawerActions);
        item.appendChild(drawer);
      }

      // Inline Confirm Row
      if (confirmAction && confirmAction.key === itemKey) {
        const isDelete = confirmAction.type === 'delete';
        const confirmRow = document.createElement('div');
        confirmRow.className = 'preset-confirm-row';

        const promptText = document.createElement('span');
        promptText.textContent = isDelete ? t('confirmDeletePrompt') : t('confirmUpdatePrompt');

        const btnGroup = document.createElement('div');
        btnGroup.className = 'preset-confirm-btns';

        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'btn-ghost btn-sm';
        cancelBtn.textContent = t('cancel');
        cancelBtn.addEventListener('click', () => {
          confirmAction = null;
          renderPresets();
        });

        const okBtn = document.createElement('button');
        okBtn.type = 'button';
        okBtn.className = isDelete ? 'btn-danger btn-sm' : 'btn-primary btn-sm';
        okBtn.textContent = isDelete ? t('confirmDeleteBtn') : t('confirmUpdateBtn');
        okBtn.addEventListener('click', () => {
          confirmAction = null;
          if (isDelete) {
            deletePreset(scope, name);
          } else {
            updatePreset(scope, name);
          }
        });

        btnGroup.append(cancelBtn, okBtn);
        confirmRow.append(promptText, btnGroup);
        item.appendChild(confirmRow);
      }

      presetsList.appendChild(item);
    });
  }

  // --- Actions ---
  async function toggleDefaultPreset(defaultKey, scope, name, isDefault) {
    if (isDefault) {
      await chrome.storage.local.remove([defaultKey]);
      showPopupAlert(t('defaultCleared'), 'info');
    } else {
      await chrome.storage.local.set({ [defaultKey]: { scope, name } });
      showPopupAlert(`${t('defaultSet')} "${name}"`, 'success');
    }
    renderPresets();
  }

  async function saveEditedPreset(scope, oldName, newName, updatedData, defaultKey, wasDefault) {
    const tab = await getActiveTab();
    if (!tab) return;
    const key = getStorageKey(tab.url, scope);
    if (!key) return;

    const res = await chrome.storage.local.get([key]);
    const presets = res[key] || {};

    if (newName !== oldName && presets[newName]) {
      showPopupAlert(t('nameExists'), 'danger');
      return;
    }

    if (newName !== oldName) {
      delete presets[oldName];
    }
    presets[newName] = updatedData;
    await chrome.storage.local.set({ [key]: presets });

    if (wasDefault && defaultKey && newName !== oldName) {
      await chrome.storage.local.set({ [defaultKey]: { scope, name: newName } });
    }

    expandedItem = null;
    showPopupAlert(t('presetUpdated'), 'success');
    renderPresets();
  }

  async function updatePreset(scope, name) {
    const tab = await getActiveTab();
    if (!tab) return;

    try {
      const response = await sendToTab(tab, { action: 'GET_FORM_DATA' });
      if (response && response.data) {
        const key = getStorageKey(tab.url, scope);
        if (!key) return;
        const result = await chrome.storage.local.get([key]);
        const presets = result[key] || {};
        presets[name] = response.data;
        await chrome.storage.local.set({ [key]: presets });

        showPopupAlert(`${t('updated')} "${name}"`, 'success');
        renderPresets();
      } else {
        showPopupAlert(t('failedCollect'), 'danger');
      }
    } catch (error) {
      console.error(error);
      if (error.message.includes('Could not establish connection') || error.message.includes('Receiving end does not exist')) {
        showPopupAlert(t('refreshPage'), 'danger');
      } else {
        showPopupAlert(t('errorUpdating'), 'danger');
      }
    }
  }

  saveBtn.addEventListener('click', async () => {
    const name = presetNameInput.value.trim();
    if (!name) {
      showPopupAlert(t('enterName'), 'danger');
      return;
    }

    const tab = await getActiveTab();
    if (!tab) return;

    const key = getStorageKey(tab.url, selectedScope);
    if (!key) {
      showPopupAlert(t('cannotSave'), 'danger');
      return;
    }

    try {
      const response = await Promise.race([
        sendToTab(tab, { action: 'GET_FORM_DATA' }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 1500))
      ]);

      if (response && response.data) {
        const result = await chrome.storage.local.get([key]);
        const presets = result[key] || {};
        presets[name] = response.data;
        await chrome.storage.local.set({ [key]: presets });

        presetNameInput.value = '';
        showPopupAlert(t('presetSaved'), 'success');
        renderPresets();
      } else {
        showPopupAlert(t('failedCollect'), 'danger');
      }
    } catch (error) {
      console.error(error);
      showPopupAlert(t('refreshPage'), 'danger');
    }
  });

  presetNameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      saveBtn.click();
    }
  });

  fakeFillBtn.addEventListener('click', async () => {
    const tab = await getActiveTab();
    if (!tab) return;

    try {
      await sendToTab(tab, { action: 'FAKE_FILL_DATA' });
      showPopupAlert(t('fakeFilled'), 'success');
    } catch (error) {
      console.error(error);
      showPopupAlert(t('refreshPage'), 'danger');
    }
  });

  clearFormBtn.addEventListener('click', async () => {
    const tab = await getActiveTab();
    if (!tab) return;

    try {
      await sendToTab(tab, { action: 'CLEAR_FORM_DATA' });
      showPopupAlert(t('formCleared'), 'info');
    } catch (error) {
      console.error(error);
      showPopupAlert(t('refreshPage'), 'danger');
    }
  });

  async function fillPreset(name, data) {
    const tab = await getActiveTab();
    if (!tab) return;

    try {
      await sendToTab(tab, { action: 'FILL_FORM_DATA', data });
      showPopupAlert(`${t('filled')} "${name}"`, 'success');
    } catch (error) {
      console.error(error);
      if (error.message.includes('Could not establish connection') || error.message.includes('Receiving end does not exist')) {
        showPopupAlert(t('refreshPage'), 'danger');
      } else {
        showPopupAlert(t('errorFilling'), 'danger');
      }
    }
  }

  async function deletePreset(scope, name) {
    const tab = await getActiveTab();
    if (!tab) return;
    const key = getStorageKey(tab.url, scope);
    if (!key) return;
    const result = await chrome.storage.local.get([key]);
    const presets = result[key] || {};

    delete presets[name];
    await chrome.storage.local.set({ [key]: presets });

    const hostname = getHostname(tab.url);
    if (hostname) {
      const defaultKey = `defaultPreset_${hostname}`;
      const defRes = await chrome.storage.local.get([defaultKey]);
      if (defRes[defaultKey] && defRes[defaultKey].name === name && defRes[defaultKey].scope === scope) {
        await chrome.storage.local.remove([defaultKey]);
      }
    }

    showPopupAlert(t('presetDeleted'), 'info');
    renderPresets();
  }

  // --- Export / Import ---
  exportBtn.addEventListener('click', async () => {
    const data = await chrome.storage.local.get(null);
    const exportData = {};
    let count = 0;
    for (const [key, value] of Object.entries(data)) {
      if (key.startsWith('presets_') || key.startsWith('defaultPreset_') || key === 'settings') {
        exportData[key] = value;
        if (key.startsWith('presets_')) count++;
      }
    }

    if (count === 0) {
      showPopupAlert(t('noDataToExport'), 'danger');
      return;
    }

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const timestamp = new Date().toISOString().slice(0, 10);
    a.download = `magic-filler-backup-${timestamp}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });

  importBtn.addEventListener('click', () => {
    importFile.click();
  });

  importFile.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const importedData = JSON.parse(event.target.result);
        if (typeof importedData !== 'object' || importedData === null) {
          throw new Error('Invalid JSON');
        }
        await chrome.storage.local.set(importedData);
        if (importedData.settings) {
          settings = { ...DEFAULT_SETTINGS, ...importedData.settings };
          syncSettingsUI();
        }
        showPopupAlert(t('importSuccess'), 'success');
        renderPresets();
        importFile.value = '';
      } catch (err) {
        console.error(err);
        showPopupAlert(t('importError'), 'danger');
        importFile.value = '';
      }
    };
    reader.readAsText(file);
  });

  // Initial render
  renderPresets();
});
