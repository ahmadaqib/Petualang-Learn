import { expect, it } from 'vitest';
import { getPetPersonality, personalitiesFor } from '@/content/petTips';
import { migratePersistedState } from '../src/store/useAppStore';
import { PERSISTED_V2 } from './fixtures/persistedV2';

it('Junior tidak ditawari kepribadian "sinis", Pro tetap', () => {
  expect(personalitiesFor('junior')).not.toContain('sinis');
  expect(personalitiesFor('pro')).toContain('sinis');
});

it('pilihan "sinis" lama di profil Junior tetap tersimpan, hanya tampil sebagai gaya bawaan', () => {
  const junior = migratePersistedState(PERSISTED_V2.state).profiles['p-junior'];
  expect(junior.settings.petPersonality).toBe('sinis');
  expect(getPetPersonality('junior', junior.settings.petPersonality)).toBe('ramah');
  expect(getPetPersonality('pro', junior.settings.petPersonality)).toBe('sinis');
});
