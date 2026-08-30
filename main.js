(function () {
  'use strict';

  const state = {
    type: 'url',
    foregroundColor: '#1c7ae6',
    backgroundColor: '#ffffff',
    size: 320,
    logoDataUrl: '',
    instance: null,
    debounceTimer: null
  };

  const qrContainer = document.getElementById('qr-code');
  const qrEmptyState = document.getElementById('qr-empty-state');
  const contentInput = document.getElementById('qr-content');
  const validationMessage = document.getElementById('validation-message');
  const colorInput = document.getElementById('foreground-color');
  const backgroundInput = document.getElementById('background-color');
  const sizeSelect = document.getElementById('size-select');
  const customSizeInput = document.getElementById('custom-size');
  const customSizeWrap = document.getElementById('custom-size-wrap');
  const logoUpload = document.getElementById('logo-upload');
  const themeToggle = document.getElementById('theme-toggle');
  const tabButtons = document.querySelectorAll('.tab-button');

  function setTheme(theme) {
    document.body.setAttribute('data-theme', theme);
    const icon = themeToggle.querySelector('.theme-toggle-icon');
    icon.textContent = theme === 'dark' ? '☀️' : '🌙';
    themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  }

  function showValidation(message, type) {
    validationMessage.textContent = message || '';
    validationMessage.classList.remove('error', 'success');

    if (type === 'error') {
      validationMessage.classList.add('error');
      return;
    }

    if (type === 'success') {
      validationMessage.classList.add('success');
    }
  }

  function showEmptyState(message) {
    qrEmptyState.textContent = message || 'Enter content to generate your QR code.';
    qrEmptyState.classList.remove('is-hidden');
  }

  function hideEmptyState() {
    qrEmptyState.classList.add('is-hidden');
  }

  function getSizeValue() {
    const selectedValue = sizeSelect.value;

    if (selectedValue === 'small') {
      return 240;
    }

    if (selectedValue === 'medium') {
      return 320;
    }

    if (selectedValue === 'large') {
      return 420;
    }

    return Number(customSizeInput.value) || 320;
  }

  function isValidUrl(value) {
    try {
      const url = new URL(value);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch (error) {
      return false;
    }
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function isValidPhone(value) {
    return /^\+?[0-9()\-\s]{7,20}$/.test(value.replace(/\s+/g, ''));
  }

  function buildWifiString(value) {
    const wifiValue = value.trim();
    const parts = wifiValue.split(';').map((part) => part.trim());
    const networkMatch = parts.find((part) => /^S:/.test(part));
    const passwordMatch = parts.find((part) => /^P:/.test(part));

    if (!wifiValue || !networkMatch || !passwordMatch) {
      return {
        valid: false,
        message: 'WiFi QR codes need a valid network name and password in the format S:Network;P:Password.'
      };
    }

    const networkName = networkMatch.replace(/^S:/, '').trim();
    const password = passwordMatch.replace(/^P:/, '').trim();
    const security = /T:/.test(wifiValue) ? wifiValue.match(/T:([^;]+)/)?.[1] || 'WPA' : 'WPA';

    return {
      valid: true,
      data: `WIFI:T:${security};S:${networkName};P:${password};;`
    };
  }

  function buildVCardString(value) {
    const trimmed = value.trim();

    if (!trimmed) {
      return {
        valid: false,
        message: 'Please provide contact card details or a full vCard string.'
      };
    }

    if (trimmed.toUpperCase().includes('BEGIN:VCARD') && trimmed.toUpperCase().includes('END:VCARD')) {
      return { valid: true, data: trimmed };
    }

    return {
      valid: true,
      data: `BEGIN:VCARD\nVERSION:3.0\nFN:${trimmed}\nEND:VCARD`
    };
  }

  function createQrPayload() {
    const rawValue = contentInput.value.trim();

    if (!rawValue) {
      return {
        valid: false,
        message: 'Please enter some content to generate your QR code.'
      };
    }

    switch (state.type) {
      case 'url': {
        if (!isValidUrl(rawValue)) {
          return {
            valid: false,
            message: 'Please enter a valid URL starting with http:// or https://.'
          };
        }

        return { valid: true, data: rawValue };
      }

      case 'email': {
        if (!isValidEmail(rawValue)) {
          return {
            valid: false,
            message: 'Please enter a valid email address.'
          };
        }

        return { valid: true, data: `mailto:${rawValue}` };
      }

      case 'phone': {
        if (!isValidPhone(rawValue)) {
          return {
            valid: false,
            message: 'Please enter a valid phone number.'
          };
        }

        return {
          valid: true,
          data: `tel:${rawValue.replace(/[^+\d]/g, '')}`
        };
      }

      case 'wifi': {
        return buildWifiString(rawValue);
      }

      case 'vcard': {
        return buildVCardString(rawValue);
      }

      case 'text':
      default:
        return { valid: true, data: rawValue };
    }
  }

  function updateQrGenerator() {
    const payload = createQrPayload();

    if (!payload.valid) {
      showValidation(payload.message, 'error');
      showEmptyState(payload.message);

      if (state.instance) {
        state.instance.clear();
        state.instance = null;
      }

      return;
    }

    showValidation('QR code ready to use.', 'success');
    hideEmptyState();

    const options = {
      width: state.size,
      height: state.size,
      backgroundOptions: { color: state.backgroundColor },
      dotsOptions: { color: state.foregroundColor, type: 'rounded' },
      image: state.logoDataUrl || undefined
    };

    if (!state.instance) {
      state.instance = new QRCodeGenerator(qrContainer);
    }

    state.instance.create(payload.data, options);
  }

  function debouncedUpdate() {
    clearTimeout(state.debounceTimer);
    state.debounceTimer = setTimeout(() => {
      updateQrGenerator();
    }, 200);
  }

  function handleThemeToggle() {
    const currentTheme = document.body.getAttribute('data-theme') || 'light';
    const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
  }

  function handleTypeChange(type) {
    state.type = type;

    tabButtons.forEach((button) => {
      const isActive = button.dataset.type === type;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-selected', String(isActive));
    });

    const placeholders = {
      url: 'Paste a URL, such as https://example.com',
      text: 'Type any plain text, note, message, or custom content',
      email: 'Enter an email address, for example hello@example.com',
      phone: 'Enter a phone number, for example +1 555 123 4567',
      wifi: 'Use this format: S:MyWiFi;P:MyPassword;T:WPA',
      vcard: 'Paste contact details or a full vCard string'
    };

    contentInput.placeholder = placeholders[type] || placeholders.url;

    if (type === 'wifi' && !contentInput.value.trim()) {
      contentInput.value = 'S:MyWiFi;P:MyPassword;T:WPA';
    }

    debouncedUpdate();
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Unable to read image file.'));
      reader.readAsDataURL(file);
    });
  }

  function attachEvents() {
    tabButtons.forEach((button) => {
      button.addEventListener('click', () => handleTypeChange(button.dataset.type));
    });

    contentInput.addEventListener('input', function () {
      debouncedUpdate();
    });

    colorInput.addEventListener('input', function () {
      state.foregroundColor = colorInput.value;
      debouncedUpdate();
    });

    backgroundInput.addEventListener('input', function () {
      state.backgroundColor = backgroundInput.value;
      debouncedUpdate();
    });

    sizeSelect.addEventListener('change', function () {
      const shouldShowCustom = sizeSelect.value === 'custom';
      customSizeWrap.classList.toggle('hidden', !shouldShowCustom);
      state.size = getSizeValue();
      debouncedUpdate();
    });

    customSizeInput.addEventListener('input', function () {
      state.size = getSizeValue();
      debouncedUpdate();
    });

    logoUpload.addEventListener('change', async function () {
      const file = logoUpload.files[0];

      if (!file) {
        state.logoDataUrl = '';
        debouncedUpdate();
        return;
      }

      try {
        state.logoDataUrl = await readFileAsDataUrl(file);
        showValidation('Custom logo added.', 'success');
        debouncedUpdate();
      } catch (error) {
        showValidation('Unable to read selected logo image.', 'error');
      }
    });

    themeToggle.addEventListener('click', handleThemeToggle);

    document.querySelectorAll('[data-download]').forEach((button) => {
      button.addEventListener('click', function () {
        const extension = this.dataset.download;

        if (!state.instance) {
          showValidation('Generate a QR code before downloading it.', 'error');
          return;
        }

        state.instance.download('qr-code-generator', extension);
      });
    });

    document.getElementById('copy-qr').addEventListener('click', async function () {
      if (!state.instance) {
        showValidation('Generate a QR code before copying it.', 'error');
        return;
      }

      try {
        const rawImage = await state.instance.getRawData('png');
        const blob = new Blob([rawImage], { type: 'image/png' });

        if (!navigator.clipboard || !window.ClipboardItem) {
          throw new Error('Clipboard API not supported in this browser.');
        }

        await navigator.clipboard.write([
          new ClipboardItem({
            'image/png': blob
          })
        ]);

        showValidation('QR code copied to your clipboard.', 'success');
      } catch (error) {
        showValidation('Image copy is not supported in this browser. Try downloading instead.', 'error');
      }
    });
  }

  function initialize() {
    state.size = getSizeValue();
    setTheme('light');
    attachEvents();
    handleTypeChange('url');
    showEmptyState('Enter content to generate your QR code.');
  }

  initialize();
})();
