// Deep query helper that also traverses open Shadow DOMs
function querySelectorAllDeep(selector, root = document) {
  const results = [];
  const collect = (node) => {
    if (!node || !node.querySelectorAll) return;
    results.push(...node.querySelectorAll(selector));
    const all = node.querySelectorAll('*');
    for (let i = 0; i < all.length; i++) {
      if (all[i].shadowRoot) {
        collect(all[i].shadowRoot);
      }
    }
  };
  collect(root);
  return results;
}

// Detect likely auto-generated / ephemeral DOM IDs across frameworks
function isLikelyGeneratedId(id) {
  if (!id) return true;
  if (id.includes(':')) return true;
  if (/^(z_|zk_|ext-gen|ember\d|mui-|el-id-|headlessui-|radix-|react-select-)/i.test(id)) return true;
  if (/[_-][0-9a-f]{5,}$/i.test(id)) return true;
  if (/^[a-z]{1,4}_[0-9a-z]{4,}$/i.test(id)) return true;
  return false;
}

// Find a human-readable label for an element using standard HTML & layout cues
function getAccessibleLabel(element) {
  if (element.id) {
    try {
      const label = document.querySelector(`label[for="${CSS.escape(element.id)}"]`);
      if (label && label.innerText) {
        const text = label.innerText.replace(/\s+/g, ' ').trim();
        if (text.length > 0 && text.length < 100) return text;
      }
    } catch (e) { }
  }

  const labelledBy = element.getAttribute('aria-labelledby');
  if (labelledBy) {
    const parts = labelledBy.split(/\s+/)
      .map(id => document.getElementById(id)?.innerText?.trim())
      .filter(Boolean);
    if (parts.length > 0) {
      const text = parts.join(' ').replace(/\s+/g, ' ').trim();
      if (text.length > 0 && text.length < 100) return text;
    }
  }

  const parentLabel = element.closest('label');
  if (parentLabel && parentLabel.innerText) {
    const text = parentLabel.innerText.replace(/\s+/g, ' ').trim();
    if (text.length > 0 && text.length < 100) return text;
  }

  // Table-based form layouts: check previous cell in the same row
  const cell = element.closest('td');
  if (cell && cell.previousElementSibling) {
    const prevText = (cell.previousElementSibling.innerText || '').replace(/\s+/g, ' ').trim();
    if (prevText.length > 0 && prevText.length < 80) return prevText;
  }

  return null;
}

// Helper to generate a stable selector or identifier for an element
// Index is provided as a fallback strategy based on DOM order
function getElementSignature(element, index) {
  // 1. Name attribute (Standard, usually stable)
  if (element.name) {
    return { type: 'name', value: element.name };
  }

  // 2. Data Attributes (Common in SPAs/Testing)
  const testId = element.getAttribute('data-testid') ||
    element.getAttribute('data-test') ||
    element.getAttribute('data-cy') ||
    element.getAttribute('data-qa');
  if (testId) {
    return { type: 'testid', value: testId };
  }

  // 3. Stable ID attribute (skip generated/ephemeral IDs so labels take priority)
  if (element.id && !isLikelyGeneratedId(element.id)) {
    return { type: 'id', value: element.id };
  }

  // 4. Accessible / Visible Label Text (User-centric stability)
  const labelText = getAccessibleLabel(element);
  if (labelText) {
    return { type: 'label', value: labelText };
  }

  // 5. Placeholder
  if (element.placeholder) {
    return { type: 'placeholder', value: element.placeholder };
  }

  // 6. Aria Label / Title
  if (element.ariaLabel) {
    return { type: 'aria', value: element.ariaLabel };
  }
  if (element.title) {
    return { type: 'title', value: element.title };
  }

  // 7. Generated ID (better than pure DOM index if it happens to persist in-session)
  if (element.id) {
    return { type: 'id', value: element.id };
  }

  // 8. Fallback: DOM Index (Fragile to layout changes, but works for static forms)
  return { type: 'idx', value: index };
}

