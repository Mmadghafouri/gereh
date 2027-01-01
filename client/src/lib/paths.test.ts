import { describe, expect, it } from 'vitest';
import { englishPath, pathIn } from './paths';

describe('pathIn', () => {
  it('keeps English addresses and puts Persian ones under /fa', () => {
    expect(pathIn('en', '/collection')).toBe('/collection');
    expect(pathIn('fa', '/collection')).toBe('/fa/collection');
    expect(pathIn('fa', '/')).toBe('/fa');
    expect(pathIn('fa', '/visit?carpet=heriz&dye=indigo')).toBe(
      '/fa/visit?carpet=heriz&dye=indigo',
    );
  });

  it('leaves links within the page alone', () => {
    expect(pathIn('fa', '#carpets')).toBe('#carpets');
  });
});

describe('englishPath', () => {
  it('takes /fa off, and only as a whole first segment', () => {
    expect(englishPath('/fa')).toBe('/');
    expect(englishPath('/fa/carpets/heriz')).toBe('/carpets/heriz');
    expect(englishPath('/collection')).toBe('/collection');
    expect(englishPath('/farm')).toBe('/farm');
  });
});
