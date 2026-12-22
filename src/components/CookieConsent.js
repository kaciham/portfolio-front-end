import React, { useState, useEffect } from 'react';
import { loadAnalytics, loadVoiceAssistant, clearAnalyticsCookies } from '../utils/consentScripts';

export const OPEN_COOKIE_SETTINGS = 'open-cookie-settings';

const STORAGE_KEY = 'cookieConsent';
// Version 1.0 could record a consent the visitor never gave, so it is asked again.
const VERSION = '2.0';
const MAX_AGE_MS = 6 * 30 * 24 * 60 * 60 * 1000; // 6 mois

const REFUSED = { performance: false, functionality: false };
const ACCEPTED = { performance: true, functionality: true };

// Returns the saved preferences, or null if the visitor must be asked.
const readConsent = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    const age = Date.now() - new Date(saved.timestamp).getTime();
    if (saved.version !== VERSION || !(age < MAX_AGE_MS)) return null;
    return {
      performance: saved.preferences.performance === true,
      functionality: saved.preferences.functionality === true
    };
  } catch (error) {
    return null;
  }
};

const buttonBase = 'font-medium py-2 px-6 rounded-lg border transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-accent';
const plainButton = `${buttonBase} bg-white/10 border-white/30 text-white hover:bg-white/20`;

const Toggle = ({ label, checked, onChange }) => (
  <div className="flex items-center justify-between p-3 bg-white/10 rounded-lg">
    <span className="text-sm text-gray-300">{label}</span>
    <button
      type="button" role="switch" aria-checked={checked} aria-label={label} onClick={onChange}
      className={`w-10 h-6 rounded-full relative transition-colors focus:outline-none focus:ring-2 focus:ring-accent ${checked ? 'bg-accent' : 'bg-gray-600'}`}
    >
      <span className={`block w-5 h-5 bg-white rounded-full absolute top-0.5 ${checked ? 'right-0.5' : 'left-0.5'}`} />
    </button>
  </div>
);

const CookieConsent = ({ children }) => {
  const [consent, setConsent] = useState(readConsent);
  const [draft, setDraft] = useState(consent || REFUSED);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    if (consent?.performance) loadAnalytics();
    if (consent?.functionality) loadVoiceAssistant();
  }, [consent]);

  useEffect(() => {
    const open = () => {
      setDraft(consent || REFUSED);
      setShowSettings(true);
    };
    window.addEventListener(OPEN_COOKIE_SETTINGS, open);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS, open);
  }, [consent]);

  const save = (preferences) => {
    const withdrawn = Object.keys(REFUSED).some(key => consent?.[key] && !preferences[key]);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        preferences, timestamp: new Date().toISOString(), version: VERSION
      }));
    } catch (error) {
      // Storage unavailable: the choice still applies to this visit.
    }
    setConsent(preferences);
    setShowSettings(false);
    if (!preferences.performance) clearAnalyticsCookies();
    // A script that already ran cannot be unloaded, only a reload stops it.
    if (withdrawn) window.location.reload();
  };

  const toggle = (key) => setDraft(prev => ({ ...prev, [key]: !prev[key] }));

  const choiceButtons = (
    <>
      <button type="button" onClick={() => save(ACCEPTED)} className={plainButton}>Accepter tout</button>
      <button type="button" onClick={() => save(REFUSED)} className={plainButton}>Refuser les cookies optionnels</button>
    </>
  );

  return (
    <>
      {children}

      {consent?.functionality && <elevenlabs-convai agent-id="agent_3101kd5vhaaqfrtszfpcpsz0wcw8"></elevenlabs-convai>}

      {!consent && !showSettings && (
        <div className="fixed bottom-0 left-0 right-0 bg-foreground border-t border-border shadow-2xl z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex-1 text-center sm:text-left">
              <h3 className="text-lg font-semibold text-white mb-2">Nous utilisons des cookies</h3>
              <p className="text-sm text-gray-300 leading-relaxed">
                Avec votre accord, ce site mesure son audience et active un assistant vocal.
                Rien de tout cela n'est chargé si vous refusez.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <button type="button" onClick={() => setShowSettings(true)} className={plainButton}>Personnaliser</button>
              {choiceButtons}
            </div>
          </div>
        </div>
      )}

      {showSettings && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="cookie-settings-title" className="bg-foreground border border-white/20 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 id="cookie-settings-title" className="text-xl font-semibold text-white">Paramètres des cookies</h3>
              <button type="button" onClick={() => setShowSettings(false)} aria-label="Fermer" className="text-gray-400 hover:text-white transition-colors">✕</button>
            </div>

            <div className="space-y-6">
              <div>
                <h4 className="font-medium text-gray-200 mb-2">Cookies strictement nécessaires</h4>
                <p className="text-sm text-gray-400">Essentiels au fonctionnement du site. Toujours actifs.</p>
              </div>
              <div>
                <h4 className="font-medium text-gray-200 mb-2">Cookies de performance</h4>
                <p className="text-sm text-gray-400 mb-3">Mesure d'audience avec Google Analytics et Umami.</p>
                <Toggle label="Analytics et statistiques" checked={draft.performance} onChange={() => toggle('performance')} />
              </div>
              <div>
                <h4 className="font-medium text-gray-200 mb-2">Cookies de fonctionnalité</h4>
                <p className="text-sm text-gray-400 mb-3">Assistant vocal fourni par ElevenLabs.</p>
                <Toggle label="Assistant vocal" checked={draft.functionality} onChange={() => toggle('functionality')} />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 mt-6">
              <button type="button" onClick={() => save(draft)} className={plainButton}>Enregistrer mes choix</button>
              {choiceButtons}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default CookieConsent;