// Helper to set values in a way that modern frameworks & native listeners detect
function setNativeValue(element, value) {
  const strValue = value == null ? '' : String(value);
  const lastValue = element.value;
  element.value = strValue;

  // Value tracker support for controlled inputs
  const tracker = element._valueTracker;
  if (tracker) {
    tracker.setValue(lastValue);
  }

  // Invoke native prototype setter to bypass framework property overrides
  const prototype = Object.getPrototypeOf(element);
  const prototypeValueSetter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set;
  if (prototypeValueSetter) {
    prototypeValueSetter.call(element, strValue);
  }

  // Dispatch standard InputEvent + change event
  try {
    element.dispatchEvent(new InputEvent('input', {
      bubbles: true,
      cancelable: true,
      inputType: 'insertText',
      data: strValue
    }));
  } catch (e) {
    element.dispatchEvent(new Event('input', { bubbles: true }));
  }
  element.dispatchEvent(new Event('change', { bubbles: true }));
}

// Helper to set checked state for React compatibility
function setNativeChecked(element, value) {
  const lastValue = element.checked;
  element.checked = value;

  const tracker = element._valueTracker;
  if (tracker) {
    tracker.setValue(lastValue);
  }

  const prototype = Object.getPrototypeOf(element);
  const prototypeCheckedSetter = Object.getOwnPropertyDescriptor(prototype, 'checked')?.set;
  if (prototypeCheckedSetter) {
    prototypeCheckedSetter.call(element, value);
  }

  element.dispatchEvent(new Event('click', { bubbles: true }));
  element.dispatchEvent(new Event('input', { bubbles: true }));
  element.dispatchEvent(new Event('change', { bubbles: true }));
}

const DEFAULT_SETTINGS = {
  excludePasswords: true,
  autoFillOnLoad: false,
  contextMenuEnabled: true,
  enableContentEditable: true
};

async function getExtensionSettings() {
  try {
    const res = await chrome.storage.local.get(['settings']);
    return { ...DEFAULT_SETTINGS, ...(res.settings || {}) };
  } catch (e) {
    return { ...DEFAULT_SETTINGS };
  }
}

function getContentEditableElements() {
  const candidates = querySelectorAllDeep('[contenteditable="true"], [contenteditable=""]');
  return candidates.filter((el) => {
    if (el.offsetParent === null) return false;
    const parentEditable = el.parentElement && el.parentElement.closest('[contenteditable="true"], [contenteditable=""]');
    return !parentEditable;
  });
}

function getFallbackLabel(element) {
  const raw = getAccessibleLabel(element) || element.placeholder || element.ariaLabel || element.title || '';
  const cleaned = raw.replace(/\s+/g, ' ').trim();
  return cleaned.length > 0 && cleaned.length < 100 ? cleaned : null;
}

