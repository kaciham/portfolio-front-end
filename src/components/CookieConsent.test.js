import { render, screen, fireEvent, act } from '@testing-library/react';
import CookieConsent, { OPEN_COOKIE_SETTINGS } from './CookieConsent';

const scripts = () => ['ga-script', 'umami-script', 'elevenlabs-script'].filter(id => document.getElementById(id));

beforeEach(() => {
  localStorage.clear();
  document.querySelectorAll('script').forEach(s => s.remove());
  delete window.gtag;
});

test('nothing loads before a choice or after a refusal', () => {
  const { container } = render(<CookieConsent>page</CookieConsent>);
  expect(scripts()).toEqual([]);
  fireEvent.click(screen.getByText('Refuser les cookies optionnels'));
  expect(scripts()).toEqual([]);
  expect(container.querySelector('elevenlabs-convai')).toBeNull();
  expect(screen.queryByText('Nous utilisons des cookies')).toBeNull();
});

test('accepting loads everything', () => {
  const { container } = render(<CookieConsent>page</CookieConsent>);
  fireEvent.click(screen.getByText('Accepter tout'));
  expect(scripts()).toEqual(['ga-script', 'umami-script', 'elevenlabs-script']);
  expect(container.querySelector('elevenlabs-convai')).not.toBeNull();
});

test('customising keeps the page, is off by default and applies per category', () => {
  render(<CookieConsent>page</CookieConsent>);
  fireEvent.click(screen.getByText('Personnaliser'));
  expect(screen.getByText('page')).toBeInTheDocument();
  expect(localStorage.getItem('cookieConsent')).toBeNull();
  fireEvent.click(screen.getByRole('switch', { name: 'Analytics et statistiques' }));
  fireEvent.click(screen.getByText('Enregistrer mes choix'));
  expect(scripts()).toEqual(['ga-script', 'umami-script']);
});

test('version 1 consent is asked again and settings can be reopened', () => {
  localStorage.setItem('cookieConsent', JSON.stringify({
    version: '1.0', timestamp: new Date().toISOString(), preferences: { performance: true, functionality: true }
  }));
  render(<CookieConsent>page</CookieConsent>);
  expect(scripts()).toEqual([]);
  fireEvent.click(screen.getByText('Refuser les cookies optionnels'));
  act(() => { window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS)); });
  expect(screen.getByRole('dialog')).toBeInTheDocument();
});
