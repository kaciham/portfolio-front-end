const GA_ID = 'G-7B19NKLWLF';

const loadScript = (id, src, dataset = {}) => {
  if (document.getElementById(id)) return;
  const script = document.createElement('script');
  script.id = id;
  script.src = src;
  script.async = true;
  Object.assign(script.dataset, dataset);
  document.body.appendChild(script);
};

// Only call once the visitor has accepted performance cookies.
export const loadAnalytics = () => {
  if (!window.gtag) {
    window.dataLayer = window.dataLayer || [];
    // gtag.js requires the `arguments` object itself, not an array.
    window.gtag = function gtag() { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);
  }
  loadScript('ga-script', `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`);
  loadScript('umami-script', 'https://cloud.umami.is/script.js', { websiteId: 'db0ecfcd-39c3-4b93-9568-fa2c7a69128a' });
};

// Only call once the visitor has accepted functionality cookies.
export const loadVoiceAssistant = () =>
  loadScript('elevenlabs-script', 'https://unpkg.com/@elevenlabs/convai-widget-embed');

export const clearAnalyticsCookies = () => {
  const domain = window.location.hostname.replace(/^www\./, '');
  document.cookie.split(';').map(c => c.split('=')[0].trim()).filter(name => /^_g(a|id)/.test(name)).forEach(name => {
    document.cookie = `${name}=; Max-Age=0; path=/`;
    document.cookie = `${name}=; Max-Age=0; path=/; domain=.${domain}`;
  });
};