function normalizeLabel(text) {
  return String(text || '')
    .replace(/[*:\s]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

// Function to collect data from all forms/inputs on the page
async function getFormData() {
  console.log('[MagicFormFiller] Collecting form data...');
  const settings = await getExtensionSettings();
  const inputs = querySelectorAllDeep('input, select, textarea');
  const data = {};
  let capturedCount = 0;

  inputs.forEach((input, index) => {
    // Ignore invalid or irrelevant inputs
    if (input.disabled || input.readOnly || input.type === 'hidden' || input.type === 'submit' || input.type === 'button' || input.type === 'file') return;

    // Respect Exclude Passwords setting
    if (settings.excludePasswords && input.type === 'password') return;

    // Ignore invisible inputs (checks if it takes up space in layout)
    if (input.offsetParent === null) return;

    const signature = getElementSignature(input, index);
    if (!signature) {
      console.warn('[MagicFormFiller] Could not generate signature for', input);
      return;
    }

    const key = `${signature.type}:${signature.value}`;
    const fallbackLabel = getFallbackLabel(input);

    if (input.type === 'checkbox') {
      const entry = { value: input.checked, type: 'checkbox' };
      if (fallbackLabel) entry.label = fallbackLabel;
      data[key] = entry;
      capturedCount++;
    } else if (input.type === 'radio') {
      if (input.checked) {
        const entry = { value: input.value, type: 'radio' };
        if (fallbackLabel) entry.label = fallbackLabel;
        data[key] = entry;
        capturedCount++;
      }
    } else if (input.tagName === 'SELECT' && input.multiple) {
      const selectedValues = Array.from(input.selectedOptions).map(opt => opt.value);
      const entry = { value: selectedValues, type: 'multiselect' };
      if (fallbackLabel) entry.label = fallbackLabel;
      data[key] = entry;
      capturedCount++;
    } else {
      const entry = { value: input.value, type: 'value' };
      if (input.type === 'password') entry.isPassword = true;
      if (fallbackLabel) entry.label = fallbackLabel;
      data[key] = entry;
      capturedCount++;
    }
  });

  if (settings.enableContentEditable) {
    getContentEditableElements().forEach((el, idx) => {
      const sig = getElementSignature(el, idx);
      const key = sig ? `ce:${sig.type}:${sig.value}` : `ce:idx:${idx}`;
      data[key] = { value: el.innerText, type: 'contenteditable' };
      capturedCount++;
    });
  }

  console.log(`[MagicFormFiller] Collected ${capturedCount} fields.`);
  return data;
}

async function applySavedValue(input, saved) {
  try { input.focus(); } catch (e) { }

  let applied = false;
  if (saved.type === 'checkbox' && input.type === 'checkbox') {
    setNativeChecked(input, saved.value);
    applied = true;
  } else if (saved.type === 'radio' && input.type === 'radio') {
    if (input.value === saved.value) {
      setNativeChecked(input, true);
      applied = true;
    }
  } else if (saved.type === 'multiselect' && input.tagName === 'SELECT' && input.multiple) {
    const values = Array.isArray(saved.value) ? saved.value : [];
    Array.from(input.options).forEach(opt => {
      opt.selected = values.includes(opt.value);
    });
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    applied = true;
  } else if (saved.type === 'value' && input.type !== 'checkbox' && input.type !== 'radio') {
    setNativeValue(input, saved.value);
    applied = true;
  }

  // Allow frameworks/listeners to process focus+input before blur
  await new Promise(resolve => setTimeout(resolve, 6));
  try { input.blur(); } catch (e) { }
  return applied;
}

function buildLabelLookup(data) {
  const counts = new Map();
  const entries = new Map();

  Object.entries(data || {}).forEach(([key, saved]) => {
    if (!saved || saved.type === 'contenteditable') return;
    let rawLabel = saved.label;
    if (!rawLabel) {
      const colonIdx = key.indexOf(':');
      const sigType = colonIdx > 0 ? key.slice(0, colonIdx) : '';
      if (sigType === 'label' || sigType === 'placeholder' || sigType === 'aria' || sigType === 'title') {
        rawLabel = key.slice(colonIdx + 1);
      }
    }
    const norm = normalizeLabel(rawLabel);
    if (!norm) return;
    counts.set(norm, (counts.get(norm) || 0) + 1);
    entries.set(norm, saved);
  });

  // Only keep unambiguous labels to avoid filling the wrong field
  const unique = new Map();
  counts.forEach((count, norm) => {
    if (count === 1) {
      unique.set(norm, entries.get(norm));
    }
  });
  return unique;
}

// Function to fill forms based on data
async function fillFormData(data) {
  console.log('[MagicFormFiller] Filling form data...', data);
  const settings = await getExtensionSettings();
  const inputs = querySelectorAllDeep('input, select, textarea');
  const matchedIndices = new Set();
  let filledCount = 0;

  // Pass 1: Exact signature match (name, testid, id, etc.)
  for (let index = 0; index < inputs.length; index++) {
    const input = inputs[index];
    if (input.disabled || input.readOnly || input.type === 'hidden' || input.type === 'file') continue;

    const signature = getElementSignature(input, index);
    if (!signature) continue;

    const key = `${signature.type}:${signature.value}`;
    if (data[key]) {
      matchedIndices.add(index);
      if (await applySavedValue(input, data[key])) {
        filledCount++;
      }
    }
  }

  // Pass 2: Normalized label fallback for inputs not matched in Pass 1
  const labelLookup = buildLabelLookup(data);
  if (labelLookup.size > 0) {
    for (let index = 0; index < inputs.length; index++) {
      if (matchedIndices.has(index)) continue;
      const input = inputs[index];
      if (input.disabled || input.readOnly || input.type === 'hidden' || input.type === 'file') continue;

      const norm = normalizeLabel(getFallbackLabel(input));
      if (!norm) continue;

      const saved = labelLookup.get(norm);
      if (saved && await applySavedValue(input, saved)) {
        filledCount++;
      }
    }
  }

  if (settings.enableContentEditable) {
    getContentEditableElements().forEach((el, idx) => {
      const sig = getElementSignature(el, idx);
      const key = sig ? `ce:${sig.type}:${sig.value}` : `ce:idx:${idx}`;
      if (data[key] && data[key].type === 'contenteditable') {
        try { el.focus(); } catch (e) { }
        el.innerText = data[key].value || '';
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        try { el.blur(); } catch (e) { }
        filledCount++;
      }
    });
  }

  console.log(`[MagicFormFiller] Filled ${filledCount} fields.`);
}

// Function to clear all visible form fields
async function clearFormData() {
  console.log('[MagicFormFiller] Clearing form data...');
  const settings = await getExtensionSettings();
  const inputs = querySelectorAllDeep('input, select, textarea');
  let clearedCount = 0;

  inputs.forEach((input) => {
    if (input.disabled || input.readOnly || input.type === 'hidden' || input.type === 'submit' || input.type === 'button' || input.type === 'file') return;

    try { input.focus(); } catch (e) { }

    if (input.type === 'checkbox' || input.type === 'radio') {
      if (input.checked) {
        setNativeChecked(input, false);
        clearedCount++;
      }
    } else if (input.tagName === 'SELECT' && input.multiple) {
      Array.from(input.options).forEach(opt => { opt.selected = false; });
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
      clearedCount++;
    } else if (input.tagName === 'SELECT') {
      const emptyOpt = Array.from(input.options).find(opt => opt.value === '');
      setNativeValue(input, emptyOpt ? '' : (input.options[0]?.value ?? ''));
      clearedCount++;
    } else {
      setNativeValue(input, '');
      clearedCount++;
    }

    try { input.blur(); } catch (e) { }
  });

  if (settings.enableContentEditable) {
    getContentEditableElements().forEach((el) => {
      try { el.focus(); } catch (e) { }
      el.innerText = '';
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      try { el.blur(); } catch (e) { }
      clearedCount++;
    });
  }

  console.log(`[MagicFormFiller] Cleared ${clearedCount} fields.`);
}

// Fake Data Generator
const fakeDataGenerator = {
  getRandomInt: (min, max) => Math.floor(Math.random() * (max - min + 1)) + min,

  getRandomElement: (arr) => arr[Math.floor(Math.random() * arr.length)],

  names: ['John', 'Jane', 'Alice', 'Bob', 'Charlie', 'Emma', 'Oliver', 'Sophia', 'James', 'Mia'],
  lastNames: ['Doe', 'Smith', 'Johnson', 'Brown', 'Davis', 'Wilson', 'Moore', 'Taylor', 'Anderson', 'Thomas'],
  domains: ['gmail.com', 'yahoo.com', 'outlook.com', 'example.com'],
  streets: ['Main St', 'Oak Ave', 'Maple Dr', 'Pine Ln', 'Cedar Rd', 'Elm St', 'Washington Ave', 'Lake View Dr'],
  cities: ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'London', 'Paris', 'Tokyo', 'Sydney', 'Toronto'],
  countries: ['USA', 'UK', 'Canada', 'Australia', 'Japan', 'Germany', 'France', 'Italy', 'Spain', 'Brazil'],

  generateName: function () {
    return `${this.getRandomElement(this.names)} ${this.getRandomElement(this.lastNames)}`;
  },

  generateEmail: function (name) {
    const cleanName = name.toLowerCase().replace(/\s+/g, '.');
    return `${cleanName}${this.getRandomInt(1, 999)}@${this.getRandomElement(this.domains)}`;
  },

  generatePhone: function () {
    return `+1-${this.getRandomInt(200, 999)}-${this.getRandomInt(200, 999)}-${this.getRandomInt(1000, 9999)}`;
  },

  generateAddress: function () {
    return `${this.getRandomInt(100, 9999)} ${this.getRandomElement(this.streets)}`;
  },

  generateCity: function () {
    return this.getRandomElement(this.cities);
  },

  generateZip: function () {
    return `${this.getRandomInt(10000, 99999)}`;
  },

  generateCountry: function () {
    return this.getRandomElement(this.countries);
  },

  generateText: function () {
    const words = ['lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit', 'sed', 'do', 'eiusmod', 'tempor'];
    let sentence = '';
    const length = this.getRandomInt(5, 15);
    for (let i = 0; i < length; i++) {
      sentence += this.getRandomElement(words) + ' ';
    }
    return sentence.trim() + '.';
  },

  generatePassword: function () {
    return 'Pass' + this.getRandomInt(1000, 9999) + '!';
  },

  generateDate: function () {
    const year = this.getRandomInt(1980, 2005);
    const month = String(this.getRandomInt(1, 12)).padStart(2, '0');
    const day = String(this.getRandomInt(1, 28)).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
};

// Function to fake fill forms
function fakeFillForm() {
  console.log('[MagicFormFiller] Fake filling form...');
  const inputs = querySelectorAllDeep('input, select, textarea');
  let filledCount = 0;
  const processedRadioGroups = new Set();

  inputs.forEach((input, index) => {
    if (input.disabled || input.readOnly || input.type === 'hidden' || input.type === 'submit' || input.type === 'button') return;

    // Removed offsetParent check to support custom UI components where the native input is visually hidden
    // if (input.offsetParent === null) return;

    // Handle Select Boxes
    if (input.tagName === 'SELECT') {
      const options = Array.from(input.options).filter(opt => !opt.disabled);
      // Filter out placeholder options that often have empty value
      const validOptions = options.filter(opt => opt.value.trim() !== '');

      if (validOptions.length > 0) {
        const randomOption = fakeDataGenerator.getRandomElement(validOptions);
        setNativeValue(input, randomOption.value);
        filledCount++;
      } else if (options.length > 1) {
        // If all values are empty (unlikely) or strict filtering removed them, just pick index 1
        setNativeValue(input, options[1].value);
        filledCount++;
      }
      return;
    }

    // Handle Radio Buttons (Group aware)
    if (input.type === 'radio') {
      const name = input.name;
      if (name && processedRadioGroups.has(name)) return; // Already handled this group

      if (name) {
        // Find all radios with this name
        const group = document.querySelectorAll(`input[type="radio"][name="${CSS.escape(name)}"]`);
        const validRadios = Array.from(group).filter(r => !r.disabled); // Removed offsetParent check here too
        if (validRadios.length > 0) {
          const randomRadio = fakeDataGenerator.getRandomElement(validRadios);
          setNativeChecked(randomRadio, true);
          processedRadioGroups.add(name);
          filledCount++;
        }
      } else {
        // Unnamed radio
        if (Math.random() > 0.5) {
          setNativeChecked(input, true);
          filledCount++;
        }
      }
      return;
    }

    // Handle Checkboxes
    if (input.type === 'checkbox') {
      const signature = getElementSignature(input, index);
      const key = signature ? String(signature.value).toLowerCase() : '';

      // Always check acceptance checkboxes
      if (key.includes('terms') || key.includes('agree') || key.includes('policy') || key.includes('understand')) {
        setNativeChecked(input, true);
      } else {
        // Random toggle
        setNativeChecked(input, Math.random() > 0.5);
      }
      filledCount++;
      return;
    }

    // Handle Text Inputs & Textareas
    const signature = getElementSignature(input, index);
    let key = '';
    if (signature && signature.value) {
      key = String(signature.value).toLowerCase();
    }

    let fakeValue = '';

    if (input.type === 'email' || key.includes('email') || key.includes('mail')) {
      fakeValue = fakeDataGenerator.generateEmail(fakeDataGenerator.generateName());
    } else if (input.type === 'tel' || key.includes('phone') || key.includes('mobile') || key.includes('cell')) {
      fakeValue = fakeDataGenerator.generatePhone();
    } else if (input.type === 'password' || key.includes('password') || key.includes('pass')) {
      fakeValue = fakeDataGenerator.generatePassword();
    } else if (input.type === 'date' || key.includes('date') || key.includes('dob') || key.includes('birth')) {
      if (input.type === 'date') {
        fakeValue = fakeDataGenerator.generateDate();
      } else {
        // If it's a text input acting as date
        fakeValue = '01/01/1990';
      }
    } else if (input.type === 'number' || key.includes('zip') || key.includes('postal') || key.includes('code') || key.includes('quantity') || key.includes('age')) {
      if (key.includes('zip') || key.includes('postal')) fakeValue = fakeDataGenerator.generateZip();
      else if (key.includes('age')) fakeValue = fakeDataGenerator.getRandomInt(18, 90);
      else fakeValue = fakeDataGenerator.getRandomInt(1, 100);
    } else if (input.type === 'url' || key.includes('url') || key.includes('link') || key.includes('website')) {
      fakeValue = 'https://example.com';
    } else if (key.includes('first') || key.includes('given')) {
      fakeValue = fakeDataGenerator.getRandomElement(fakeDataGenerator.names);
    } else if (key.includes('last') || key.includes('surname') || key.includes('family')) {
      fakeValue = fakeDataGenerator.getRandomElement(fakeDataGenerator.lastNames);
    } else if (key.includes('name')) {
      fakeValue = fakeDataGenerator.generateName();
    } else if (key.includes('address') || key.includes('street')) {
      fakeValue = fakeDataGenerator.generateAddress();
    } else if (key.includes('city') || key.includes('town')) {
      fakeValue = fakeDataGenerator.generateCity();
    } else if (key.includes('state') || key.includes('province')) {
      fakeValue = fakeDataGenerator.getRandomElement(['CA', 'NY', 'TX', 'FL', 'IL']);
    } else if (key.includes('country')) {
      fakeValue = fakeDataGenerator.generateCountry();
    } else if (key.includes('company') || key.includes('organization')) {
      fakeValue = fakeDataGenerator.getRandomElement(['Acme Corp', 'Globex', 'Soylent Corp']);
    } else {
      fakeValue = fakeDataGenerator.generateText();
    }

    // Apply
    if (fakeValue) {
      try { input.focus(); } catch (e) { }
      setNativeValue(input, fakeValue);
      try { input.blur(); } catch (e) { }
      filledCount++;
    }
  });

  console.log(`[MagicFormFiller] Fake filled ${filledCount} fields.`);
}

// Listen for messages from popup and background
const __mffRuntimeId = (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id) || 'mff';
if (window.__magicFormFillerRuntimeId !== __mffRuntimeId) {
  window.__magicFormFillerRuntimeId = __mffRuntimeId;

  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "GET_FORM_DATA") {
      getFormData().then(data => {
        const hasFields = Object.keys(data).length > 0;
        const isTop = window === window.top;
        if (!isTop && !hasFields) {
          // Let frames that actually contain form fields respond first
          return;
        }
        if (isTop && !hasFields && document.querySelector('iframe')) {
          setTimeout(() => sendResponse({ data }), 60);
          return;
        }
        sendResponse({ data });
      });
      return true;
    } else if (request.action === "FILL_FORM_DATA") {
      fillFormData(request.data).then(() => sendResponse({ status: "success" }));
      return true;
    } else if (request.action === "FAKE_FILL_DATA") {
      fakeFillForm();
      sendResponse({ status: "success" });
    } else if (request.action === "CLEAR_FORM_DATA") {
      clearFormData().then(() => sendResponse({ status: "success" }));
      return true;
    }
  });

  // Auto-Fill on Page Load when enabled and a default preset is configured
  (async function autoFillOnPageLoad() {
    try {
      const settings = await getExtensionSettings();
      if (!settings.autoFillOnLoad) return;

      const hostname = window.location.hostname || 'local';
      const defaultKey = `defaultPreset_${hostname}`;
      const siteKey = `presets_${hostname}`;
      const res = await chrome.storage.local.get([defaultKey, siteKey, 'presets_global']);
      const def = res[defaultKey];
      if (!def || !def.name) return;

      const presets = def.scope === 'global' ? (res.presets_global || {}) : (res[siteKey] || {});
      const presetData = presets[def.name];
      if (!presetData) return;

      const runFill = () => setTimeout(() => fillFormData(presetData), 350);
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', runFill, { once: true });
      } else {
        runFill();
      }
    } catch (err) {
      console.warn('[MagicFormFiller] Auto-fill on load skipped:', err);
    }
  })();
}
