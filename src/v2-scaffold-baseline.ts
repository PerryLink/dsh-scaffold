export interface ScaffoldTemplateSpecV2 {
  dshVersion: '0.3.0-rc.3';
  cordisVersion: '4.2.1';
  volatileSettings: true;
  waiverFile: '.dsh-waiver.yml';
  locales: readonly string[];
}

export function getDefaultScaffoldSpecV2(): ScaffoldTemplateSpecV2 {
  return {
    dshVersion: '0.3.0-rc.3',
    cordisVersion: '4.2.1',
    volatileSettings: true,
    waiverFile: '.dsh-waiver.yml',
    locales: ['zh', 'en', 'es', 'pt', 'hi'],
  };
}
