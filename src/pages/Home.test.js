import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Home from './Home';
import { getUserData, sendContactForm } from '../api/apiCalls';

jest.mock('../api/apiCalls', () => ({ getUserData: jest.fn(), sendContactForm: jest.fn() }));
jest.mock('@calcom/embed-react', () => ({ __esModule: true, default: () => null, getCalApi: () => Promise.resolve(() => {}) }));

const portfolio = {
  _id: '1', firstName: 'A', lastName: 'B', skills: [], jobs: [],
  projects: [{ _id: 'p', title: 'P', description: '<img src=x onerror=alert(1)>', skills: [] }]
};

beforeEach(() => {
  window.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
  getUserData.mockResolvedValue({ data: { portfolios: [portfolio] }, error: null });
  sendContactForm.mockResolvedValue({ data: 'ok', error: null });
});

test('project descriptions are shown as text, not HTML', async () => {
  render(<Home />);
  expect(await screen.findByText(portfolio.projects[0].description)).toBeInTheDocument();
});

test('contact form keeps inner spaces, trims the ends and sends the visitor email', async () => {
  render(<Home />);
  await screen.findByText('P');
  const type = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
  type('Prénom', 'Jean ');
  expect(screen.getByLabelText('Prénom').value).toBe('Jean ');
  type('Prénom', 'Jean Pierre ');
  type('Nom', 'De La Tour');
  type('Email', 'jp@example.com');
  type('Message', 'Bonjour');
  fireEvent.click(screen.getByText('Envoyer'));
  await waitFor(() => expect(sendContactForm).toHaveBeenCalledWith({
    firstName: 'Jean Pierre', lastName: 'De La Tour', contactSecondMail: 'jp@example.com', text: 'Bonjour'
  }));
  await screen.findByText('Votre message a bien été envoyé !');
});

test('cards restored by the AI filter are visible without scrolling', async () => {
  render(<Home />);
  await screen.findByText('P');
  const filter = screen.getByRole('switch', { name: 'Filtrer projets IA' });
  fireEvent.click(filter);
  expect(screen.queryByText('P')).toBeNull();
  fireEvent.click(filter);
  // eslint-disable-next-line testing-library/no-node-access
  expect(screen.getByText('P').closest('[data-scroll]')).toHaveClass('opacity-100');
});
