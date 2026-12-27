# dsh-scaffold

PerryLink DeepSeek Harness प्लगइन्स के लिए साझा शून्य-रनटाइम-निर्भरता टूलकिट: एक प्लगएबल `ProviderRegistry` सीम, `fail-closed` अनुमोदन और अनुकूली सेशन-इवेंट गेट्स, यांत्रिक सत्यापन स्क्रिप्ट्स, साझा `sanitize`/`pricing`/`judge` मॉड्यूल और तीन-भूमिका वाला नया-प्लगइन स्केलेटन।

> **टूलचेन समेकन सूचना**: स्कैफ़ोल्डिंग और सत्यापन प्रवेश बिंदु अब एकीकृत डेवलपर CLI **`dsh-dev`** (`dsh-plugin-dev`) में समेकित हैं। नए प्रोजेक्ट्स के लिए `npx dsh-dev init` चलाने की अनुशंसा है; यह रिपॉजिटरी साझा लाइब्रेरी और बैकवर्ड-कम्पैटिबल प्रवेश बिंदु के रूप में प्रकाशित रहती है (कभी अनपब्लिश नहीं की जाती)।

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm](https://img.shields.io/npm/v/dsh-scaffold?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-scaffold) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-scaffold/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-scaffold/actions/workflows/ci.yml) [![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24-339933?style=flat-square&labelColor=2B3245)](#संगतता) [![DSH Market](https://img.shields.io/badge/DSH_Market-listed-4B67B4?style=flat-square&labelColor=2B3245)](https://dsh.market/)

[简体中文](README.md) · [English](README.en.md) · [Español](README.es.md) · [Português](README.pt.md) · [हिन्दी](README.hi.md) · [कॉन्फ़िगरेशन](docs/configuration.md) · [प्लगइन परिवार](docs/family.md)

<!-- automd:compat -->
**Compatibility**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node.js `>=24.9.0 <25 || >=26.13.1` · License `Apache-2.0` · Last verified `dsh-v0.4.0-rc.1` (2026-12-24)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **2,954** (2026-11-01 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-11-01:2026-12-21/dsh-scaffold); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-scaffold` (पूर्व में `@perrylink/dsh-plugin-kit`) हर DSH प्लगइन द्वारा दोहराए जाने वाले बॉयलरप्लेट को एक ही शून्य-रनटाइम-निर्भरता ESM + TypeScript पैकेज में समेकित करता है: एक प्लगएबल `ProviderRegistry<T>` सीम, `fail-closed` अनुमोदन और अनुकूली सेशन-इवेंट गेट्स, साझा `sanitize` / `pricing` / `judge` हेल्पर्स, यांत्रिक CI सत्यापन स्क्रिप्ट्स और `template/` तीन-भूमिका स्केलेटन।

कम्युनिटी टूल, DeepSeek से संबद्ध नहीं। `dsh.standards` में `not-run` प्रविष्टियाँ प्रमाणन परिणाम नहीं बल्कि प्लेसहोल्डर हैं। आधिकारिक रिपॉजिटरी: [PerryLink/dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)।

## त्वरित शुरुआत

1. `dsh-scaffold` को लाइब्रेरी निर्भरता के रूप में जोड़ें, या प्रोफ़ाइल सेटअप द्वारा आवश्यक होने पर DSH से इंस्टॉल करें:

```sh
pnpm add dsh-scaffold
dsh plugin --profile web add dsh-scaffold
```

2. अपनी आवश्यकता के अनुसार सबपथ मॉड्यूल इम्पोर्ट करें:

```ts
import { ProviderRegistry } from 'dsh-scaffold/seam'
import { applyFailClosed, maybeAppendSessionEvent } from 'dsh-scaffold/gates'
```

3. बंडल की गई यांत्रिक सत्यापन CLI चलाएँ:

```sh
node node_modules/dsh-scaffold/lib/verify/cli.js all .
```

## मुख्य क्षमताएँ

- **प्लगएबल प्रदाता सीम (`dsh-scaffold/seam`)**: जेनेरिक `ProviderRegistry<T>` जो डिफ़ॉल्ट और बाहरी प्रदाता कार्यान्वयन को साफ़ तरीके से बदलने देता है।
- **सुरक्षा गेट्स (`dsh-scaffold/gates`)**: `applyFailClosed` अनुमोदन गेट और `maybeAppendSessionEvent` अनुकूली सेशन-इवेंट राइटर जो अनुमोदन सेवा अनुपस्थित होने पर बंद स्थिति में विफल होते हैं।
- **साझा शुद्ध उपयोगिताएँ (`dsh-scaffold/shared`)**: परिवार रिपॉजिटरी में साझा पुनः प्रयोज्य `sanitize`, `pricing` और `judge` शुद्ध फ़ंक्शन।
- **यांत्रिक सत्यापनकर्ता और स्केलेटन (`dsh-scaffold/verify` और `template/`)**: ऑफ़लाइन CI सत्यापन स्क्रिप्ट और तीन-भूमिका स्टार्टर टेम्पलेट।

## कार्यप्रणाली

![dsh-scaffold four subpaths and empty patch architecture](docs/assets/dsh-scaffold-flow-v5-light.svg)

`dsh-scaffold` शून्य रनटाइम निर्भरता और सभी peer dependencies को `optional: true` चिह्नित करके चार स्वतंत्र सबपथ एक्सपोर्ट (`seam`, `gates`, `shared`, `verify`) उजागर करता है। इसका बंडल `cordis.patch.yml` जानबूझकर खाली (शून्य प्लगइन पंक्तियाँ) है, ताकि प्रोफ़ाइल में इंस्टॉल करने पर अनपेक्षित रनटाइम सेवाएँ इंजेक्ट न हों।

## कमांड, टूल्स और UI

| प्रविष्टि | प्रकार | विवरण |
|---|---|---|
| `dsh-scaffold/seam` | ESM / TS सबपथ | `ProviderRegistry<T>` एक्सपोर्ट करता है |
| `dsh-scaffold/gates` | ESM / TS सबपथ | `applyFailClosed` और `maybeAppendSessionEvent` एक्सपोर्ट करता है |
| `dsh-scaffold/shared` | ESM / TS सबपथ | `sanitize`, `pricing` और `judge` हेल्पर्स एक्सपोर्ट करता है |
| `node lib/verify/cli.js all .` | सत्यापन CLI | प्लगइन रिपॉजिटरी पर पूर्ण यांत्रिक CI जाँच चलाता है |

## कॉन्फ़िगरेशन

`dsh-scaffold` जानबूझकर खाली `cordis.patch.yml` (शून्य प्लगइन पंक्तियाँ) के साथ आता है और इसमें कोई प्रोफ़ाइल कॉन्फ़िगरेशन कुंजी नहीं है। सबपथ एक्सपोर्ट और टेम्पलेट विवरण के लिए [docs/configuration.md](docs/configuration.md) देखें।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **शून्य रनटाइम निर्भरता**: खाली `dependencies` मैप के साथ आता है, ट्रांज़िटिव सप्लाई-चेन जोखिम से बचता है और कोई नेटवर्क कॉल नहीं करता।
- **`fail-closed` डिफ़ॉल्ट**: अनुमोदन सेवाएँ अनुपस्थित होने या त्रुटि देने पर `applyFailClosed` संवेदनशील क्रियाओं को अस्वीकार करता है।
- **केवल-लाइब्रेरी फ़ुटप्रिंट**: अपने आप कोई अंतिम-उपयोगकर्ता चैट टूल या UI सतह नहीं देता।

## संगतता

| आवश्यकता | समर्थित सीमा |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25 || >=26.13.1` |
| मॉड्यूल प्रारूप | ESM + TypeScript घोषणाएँ (`lib/*.d.ts`) |
| वैकल्पिक Peer Dependencies | `@deepseek-ai/cordis`, `@deepseek-ai/dsh-session`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/dsh-user-approval`, `@deepseek-ai/schemastery` |

## विस्तार और उन्नत उपयोग

- **सबपथ इम्पोर्ट**: बंडल केंद्रित रखने के लिए केवल `dsh-scaffold/gates` या `dsh-scaffold/seam` इम्पोर्ट करें।
- **कस्टम टेम्पलेट्स**: आंतरिक मल्टी-रोल प्लगइन स्कैफ़ोल्ड्स के लिए बंडल `template/` निर्देशिका को अनुकूलित करें।
- **आर्टिफैक्ट जाँच**: प्रकाशन से पहले `pnpm run verify:self-contained` और `pnpm run verify:artifacts` चलाएँ।

## सामान्य प्रश्न

**`cordis.patch.yml` में शून्य प्लगइन पंक्तियाँ क्यों हैं?**
क्योंकि `dsh-scaffold` रनटाइम प्लगइन नहीं बल्कि साझा लाइब्रेरी है; पैच खाली रखने से सुनिश्चित होता है कि `dsh plugin add` कभी अनचाही होस्ट सेवाएँ पंजीकृत न करे।

**क्या नए प्लगइन्स को सीधे `template/` कॉपी करना चाहिए या `dsh-dev` उपयोग करना चाहिए?**
नए प्लगइन्स बनाने के लिए `npx dsh-dev init` उपयोग करें, फिर `dsh-scaffold` सबपथ्स को निर्भरता के रूप में इम्पोर्ट करें।

**क्या `@deepseek-ai/dsh-*` peer dependencies इंस्टॉल किए बिना यूनिट टेस्ट चल सकते हैं?**
हाँ। हर peer dependency `optional: true` चिह्नित है, जिससे शुद्ध उपयोगिताओं और गेट्स का स्वतंत्र परीक्षण संभव है।

## इकोसिस्टम और इंटरऑपरेबिलिटी

`dsh-scaffold` [dsh-plugin-dev](https://github.com/PerryLink/dsh-plugin-dev), [dsh-primer](https://github.com/PerryLink/dsh-primer) और [dsh-codemod](https://github.com/PerryLink/dsh-codemod) के साथ PerryLink DSH प्लगइन्स में साझा सीम और सुरक्षा गेट्स प्रदान करता है। संपूर्ण 99-प्लगइन कैटलॉग के लिए [docs/family.md](docs/family.md) देखें।

## विकास और लाइसेंस

```sh
pnpm install
pnpm run build
pnpm run typecheck
pnpm test
pnpm run check:readmes
```

[Apache-2.0](LICENSE) के तहत लाइसेंस प्राप्त। समस्याएँ [GitHub Issues](https://github.com/PerryLink/dsh-scaffold/issues) पर रिपोर्ट करें।

<!-- automd:footer -->
Maintained by [PerryLink](https://github.com/PerryLink) · [dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)
<!-- /automd:footer -->
