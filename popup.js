document.addEventListener('DOMContentLoaded', async () => {
    const presetsList = document.getElementById('presets-list');
    const presetNameInput = document.getElementById('preset-name');
    const saveBtn = document.getElementById('save-btn');
    const toastContainer = document.getElementById('toast-container');
    const themeToggle = document.getElementById('theme-toggle');
    const sunIcon = themeToggle.querySelector('.sun-icon');
    const moonIcon = themeToggle.querySelector('.moon-icon');
    const langToggle = document.getElementById('lang-toggle');
    const langText = langToggle.querySelector('.lang-text');

    // --- I18n Data ---
    const translations = {
        en: {
            subtitle: 'Smart Form Presets',
            inputPlaceholder: 'Name your preset...',
            saveBtn: 'Save Preset',
            yourPresets: 'Your Presets',
            noPresets: 'No presets found.<br>Create one above!',
            cannotSave: 'Cannot save presets for this page.',
            field: 'field',
            fields: 'fields',
            fillForm: 'Fill Form',
            deletePreset: 'Delete Preset',
            updatePreset: 'Update with current form data',
            confirmDelete: 'Are you sure you want to delete',
            confirmUpdate: 'Update preset',
            withCurrent: 'with current page data?',
            presetSaved: 'Preset saved successfully',
            failedCollect: 'Failed to collect form data',
            refreshPage: 'Refresh the page to use Magic Filler',
            filled: 'Filled',
            errorFilling: 'Error filling form',
            errorUpdating: 'Error updating preset',
            updated: 'Updated',
            enterName: 'Please enter a preset name',
            export: 'Export',
            import: 'Import',
            exportTitle: 'Export Presets',
            importTitle: 'Import Presets',
            importSuccess: 'Presets imported successfully',
            importError: 'Invalid file format',
            noDataToExport: 'No data to export',
            dataManagement: 'Data Management',
            viewData: 'View Form Data',
            developer: 'Developer',
            devName: 'Name',
            devPhone: 'Phone',
            devEmail: 'Email'
        },
        bn: {
            subtitle: 'স্মার্ট ফর্ম প্রিসেট',
            inputPlaceholder: 'প্রিসেটের নাম দিন...',
            saveBtn: 'সংরক্ষণ করুন',
            yourPresets: 'আপনার প্রিসেটসমূহ',
            noPresets: 'কোন প্রিসেট পাওয়া যায়নি।<br>নতুন একটি তৈরি করুন!',
            cannotSave: 'এই পেজের জন্য প্রিসেট সেভ করা যাবে না।',
            field: 'টি ফিল্ড',
            fields: 'টি ফিল্ড',
            fillForm: 'ফর্ম পূরণ করুন',
            deletePreset: 'মুছে ফেলুন',
            updatePreset: 'বর্তমান তথ্য দিয়ে আপডেট করুন',
            confirmDelete: 'আপনি কি নিশ্চিত যে আপনি এটি মুছতে চান',
            confirmUpdate: 'আপডেট করুন',
            withCurrent: 'বর্তমান পেজ ডাটা দিয়ে?',
            presetSaved: 'প্রিসেট সফলভাবে সংরক্ষিত হয়েছে',
            failedCollect: 'ফর্ম ডাটা সংগ্রহ করতে ব্যর্থ হয়েছে',
            refreshPage: 'ম্যাজিক ফিলার ব্যবহার করতে পেজটি রিফ্রেশ করুন',
            filled: 'পূরণ করা হয়েছে',
            errorFilling: 'ফর্ম পূরণে ত্রুটি',
            errorUpdating: 'প্রিসেট আপডেটে ত্রুটি',
            updated: 'আপডেট করা হয়েছে',
            enterName: 'দয়া করে একটি প্রিসেট নাম দিন',
            export: 'এক্সপোর্ট',
            import: 'ইমপোর্ট',
            exportTitle: 'প্রিসেট এক্সপোর্ট করুন',
            importTitle: 'প্রিসেট ইমপোর্ট করুন',
            importSuccess: 'প্রিসেট সফলভাবে ইমপোর্ট করা হয়েছে',
            importError: 'ভুল ফাইল ফরম্যাট',
            noDataToExport: 'এক্সপোর্ট করার মত কোন তথ্য নেই',
            dataManagement: 'ডাটা ম্যানেজমেন্ট',
            viewData: 'ফর্ম ডাটা দেখুন',
            developer: 'ডেভেলপার',
            devName: 'নাম',
            devPhone: 'ফোন',
            devEmail: 'ইমেইল'
        }
    };

    let currentLang = 'en';

    // ... (rest of code)

    // Toggle Settings Panel
    const settingsToggle = document.getElementById('settings-toggle');
    const settingsPanel = document.getElementById('settings-panel');

    settingsToggle.addEventListener('click', () => {
        const isHidden = settingsPanel.style.display === 'none';
        settingsPanel.style.display = isHidden ? 'block' : 'none';
        settingsToggle.classList.toggle('active', isHidden);
    });

    const t = (key) => translations[currentLang][key] || key;

    function updateLanguage(lang) {
        currentLang = lang;
        langText.textContent = lang.toUpperCase();

        // Update simple text elements
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            el.textContent = t(key);
        });

        // Update attributes
        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            el.placeholder = t(el.getAttribute('data-i18n-placeholder'));
        });
        document.querySelectorAll('[data-i18n-title]').forEach(el => {
            el.title = t(el.getAttribute('data-i18n-title'));
        });

        // Re-render presets to update dynamic text inside list
        renderPresets();
    }

    // Load saved language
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

    function setTheme(isLight) {
        if (isLight) {
            document.body.setAttribute('data-theme', 'light');
            sunIcon.style.display = 'none';
            moonIcon.style.display = 'block';
        } else {
            document.body.removeAttribute('data-theme');
            sunIcon.style.display = 'block';
            moonIcon.style.display = 'none';
        }
    }

    // Load saved theme
    chrome.storage.local.get(['theme'], (result) => {
        // Default to dark if not set (which basically means doing nothing since code defaults to dark)
        if (result.theme === 'light') {
            setTheme(true);
        }
    });

    themeToggle.addEventListener('click', () => {
        const isLight = document.body.getAttribute('data-theme') === 'light';
        const newTheme = !isLight;
        setTheme(newTheme);
        chrome.storage.local.set({ theme: newTheme ? 'light' : 'dark' });
    });

    // --- Helpers ---

    async function getActiveTab() {
        const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
        return tabs[0];
    }

    function getStorageKey(url) {
        try {
            const u = new URL(url);
            return `presets_${u.hostname}`;
        } catch (e) {
            return null;
        }
    }

    function showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;

        // Icon selection based on type
        let icon = '';
        if (type === 'success') icon = '✓';
        else if (type === 'error') icon = '✕';
        else icon = 'ℹ';

        toast.innerHTML = `<span>${icon}</span><span>${message}</span>`;

        toastContainer.appendChild(toast);

        // Remove after 3 seconds
        setTimeout(() => {
            toast.style.animation = 'fadeOut 0.3s forwards';
            toast.addEventListener('animationend', () => {
                toast.remove();
            });
        }, 3000);
    }

    // --- Rendering ---

    async function renderPresets() {
        const tab = await getActiveTab();
        if (!tab || !tab.url) return;

        const key = getStorageKey(tab.url);
        if (!key) {
            presetsList.innerHTML = `
          <div class="empty-state">
             <div class="empty-state-icon">🔒</div>
             <div>${t('cannotSave')}</div>
          </div>`;
            return;
        }

        const result = await chrome.storage.local.get([key]);
        const presets = result[key] || {};
        const names = Object.keys(presets).sort(); // Sort alphabetically

        presetsList.innerHTML = '';

        if (names.length === 0) {
            presetsList.innerHTML = `
          <div class="empty-state">
            <div class="empty-state-icon">📭</div>
            <div>${t('noPresets')}</div>
          </div>`;
            return;
        }

        names.forEach(name => {
            const item = document.createElement('div');
            item.className = 'preset-item';

            // Info Section
            const info = document.createElement('div');
            info.className = 'preset-info';

            const nameEl = document.createElement('div');
            nameEl.className = 'preset-name';
            nameEl.textContent = name;

            const metaEl = document.createElement('div');
            metaEl.className = 'preset-meta';
            const fieldCount = Object.keys(presets[name]).length;
            const fieldLabel = fieldCount !== 1 ? t('fields') : t('field');
            metaEl.textContent = `${fieldCount} ${fieldLabel}`;

            info.appendChild(nameEl);
            info.appendChild(metaEl);

            // Actions Section
            const actions = document.createElement('div');
            actions.className = 'preset-actions';

            // View Button
            const viewBtn = document.createElement('button');
            viewBtn.className = 'action-btn view-action';
            viewBtn.title = t('viewData');
            viewBtn.innerHTML = `
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>`;
            viewBtn.onclick = () => viewPreset(name, presets[name]);

            // Fill Button
            const fillBtn = document.createElement('button');
            fillBtn.className = 'action-btn fill-action';
            fillBtn.title = t('fillForm');
            fillBtn.innerHTML = `
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
            <line x1="16" y1="13" x2="8" y2="13"></line>
            <line x1="16" y1="17" x2="8" y2="17"></line>
            <polyline points="10 9 9 9 8 9"></polyline>
          </svg>`;
            fillBtn.onclick = () => fillPreset(name, presets[name]);

            // Update Button
            const updateBtn = document.createElement('button');
            updateBtn.className = 'action-btn update-action';
            updateBtn.title = t('updatePreset');
            updateBtn.innerHTML = `
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
          </svg>`;
            updateBtn.onclick = () => updatePreset(name);

            // Delete Button
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'action-btn delete-action';
            deleteBtn.title = t('deletePreset');
            deleteBtn.innerHTML = `
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>`;
            deleteBtn.onclick = () => deletePreset(name);

            actions.appendChild(viewBtn);
            actions.appendChild(fillBtn);
            actions.appendChild(updateBtn);
            actions.appendChild(deleteBtn);

            item.appendChild(info);
            item.appendChild(actions);
            presetsList.appendChild(item);
        });
    }

    // --- Actions ---

    // NEW FUNCTION
    async function updatePreset(name) {
        if (!confirm(`${t('confirmUpdate')} "${name}" ${t('withCurrent')}`)) return;

        const tab = await getActiveTab();
        if (!tab) return;

        try {
            const response = await chrome.tabs.sendMessage(tab.id, { action: "GET_FORM_DATA" });

            if (response && response.data) {
                const key = getStorageKey(tab.url);
                const result = await chrome.storage.local.get([key]);
                const presets = result[key] || {};

                presets[name] = response.data;

                await chrome.storage.local.set({ [key]: presets });

                showToast(`${t('updated')} "${name}"`, 'success');
                renderPresets();
            } else {
                showToast(t('failedCollect'), 'error');
            }
        } catch (error) {
            console.error(error);
            if (error.message.includes('Could not establish connection') || error.message.includes('Receiving end does not exist')) {
                showToast(t('refreshPage'), 'error');
            } else {
                showToast(t('errorUpdating'), 'error');
            }
        }
    }

    saveBtn.addEventListener('click', async () => {
        const name = presetNameInput.value.trim();
        if (!name) {
            showToast(t('enterName'), 'error');
            return;
        }

        const tab = await getActiveTab();
        if (!tab) return;

        try {
            // We use a shorter timeout to detect if content script is missing
            const response = await Promise.race([
                chrome.tabs.sendMessage(tab.id, { action: "GET_FORM_DATA" }),
                new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 500))
            ]);

            if (response && response.data) {
                const key = getStorageKey(tab.url);
                const result = await chrome.storage.local.get([key]);
                const presets = result[key] || {};

                presets[name] = response.data;

                await chrome.storage.local.set({ [key]: presets });

                presetNameInput.value = '';
                showToast(t('presetSaved'), 'success');
                renderPresets();
            } else {
                showToast(t('failedCollect'), 'error');
            }
        } catch (error) {
            console.error(error);
            showToast(t('refreshPage'), 'error');
        }
    });

    // Fake Fill Button
    const fakeFillBtn = document.getElementById('fake-fill-btn');
    fakeFillBtn.addEventListener('click', async () => {
        const tab = await getActiveTab();
        if (!tab) return;

        try {
            await chrome.tabs.sendMessage(tab.id, { action: "FAKE_FILL_DATA" });
            showToast('Fake data filled!', 'success');
        } catch (error) {
            console.error(error);
            showToast(t('refreshPage'), 'error');
        }
    });

    async function fillPreset(name, data) {
        const tab = await getActiveTab();
        if (!tab) return;

        try {
            await chrome.tabs.sendMessage(tab.id, { action: "FILL_FORM_DATA", data: data });
            showToast(`${t('filled')} "${name}"`, 'success');
            // Close popup optionally, but professional users might want to keep it open
            // window.close(); 
        } catch (error) {
            console.error(error);
            if (error.message.includes('Could not establish connection') || error.message.includes('Receiving end does not exist')) {
                showToast(t('refreshPage'), 'error');
            } else {
                showToast(t('errorFilling'), 'error');
            }
        }
    }

    async function deletePreset(name) {
        // Professional UI often skips native confirm alerts, but for safety lets keep a custom flow or just native for now. 
        // Native is reliably blocking which is good for safety.
        if (!confirm(`${t('confirmDelete')} "${name}"?`)) return;

        const tab = await getActiveTab();
        const key = getStorageKey(tab.url);
        const result = await chrome.storage.local.get([key]);
        const presets = result[key] || {};

        delete presets[name];
        await chrome.storage.local.set({ [key]: presets });

        showToast(t('deletePreset'), 'info');
        renderPresets();
    }

    // View Data
    function viewPreset(name, data) {
        let output = `${name}\n${'-'.repeat(name.length)}\n`;

        for (const [key, details] of Object.entries(data)) {
            // Key is type:identifier (e.g. name:email or id:user_login)
            const parts = key.split(':');
            const type = parts[0];
            const id = parts.slice(1).join(':'); // Rejoin in case id contained colons

            // Format value
            let val = details.value;
            if (details.type === 'checkbox') val = details.value ? 'Checked' : 'Unchecked';
            if (details.type === 'radio') val = `Selected: ${details.value}`;

            output += `${id}: ${val}\n`;
        }

        alert(output);
    }

    // --- Export / Import ---

    const exportBtn = document.getElementById('export-btn');
    const importBtn = document.getElementById('import-btn');
    const importFile = document.getElementById('import-file');

    exportBtn.addEventListener('click', async () => {
        // Export ALL data from storage
        const data = await chrome.storage.local.get(null);

        // Filter out non-preset keys if needed, but 'theme' and 'lang' are small enough to keep or ignore.
        // Let's keep everything for a full backup, or filter for keys starting with 'presets_'

        const exportData = {};
        let count = 0;
        for (const [key, value] of Object.entries(data)) {
            if (key.startsWith('presets_')) {
                exportData[key] = value;
                count++;
            }
        }

        if (count === 0) {
            showToast(t('noDataToExport'), 'error');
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

                // Validate minimal structure (check if it looks like an object)
                if (typeof importedData !== 'object' || importedData === null) {
                    throw new Error('Invalid JSON');
                }

                // Merge with existing data
                await chrome.storage.local.set(importedData);

                showToast(t('importSuccess'), 'success');
                renderPresets(); // Refresh view
                importFile.value = ''; // Reset input
            } catch (err) {
                console.error(err);
                showToast(t('importError'), 'error');
                importFile.value = '';
            }
        };
        reader.readAsText(file);
    });

    // Initial render
    renderPresets();
});
