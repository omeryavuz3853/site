/* A saved preference overrides the device theme; System always follows it. */
(() => {
  'use strict';
  const link = document.getElementById('oy-dark-theme');
  if (!link) return;
  const key = 'oy-theme-preference';
  const valid = value => ['auto', 'light', 'dark'].includes(value);
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  let preference = 'auto';
  try {
    const stored = localStorage.getItem(key);
    if (valid(stored)) preference = stored;
  } catch (_) {}
  const getEffective = () => preference === 'auto' ? (system.matches ? 'dark' : 'light') : preference;
  const apply = () => {
    document.documentElement.dataset.oyTheme = preference;
    document.documentElement.dataset.oyEffectiveTheme = getEffective();
    link.media = preference === 'auto' ? '(prefers-color-scheme: dark)' : preference === 'dark' ? 'all' : 'not all';
  };
  apply();
  let updateControls = () => {};
  const refresh = () => { apply(); updateControls(); };
  const setPreference = value => {
    if (!valid(value)) return;
    preference = value;
    try { localStorage.setItem(key, value); } catch (_) {}
    refresh();
  };
  const onSystemChange = () => { if (preference === 'auto') refresh(); };
  if (system.addEventListener) system.addEventListener('change', onSystemChange);
  else if (system.addListener) system.addListener(onSystemChange);
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) {
      preference = valid(event.newValue) ? event.newValue : 'auto';
      refresh();
    }
  });

  const build = () => {
    const container = document.querySelector('#oyv2 .language-switch');
    if (!container || container.querySelector('.theme-switch')) return;
    const en = document.documentElement.lang === 'en';
    const names = en ? {auto:'System', light:'Light', dark:'Dark'} : {auto:'Otomatik', light:'Açık', dark:'Koyu'};
    const label = en ? 'Appearance' : 'Görünüm';
    const paths = {
      auto: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" stroke="none"/>',
      light: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.5 1.5m11.2 11.2 1.5 1.5m0-14.2-1.5 1.5M6.4 17.6l-1.5 1.5"/>',
      dark: '<path d="M20.8 14.3A9 9 0 0 1 9.7 3.2 9 9 0 1 0 20.8 14.3Z"/>',
      check: '<path d="m5 12 4 4L19 6"/>'
    };
    const icon = mode => '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + paths[mode] + '</svg>';
    container.setAttribute('aria-label', en ? 'Language and appearance' : 'Dil ve görünüm');
    const area = document.createElement('span');
    area.className = 'theme-switch';
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'theme-trigger';
    trigger.setAttribute('aria-controls', 'oy-theme-menu');
    trigger.setAttribute('aria-expanded', 'false');
    const menu = document.createElement('span');
    menu.className = 'theme-menu';
    menu.id = 'oy-theme-menu';
    menu.setAttribute('role', 'group');
    menu.setAttribute('aria-label', label);
    menu.hidden = true;
    for (const value of ['auto','light','dark']) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'theme-choice';
      button.dataset.theme = value;
      button.innerHTML = icon(value) + '<span class="theme-label">' + names[value] + '</span><span class="theme-check">' + icon('check') + '</span>';
      button.addEventListener('click', () => { setPreference(value); close(true); });
      menu.appendChild(button);
    }
    const choices = [...menu.querySelectorAll('button')];
    const close = focus => {
      menu.hidden = true;
      trigger.setAttribute('aria-expanded','false');
      if (focus) trigger.focus();
    };
    const open = () => {
      menu.hidden = false;
      trigger.setAttribute('aria-expanded','true');
      choices.find(button => button.dataset.theme === preference)?.focus();
    };
    trigger.addEventListener('click', () => menu.hidden ? open() : close(true));
    area.addEventListener('keydown', event => {
      if (menu.hidden) return;
      if (event.key === 'Escape') { event.preventDefault(); close(true); return; }
      if (['ArrowDown','ArrowUp','Home','End'].includes(event.key)) {
        event.preventDefault();
        const index = choices.indexOf(document.activeElement);
        let next = event.key === 'Home' ? 0 : event.key === 'End' ? choices.length-1 : (index + (event.key === 'ArrowDown' ? 1 : -1) + choices.length) % choices.length;
        choices[next].focus();
      }
    });
    document.addEventListener('pointerdown', event => { if (!menu.hidden && !area.contains(event.target)) close(false); });
    area.addEventListener('focusout', event => { if (!menu.hidden && !area.contains(event.relatedTarget)) close(false); });
    area.append(trigger, menu);
    container.appendChild(area);
    updateControls = () => {
      trigger.innerHTML = icon(preference);
      const current = label + ': ' + names[preference] + (preference === 'auto' ? ' (' + names[getEffective()] + ')' : '');
      trigger.setAttribute('aria-label', current);
      trigger.title = current;
      choices.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.theme === preference)));
    };
    updateControls();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build, {once:true});
  else build();
})();
