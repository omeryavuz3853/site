(() => {
  const en = document.documentElement.lang === 'en';
  const t = (tr, english) => en ? english : tr;
  // Raster-only address reveal. OCR can still read the image.
  const revealEmail = document.getElementById('show-contact-email');
  revealEmail?.addEventListener('click', () => {
    const image = document.createElement('img');
    image.src = 'data:image/png;base64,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';
    image.alt = t("E-posta adresi görseli. Yazılı iletişim için aşağıdaki formu da kullanabilirsiniz.", "Email address image. You can also use the contact form below.");
    image.width = 182;
    image.height = 28;
    image.style.cssText = 'display:block;max-width:100%;height:auto;';
    image.tabIndex = -1;
    document.getElementById('contact-email-reveal').replaceChildren(image);
    image.focus();
  }, { once: true });
  const form = document.getElementById('contact-form');
  if (!form) return;
  const status = document.getElementById('contact-status');
  const submit = document.getElementById('contact-submit');
  const success = document.getElementById('contact-success');
  const captchaNote = document.getElementById('captcha-note');
  let widget, token = '', busy = false, started = false;
  function say(message, error = false) {
    status.textContent = message;
    status.dataset.error = String(error);
  }
  function resetCaptcha() {
    token = '';
    submit.disabled = true;
    if (widget !== undefined && window.turnstile) window.turnstile.reset(widget);
  }
  window.oyContactCaptchaReady = () => {
    widget = window.turnstile.render('#contact-captcha', {
      sitekey: window.CONTACT_TURNSTILE_SITEKEY,
      theme: document.documentElement.dataset.oyTheme || 'auto', size: 'flexible', language: en ? 'en' : 'tr', appearance: 'always',
      callback: value => { token = value; submit.disabled = busy; captchaNote.textContent = ''; },
      'expired-callback': () => { token = ''; submit.disabled = true; captchaNote.textContent = t("Doğrulamanın süresi doldu. Lütfen yeniden doğrulayın.", "Verification expired. Please verify again."); },
      'error-callback': () => { token = ''; submit.disabled = true; captchaNote.textContent = t("Doğrulama yüklenemedi. Sayfayı yenileyebilir veya e-posta ile ulaşabilirsiniz.", "Verification could not load. Refresh the page or contact me by email."); }
    });
    captchaNote.textContent = '';
  };
  const isContactPage=()=>location.hash==='#contact'||/^\/(?:iletisim|en\/contact)(?:\/index\.html|\/)?$/.test(location.pathname);
  function loadCaptcha() {
    if (!isContactPage() || started) return;
    started = true;
    if (!window.CONTACT_TURNSTILE_SITEKEY || !/^https:\/\/formspree\.io\/f\/[a-zA-Z0-9]+$/.test(window.CONTACT_FORM_ENDPOINT || '')) {
      captchaNote.textContent = t("Form şu anda kullanılamıyor. Lütfen e-posta ile ulaşın.", "The form is currently unavailable. Please contact me by email.");
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?onload=oyContactCaptchaReady&render=explicit';
    script.async = true;
    script.defer = true;
    script.onerror = () => { captchaNote.textContent = t("Doğrulama yüklenemedi. Sayfayı yenileyebilir veya e-posta ile ulaşabilirsiniz.", "Verification could not load. Refresh the page or contact me by email."); };
    document.head.appendChild(script);
    setTimeout(() => { if (widget === undefined) script.onerror(); }, 15000);
  }
  form.addEventListener('input', event => event.target.setCustomValidity?.(''));
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy) return;
    for (const key of ['name', 'email', 'message']) {
      const input = form.elements.namedItem(key);
      input.value = input.value.trim();
      input.setCustomValidity(input.value ? '' : t("Lütfen bu alanı doldurun.", "Please fill in this field."));
    }
    if (!form.reportValidity()) return;
    if (!token || !window.turnstile?.getResponse(widget)) {
      say(t("Lütfen güvenlik doğrulamasını tamamlayın.", "Please complete the security verification."), true);
      return;
    }
    const payload = {
      subject: 'İletişim Formundan Mesajınız Var',
      email: form.elements.namedItem('email').value,
      'Gönderen': form.elements.namedItem('name').value,
      'Mail adresi': form.elements.namedItem('email').value,
      'Mesajı': form.elements.namedItem('message').value,
      'cf-turnstile-response': token
    };
    busy = true;
    submit.disabled = true;
    form.setAttribute('aria-busy', 'true');
    for (const input of form.querySelectorAll('input, textarea')) input.readOnly = true;
    say(t("Mesajınız gönderiliyor…", "Sending your message…"));
    try {
      const response = await fetch(window.CONTACT_FORM_ENDPOINT, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload), signal: AbortSignal.timeout(25000)
      });
      const result = await response.json();
      if (!response.ok || result.ok === false || result.errors?.length) {
        say(response.status === 429 ? t("Gönderim sınırına ulaşıldı. Lütfen daha sonra deneyin veya e-posta ile ulaşın.", "The submission limit has been reached. Try again later or contact me by email.") : t("Mesajınız gönderilemedi. Lütfen doğrulamayı tekrar tamamlayıp yeniden deneyin veya e-posta ile ulaşın.", "Your message could not be sent. Complete verification again and retry, or contact me by email."), true);
        return;
      }
      form.reset();
      say('');
      form.hidden = true;
      success.hidden = false;
      if (isContactPage()) document.getElementById('success-title').focus();
    } catch {
      say(t("Gönderim sonucu doğrulanamadı. Yazdıklarınız korunuyor. Lütfen hemen tekrar göndermeyin; daha sonra deneyin veya e-posta ile ulaşın.", "The submission could not be confirmed. Your text has been preserved. Please avoid resubmitting immediately; try later or contact me by email."), true);
    } finally {
      busy = false;
      form.removeAttribute('aria-busy');
      for (const input of form.querySelectorAll('input, textarea')) input.readOnly = false;
      resetCaptcha();
    }
  });
  document.getElementById('new-message').addEventListener('click', () => {
    success.hidden = true;
    form.hidden = false;
    say('');
    resetCaptcha();
    document.getElementById('contact-name').focus();
  });
  window.addEventListener('hashchange', loadCaptcha);
  loadCaptcha();
})();
