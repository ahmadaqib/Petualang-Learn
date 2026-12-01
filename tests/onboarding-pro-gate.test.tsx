import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { OnboardingPage } from '@/pages/OnboardingPage';
import { useAppStore } from '@/store/useAppStore';

const originalShowModal = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'showModal');
const originalClose = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'close');
const originalAnimate = Object.getOwnPropertyDescriptor(Element.prototype, 'animate');

beforeEach(() => {
  localStorage.clear();
  useAppStore.setState({ schemaVersion: 1, activeProfileId: '', profiles: {} });
  document.documentElement.dataset.reducedMotion = 'always';
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  Object.defineProperty(Element.prototype, 'animate', {
    configurable: true,
    value: () => ({ cancel() {}, finished: Promise.resolve(), onfinish: null }),
  });
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true,
    value(this: HTMLDialogElement) { this.setAttribute('open', ''); },
  });
  Object.defineProperty(HTMLDialogElement.prototype, 'close', {
    configurable: true,
    value(this: HTMLDialogElement) { this.removeAttribute('open'); },
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  delete document.documentElement.dataset.reducedMotion;
  for (const [proto, key, desc] of [
    [HTMLDialogElement.prototype, 'showModal', originalShowModal],
    [HTMLDialogElement.prototype, 'close', originalClose],
    [Element.prototype, 'animate', originalAnimate],
  ] as const) {
    Reflect.deleteProperty(proto, key);
    if (desc) Object.defineProperty(proto, key, desc);
  }
});

function renderOnboarding() {
  render(
    <MemoryRouter initialEntries={['/mulai']}>
      <Routes>
        <Route path="/mulai" element={<OnboardingPage />} />
        <Route path="/beranda" element={<p>beranda</p>} />
      </Routes>
    </MemoryRouter>,
  );
  fireEvent.click(screen.getByRole('button', { name: /ayo mulai/i }));
  fireEvent.click(screen.getByRole('button', { name: /lanjut/i }));
}

const profiles = () => Object.values(useAppStore.getState().profiles);

it('Mode Petualang langsung membuat profil tanpa gerbang', () => {
  renderOnboarding();
  fireEvent.click(screen.getByRole('button', { name: /masuk ke petualangan/i }));
  expect(profiles()).toHaveLength(1);
  expect(profiles()[0].mode).toBe('junior');
  expect(screen.getByText('beranda')).toBeInTheDocument();
});

it('Mode Pro meminta izin pendamping; batal tidak membuat profil', () => {
  renderOnboarding();
  fireEvent.click(document.querySelector('[aria-labelledby^="mode-pro-title"]')!);
  fireEvent.click(screen.getByRole('button', { name: /masuk ke petualangan/i }));
  expect(screen.getByText(/izin pendamping untuk mode pro/i)).toBeInTheDocument();
  expect(profiles()).toHaveLength(0);

  const input = screen.getByLabelText(/berapa/i);
  fireEvent.change(input, { target: { value: '1' } });
  fireEvent.submit(input.closest('form')!);
  expect(profiles()).toHaveLength(0);
});

it('Mode Pro membuat profil setelah hitungan pendamping benar', () => {
  renderOnboarding();
  fireEvent.click(document.querySelector('[aria-labelledby^="mode-pro-title"]')!);
  fireEvent.click(screen.getByRole('button', { name: /masuk ke petualangan/i }));
  const input = screen.getByLabelText(/berapa/i);
  const [, a, b] = /Berapa (\d+) × (\d+)\?/.exec((input as HTMLInputElement).labels![0].textContent!)!;
  fireEvent.change(input, { target: { value: String(Number(a) * Number(b)) } });
  fireEvent.submit(input.closest('form')!);
  expect(profiles()).toHaveLength(1);
  expect(profiles()[0].mode).toBe('pro');
});
