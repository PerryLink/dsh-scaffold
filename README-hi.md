# dsh-scaffold

PerryLink DeepSeek Harness प्लगइन के लिए शून्य-रनटाइम-निर्भरता साझा टूलकिट: प्लग करने योग्य Provider seam, fail-closed अनुमोदन और अनुकूली सत्र-इवेंट गेट्स, यांत्रिक सत्यापन स्क्रिप्ट, साझा `sanitize`/`pricing`/`judge` मॉड्यूल और तीन-भूमिका वाला नया प्लगइन स्केलेटन।

> **टूलचेन समेकन सूचना**: स्कैफोल्डिंग और सत्यापन प्रवेश बिंदु अब एकीकृत डेवलपर CLI **`dsh-dev`** (`dsh-plugin-dev`) में समेकित हैं। नए प्रोजेक्ट्स के लिए `npx dsh-dev init` की अनुशंसा की जाती है; यह रिपॉजिटरी साझा लाइब्रेरी और संगतता प्रवेश बिंदु के रूप में प्रकाशित रहती है।

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
**संगतता**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node.js `^24.22.3 || >=26.13.1` · लाइसेंस `Apache-2.0`
<!-- /automd:compat -->

## परिचय

`dsh-scaffold` (पूर्व में `@perrylink/dsh-plugin-kit`) हर DSH प्लगइन में दोहराए जाने वाले बुनियादी कोड को एक शून्य-रनटाइम-निर्भरता ESM + TypeScript पैकेज में समेकित करता है: `ProviderRegistry<T>` seam, fail-closed अनुमोदन और सत्र-इवेंट गेट्स, साझा `sanitize`/`pricing`/`judge` सहायक, ऑफ़लाइन CI सत्यापन स्क्रिप्ट और `template/` स्केलेटन।

सामुदायिक टूल, DeepSeek से संबद्ध नहीं। `dsh.standards` में `not-run` प्रविष्टियाँ प्लेसहोल्डर हैं। मुख्य रिपॉजिटरी: `PerryLink/dsh-scaffold`।

## त्वरित शुरुआत

1. अपने प्लगइन में निर्भरता जोड़ें या आवश्यकता होने पर DSH प्रोफ़ाइल में इंस्टॉल करें:

```sh
pnpm add dsh-scaffold
dsh plugin --profile web add dsh-scaffold
```

2. आवश्यक सबपाथ मॉड्यूल आयात करें:

```ts
import { ProviderRegistry } from 'dsh-scaffold/seam'
import { applyFailClosed, maybeAppendSessionEvent } from 'dsh-scaffold/gates'
```

3. बंडल किया गया यांत्रिक सत्यापन CLI चलाएँ:

```sh
node node_modules/dsh-scaffold/lib/verify/cli.js all .
```

## मुख्य क्षमताएँ

- **प्लग करने योग्य Provider Seam (`dsh-scaffold/seam`)**: डिफ़ॉल्ट और बाहरी एडेप्टर बदलने के लिए जेनेरिक `ProviderRegistry<T>`।
- **सुरक्षा गेट्स (`dsh-scaffold/gates`)**: अनुमोदन सेवा अनुपस्थित होने पर सुरक्षित अस्वीकृति देने वाला `applyFailClosed` और `maybeAppendSessionEvent`।
- **साझा शुद्ध उपयोगिताएँ (`dsh-scaffold/shared`)**: परिवार के रिपॉजिटरी में साझा `sanitize`, `pricing` और `judge` फ़ंक्शन।
- **यांत्रिक सत्यापनकर्ता और स्केलेटन (`dsh-scaffold/verify` & `template/`)**: ऑफ़लाइन CI जांच CLI और तीन-भूमिका स्टार्टर टेम्पलेट।

## कार्यप्रणाली

![dsh-scaffold चार सबपाथ और खाली पैच आर्किटेक्चर](docs/assets/dsh-scaffold-flow-v5-light.svg)

