// Helper to generate a unique selector or identifier for an element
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

  // 3. ID attribute (Standard, but check for potential react-generated instability)
  if (element.id) {
    // We accept IDs, but if they look very "generated" (e.g. containing colons like :r1:),
    // we might want to prioritize labels if we could... 
    // For now, ID is still a strong signal in HTML.
    return { type: 'id', value: element.id };
  }

  // 4. Label Text (User-centric stability)
  let labelText = null;
  // Case A: <label for="id">
  if (element.id) {
    const label = document.querySelector(`label[for="${CSS.escape(element.id)}"]`);
    if (label) labelText = label.innerText;
  }
  // Case B: <label><input> Text </label>
  if (!labelText) {
    const parentLabel = element.closest('label');
    if (parentLabel) {
      // We want the text of the label, but without the input's own value/text if that's somehow part of innerText
      // Simplified: use the first line of text or just the innerText
      labelText = parentLabel.innerText;
    }
  }
  if (labelText) {
    // Clean up label (remove newlines, trim)
    const cleanLabel = labelText.replace(/\s+/g, ' ').trim();
    if (cleanLabel.length > 0 && cleanLabel.length < 100) {
      return { type: 'label', value: cleanLabel };
    }
  }

  // 5. Placeholder
  if (element.placeholder) {
    return { type: 'placeholder', value: element.placeholder };
  }

  // 6. Aria Label
  if (element.ariaLabel) {
    return { type: 'aria', value: element.ariaLabel };
  }

  // 7. Fallback: DOM Index (Fragile to layout changes, but works for static forms)
  return { type: 'idx', value: index };
}

// Helper to set values in a way that React/frameworks detect
function setNativeValue(element, value) {
  const lastValue = element.value;
  element.value = value;

  // React 16+ value tracker hack
  const tracker = element._valueTracker;
  if (tracker) {
    tracker.setValue(lastValue);
  }

  // Try to find the native setter to bypass overrides (double tap)
  const prototype = Object.getPrototypeOf(element);
  const prototypeValueSetter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set;
  if (prototypeValueSetter) {
    prototypeValueSetter.call(element, value);
  }

  // Dispatch events
  element.dispatchEvent(new Event('input', { bubbles: true }));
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

// Function to collect data from all forms/inputs on the page
function getFormData() {
  console.log('[MagicFormFiller] Collecting form data...');
  const inputs = document.querySelectorAll('input, select, textarea');
  const data = {};
  let capturedCount = 0;

  inputs.forEach((input, index) => {
    // Ignore invalid or irrelevant inputs
    if (input.disabled || input.readOnly || input.type === 'hidden' || input.type === 'submit' || input.type === 'button') return;

    // Ignore invisible inputs (checks if it takes up space in layout)
    // Note: checking offsetParent is a common way to check visibility
    if (input.offsetParent === null) return;

    const signature = getElementSignature(input, index);
    if (!signature) {
      console.warn('[MagicFormFiller] Could not generate signature for', input);
      return;
    }

    // Create a key based on signature
    const key = `${signature.type}:${signature.value}`;

    // Avoid overwriting if possible, but for radio buttons we need to be careful
    // If multiple elements allow same name (radios), we need to handle that.
    // Logic: for radios, we perform a read. The key for a radio group should check if *this* one is checked.

    if (input.type === 'checkbox') {
      data[key] = { value: input.checked, type: 'checkbox' };
      capturedCount++;
    } else if (input.type === 'radio') {
      if (input.checked) {
        data[key] = { value: input.value, type: 'radio' };
        capturedCount++;
      }
    } else {
      // Text, Select, etc.
      // If empty key, we can still save it.
      data[key] = { value: input.value, type: 'value' };
      capturedCount++;
    }
  });

  console.log(`[MagicFormFiller] Collected ${capturedCount} fields.`);
  return data;
}

// Function to fill forms based on data
function fillFormData(data) {
  console.log('[MagicFormFiller] Filling form data...', data);
  const inputs = document.querySelectorAll('input, select, textarea');
  let filledCount = 0;

  inputs.forEach((input, index) => {
    if (input.disabled || input.readOnly || input.type === 'hidden') return;

    const signature = getElementSignature(input, index);
    if (!signature) return;

    const key = `${signature.type}:${signature.value}`;
    if (data[key]) {
      const saved = data[key];
      // console.log(`[MagicFormFiller] Filling ${key}`, saved);

      // Focus first (some apps require focus to accept input)
      try { input.focus(); } catch (e) { }

      if (saved.type === 'checkbox' && input.type === 'checkbox') {
        setNativeChecked(input, saved.value);
        filledCount++;
      } else if (saved.type === 'radio' && input.type === 'radio') {
        // Only check if values match
        if (input.value === saved.value) {
          setNativeChecked(input, true);
          filledCount++;
        }
      } else {
        setNativeValue(input, saved.value);
        filledCount++;
      }

      // Blur after (trigger validation)
      try { input.blur(); } catch (e) { }
    }
  });

  console.log(`[MagicFormFiller] Filled ${filledCount} fields.`);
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
  const inputs = document.querySelectorAll('input, select, textarea');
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

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "GET_FORM_DATA") {
    const data = getFormData();
    sendResponse({ data: data });
  } else if (request.action === "FILL_FORM_DATA") {
    fillFormData(request.data);
    sendResponse({ status: "success" });
  } else if (request.action === "FAKE_FILL_DATA") {
    fakeFillForm();
    sendResponse({ status: "success" });
  }
});
