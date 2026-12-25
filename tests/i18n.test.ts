import { expect, it } from 'vitest';
import { getUiStrings, translateContent } from '../app/lib/i18n';

const es = getUiStrings('es');

it('falls back to English for a text missing in the language', () => {
  expect(es.close).toBe('Cerrar');
  expect(es.unlock).toBe('Unlock');
});

it('translates names given by the app and leaves the creator’s own words alone', () => {
  expect(translateContent('Boutique', es)).toBe('Tienda');
  expect(translateContent('Ouvrir Deezer', es)).toBe('Open Deezer');
  expect(translateContent('Ma Boutique à moi', es)).toBe('Ma Boutique à moi');
  expect(translateContent('Ouvrir Deezer', getUiStrings('fr'))).toBe('Ouvrir Deezer');
  expect(translateContent(undefined, es)).toBe('');
});