`dsh-scaffold` चार स्वतंत्र सबपाथ (`seam`, `gates`, `shared`, `verify`) शून्य रनटाइम निर्भरता के साथ प्रदान करता है और सभी peer निर्भरताएँ `optional: true` हैं। इसका `cordis.patch.yml` जानबूझकर खाली (0 प्लगइन पंक्तियाँ) है, इसलिए `dsh plugin add` कोई अनपेक्षित होस्ट सेवा नहीं जोड़ता।

## कमांड, टूल्स और UI

| प्रवेश बिंदु | प्रकार | विवरण |
| --- | --- | --- |
| `dsh-scaffold/seam` | ESM / TS सबपाथ | `ProviderRegistry<T>` निर्यात करता है |
| `dsh-scaffold/gates` | ESM / TS सबपाथ | `applyFailClosed` और `maybeAppendSessionEvent` निर्यात करता है |
| `dsh-scaffold/shared` | ESM / TS सबपाथ | `sanitize`, `pricing`, `judge` शुद्ध फ़ंक्शन निर्यात करता है |
| `node lib/verify/cli.js all .` | सत्यापन CLI | प्लगइन रिपॉजिटरी पर पूर्ण यांत्रिक CI जांच चलाता है |

## कॉन्फ़िगरेशन

`dsh-scaffold` का `cordis.patch.yml` जानबूझकर खाली (0 पंक्तियाँ) है और इसमें कोई प्रोफ़ाइल कॉन्फ़िगरेशन कुंजी नहीं है। विवरण के लिए [docs/configuration.md](docs/configuration.md) देखें।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **शून्य रनटाइम निर्भरताएँ**: `dependencies` खाली है, कोई नेटवर्क कॉल नहीं होता।
- **Fail-closed डिफ़ॉल्ट**: अनुमोदन सेवा अनुपस्थित या विफल होने पर `applyFailClosed` संवेदनशील क्रियाओं को रोकता है।
- **केवल लाइब्रेरी**: स्वयं कोई अंतिम-उपयोगकर्ता चैट टूल या UI प्रदान नहीं करता।

## संगतता

| आवश्यकता | समर्थित सीमा |
| --- | --- |
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| मॉड्यूल प्रारूप | ESM + TypeScript घोषणाएँ (`lib/*.d.ts`) |
| वैकल्पिक Peer निर्भरताएँ | `@deepseek-ai/cordis`, `@deepseek-ai/dsh-session`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/dsh-user-approval`, `@deepseek-ai/schemastery` |

## विस्तार और उन्नत उपयोग

- **सबपाथ आयात**: केवल आवश्यक `dsh-scaffold/gates` या `dsh-scaffold/seam` आयात करें।
- **कस्टम टेम्पलेट**: टीम के आंतरिक मानक के लिए `template/` निर्देशिका अनुकूलित करें।
- **आर्टिफैक्ट जांच**: प्रकाशन से पहले `pnpm run verify:self-contained` और `pnpm run verify:artifacts` चलाएँ।

## FAQ

**`cordis.patch.yml` में 0 प्लगइन पंक्तियाँ क्यों हैं?**
क्योंकि `dsh-scaffold` एक साझा लाइब्रेरी है, रनटाइम प्लगइन नहीं; खाली पैच अनपेक्षित सेवा पंजीकरण को रोकता है।

**क्या नए प्लगइन को `template/` कॉपी करना चाहिए या `dsh-dev` का उपयोग करना चाहिए?**
नए प्लगइन के लिए `npx dsh-dev init` चलाएँ और `dsh-scaffold` सबपाथ को निर्भरता के रूप में आयात करें।

**क्या `@deepseek-ai/dsh-*` peer निर्भरताओं के बिना यूनिट टेस्ट चल सकते हैं?**
हाँ। सभी peer निर्भरताएँ `optional: true` हैं, जिससे शुद्ध फ़ंक्शन और गेट्स स्वतंत्र रूप से परखे जा सकते हैं।

## पारिस्थितिकी तंत्र और अंतरसंचालनीयता

`dsh-scaffold` PerryLink DSH प्लगइन परिवार के लिए साझा seam और सुरक्षा गेट्स प्रदान करता है और `dsh-plugin-dev`, `dsh-primer` व `dsh-codemod` के साथ काम करता है। पूर्ण सूची [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```sh
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) के अंतर्गत लाइसेंस प्राप्त।
