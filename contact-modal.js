(function () {
  'use strict';

  const modal = document.getElementById('contact-modal');
  const triggerButtons = document.querySelectorAll('[data-open-contact]');
  const closeButtons = document.querySelectorAll('[data-close-contact]');
  const dialog = modal ? modal.querySelector('.modal-dialog') : null;
  const copyButton = document.querySelector('[data-copy-email]');
  const emailAddress = 'son761742@gmail.com';

  function getFocusableElements() {
    if (!dialog) {
      return [];
    }

    const selector = 'button, [href], input, textarea, select, [tabindex]:not([tabindex="-1"])';
    return Array.from(dialog.querySelectorAll(selector)).filter((element) => !element.hasAttribute('disabled'));
  }

  function trapFocus(event) {
    if (event.key !== 'Tab' || modal?.classList.contains('hidden')) {
      return;
    }

    const focusableElements = getFocusableElements();
    if (!focusableElements.length) {
      event.preventDefault();
      return;
    }

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (event.shiftKey && document.activeElement === firstElement) {
      event.preventDefault();
      lastElement.focus();
      return;
    }

    if (!event.shiftKey && document.activeElement === lastElement) {
      event.preventDefault();
      firstElement.focus();
    }
  }

  function setModalState(isOpen) {
    if (!modal) {
      return;
    }

    modal.classList.toggle('hidden', !isOpen);
    modal.setAttribute('aria-hidden', String(!isOpen));

    if (isOpen) {
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(() => dialog && dialog.focus());
      return;
    }

    document.body.style.overflow = '';
  }

  function openModal() {
    setModalState(true);
  }

  function closeModal() {
    setModalState(false);
  }

  triggerButtons.forEach((button) => {
    button.addEventListener('click', openModal);
  });

  closeButtons.forEach((button) => {
    button.addEventListener('click', closeModal);
  });

  modal?.addEventListener('click', (event) => {
    if (event.target === modal || event.target.hasAttribute('data-close-contact')) {
      closeModal();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal?.classList.contains('hidden')) {
      closeModal();
    }

    trapFocus(event);
  });

  copyButton?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(emailAddress);
      copyButton.textContent = 'Copied';
      setTimeout(() => {
        copyButton.textContent = 'Copy Email';
      }, 1400);
    } catch (error) {
      copyButton.textContent = 'Copy failed';
    }
  });
})();
