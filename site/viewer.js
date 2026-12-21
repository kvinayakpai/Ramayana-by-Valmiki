/* Vālmīki Rāmāyaṇa viewer, laid out like the Bhagavadgita viewer.
   Every verse, translation, heading, note and name shown here comes from the Gita Press book
   (data/*.json, made by tools/). The code only arranges it. */
'use strict';
const $ = (id) => document.getElementById(id);
const cache = {};
const get = (p) => cache[p] || (cache[p] = fetch(p).then((r) => { if (!r.ok) throw new Error(p); return r.json(); }));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KANDA_NAMES = { 1: ['Bālakāṇḍa', 'बालकाण्डम्', 'ಬಾಲಕಾಂಡ'], 2: ['Ayodhyākāṇḍa', 'अयोध्याकाण्डम्', 'ಅಯೋಧ್ಯಾಕಾಂಡ'], 3: ['Araṇyakāṇḍa', 'अरण्यकाण्डम्', 'ಅರಣ್ಯಕಾಂಡ'],
  4: ['Kiṣkindhākāṇḍa', 'किष्किन्धाकाण्डम्', 'ಕಿಷ್ಕಿಂಧಾಕಾಂಡ'], 5: ['Sundarakāṇḍa', 'सुन्दरकाण्डम्', 'ಸುಂದರಕಾಂಡ'], 6: ['Yuddhakāṇḍa', 'युद्धकाण्डम्', 'ಯುದ್ಧಕಾಂಡ'], 7: ['Uttarakāṇḍa', 'उत्तरकाण्डम्', 'ಉತ್ತರಕಾಂಡ'] };
const LANG_IDX = { en: 0, dev: 1, hi: 1, kn: 2 };
const SCRIPT_DIR = { en: 'iast', dev: 'sa', hi: 'sa', kn: 'kn' };
/* Draft translations of the book's English, one verse-keyed file per language (data/tr/), awaiting native review */
const TR_DIR = { dev: 'sa', hi: 'hi', kn: 'kn' };
const DIGITS = { en: '0123456789', dev: '०१२३४५६७८९', hi: '०१२३४५६७८९', kn: '೦೧೨೩೪೫೬೭೮೯' };

const UI_STRINGS = {
  brandName:    { en: 'Vālmīki <em>Rāmāyaṇa</em>', dev: 'वाल्मीकिरामायणम्', hi: 'वाल्मीकि रामायण', kn: 'ವಾಲ್ಮೀಕಿ ರಾಮಾಯಣ' },
  brandCrumb:   { en: 'Gita Press', dev: 'गीताप्रेस', hi: 'गीताप्रेस', kn: 'ಗೀತಾಪ್ರೆಸ್' },
  navKandas:    { en: 'Kāṇḍas', dev: 'काण्डानि', hi: 'काण्ड', kn: 'ಕಾಂಡಗಳು' },
  navBrowse:    { en: 'Names', dev: 'नामानि', hi: 'नाम', kn: 'ಹೆಸರುಗಳು' },
  navFocus:     { en: 'Focus', dev: 'विवरणम्', hi: 'विवरण', kn: 'ವಿವರಣೆ' },
  navChat:      { en: 'Chat', dev: 'संवादः', hi: 'संवाद', kn: 'ಸಂವಾದ' },
  navMap:       { en: 'Map', dev: 'मानचित्रम्', hi: 'नक्शा', kn: 'ನಕ್ಷೆ' },
  searchPlaceholder: { en: 'Search names and verses…', dev: 'नामानि श्लोकान् वा अन्विष्यतु…', hi: 'नाम या श्लोक खोजें…', kn: 'ಹೆಸರು, ಶ್ಲೋಕಗಳನ್ನು ಹುಡುಕಿ…' },
  all:          { en: 'All', dev: 'सर्वम्', hi: 'सभी', kn: 'ಎಲ್ಲ' },
  allKandas:    { en: 'All Kāṇḍas', dev: 'सर्वाणि काण्डानि', hi: 'सभी काण्ड', kn: 'ಎಲ್ಲ ಕಾಂಡಗಳು' },
  cantos:       { en: 'cantos', dev: 'सर्गाः', hi: 'सर्ग', kn: 'ಸರ್ಗಗಳು' },
  canto:        { en: 'Canto', dev: 'सर्गः', hi: 'सर्ग', kn: 'ಸರ್ಗ' },
  shlokas:      { en: 'shlokas', dev: 'श्लोकाः', hi: 'श्लोक', kn: 'ಶ್ಲೋಕಗಳು' },
  names:        { en: 'names', dev: 'नामानि', hi: 'नाम', kn: 'ಹೆಸರುಗಳು' },
  places:       { en: 'places', dev: 'स्थानानि', hi: 'स्थान', kn: 'ಸ್ಥಳಗಳು' },
  jumpToCanto:  { en: 'Canto:', dev: 'सर्गः:', hi: 'सर्ग:', kn: 'ಸರ್ಗ:' },
  jumpToVerse:  { en: 'Jump to Verse:', dev: 'श्लोकं गच्छतु:', hi: 'श्लोक पर जाएँ:', kn: 'ಶ್ಲೋಕಕ್ಕೆ ಹೋಗಿ:' },
  onlyShlokas:  { en: 'Only Shlokas', dev: 'केवल-श्लोकाः', hi: 'केवल श्लोक', kn: 'ಕೇವಲ ಶ್ಲೋಕಗಳು' },
  shlokasTr:    { en: 'Shlokas + Translation', dev: 'स-अनुवाद', hi: 'श्लोक + अनुवाद', kn: 'ಶ್ಲೋಕ + ಅನುವಾದ' },
  showTr:       { en: 'Show Translation ▾', dev: 'अनुवादं दर्शयतु ▾', hi: 'अनुवाद दिखाएँ ▾', kn: 'ಅನುವಾದ ನೋಡಿ ▾' },
  hideTr:       { en: 'Hide Translation ▴', dev: 'अनुवादं गोपयतु ▴', hi: 'अनुवाद छिपाएँ ▴', kn: 'ಅನುವಾದ ಮುಚ್ಚಿ ▴' },
  notes:        { en: 'Notes', dev: 'टिप्पण्यः', hi: 'टिप्पणियाँ', kn: 'ಟಿಪ್ಪಣಿಗಳು' },
  prev:         { en: '‹ Previous canto', dev: '‹ पूर्वसर्गः', hi: '‹ पिछला सर्ग', kn: '‹ ಹಿಂದಿನ ಸರ್ಗ' },
  next:         { en: 'Next canto ›', dev: 'उत्तरसर्गः ›', hi: 'अगला सर्ग ›', kn: 'ಮುಂದಿನ ಸರ್ಗ ›' },
  noMatch:      { en: 'Nothing matches', dev: 'न किमपि सम्मतम्', hi: 'कुछ नहीं मिला', kn: 'ಯಾವುದೂ ಹೊಂದಿಲ್ಲ' },
  pickName:     { en: 'Pick a name from Names, or a name under a verse, to see every verse where it appears.', dev: 'नामानि इत्यतः नाम चिनोतु।', hi: 'जिस नाम के सभी श्लोक देखने हों, उसे नाम सूची से या किसी श्लोक के नीचे से चुनें।', kn: 'ಹೆಸರುಗಳು ಪಟ್ಟಿಯಿಂದ ಒಂದು ಹೆಸರನ್ನು ಆರಿಸಿ.' },
  showMore:     { en: 'Show more', dev: 'अधिकं दर्शयतु', hi: 'और दिखाएँ', kn: 'ಇನ್ನಷ್ಟು ತೋರಿಸಿ' },
  loading:      { en: 'Loading…', dev: 'प्रतीक्षताम्…', hi: 'लोड हो रहा है…', kn: 'ಲೋಡ್ ಆಗುತ್ತಿದೆ…' },
  inNames:      { en: 'Names', dev: 'नामानि', hi: 'नाम', kn: 'ಹೆಸರುಗಳು' },
  inVerses:     { en: 'Verses', dev: 'श्लोकाः', hi: 'श्लोक', kn: 'ಶ್ಲೋಕಗಳು' },
  noSanskrit:   { en: 'The book prints this translation without its Sanskrit verse.', dev: 'अत्र ग्रन्थे मूलश्लोकः न मुद्रितः।', hi: 'पुस्तक में इस अनुवाद के साथ मूल श्लोक मुद्रित नहीं है।', kn: 'ಪುಸ್ತಕದಲ್ಲಿ ಈ ಅನುವಾದಕ್ಕೆ ಮೂಲ ಶ್ಲೋಕ ಮುದ್ರಿತವಾಗಿಲ್ಲ.' },
  trDraft:      { en: '', dev: 'संस्कृतानुवादः (ग्रन्थस्य आङ्ग्लानुवादात्, प्रारूपम्)', hi: 'हिंदी अनुवाद (पुस्तक के अंग्रेज़ी अनुवाद से, मसौदा)', kn: 'ಕನ್ನಡ ಅನುವಾದ (ಪುಸ್ತಕದ ಇಂಗ್ಲಿಷ್ ಅನುವಾದದಿಂದ, ಕರಡು)' },
  trPending:    { en: '', dev: 'अस्य श्लोकस्य अनुवादः अद्यापि न कृतः।', hi: 'इस श्लोक का अनुवाद अभी बाकी है।', kn: 'ಈ ಶ್ಲೋಕದ ಅನುವಾದ ಇನ್ನೂ ಬಾಕಿ ಇದೆ.' },
  titlePending: { en: '', dev: 'सर्गस्य अनुवादः अद्यापि न कृतः', hi: 'इस सर्ग का अनुवाद अभी बाकी है', kn: 'ಈ ಸರ್ಗದ ಅನುವಾದ ಇನ್ನೂ ಬಾಕಿ ಇದೆ' },
  notePending:  { en: '', dev: 'अस्याः टिप्पण्याः अनुवादः अद्यापि न कृतः।', hi: 'इस टिप्पणी का अनुवाद अभी बाकी है।', kn: 'ಈ ಟಿಪ್ಪಣಿಯ ಅನುವಾದ ಇನ್ನೂ ಬಾಕಿ ಇದೆ.' },
  aboutHome:    { en: "The Sanskrit text and the English translation are those of the Gita Press edition, Śrīmad Vālmīki-Rāmāyaṇa (With Sanskrit Text and English Translation). Nothing is added to the book. Note: the book's English has been corrected only for printing errors, such as misspelt words, stray spaces and misplaced quotation marks; its meaning is unchanged. The Sanskrit shows in IAST under EN, in Devanāgarī under देव and हिंदी, and in Kannada letters under ಕನ್ನಡ. The translation is the book's English under EN; under देव, हिंदी and ಕನ್ನಡ it has been turned from the book's English into Sanskrit, Hindi and Kannada. These are drafts awaiting review by native readers. Each language page shows only its own language.",
                  dev: 'मूलश्लोकाः आङ्ग्लानुवादश्च गीताप्रेस-संस्करणात् (श्रीमद्वाल्मीकिरामायणम्, संस्कृतमूलेन आङ्ग्लानुवादेन च सह) गृहीताः। ग्रन्थे किमपि न योजितम्। सूचना: ग्रन्थस्य आङ्ग्लानुवादे केवलं मुद्रणदोषाः (अशुद्धवर्णविन्यासः, अनावश्यकम् अन्तरं, स्थानच्युतानि उद्धरणचिह्नानि च) शोधिताः; अर्थः न परिवर्तितः। अस्मिन् पृष्ठे मूलश्लोकाः देवनागर्याम्, अनुवादः ग्रन्थस्य आङ्ग्लानुवादात् संस्कृते कृतः प्रारूपः। मातृभाषिभिः परीक्षणं शिष्टम्।',
                  hi: 'मूल श्लोक और अंग्रेज़ी अनुवाद गीताप्रेस संस्करण (श्रीमद् वाल्मीकि रामायण, संस्कृत मूल और अंग्रेज़ी अनुवाद सहित) से लिए गए हैं। पुस्तक में कुछ भी जोड़ा नहीं गया है। सूचना: पुस्तक के अंग्रेज़ी अनुवाद में केवल छपाई की भूलें (अशुद्ध वर्तनी, अनावश्यक अन्तराल और अनुचित स्थान पर लगे उद्धरण चिह्न) सुधारी गई हैं; अर्थ में कोई परिवर्तन नहीं किया गया है। इस पृष्ठ पर मूल श्लोक देवनागरी में हैं, और अनुवाद पुस्तक के अंग्रेज़ी अनुवाद से हिंदी में किया गया प्रारूप है। मातृभाषी पाठकों द्वारा जाँच अभी बाकी है।',
                  kn: 'ಮೂಲ ಶ್ಲೋಕಗಳು ಮತ್ತು ಇಂಗ್ಲಿಷ್ ಅನುವಾದ ಗೀತಾಪ್ರೆಸ್ ಆವೃತ್ತಿಯಿಂದ (ಶ್ರೀಮದ್ ವಾಲ್ಮೀಕಿ ರಾಮಾಯಣ, ಸಂಸ್ಕೃತ ಮೂಲ ಮತ್ತು ಇಂಗ್ಲಿಷ್ ಅನುವಾದ ಸಹಿತ) ತೆಗೆದುಕೊಳ್ಳಲಾಗಿದೆ. ಪುಸ್ತಕಕ್ಕೆ ಏನನ್ನೂ ಸೇರಿಸಿಲ್ಲ. ಸೂಚನೆ: ಪುಸ್ತಕದ ಇಂಗ್ಲಿಷ್ ಅನುವಾದದಲ್ಲಿ ಕೇವಲ ಮುದ್ರಣ ದೋಷಗಳನ್ನು (ತಪ್ಪು ಕಾಗುಣಿತ, ಅನಗತ್ಯ ಅಂತರ ಮತ್ತು ತಪ್ಪು ಜಾಗದಲ್ಲಿರುವ ಉದ್ಧರಣ ಚಿಹ್ನೆಗಳು) ತಿದ್ದಲಾಗಿದೆ; ಅರ್ಥದಲ್ಲಿ ಯಾವ ಮಾರ್ಪಾಡೂ ಮಾಡಿಲ್ಲ. ಈ ಪುಟದಲ್ಲಿ ಮೂಲ ಶ್ಲೋಕಗಳು ಕನ್ನಡ ಲಿಪಿಯಲ್ಲಿವೆ, ಮತ್ತು ಅನುವಾದವು ಪುಸ್ತಕದ ಇಂಗ್ಲಿಷ್ ಅನುವಾದದಿಂದ ಕನ್ನಡಕ್ಕೆ ಮಾಡಿದ ಕರಡು. ಮಾತೃಭಾಷಿಗರಿಂದ ಪರಿಶೀಲನೆ ಇನ್ನೂ ಬಾಕಿ ಇದೆ.' },
  aboutNames:   { en: "Names as the book's English prints them, each with the verses where it appears. Spellings are kept exactly as printed, so one name can appear under more than one spelling.",
                  dev: 'ग्रन्थस्य आङ्ग्लानुवादे मुद्रितानि नामानि, देवनागर्याम् अक्षरशः लिखितानि, प्रत्येकं यत्र यत्र दृश्यते तैः श्लोकैः सह।',
                  hi: 'पुस्तक के अंग्रेज़ी अनुवाद में छपे नाम, देवनागरी में अक्षरशः लिखे हुए, हर नाम उन श्लोकों के साथ जहाँ वह आता है।',
                  kn: 'ಪುಸ್ತಕದ ಇಂಗ್ಲಿಷ್ ಅನುವಾದದಲ್ಲಿ ಮುದ್ರಿತವಾದ ಹೆಸರುಗಳು, ಕನ್ನಡ ಲಿಪಿಯಲ್ಲಿ ಅಕ್ಷರಶಃ ಬರೆದು, ಪ್ರತಿಯೊಂದೂ ಅದು ಬರುವ ಶ್ಲೋಕಗಳೊಡನೆ.' },
  refPrefix:    { en: 'VR ', dev: 'वा.रा. ', hi: 'वा.रा. ', kn: 'ವಾ.ರಾ. ' },
  versesSearched: { en: 'Verses searched:', dev: 'अन्विष्टाः श्लोकाः:', hi: 'खोजे गए श्लोक:', kn: 'ಹುಡುಕಿದ ಶ್ಲೋಕಗಳು:' },
  chatOff:      { en: 'Chat not available', dev: 'संवादः न उपलभ्यते', hi: 'संवाद उपलब्ध नहीं है', kn: 'ಸಂವಾದ ಲಭ್ಯವಿಲ್ಲ' },
  chatNeedKey:  { en: 'This feature needs an Anthropic API key.<br>Tap ⚙️ to enter one.', dev: 'अस्य कृते ऐन्थ्रॉपिक् कुञ्चिका आवश्यकी।<br>⚙️ स्पृष्ट्वा योजयतु।', hi: 'इसके लिए ऐन्थ्रॉपिक कुंजी चाहिए।<br>⚙️ दबाकर कुंजी डालें।', kn: 'ಇದಕ್ಕೆ ಆಂಥ್ರಾಪಿಕ್ ಕೀಲಿ ಬೇಕು.<br>⚙️ ಒತ್ತಿ ಕೀಲಿ ನೀಡಿ.' },
  keySetTitle:  { en: 'API key set, click to change', dev: 'कुञ्चिका योजिता, परिवर्तयितुं स्पृशतु', hi: 'कुंजी डाली गई है, बदलने के लिए दबाएँ', kn: 'ಕೀಲಿ ನೀಡಲಾಗಿದೆ, ಬದಲಿಸಲು ಒತ್ತಿ' },
  keyUnsetTitle:{ en: 'Set API key', dev: 'कुञ्चिकां योजयतु', hi: 'कुंजी डालें', kn: 'ಕೀಲಿ ನೀಡಿ' },
  keyPromptNew: { en: 'Enter your Anthropic API key:', dev: 'स्वस्य ऐन्थ्रॉपिक् कुञ्चिकां लिखतु:', hi: 'अपनी ऐन्थ्रॉपिक कुंजी डालें:', kn: 'ನಿಮ್ಮ ಆಂಥ್ರಾಪಿಕ್ ಕೀಲಿ ನೀಡಿ:' },
  keyPromptEdit:{ en: 'Update API key (leave blank to remove):', dev: 'कुञ्चिकां परिवर्तयतु (अपनेतुं रिक्तं त्यजतु):', hi: 'कुंजी बदलें (हटाने के लिए खाली छोड़ें):', kn: 'ಕೀಲಿ ಬದಲಿಸಿ (ತೆಗೆಯಲು ಖಾಲಿ ಬಿಡಿ):' },
  voiceTitle:   { en: 'Voice input', dev: 'वाचा पृच्छतु', hi: 'बोलकर पूछें', kn: 'ಮಾತಿನಲ್ಲಿ ಕೇಳಿ' },
  voiceNone:    { en: 'Voice not supported here; type instead', dev: 'अत्र वाक् न समर्थिता, लिखतु', hi: 'यहाँ बोलकर पूछना संभव नहीं, लिखकर पूछें', kn: 'ಇಲ್ಲಿ ಮಾತು ಬೆಂಬಲಿತವಿಲ್ಲ, ಬರೆದು ಕೇಳಿ' },
  listening:    { en: '🎙 Listening…', dev: '🎙 शृणोमि…', hi: '🎙 सुन रहा हूँ…', kn: '🎙 ಕೇಳುತ್ತಿದ್ದೇನೆ…' },
  micDenied:    { en: '⚠️ Microphone permission denied', dev: '⚠️ ध्वनिग्राहकस्य अनुमतिः न दत्ता', hi: '⚠️ माइक्रोफ़ोन की अनुमति नहीं मिली', kn: '⚠️ ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿ ಸಿಗಲಿಲ್ಲ' },
  voiceErr:     { en: '⚠️ Voice error, try again', dev: '⚠️ वाचि दोषः, पुनः प्रयततु', hi: '⚠️ आवाज़ में गड़बड़ी, फिर से कोशिश करें', kn: '⚠️ ಧ್ವನಿಯಲ್ಲಿ ದೋಷ, ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ' },
  errKey:       { en: 'Invalid API key (401). Tap the key icon to re-enter it.', dev: 'कुञ्चिका न समीचीना (४०१)। पुनः योजयितुं कुञ्चिकाचिह्नं स्पृशतु।', hi: 'कुंजी सही नहीं है (४०१)। फिर से डालने के लिए कुंजी का चिह्न दबाएँ।', kn: 'ಕೀಲಿ ಸರಿಯಿಲ್ಲ (೪೦೧). ಮತ್ತೆ ನೀಡಲು ಕೀಲಿ ಚಿಹ್ನೆ ಒತ್ತಿ.' },
  errRate:      { en: 'Rate limit reached. Wait a moment and try again.', dev: 'अनुरोधानां सीमा प्राप्ता। क्षणं प्रतीक्ष्य पुनः प्रयततु।', hi: 'अनुरोधों की सीमा पूरी हुई। थोड़ा रुककर फिर कोशिश करें।', kn: 'ವಿನಂತಿಗಳ ಮಿತಿ ತಲುಪಿದೆ. ಸ್ವಲ್ಪ ಕಾದು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.' },
  errApi:       { en: 'API error', dev: 'सेवायाः दोषः', hi: 'सेवा में त्रुटि', kn: 'ಸೇವೆಯಲ್ಲಿ ದೋಷ' },
  errNet:       { en: 'Network error: cannot reach api.anthropic.com', dev: 'जालदोषः: सेवा न प्राप्यते', hi: 'नेटवर्क त्रुटि: सेवा तक पहुँच नहीं हो पाई', kn: 'ಜಾಲ ದೋಷ: ಸೇವೆಯನ್ನು ತಲುಪಲಾಗಲಿಲ್ಲ' },
  errTimeout:   { en: 'Request timed out (60s). Try again.', dev: 'समयः अतीतः (६० क्षणाः)। पुनः प्रयततु।', hi: 'समय समाप्त (६० सेकंड)। फिर कोशिश करें।', kn: 'ಸಮಯ ಮೀರಿತು (೬೦ ಸೆಕೆಂಡು). ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.' },
  errBad:       { en: 'Bad response from API', dev: 'सेवायाः उत्तरं न पठनीयम्', hi: 'सेवा का उत्तर पढ़ा नहीं जा सका', kn: 'ಸೇವೆಯ ಉತ್ತರ ಓದಲಾಗಲಿಲ್ಲ' },
  noResponse:   { en: '(no response)', dev: '(उत्तरं न प्राप्तम्)', hi: '(कोई उत्तर नहीं मिला)', kn: '(ಉತ್ತರ ಸಿಗಲಿಲ್ಲ)' },
  mapKanda:     { en: 'Kāṇḍa:', dev: 'काण्डम्:', hi: 'काण्ड:', kn: 'ಕಾಂಡ:' },
  mapCanto:     { en: 'Canto:', dev: 'सर्गः:', hi: 'सर्ग:', kn: 'ಸರ್ಗ:' },
  mapAllCantos: { en: 'All cantos', dev: 'सर्वे सर्गाः', hi: 'सभी सर्ग', kn: 'ಎಲ್ಲ ಸರ್ಗಗಳು' },
  mapAbout:     { en: "Drawn only from the book: the seven kāṇḍas, their cantos in order, and the names index (each name joined to the kāṇḍas or cantos where the book's English prints it; a thicker line means more verses). Tap a kāṇḍa or canto to open it, a name to see its verses. Drag to move, pinch or scroll to zoom.",
                  dev: 'ग्रन्थात् एव रचितम्: सप्त काण्डानि, तेषां सर्गाः क्रमेण, नामसूची च (प्रत्येकं नाम येषु काण्डेषु सर्गेषु वा ग्रन्थे मुद्रितं तैः सह योजितम्; स्थूला रेखा अधिकान् श्लोकान् सूचयति)। काण्डं सर्गं वा स्पृष्ट्वा उद्घाटयतु, नाम स्पृष्ट्वा तस्य श्लोकान् पश्यतु। चालयितुं कर्षतु, विस्तारयितुं अङ्गुलीभ्यां प्रसारयतु।',
                  hi: 'केवल पुस्तक से बना: सातों काण्ड, उनके सर्ग क्रम से, और नाम-सूची (हर नाम उन काण्डों या सर्गों से जुड़ा है जहाँ पुस्तक में वह छपा है; मोटी रेखा का अर्थ है अधिक श्लोक)। काण्ड या सर्ग खोलने के लिए उसे छुएँ, किसी नाम के श्लोक देखने के लिए नाम छुएँ। खिसकाने के लिए खींचें, बड़ा-छोटा करने के लिए उँगलियों से फैलाएँ।',
                  kn: 'ಪುಸ್ತಕದಿಂದಲೇ ರಚಿತ: ಏಳು ಕಾಂಡಗಳು, ಅವುಗಳ ಸರ್ಗಗಳು ಕ್ರಮವಾಗಿ, ಮತ್ತು ಹೆಸರುಗಳ ಪಟ್ಟಿ (ಪ್ರತಿ ಹೆಸರೂ ಪುಸ್ತಕದಲ್ಲಿ ಅದು ಮುದ್ರಿತವಾದ ಕಾಂಡ ಅಥವಾ ಸರ್ಗಗಳೊಡನೆ ಜೋಡಿಸಲ್ಪಟ್ಟಿದೆ; ದಪ್ಪ ಗೆರೆ ಎಂದರೆ ಹೆಚ್ಚು ಶ್ಲೋಕಗಳು). ಕಾಂಡ ಅಥವಾ ಸರ್ಗವನ್ನು ತೆರೆಯಲು ಅದನ್ನು ಮುಟ್ಟಿ, ಹೆಸರಿನ ಶ್ಲೋಕಗಳನ್ನು ನೋಡಲು ಹೆಸರನ್ನು ಮುಟ್ಟಿ. ಸರಿಸಲು ಎಳೆಯಿರಿ, ದೊಡ್ಡದು ಚಿಕ್ಕದು ಮಾಡಲು ಬೆರಳುಗಳಿಂದ ಹಿಗ್ಗಿಸಿ.' },
  mapOpenCanto: { en: 'Tap again to read this canto', dev: 'सर्गं पठितुं पुनः स्पृशतु', hi: 'सर्ग पढ़ने के लिए फिर छुएँ', kn: 'ಸರ್ಗ ಓದಲು ಮತ್ತೆ ಮುಟ್ಟಿ' },
  mapInCanto:   { en: 'verses in this canto', dev: 'अस्मिन् सर्गे श्लोकाः', hi: 'इस सर्ग में श्लोक', kn: 'ಈ ಸರ್ಗದಲ್ಲಿ ಶ್ಲೋಕಗಳು' },
  mapNoNames:   { en: 'The names index has no name in this canto.', dev: 'अस्मिन् सर्गे नामसूच्यां किमपि नाम नास्ति।', hi: 'इस सर्ग में नाम-सूची का कोई नाम नहीं है।', kn: 'ಈ ಸರ್ಗದಲ್ಲಿ ಹೆಸರುಗಳ ಪಟ್ಟಿಯ ಯಾವ ಹೆಸರೂ ಇಲ್ಲ.' },
  zoomIn:       { en: 'Zoom in', dev: 'विस्तारयतु', hi: 'बड़ा करें', kn: 'ದೊಡ್ಡದು ಮಾಡಿ' },
  zoomOut:      { en: 'Zoom out', dev: 'संकोचयतु', hi: 'छोटा करें', kn: 'ಚಿಕ್ಕದು ಮಾಡಿ' },
  zoomReset:    { en: 'Fit', dev: 'पूर्णं दर्शयतु', hi: 'पूरा दिखाएँ', kn: 'ಪೂರ್ತಿ ತೋರಿಸಿ' },
  trNotice:     { en: '', dev: 'अयम् अनुवादः ग्रन्थस्य (गीताप्रेस) आङ्ग्लानुवादात् कृतं प्रारूपम्। मातृभाषिभिः परीक्षणं शिष्टम्।', hi: 'यह अनुवाद पुस्तक (गीताप्रेस) के अंग्रेज़ी अनुवाद से बनाया गया मसौदा है। मातृभाषी पाठक द्वारा जाँच अभी बाकी है।', kn: 'ಈ ಅನುವಾದವು ಪುಸ್ತಕದ (ಗೀತಾಪ್ರೆಸ್) ಇಂಗ್ಲಿಷ್ ಅನುವಾದದಿಂದ ಮಾಡಿದ ಕರಡು. ಮಾತೃಭಾಷಿಗರಿಂದ ಪರಿಶೀಲನೆ ಇನ್ನೂ ಬಾಕಿ ಇದೆ.' },
};
const UI = (k) => { const r = UI_STRINGS[k]; return r ? (r[S.lang] !== undefined ? r[S.lang] : r.en) : k; };

const S = { lang: localStorage.getItem('vr-lang') || 'en', view: 'kandas', kanda: 0, canto: null, verse: null, name: null, q: '',
  showTr: localStorage.getItem('vr-tr') !== '0', limit: 150 };
let INDEX = null, NAMES = null, BLOCK_NAMES = null;

const num = (n) => String(n).replace(/\d/g, (d) => DIGITS[S.lang][d]);
const rangeOf = (key) => { const last = key.split('.').pop(); const [a, b] = last.split('-').map(Number); return [a, b || a]; };
const kandaFile = (n) => { const k = INDEX.find((x) => x.kanda === n); return `${n}-${k.slug}.json`; };
/* interpolated cantos (3.56a, 7.59a, 7.59b) are numbered with letters in the book's English; on the other pages the
   letters are written with the first letters of that script, as Indian editions number such inserts */
const SUFFIX = { a: ['a', 'क', 'ಕ'], b: ['b', 'ख', 'ಖ'], c: ['c', 'ग', 'ಗ'] };
const numPart = (p) => S.lang === 'en' ? p : String(p).replace(/\d+/g, (d) => num(d)).replace(/[a-c]/g, (x) => SUFFIX[x][LANG_IDX[S.lang]]);
const cantoLabel = (c) => numPart(String(c));
const refLabel = (key) => UI('refPrefix') + key.split('.').map(numPart).join('.').replace('-', '–');

/* ---------- routing: #/k/canto/verse, #/names, #/name/X, #/chat ---------- */
function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
function route() {
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  S.verse = null;
  if (parts[0] === 'names') { S.view = 'browse'; }
  else if (parts[0] === 'name') { S.view = 'focus'; S.name = parts[1] || S.name; S.limit = 150; }
  else if (parts[0] === 'chat') { S.view = 'chat'; }
  else if (parts[0] === 'map') { S.view = 'map'; S.mapKanda = Number(parts[1]) || 0; S.mapCanto = parts[2] || null; }
  else if (parts[0] === 'search') { S.view = 'search'; S.q = parts[1] || ''; $('q').value = S.q; }
  else { S.view = 'kandas'; S.kanda = Number(parts[0]) || 0; S.canto = parts[1] || null; S.verse = parts[2] || null; }
  for (const b of document.querySelectorAll('#view-tabs button')) b.classList.toggle('on', b.dataset.view === S.view);
  for (const v of ['kandas', 'browse', 'focus', 'map', 'search', 'chat']) $('view-' + v).hidden = v !== S.view;
  $('search-bar').hidden = S.view === 'chat' || S.view === 'map';
  render();
}

function setLang(lang) {
  S.lang = lang; localStorage.setItem('vr-lang', lang);
  document.body.classList.remove('lang-en', 'lang-dev', 'lang-hi', 'lang-kn');
  document.body.classList.add('lang-' + lang);
  for (const b of document.querySelectorAll('#lang-tabs button')) b.classList.toggle('on', b.dataset.lang === lang);
  $('q').placeholder = UI('searchPlaceholder');
  const nav = { kandas: 'navKandas', browse: 'navBrowse', focus: 'navFocus', map: 'navMap', chat: 'navChat' };
  for (const b of document.querySelectorAll('#view-tabs button[data-view]')) b.textContent = UI(nav[b.dataset.view]);
  document.querySelector('header .brand .name').innerHTML = UI('brandName');
  document.querySelector('header .brand .crumb').textContent = UI('brandCrumb');
  if (document.documentElement) document.documentElement.lang = { en: 'en', dev: 'sa', hi: 'hi', kn: 'kn' }[lang];
  document.title = UI('brandName').replace(/<[^>]+>/g, '');
  render();
}

async function render() {
  try {
    if (!INDEX) INDEX = await get('data/index.json');
    if (S.view === 'kandas') await renderKandas();
    else if (S.view === 'browse') await renderBrowse();
    else if (S.view === 'focus') await renderFocus();
    else if (S.view === 'search') await renderSearch();
    else if (S.view === 'chat') renderChat();
    else if (S.view === 'map') await renderMap();
    const verses = INDEX.reduce((a, k) => a + k.verses, 0), cantos = INDEX.reduce((a, k) => a + k.cantos.length, 0);
    $('stats').textContent = `${num(INDEX.length)} ${UI('navKandas')} · ${num(cantos)} ${UI('cantos')} · ${num(verses)} ${UI('shlokas')}` + (NAMES ? ` · ${num(Object.keys(NAMES).length)} ${UI('names')}` : '');
  } catch (e) { console.error(e); }
}

async function loadTr(f) {
  if (!TR_DIR[S.lang]) return {};
  try { return await get(`data/tr/${TR_DIR[S.lang]}/${f}`); } catch (e) { return {}; }
}

async function loadNames() {
  if (NAMES) return;
  NAMES = await get('data/names.json');
  BLOCK_NAMES = {};
  for (const [name, keys] of Object.entries(NAMES)) for (const k of keys) (BLOCK_NAMES[k] = BLOCK_NAMES[k] || []).push(name);
}

/* Devanāgarī headings in Kannada letters, the same letter-for-letter mapping as tools/transliterate.py */
const devToKn = (s) => String(s || '').replace(/ॐ/g, 'ಓಂ').replace(/[ऀ-ॣ०-ॿ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x380));
const headSa = (s) => (S.lang === 'kn' ? devToKn(s) : s);
/* Names are indexed as the book's English prints them (IAST). On the other pages they are written letter for letter
   in that page's script, the same way the verses are, so no page shows Latin letters. Nothing is added: a trailing
   English plural "s" is dropped (Brāhmaṇas → ब्राह्मण) and the book's older spellings w, ch are read as v, c. */
const TL_V = { a: 'अ', 'ā': 'आ', i: 'इ', 'ī': 'ई', u: 'उ', 'ū': 'ऊ', 'ṛ': 'ऋ', 'ṝ': 'ॠ', 'ḷ': 'ऌ', e: 'ए', ai: 'ऐ', o: 'ओ', au: 'औ' };
const TL_M = { a: '', 'ā': 'ा', i: 'ि', 'ī': 'ी', u: 'ु', 'ū': 'ू', 'ṛ': 'ृ', 'ṝ': 'ॄ', 'ḷ': 'ॢ', e: 'े', ai: 'ै', o: 'ो', au: 'ौ' };
const TL_C = { kh: 'ख', gh: 'घ', cch: 'च्छ', chh: 'छ', ch: 'च', jh: 'झ', 'ṭh': 'ठ', 'ḍh': 'ढ', th: 'थ', dh: 'ध', ph: 'फ', bh: 'भ',
  k: 'क', g: 'ग', 'ṅ': 'ङ', c: 'च', j: 'ज', 'ñ': 'ञ', 'ṭ': 'ट', 'ḍ': 'ड', 'ṇ': 'ण', t: 'त', d: 'द', n: 'न', p: 'प', b: 'ब', m: 'म',
  y: 'य', r: 'र', l: 'ल', v: 'व', w: 'व', 'ś': 'श', 'ṣ': 'ष', s: 'स', h: 'ह', 'ḻ': 'ळ' };
const TL_O = { 'ṁ': 'ं', 'ṃ': 'ं', 'ḥ': 'ः' };
const TL_KEYS = [...Object.keys(TL_C), ...Object.keys(TL_V), ...Object.keys(TL_O)].sort((a, b) => b.length - a.length);
function iastToDev(word) {
  let s = word.normalize('NFC').toLowerCase();
  if (s.length > 2 && s.endsWith('s') && !s.endsWith('ss')) s = s.slice(0, -1);   // English plural on a Sanskrit name
  let out = '', i = 0, open = false;   // open: a consonant waiting for its vowel
  while (i < s.length) {
    const k = TL_KEYS.find((x) => s.startsWith(x, i));
    if (!k) { if (open) { out += '्'; open = false; } out += s[i]; i++; continue; }
    if (TL_C[k]) { if (open) out += '्'; out += TL_C[k]; open = true; }
    else if (TL_V[k] !== undefined && TL_M[k] !== undefined) { out += open ? TL_M[k] : TL_V[k]; open = false; }
    else { if (open) out += '्'; out += TL_O[k]; open = false; }
    i += k.length;
  }
  if (open) out += '्';
  return out;
}
const NAME_LABEL = {};
function nameLabel(n) {
  if (S.lang === 'en') return n;
  const k = S.lang + '|' + n;
  if (NAME_LABEL[k]) return NAME_LABEL[k];
  let d = n.split(/([ -])/).map((w) => (/^[ -]$/.test(w) ? w : iastToDev(w))).join('');
  if (S.lang === 'hi') d = d.replace(/्(?=$|[ -])/g, '');           // Hindi drops the final halant (हनुमान)
  if (S.lang === 'kn') d = devToKn(d);
  return (NAME_LABEL[k] = d);
}
/* the names that look the same on this page (Brāhmaṇa, Brāhmaṇas), shown together */
function sameName(n) {
  if (S.lang === 'en') return [n];
  const l = nameLabel(n);
  return Object.keys(NAMES).filter((x) => nameLabel(x) === l);
}
const keyNum = (k) => k.split(/[.-]/).map((p) => { const m = /^(\d+)([a-z]*)$/.exec(p); return m ? Number(m[1]) * 4 + (m[2] ? m[2].charCodeAt(0) - 96 : 0) : 0; });
const keyCmp = (a, b) => { const x = keyNum(a), y = keyNum(b); for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); return 0; };
const nat = (s) => String(s).replace(/\d/g, (d) => DIGITS[S.lang][d]);   // any digit in a translation, in the page's own digits
const kandaLabel = (n) => { const l = KANDA_NAMES[n][LANG_IDX[S.lang]]; return S.lang === 'hi' ? l.replace(/म्$/, '') : l; };   // Hindi: बालकाण्ड

function kandaGrid(sel) {
  return '<div class="ch-grid">' +
    `<button class="ch-btn ch-btn-all${sel === 0 ? ' active' : ''}" onclick="go('#/')">${esc(UI('all'))}</button>` +
    [1, 2, 3, 4, 5, 6, 7].map((n) => `<button class="ch-btn${n === sel ? ' active' : ''}" title="${esc(kandaLabel(n))}" onclick="go('#/${n}')">${num(n)}</button>`).join('') +
    '</div>';
}

async function renderKandas() {
  const root = $('view-kandas');
  const sel = S.kanda;
  if (!sel) {
    root.innerHTML = kandaGrid(0) + `<div class="ch-list-wrap"><div class="ch-hd">${esc(UI('allKandas'))}</div>` +
      INDEX.map((k) => `<div class="ch-concept-row"><span class="ch-concept-label" onclick="go('#/${k.kanda}')">${num(k.kanda)}. ${esc(kandaLabel(k.kanda))}</span><span class="ch-verses">${num(k.cantos.length)} ${esc(UI('cantos'))} · ${num(k.verses)} ${esc(UI('shlokas'))}</span></div>`).join('') +
      `</div><div class="about">${esc(UI('aboutHome'))}</div>`;
    return;
  }
  const k = INDEX.find((x) => x.kanda === sel);
  if (!k) { root.innerHTML = kandaGrid(sel) + '<div class="empty">—</div>'; return; }
  if (!S.canto) {
    const trK = await loadTr(kandaFile(sel));
    if (S.view !== 'kandas' || S.kanda !== sel || S.canto) return;
    root.innerHTML = kandaGrid(sel) + `<div class="ch-list-wrap"><div class="ch-hd">${num(sel)}. ${esc(kandaLabel(sel))}</div><div class="ch-sub">${num(k.cantos.length)} ${esc(UI('cantos'))} · ${num(k.verses)} ${esc(UI('shlokas'))}</div>` +
      k.cantos.map((c) => `<div class="ch-concept-row"><span><span class="ch-concept-label" onclick="go('#/${sel}/${c.canto}')">${esc(S.lang === 'en' ? c.heading_en : headSa(c.heading_sa))}</span><div class="excerpt${S.lang !== 'en' && !trK[`${sel}.${c.canto}.title`] ? ' tr-pending' : ''}">${esc(S.lang === 'en' ? c.title_en : nat(trK[`${sel}.${c.canto}.title`] || UI('titlePending')))}</div></span><span class="ch-verses">${num(c.verses)}</span></div>`).join('') + '</div>';
    window.scrollTo(0, 0);
    return;
  }
  root.innerHTML = kandaGrid(sel) + `<div class="ch-list-wrap"><div class="empty">${esc(UI('loading'))}</div></div>`;
  const f = kandaFile(sel);
  const [text, en, cantos, notes, tr] = await Promise.all([get(`data/${SCRIPT_DIR[S.lang]}/${f}`), get(`data/en/${f}`), get(`data/cantos/${f}`), get(`data/notes/${f}`), loadTr(f), loadNames()]);
  if (S.view !== 'kandas' || S.kanda !== sel) return;
  const at = cantos.findIndex((x) => String(x.canto) === String(S.canto));
  const info = cantos[at];
  if (!info) { root.innerHTML = kandaGrid(sel) + '<div class="empty">—</div>'; return; }
  const pre = `${sel}.${S.canto}.`;
  const verses = Object.keys(text).filter((x) => x.startsWith(pre)).map((x) => Number(x.slice(pre.length))).sort((a, b) => a - b);
  const blocks = Object.keys(en).filter((x) => x.startsWith(pre)).map((x) => ({ key: x, r: rangeOf(x) })).sort((a, b) => a.r[0] - b.r[0]);
  const collapsed = S.showTr ? '' : ' collapsed';
  const trBlock = (b) => {
    const label = b.r[0] === b.r[1] ? num(b.r[0]) : `${num(b.r[0])}–${num(b.r[1])}`;
    const seen = new Set();
    const chips = (BLOCK_NAMES[b.key] || []).filter((n) => { const l = nameLabel(n); if (seen.has(l)) return false; seen.add(l); return true; })
      .map((n) => `<span class="sl-concept-chip" onclick="go('#/name/${encodeURIComponent(n)}')">${esc(nameLabel(n))}</span>`).join('');
    const t = tr[b.key];
    /* each page shows only its own language: an untranslated block says so instead of showing the English */
    const body = S.lang === 'en' ? `<div class="tr-en">${esc(en[b.key])}</div>` : t ? `<div class="tr-text">${esc(nat(t))}</div>` : `<div class="tr-pending">${esc(UI('trPending'))}</div>`;
    return `<div><span class="sl-tr-ref">(${label})</span>${body}</div>` + (chips ? `<div class="sl-concepts">${chips}</div>` : '');
  };
  const trHtml = (id, bs) => !bs.length ? '' :
    `<button class="sl-toggle-btn" onclick="toggleTr('${id}')" id="btn-${id}">${esc(UI(S.showTr ? 'hideTr' : 'showTr'))}</button>` +
    `<div class="sl-meaning${collapsed}" id="tr-${id}">${trHead(bs)}${bs.map(trBlock).join('')}</div>`;
  const trHead = (bs) => { const lab = S.lang !== 'en' && bs.every((b) => tr[b.key]) ? UI('trDraft') : ''; return lab ? `<div class="sl-tr-ref">${esc(lab)}</div>` : ''; };
  let cards = '', bi = 0;
  for (const v of verses) {
    const orphans = [];
    while (bi < blocks.length && blocks[bi].r[1] < v) orphans.push(blocks[bi++]);
    for (const b of orphans) cards += `<div class="sl-card orphan" id="card-o${b.r[0]}"><div class="sl-ref">${esc(refLabel(b.key))}</div><div class="excerpt">${esc(UI('noSanskrit'))}</div>${trHtml('o' + b.r[0], [b])}</div>`;
    const mine = [];
    while (bi < blocks.length && blocks[bi].r[1] === v) mine.push(blocks[bi++]);
    const verse = esc(text[pre + v]).replace(/(॥|\|\|)\s*$/, (m, bar) => `${bar} <span class="sl-num">${num(v)}</span> ${bar}`);
    cards += `<div class="sl-card" id="card-${v}"><div class="sl-ref">${esc(refLabel(pre + v))}</div><div class="sl-verse${S.lang === 'kn' ? ' kn' : ''}">${verse}</div>${trHtml(String(v), mine)}</div>`;
  }
  while (bi < blocks.length) { const b = blocks[bi++]; cards += `<div class="sl-card orphan"><div class="sl-ref">${esc(refLabel(b.key))}</div>${trHtml('o' + b.r[0], [b])}</div>`; }
  const cantoOpts = cantos.map((c) => `<option value="${c.canto}"${String(c.canto) === String(S.canto) ? ' selected' : ''}>${esc(S.lang === 'en' ? c.heading_en : headSa(c.heading_sa))}</option>`).join('');
  const verseOpts = verses.map((v) => `<option value="${v}">${num(v)}</option>`).join('');
  const ns = notes[`${sel}.${S.canto}`] || [];
  const prev = cantos[at - 1], next = cantos[at + 1];
  root.innerHTML = kandaGrid(sel) + `<div class="ch-list-wrap">
    <div class="ch-hd">${num(sel)}. ${esc(kandaLabel(sel))}</div>
    <div class="ch-controls">
      <div class="ch-select-wrap"><span>${esc(UI('jumpToCanto'))}</span><select class="sh-dropdown" onchange="go('#/${sel}/'+this.value)">${cantoOpts}</select></div>
      <div class="ch-select-wrap"><span>${esc(UI('jumpToVerse'))}</span><select class="sh-dropdown" onchange="if(this.value){const c=document.getElementById('card-'+this.value);if(c)c.scrollIntoView({behavior:'smooth',block:'center'});this.value='';}"><option value="">--</option>${verseOpts}</select></div>
      <div class="ch-toggle-group">
        <button class="ch-toggle-btn${!S.showTr ? ' active' : ''}" id="global-only" onclick="setGlobalTr(false)">${esc(UI('onlyShlokas'))}</button>
        <button class="ch-toggle-btn${S.showTr ? ' active' : ''}" id="global-tr" onclick="setGlobalTr(true)">${esc(UI('shlokasTr'))}</button>
      </div>
    </div>
    <div class="canto-head"><div class="h-sa">${esc(headSa(info.heading_sa))}</div>${S.lang === 'en' ? `<div class="h-en">${esc(info.heading_en)}</div><div class="t-en">${esc((info.title_en || []).join(' '))}</div>` : `<div class="t-en${tr[`${sel}.${S.canto}.title`] ? '' : ' tr-pending'}">${esc(nat(tr[`${sel}.${S.canto}.title`] || UI('titlePending')))}</div>`}</div>
    ${blocks.some((b) => tr[b.key]) ? `<div class="tr-notice">${esc(UI('trNotice'))}</div>` : ''}
    <div class="ch-section-hd">${esc(UI('canto'))} ${esc(cantoLabel(S.canto))} · ${num(verses.length)} ${esc(UI('shlokas'))}</div>
    ${cards}
    <div class="colophon"><div class="c-sa">${esc(headSa(info.colophon_sa || ''))}</div><div>${esc(S.lang === 'en' ? (info.colophon_en || []).join(' ') : nat(tr[`${sel}.${S.canto}.colophon`] || ''))}</div></div>
    ${info.kanda_end_sa || info.kanda_end_en ? `<div class="colophon"><div class="c-sa">${esc(headSa(info.kanda_end_sa || '')).replace(/\n/g, '<br>')}</div>${S.lang === 'en' ? `<div>${esc(info.kanda_end_en || '').replace(/\n/g, '<br>')}</div>` : ''}</div>` : ''}
    ${ns.length ? `<div class="notes"><div class="ch-section-hd">${esc(UI('notes'))}</div>${ns.map((x, i) => S.lang === 'en' ? `<p>${esc(x.text)}</p>` : tr[`${sel}.${S.canto}.note${i + 1}`] ? `<p class="tr-text">${esc(nat(tr[`${sel}.${S.canto}.note${i + 1}`]))}</p>` : `<p class="tr-pending">${esc(UI('notePending'))}</p>`).join('')}</div>` : ''}
    <div class="pager"><span>${prev ? `<button class="ch-toggle-btn" onclick="go('#/${sel}/${prev.canto}')">${esc(UI('prev'))}</button>` : ''}</span><span>${next ? `<button class="ch-toggle-btn" onclick="go('#/${sel}/${next.canto}')">${esc(UI('next'))}</button>` : ''}</span></div>
  </div>`;
  let target = null;
  if (S.verse) {
    const v = Number(S.verse);
    target = $('card-' + v) || $('card-o' + v) || [...root.querySelectorAll('.sl-card[id^="card-"]')].filter((c) => Number(c.id.replace(/\D/g, '')) <= v).pop();
  }
  if (target) { target.classList.add('target'); target.scrollIntoView({ block: 'center' }); } else window.scrollTo(0, 0);
}

window.go = go;
window.toggleTr = (id) => {
  const el = $('tr-' + id), btn = $('btn-' + id);
  if (el && btn) { const c = el.classList.toggle('collapsed'); btn.textContent = UI(c ? 'showTr' : 'hideTr'); }
};
window.setGlobalTr = (show) => {
  S.showTr = show; localStorage.setItem('vr-tr', show ? '1' : '0');
  $('global-only').classList.toggle('active', !show); $('global-tr').classList.toggle('active', show);
  for (const el of document.querySelectorAll('.sl-meaning')) el.classList.toggle('collapsed', !show);
  for (const b of document.querySelectorAll('.sl-toggle-btn')) b.textContent = UI(show ? 'hideTr' : 'showTr');
};

/* ---------- Names (Browse) and Focus ---------- */
const fold = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const letterOf = (t) => t.normalize('NFD')[0].toUpperCase();

async function renderBrowse() {
  const root = $('view-browse');
  await loadNames();
  const groups = {}, seen = new Set();
  for (const t of Object.keys(NAMES).sort((x, y) => NAMES[y].length - NAMES[x].length)) {
    const l = nameLabel(t);
    if (seen.has(l)) continue;                                  // same name, other spelling: one entry, shown together
    seen.add(l);
    const g = S.lang === 'en' ? letterOf(t) : l[0];
    (groups[g] = groups[g] || []).push(t);
  }
  const letters = Object.keys(groups).sort((x, y) => x.localeCompare(y, S.lang === 'en' ? 'en' : S.lang === 'kn' ? 'kn' : 'hi'));
  for (const l of letters) groups[l].sort((x, y) => nameLabel(x).localeCompare(nameLabel(y), S.lang === 'en' ? 'en' : S.lang === 'kn' ? 'kn' : 'hi'));
  const count = (t) => sameName(t).reduce((a, n) => a + NAMES[n].length, 0);
  root.innerHTML = '<div class="letters">' + letters.map((l, i) => `<button class="ch-btn" onclick="document.getElementById('l-${i}').scrollIntoView()">${esc(l)}</button>`).join('') + '</div>' +
    `<div class="about" style="padding-top:10px">${esc(UI('aboutNames'))}</div>` +
    letters.map((l, i) => `<section class="tier-section" id="l-${i}"><div class="tier-head"><span class="tier-dot" style="background:var(--rust)"></span><span class="tier-name">${esc(l)}</span><span class="tier-count">${num(groups[l].length)}</span></div></section><ul class="entry-list">` +
      groups[l].map((t) => `<li onclick="go('#/name/${encodeURIComponent(t)}')"><div><div class="label">${esc(nameLabel(t))}</div></div><div class="ref">${num(count(t))}</div></li>`).join('') + '</ul>').join('');
}

async function loadEnglish(kandas) {
  const out = {};
  for (const [n, d] of await Promise.all(kandas.map(async (n) => [n, await get(`data/en/${kandaFile(n)}`)]))) Object.assign(out, d);
  return out;
}
function sentencesWith(text, word) {
  const parts = String(text).split(/(?<=[.!?;])\s+/);
  const hits = parts.filter((p) => p.includes(word));
  return (hits.length ? hits : parts.slice(0, 1)).join(' … ');
}
function highlightWord(s, w) {
  if (!w) return esc(s);
  const out = []; let i = 0; const lo = s.toLowerCase(), wl = w.toLowerCase();
  for (let j = lo.indexOf(wl); j >= 0; j = lo.indexOf(wl, i)) { out.push(esc(s.slice(i, j)), '<span class="hl">', esc(s.slice(j, j + w.length)), '</span>'); i = j + w.length; }
  out.push(esc(s.slice(i))); return out.join('');
}

/* What a verse block says on this page: the book's English under EN; elsewhere the page's own translation of it,
   or, until that canto is translated, the Sanskrit verses themselves in the page's script. Never another language. */
async function blockTexts(kandas) {
  const out = {};
  for (const n of kandas) {
    const f = kandaFile(n);
    if (S.lang === 'en') { Object.assign(out, await get(`data/en/${f}`)); continue; }
    const [en, verse, tr] = await Promise.all([get(`data/en/${f}`), get(`data/${SCRIPT_DIR[S.lang]}/${f}`), loadTr(f)]);
    for (const key of Object.keys(en)) {
      if (tr[key]) { out[key] = { t: nat(tr[key]), kind: 'tr' }; continue; }
      const [a, b] = rangeOf(key), pre = key.slice(0, key.lastIndexOf('.') + 1), lines = [];
      for (let v = a; v <= b; v++) if (verse[pre + v]) lines.push(verse[pre + v].replace(/\n/g, ' '));
      out[key] = lines.length ? { t: lines.join(' '), kind: 'verse' } : { t: UI('trPending'), kind: 'pending' };
    }
  }
  return out;
}

async function renderFocus() {
  const root = $('view-focus');
  await loadNames();
  const name = S.name;
  if (!name || !NAMES[name]) { root.innerHTML = `<div class="empty">${esc(UI('pickName'))}</div>`; return; }
  const all = sameName(name);
  const places = [...new Set(all.flatMap((n) => NAMES[n]))].sort(keyCmp);
  const kandas = [...new Set(places.map((k) => Number(k.split('.')[0])))];
  const title = nameLabel(name);
  root.innerHTML = `<article class="focus-card"><h1>${esc(title)}</h1><div class="subtitle">${num(places.length)} ${esc(UI('places'))}</div></article><div class="empty">${esc(UI('loading'))}</div>`;
  const texts = await blockTexts(kandas);
  if (S.view !== 'focus' || S.name !== name) return;
  const shown = places.slice(0, S.limit);
  let html = `<article class="focus-card"><h1>${esc(title)}</h1><div class="subtitle">${num(places.length)} ${esc(UI('places'))}</div>` +
    `<div class="refs">${kandas.map((n) => `${esc(kandaLabel(n))} ${num(places.filter((k) => k.startsWith(n + '.')).length)}`).join(' · ')}</div></article><div class="ch-list-wrap">`;
  let lastK = 0;
  for (const key of shown) {
    const [kn, c, v] = key.split('.');
    if (Number(kn) !== lastK) { lastK = Number(kn); html += `<div class="ch-section-hd">${num(kn)}. ${esc(kandaLabel(lastK))}</div>`; }
    const x = texts[key];
    let body;
    if (S.lang === 'en') body = highlightWord(sentencesWith(x, name), name);
    else if (x.kind === 'tr') body = highlightWord(x.t, title);
    else body = esc(x.t);
    html += `<div class="place-row"><span class="ch-concept-label" onclick="go('#/${kn}/${c}/${v.split('-')[0]}')">${esc(refLabel(key))}</span><div class="excerpt${S.lang !== 'en' && x.kind === 'verse' ? ' sl-verse' + (S.lang === 'kn' ? ' kn' : '') : ''}${S.lang !== 'en' && x.kind === 'pending' ? ' tr-pending' : ''}">${body}</div></div>`;
  }
  if (places.length > shown.length) html += `<button class="ch-toggle-btn more-btn" onclick="S.limit+=300;renderFocus()">${esc(UI('showMore'))} (${num(places.length - shown.length)})</button>`;
  root.innerHTML = html + '</div>';
}

/* ---------- Search ---------- */
async function renderSearch() {
  const root = $('view-search');
  const q = S.q.trim();
  if (q.length < 2) { root.innerHTML = ''; return; }
  await loadNames();
  const fq = fold(q);
  const isLatin = /^[\x00-ɏḀ-ỿ\s]+$/.test(q);
  const seen = new Set();
  const nameHits = Object.keys(NAMES).filter((t) => (fold(t).includes(fq) || nameLabel(t).includes(q)))
    .filter((t) => { const l = nameLabel(t); if (seen.has(l)) return false; seen.add(l); return true; }).slice(0, 60);
  root.innerHTML = `<div class="empty">${esc(UI('loading'))}</div>`;
  const all = INDEX.map((k) => k.kanda);
  const [texts, ...verseFiles] = await Promise.all([blockTexts(all), ...all.map((n) => get(`data/${SCRIPT_DIR[S.lang]}/${kandaFile(n)}`))]);
  if (S.view !== 'search' || S.q.trim() !== q) return;
  const verseText = Object.assign({}, ...verseFiles);
  const hits = [];
  /* EN searches the book's English; the other pages search their own translation; every page searches the verses */
  for (const [key, x] of Object.entries(texts)) {
    if (hits.length >= 400) break;
    if (S.lang === 'en') { if (fold(x).includes(fq)) hits.push({ key, kind: 'en', t: x }); }
    else if (x.kind === 'tr' && x.t.includes(q)) hits.push({ key, kind: 'en', t: x.t });
  }
  for (const [key, t] of Object.entries(verseText)) {
    if (hits.length >= 600) break;
    if ((isLatin ? fold(t) : t).includes(isLatin ? fq : q)) hits.push({ key, kind: 'sa', t });
  }
  let html = '<div class="ch-list-wrap">';
  if (nameHits.length) html += `<div class="ch-section-hd">${esc(UI('inNames'))} (${num(nameHits.length)})</div><div class="sl-concepts">` +
    nameHits.map((n) => `<span class="sl-concept-chip" onclick="go('#/name/${encodeURIComponent(n)}')">${esc(nameLabel(n))} · ${num(sameName(n).reduce((a, m) => a + NAMES[m].length, 0))}</span>`).join('') + '</div>';
  html += `<div class="ch-section-hd">${esc(UI('inVerses'))} (${num(hits.length)}${hits.length >= 400 ? '+' : ''})</div>`;
  const show = hits.slice(0, S.limit);
  for (const h of show) {
    const [kn, c, v] = h.key.split('.');
    let snip = h.t;
    const find = (str) => (S.lang === 'en' || isLatin ? fold(str).indexOf(fq) : str.indexOf(q));
    if (h.kind === 'en') { const i = find(snip); snip = (i > 120 ? '…' : '') + snip.slice(Math.max(0, i - 120), i + 220) + (i + 220 < snip.length ? '…' : ''); }
    const i2 = find(snip);
    const body = i2 >= 0 ? esc(snip.slice(0, i2)) + '<span class="hl">' + esc(snip.slice(i2, i2 + q.length)) + '</span>' + esc(snip.slice(i2 + q.length)) : esc(snip);
    html += `<div class="place-row"><span class="ch-concept-label" onclick="go('#/${kn}/${c}/${v.split('-')[0]}')">${esc(refLabel(h.key))}</span><div class="excerpt${h.kind === 'sa' ? ' sl-verse' + (S.lang === 'kn' ? ' kn' : '') : ''}">${body}</div></div>`;
  }
  if (hits.length > show.length) html += `<button class="ch-toggle-btn more-btn" onclick="S.limit+=300;renderSearch()">${esc(UI('showMore'))}</button>`;
  if (!nameHits.length && !hits.length) html = `<div class="empty">${esc(UI('noMatch'))} “${esc(q)}”</div>`;
  root.innerHTML = html + '</div>';
}

/* ---------- Chat: answers only from verses of this book found for the question ----------
   Same set-up as the Gītā viewer: the reader's own Anthropic API key, kept in this browser
   (the same stored key the Gītā viewer uses on this site). */
const chatState = { msgs: [], loading: false };
let voiceRec = null, voiceMode = false;
const VOICE_LANGS = { en: 'en-IN', dev: 'hi-IN', hi: 'hi-IN', kn: 'kn-IN' };
const CHAT_MODEL = 'claude-sonnet-4-6';
const CHAT_UI = {
  en: { intro: 'Ask about the Vālmīki Rāmāyaṇa. Answers use only verses of this book (the Gita Press English translation), with their references.', placeholder: 'Ask about a person, event or verse…', newConv: '↺ New conversation',
        sugg: ['Who is Jaṭāyu?', 'Why does Rāma go to the forest?', 'How does Hanumān cross the sea?', 'What does Sītā say to Hanumān in the Aśoka grove?'] },
  dev: { intro: 'वाल्मीकिरामायणस्य विषये पृच्छतु। उत्तरं केवलं ग्रन्थस्य श्लोकेभ्यः।', placeholder: 'व्यक्तिं घटनां श्लोकं वा पृच्छतु…', newConv: '↺ नूतनः संवादः',
        sugg: ['जटायुः कः?', 'रामः वनं किमर्थं गच्छति?', 'हनुमान् समुद्रं कथं तरति?'] },
  hi: { intro: 'वाल्मीकि रामायण के बारे में पूछें। उत्तर केवल इस पुस्तक के श्लोकों से दिए जाते हैं।', placeholder: 'किसी व्यक्ति, घटना या श्लोक के बारे में पूछें…', newConv: '↺ नया संवाद',
        sugg: ['जटायु कौन हैं?', 'राम वन क्यों जाते हैं?', 'हनुमान समुद्र कैसे पार करते हैं?'] },
  kn: { intro: 'ವಾಲ್ಮೀಕಿ ರಾಮಾಯಣದ ಬಗ್ಗೆ ಕೇಳಿ. ಉತ್ತರಗಳು ಈ ಪುಸ್ತಕದ ಶ್ಲೋಕಗಳಿಂದ ಮಾತ್ರ.', placeholder: 'ವ್ಯಕ್ತಿ, ಘಟನೆ ಅಥವಾ ಶ್ಲೋಕದ ಬಗ್ಗೆ ಕೇಳಿ…', newConv: '↺ ಹೊಸ ಸಂವಾದ',
        sugg: ['ಜಟಾಯು ಯಾರು?', 'ರಾಮನು ಕಾಡಿಗೆ ಏಕೆ ಹೋಗುತ್ತಾನೆ?', 'ಹನುಮಂತನು ಸಮುದ್ರವನ್ನು ಹೇಗೆ ದಾಟುತ್ತಾನೆ?'] },
};
const LANG_LINE = {
  en: 'Write your answer in English. Give Sanskrit words in IAST.',
  dev: 'Write your whole answer in Sanskrit in Devanāgarī script only: no English and no Latin letters or digits anywhere. Write names in Devanāgarī and write each reference as वा.रा. with Devanāgarī digits (वा.रा. २.४०.१२).',
  hi: 'Write your whole answer in Hindi in Devanāgarī script only: no English and no Latin letters or digits anywhere. Write names in Devanāgarī and write each reference as वा.रा. with Devanāgarī digits (वा.रा. २.४०.१२).',
  kn: 'Write your whole answer in Kannada in Kannada script only: no English, no Devanāgarī and no Latin letters or digits anywhere. Write names in Kannada script and write each reference as ವಾ.ರಾ. with Kannada digits (ವಾ.ರಾ. ೨.೪೦.೧೨).',
};
const STOP = new Set('the a an and or of to in on at by for with from is are was were be been who whom what when where why how which that this these those does did do done his her their its he she they it him them as into upon about tell me say says said there here than then also not no yes all any some one two'.split(' '));
let CORPUS = null;
async function corpus() {
  if (CORPUS) return CORPUS;
  const en = await loadEnglish(INDEX.map((k) => k.kanda));
  const docs = Object.entries(en).map(([key, t]) => ({ key, t, w: new Set(fold(t).match(/[a-z]{3,}/g) || []) }));
  const df = {}; for (const d of docs) for (const w of d.w) df[w] = (df[w] || 0) + 1;
  return (CORPUS = { docs, df, n: docs.length });
}
function retrieve(c, words, k = 28) {
  const terms = [...new Set(words.map(fold).flatMap((w) => w.match(/[a-z]{3,}/g) || []))].filter((w) => !STOP.has(w) && c.df[w]);
  const idf = Object.fromEntries(terms.map((w) => [w, Math.log(c.n / c.df[w])]));
  return c.docs.map((d) => ({ d, s: terms.reduce((a, w) => a + (d.w.has(w) ? idf[w] : 0), 0) })).filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s).slice(0, k).map((x) => x.d).sort((a, b) => a.key.localeCompare(b.key, undefined, { numeric: true }));
}
function getChatApiKey() { return (localStorage.getItem('gita_api_key') || '').replace(/\s+/g, ''); }
window.chatToggleKey = () => {
  const cur = getChatApiKey();
  const val = prompt(UI(cur ? 'keyPromptEdit' : 'keyPromptNew'), cur);
  if (val === null) return;
  const clean = val.replace(/\s+/g, '');
  if (clean) localStorage.setItem('gita_api_key', clean); else localStorage.removeItem('gita_api_key');
  renderChat();
};
function callApi(body) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', 'https://api.anthropic.com/v1/messages', true);
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.setRequestHeader('x-api-key', getChatApiKey());
    xhr.setRequestHeader('anthropic-version', '2023-06-01');
    xhr.setRequestHeader('anthropic-dangerous-direct-browser-access', 'true');
    xhr.timeout = 60000;
    xhr.onload = () => {
      if (xhr.status === 401) return reject(new Error(UI('errKey')));
      if (xhr.status === 429) return reject(new Error(UI('errRate')));
      if (xhr.status >= 400) return reject(new Error(UI('errApi') + ' ' + num(xhr.status) + (S.lang === 'en' ? ': ' + xhr.responseText.slice(0, 150) : '')));
      try { resolve(JSON.parse(xhr.responseText)); } catch (e) { reject(new Error(UI('errBad'))); }
    };
    xhr.onerror = () => reject(new Error(UI('errNet')));
    xhr.ontimeout = () => reject(new Error(UI('errTimeout')));
    xhr.send(JSON.stringify(body));
  });
}
const textOf = (data) => ((data.content || []).find((b) => b.type === 'text') || {}).text || '';
window.chatSend = async (text) => {
  const inp = $('chat-input');
  const q = (text || (inp && inp.value) || '').trim();
  if (!q || chatState.loading || !getChatApiKey()) return;
  if (inp) inp.value = '';
  if (text) voiceMode = false;
  chatState.msgs.push({ role: 'user', content: q });
  chatState.loading = true; renderChat();
  try {
    const c = await corpus();
    // 1. turn the question (in any of the three languages) into English search words for the book's translation
    const kw = textOf(await callApi({ model: CHAT_MODEL, max_tokens: 120,
      system: 'You turn a question about the Valmiki Ramayana into search words for finding the answering verses in an English translation that spells names in IAST (Rāma, Sītā, Hanumān). Reply with search words only, separated by spaces: the names in IAST and in plain letters, and the key English words.',
      messages: [{ role: 'user', content: chatState.msgs.filter((m) => m.role === 'user').slice(-3).map((m) => m.content).join('\n') }] }));
    const found = retrieve(c, (kw + ' ' + q).split(/\s+/));
    // 2. answer from those verses only
    const passages = found.map((d) => `[VR ${d.key}] ${d.t}`).join('\n\n');
    const system = `You answer questions about the Vālmīki Rāmāyaṇa using ONLY the passages below. They are verses of the Gita Press edition's English translation, each labelled with its reference (kāṇḍa.canto.verse).
Rules: Say only what the passages say. Do not use any other knowledge of the Rāmāyaṇa or anything else, do not add interpretation or commentary, and do not compare with other texts, commentators or traditions. Give the reference for every statement${S.lang === 'en' ? ' (as VR 2.40.12)' : ', written as the language line below says'}. If the passages do not answer the question, say plainly that the verses found do not answer it, and suggest asking with other words or a name.
${LANG_LINE[S.lang] || LANG_LINE.en}${voiceMode ? '\nThis answer will be read aloud: plain sentences, no markdown or lists.' : ''}

PASSAGES
${passages || '(no verses found)'}`;
    const reply = textOf(await callApi({ model: CHAT_MODEL, max_tokens: 2048, system, messages: chatState.msgs.map((m) => ({ role: m.role, content: m.content })) })) || UI('noResponse');
    chatState.msgs.push({ role: 'assistant', content: reply, refs: found.map((d) => d.key) });
    chatState.loading = false; renderChat();
    if (voiceMode && window.speechSynthesis) setTimeout(() => {
      const u = new SpeechSynthesisUtterance(reply.replace(/(VR|वा\.रा\.|ವಾ\.ರಾ\.) [\d०-९೦-೯]+\.[\w०-९೦-೯]+\.[\d०-९೦-೯–-]+/g, '').replace(/[#*_>`]/g, ''));
      u.lang = VOICE_LANGS[S.lang] || 'en-IN'; window.speechSynthesis.speak(u);
    }, 300);
  } catch (e) {
    chatState.msgs.push({ role: 'assistant', content: '⚠️ ' + (e.message || String(e)) });
    chatState.loading = false; renderChat();
  }
};
window.chatReset = () => { chatState.msgs = []; chatState.loading = false; renderChat(); };
window.startVoice = () => {
  if (window.speechSynthesis && window.speechSynthesis.speaking) { window.speechSynthesis.cancel(); return; }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const inp = $('chat-input'), mic = $('chat-mic');
  if (!SR) { if (inp) inp.placeholder = UI('voiceNone'); return; }
  if (voiceRec) { try { voiceRec.stop(); } catch (e) {} return; }
  voiceRec = new SR(); voiceRec.lang = VOICE_LANGS[S.lang] || 'en-IN'; voiceRec.interimResults = true; voiceRec.continuous = false;
  voiceRec.onstart = () => { if (mic) mic.classList.add('recording'); if (inp) inp.placeholder = UI('listening'); };
  voiceRec.onresult = (e) => { const t = Array.from(e.results).map((r) => r[0].transcript).join(''); if (inp) { inp.value = t; inp.dispatchEvent(new Event('input')); } };
  voiceRec.onend = () => { voiceRec = null; if (mic) mic.classList.remove('recording'); if (inp && inp.value.trim()) { voiceMode = true; setTimeout(() => window.chatSend(), 100); } };
  voiceRec.onerror = (e) => { voiceRec = null; if (mic) mic.classList.remove('recording'); if (inp) inp.placeholder = UI(e.error === 'not-allowed' ? 'micDenied' : 'voiceErr'); };
  try { voiceRec.start(); } catch (e) { voiceRec = null; }
};

function renderChat() {
  const ui = CHAT_UI[S.lang] || CHAT_UI.en;
  const root = $('view-chat');
  const hasKey = !!getChatApiKey();
  const gear = `<span onclick="chatToggleKey()" title="${esc(UI(hasKey ? 'keySetTitle' : 'keyUnsetTitle'))}" style="position:absolute;top:14px;right:16px;cursor:pointer;font-size:16px;opacity:.5;user-select:none">${hasKey ? '🔑' : '⚙️'}</span>`;
  const noKey = `<div style="margin:auto;text-align:center;padding:24px 16px;color:var(--ink-soft);font-size:14px;line-height:1.8"><div style="font-size:32px;margin-bottom:12px">🔒</div><div style="font-weight:600;margin-bottom:8px">${esc(UI('chatOff'))}</div><div>${UI('chatNeedKey')}</div></div>`;
  const empty = chatState.msgs.length ? '' : hasKey
    ? `<div class="chat-empty">${esc(ui.intro)}</div><div class="chat-suggestions">${ui.sugg.map((s) => `<button class="chat-suggestion" data-q="${esc(s)}" onclick="chatSend(this.dataset.q)">${esc(s)}</button>`).join('')}</div>` : noKey;
  const msgs = chatState.msgs.map((m) => `<div class="chat-bubble ${m.role === 'user' ? 'user' : 'bot'}">${esc(m.content)}` +
    (m.refs && m.refs.length ? `<div class="chat-sources">${esc(UI('versesSearched'))} ${m.refs.map((k) => { const [kn, c, v] = k.split('.'); return `<a onclick="go('#/${kn}/${c}/${v.split('-')[0]}')">${esc(refLabel(k).replace(UI('refPrefix'), ''))}</a>`; }).join(', ')}</div>` : '') + '</div>').join('');
  const typing = chatState.loading ? '<div class="chat-typing"><span></span><span></span><span></span></div>' : '';
  const reset = chatState.msgs.length ? `<button class="chat-reset" onclick="chatReset()">${esc(ui.newConv)}</button>` : '';
  root.style.position = 'relative';
  root.innerHTML = `${gear}<div class="chat-msgs" id="chat-msgs">${empty}${msgs}${typing}</div>
    <div class="chat-input-wrap"><div style="flex:1;display:flex;flex-direction:column">${reset}
      <textarea id="chat-input" rows="2" placeholder="${esc(ui.placeholder)}" onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();chatSend()}"
        oninput="voiceMode=false;document.getElementById('chat-send').disabled=!this.value.trim()||chatState.loading"></textarea></div>
      <button id="chat-mic" class="chat-mic" onclick="startVoice()" title="${esc(UI('voiceTitle'))}">🎙</button>
      <button id="chat-send" class="chat-send" disabled onclick="chatSend()">➤</button></div>`;
  const m = $('chat-msgs'); if (m) m.scrollTop = m.scrollHeight;
}
window.renderChat = renderChat; window.renderFocus = renderFocus; window.renderSearch = renderSearch; window.S = S;
window.chatState = chatState;
Object.defineProperty(window, 'voiceMode', { get: () => voiceMode, set: (v) => { voiceMode = v; } });

/* ---------- Map: the book's kāṇḍas, cantos and names index, and how they link ----------
   Everything drawn comes from data/index.json (kāṇḍas, cantos and their verse counts) and data/names.json (each name
   with the English blocks where the book prints it). A line joins a name to a kāṇḍa or canto where it appears; its
   thickness is the number of blocks. Nothing else is added. */
const MAP = { nodes: [], edges: [], k: 1, tx: 0, ty: 0, hover: null, armed: null, kanda: 0, canto: null, cv: null };
let NAME_CANTO = null;   // name -> { 'k.c': blocks }
function nameCantoIndex() {
  if (NAME_CANTO) return NAME_CANTO;
  NAME_CANTO = {};
  for (const [n, keys] of Object.entries(NAMES)) {
    const m = (NAME_CANTO[n] = {});
    for (const k of keys) { const kc = k.split('.').slice(0, 2).join('.'); m[kc] = (m[kc] || 0) + 1; }
  }
  return NAME_CANTO;
}
const hashOf = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
/* names that read the same on this page are drawn as one node */
function mapNames(filter) {
  const nc = nameCantoIndex(), out = {};
  for (const n of Object.keys(NAMES)) {
    const w = {};
    for (const [kc, c] of Object.entries(nc[n])) if (filter(kc)) w[kc] = c;
    const total = Object.values(w).reduce((a, b) => a + b, 0);
    if (!total) continue;
    const l = nameLabel(n);
    const o = out[l] || (out[l] = { label: l, names: [], w: {}, total: 0, lead: n, leadN: 0 });
    o.names.push(n); o.total += total;
    for (const [kc, c] of Object.entries(w)) o.w[kc] = (o.w[kc] || 0) + c;
    if (NAMES[n].length > o.leadN) { o.lead = n; o.leadN = NAMES[n].length; }
  }
  return Object.values(out).sort((a, b) => b.total - a.total);
}
function settle(nodes, fixed, links, iters) {
  /* pull each free node toward its linked nodes and push free nodes apart; deterministic */
  for (let it = 0; it < iters; it++) {
    for (const n of nodes) if (!fixed.has(n)) {
      let sx = 0, sy = 0, sw = 0;
      for (const [o, w] of links.get(n) || []) { sx += o.x * w; sy += o.y * w; sw += w; }
      if (sw) { n.x += (sx / sw - n.x) * 0.02; n.y += (sy / sw - n.y) * 0.02; }
    }
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j];
      if (fixed.has(a) && fixed.has(b)) continue;
      let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01;
      const min = a.r + b.r + 34;
      if (d < min) {
        const push = (min - d) / 2; dx /= d; dy /= d;
        if (!fixed.has(a)) { a.x -= dx * push; a.y -= dy * push; }
        if (!fixed.has(b)) { b.x += dx * push; b.y += dy * push; }
      }
    }
  }
}
function buildMap(kanda, canto) {
  const nodes = [], edges = [], fixed = new Set(), links = new Map();
  const link = (a, b, w) => { edges.push([a, b, w]); if (!links.has(a)) links.set(a, []); links.get(a).push([b, w]); };
  const nameNode = (g, x, y) => ({ type: 'name', label: g.label, x, y, r: Math.min(16, 4 + Math.sqrt(g.total) * 0.45), go: '#/name/' + encodeURIComponent(g.lead), tip: `${g.label}\n${num(g.total)} ${UI('shlokas')}` });
  if (!kanda) {
    const R = 330;
    const kn = INDEX.map((k, i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / INDEX.length;
      const n = { type: 'kanda', label: kandaLabel(k.kanda), x: Math.cos(a) * R, y: Math.sin(a) * R, r: 22, go: '#/map/' + k.kanda, tip: `${kandaLabel(k.kanda)}\n${num(k.cantos.length)} ${UI('cantos')} · ${num(k.verses)} ${UI('shlokas')}`, id: String(k.kanda) };
      nodes.push(n); fixed.add(n); return n;
    });
    const byK = Object.fromEntries(kn.map((n) => [n.id, n]));
    for (let i = 0; i < kn.length; i++) edges.push([kn[i], kn[(i + 1) % kn.length], 0]);
    for (const g of mapNames(() => true).slice(0, 70)) {
      const per = {};
      for (const [kc, c] of Object.entries(g.w)) { const k = kc.split('.')[0]; per[k] = (per[k] || 0) + c; }
      const n = nameNode(g, (hashOf(g.label) - 0.5) * 60, (hashOf(g.label + '#') - 0.5) * 60);
      nodes.push(n);
      for (const [k, c] of Object.entries(per)) if (c >= 3) link(n, byK[k], c);
    }
    settle(nodes, fixed, links, 220);
  } else {
    const K = INDEX.find((x) => x.kanda === kanda);
    if (!canto) {
      const cs = K.cantos, R = Math.max(300, cs.length * 9);
      const center = { type: 'kanda', label: kandaLabel(kanda), x: 0, y: 0, r: 26, go: '#/map', tip: `${kandaLabel(kanda)}\n${num(cs.length)} ${UI('cantos')} · ${num(K.verses)} ${UI('shlokas')}` };
      nodes.push(center); fixed.add(center);
      const byC = {};
      cs.forEach((c, i) => {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / cs.length;
        const n = { type: 'canto', label: cantoLabel(c.canto), x: Math.cos(a) * R, y: Math.sin(a) * R, r: 7 + Math.sqrt(c.verses) * 0.5, go: `#/map/${kanda}/${c.canto}`,
          tip: `${UI('canto')} ${cantoLabel(c.canto)}\n${num(c.verses)} ${UI('shlokas')}` };
        nodes.push(n); fixed.add(n); byC[`${kanda}.${c.canto}`] = n;
        if (i) edges.push([nodes[nodes.length - 2], n, 0]);
      });
      for (const g of mapNames((kc) => kc.startsWith(kanda + '.')).slice(0, 45)) {
        const n = nameNode(g, (hashOf(g.label) - 0.5) * R, (hashOf(g.label + '#') - 0.5) * R);
        nodes.push(n);
        for (const [kc, c] of Object.entries(g.w)) if (byC[kc]) link(n, byC[kc], c);
      }
      settle(nodes, fixed, links, 160);
    } else {
      const at = K.cantos.findIndex((c) => String(c.canto) === String(canto));
      const c = K.cantos[at];
      if (!c) return { nodes, edges };
      const center = { type: 'canto', label: `${UI('canto')} ${cantoLabel(c.canto)}`, x: 0, y: 0, r: 26, go: `#/${kanda}/${c.canto}`, read: true,
        tip: `${kandaLabel(kanda)}\n${UI('canto')} ${cantoLabel(c.canto)} · ${num(c.verses)} ${UI('shlokas')}\n${UI('mapOpenCanto')}` };
      nodes.push(center); fixed.add(center);
      const side = (o, x) => { if (!o) return; const n = { type: 'canto', label: `${UI('canto')} ${cantoLabel(o.canto)}`, x, y: 0, r: 14, go: `#/map/${kanda}/${o.canto}`, tip: `${UI('canto')} ${cantoLabel(o.canto)}\n${num(o.verses)} ${UI('shlokas')}` }; nodes.push(n); fixed.add(n); edges.push([center, n, 0]); };
      side(K.cantos[at - 1], -420); side(K.cantos[at + 1], 420);
      const gs = mapNames((kc) => kc === `${kanda}.${c.canto}`);
      gs.forEach((g, i) => {
        const ring = i < 24 ? 0 : i < 60 ? 1 : 2, idx = ring === 0 ? i : ring === 1 ? i - 24 : i - 60, cnt = ring === 0 ? Math.min(24, gs.length) : ring === 1 ? Math.min(36, gs.length - 24) : gs.length - 60;
        const a = -Math.PI / 2 + (idx * 2 * Math.PI) / cnt + ring * 0.2, R = 170 + ring * 110;
        const n = nameNode(g, Math.cos(a) * R, Math.sin(a) * R);
        n.tip = `${g.label}\n${num(g.total)} ${UI('mapInCanto')}`;
        nodes.push(n); fixed.add(n); link(n, center, g.total);
      });
    }
  }
  return { nodes, edges };
}

async function renderMap() {
  const root = $('view-map');
  await loadNames();
  const kanda = S.mapKanda || 0, canto = kanda ? S.mapCanto : null;
  const K = kanda ? INDEX.find((x) => x.kanda === kanda) : null;
  const kOpts = `<option value="0">${esc(UI('allKandas'))}</option>` + INDEX.map((k) => `<option value="${k.kanda}"${k.kanda === kanda ? ' selected' : ''}>${num(k.kanda)}. ${esc(kandaLabel(k.kanda))}</option>`).join('');
  const cOpts = K ? `<option value="">${esc(UI('mapAllCantos'))}</option>` + K.cantos.map((c) => `<option value="${c.canto}"${String(c.canto) === String(canto) ? ' selected' : ''}>${esc(UI('canto'))} ${esc(cantoLabel(c.canto))}</option>`).join('') : '';
  const g = buildMap(kanda, canto);
  MAP.nodes = g.nodes; MAP.edges = g.edges; MAP.hover = null; MAP.armed = null;
  const empty = canto && !g.nodes.some((n) => n.type === 'name');
  root.innerHTML = `<div class="map-controls-panel">
      <div class="map-control-item"><span class="map-control-label">${esc(UI('mapKanda'))}</span><select class="map-dropdown" id="map-kanda" onchange="go(this.value==='0'?'#/map':'#/map/'+this.value)">${kOpts}</select></div>
      ${K ? `<div class="map-control-item"><span class="map-control-label">${esc(UI('mapCanto'))}</span><select class="map-dropdown" id="map-canto" onchange="go('#/map/${kanda}'+(this.value?'/'+this.value:''))">${cOpts}</select></div>` : ''}
    </div>
    <div class="about">${esc(UI('mapAbout'))}${empty ? ' ' + esc(UI('mapNoNames')) : ''}</div>
    <div class="map-canvas-wrap" id="map-canvas-wrap"><canvas id="map-canvas"></canvas>
      <div class="map-zoom-btns"><button id="map-zoom-in" title="${esc(UI('zoomIn'))}">+</button><button id="map-zoom-out" title="${esc(UI('zoomOut'))}">−</button><button id="map-zoom-reset" title="${esc(UI('zoomReset'))}">⟲</button></div>
      <canvas class="map-minimap" id="minimap-canvas" width="150" height="100"></canvas>
      <div class="map-tooltip" id="map-tooltip"></div></div>`;
  initMapCanvas();
}

const MAP_FONT = { en: 'Inter, sans-serif', dev: "'Noto Sans Devanagari', sans-serif", hi: "'Noto Sans Devanagari', sans-serif", kn: "'Noto Sans Kannada', sans-serif" };
function mapColors() {
  const cs = getComputedStyle(document.body), v = (n, d) => (cs.getPropertyValue(n) || '').trim() || d;
  return { paper: v('--paper', '#fbf5e6'), ink: v('--ink', '#1f1a13'), soft: v('--ink-soft', '#4a3f30'), fade: v('--ink-fade', '#7a6c54'), rule: v('--rule', '#d6c599'), rust: v('--rust', '#9e3a1a'), gold: '#b8702a', name: '#5b6b4a' };
}
function mapFit() {
  const cv = MAP.cv; if (!cv || !MAP.nodes.length) return;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const n of MAP.nodes) { x0 = Math.min(x0, n.x - n.r - 40); y0 = Math.min(y0, n.y - n.r - 20); x1 = Math.max(x1, n.x + n.r + 40); y1 = Math.max(y1, n.y + n.r + 30); }
  const W = cv.clientWidth, H = cv.clientHeight;
  MAP.k = Math.min(W / (x1 - x0), H / (y1 - y0)) * 0.95;
  MAP.tx = W / 2 - ((x0 + x1) / 2) * MAP.k; MAP.ty = H / 2 - ((y0 + y1) / 2) * MAP.k;
  MAP.bounds = [x0, y0, x1, y1];
}
function mapDraw() {
  const cv = MAP.cv; if (!cv) return;
  const ctx = cv.getContext('2d'), dpr = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight;
  if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  const c = mapColors(), k = MAP.k;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
  ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * MAP.tx, dpr * MAP.ty);
  const hv = MAP.hover;
  for (const [a, b, w] of MAP.edges) {
    const on = hv && (a === hv || b === hv);
    ctx.strokeStyle = on ? c.rust : w ? c.rule : c.fade;
    ctx.globalAlpha = on ? 0.9 : w ? 0.45 : 0.6;
    ctx.lineWidth = (w ? Math.min(6, 0.6 + Math.sqrt(w) * 0.35) : 1.2) / (on ? 1 : 1);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  for (const n of MAP.nodes) {
    ctx.fillStyle = n.type === 'kanda' ? c.rust : n.type === 'canto' ? c.gold : c.name;
    ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
    if (n === hv || n === MAP.armed) { ctx.strokeStyle = c.ink; ctx.lineWidth = 2 / k; ctx.stroke(); }
  }
  ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  for (const n of MAP.nodes) {
    const fs = n.type === 'name' ? 11 : n.type === 'canto' && n.r < 20 ? 10 : 14;
    if (fs * k < 6 && n !== hv) continue;                       // too small to read at this zoom
    ctx.font = `${n.type === 'name' ? 500 : 600} ${fs}px ${MAP_FONT[S.lang]}`;
    ctx.fillStyle = n.type === 'name' ? c.soft : c.ink;
    ctx.fillText(n.label, n.x, n.y + n.r + 3);
  }
  mapMini();
}
function mapMini() {
  const mm = $('minimap-canvas'); if (!mm || !mm.getContext || !MAP.bounds) return;
  const ctx = mm.getContext('2d'), c = mapColors(), [x0, y0, x1, y1] = MAP.bounds;
  const s = Math.min(mm.width / (x1 - x0), mm.height / (y1 - y0)), ox = (mm.width - (x1 - x0) * s) / 2, oy = (mm.height - (y1 - y0) * s) / 2;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = c.paper; ctx.fillRect(0, 0, mm.width, mm.height);
  for (const n of MAP.nodes) { ctx.fillStyle = n.type === 'kanda' ? c.rust : n.type === 'canto' ? c.gold : c.name; ctx.fillRect(ox + (n.x - x0) * s - 1, oy + (n.y - y0) * s - 1, 2, 2); }
  const cv = MAP.cv, vx = (-MAP.tx / MAP.k - x0) * s + ox, vy = (-MAP.ty / MAP.k - y0) * s + oy;
  ctx.strokeStyle = c.ink; ctx.lineWidth = 1; ctx.strokeRect(vx, vy, (cv.clientWidth / MAP.k) * s, (cv.clientHeight / MAP.k) * s);
  MAP.mini = { s, ox, oy, x0, y0 };
}
function mapHit(px, py) {
  const x = (px - MAP.tx) / MAP.k, y = (py - MAP.ty) / MAP.k;
  let best = null, bd = Infinity;
  for (const n of MAP.nodes) { const d = Math.hypot(n.x - x, n.y - y); if (d < n.r + 6 / MAP.k && d < bd) { best = n; bd = d; } }
  return best;
}
function mapZoom(f, px, py) {
  const k2 = Math.max(0.15, Math.min(8, MAP.k * f)); f = k2 / MAP.k;
  MAP.tx = px - (px - MAP.tx) * f; MAP.ty = py - (py - MAP.ty) * f; MAP.k = k2; mapDraw();
}
function initMapCanvas() {
  const cv = $('map-canvas');
  MAP.cv = null;
  if (!cv || !cv.getContext) return;                            // no canvas (e.g. the test harness)
  MAP.cv = cv; mapFit(); mapDraw();
  const tip = $('map-tooltip'), pts = new Map();
  let drag = null, moved = 0, pinch = 0;
  const local = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, local(e)); drag = local(e); moved = 0; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
  cv.addEventListener('pointermove', (e) => {
    const p = local(e);
    if (pts.has(e.pointerId)) {
      pts.set(e.pointerId, p);
      if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) mapZoom(d / pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pinch = d; moved += 10; return; }
      if (drag) { MAP.tx += p[0] - drag[0]; MAP.ty += p[1] - drag[1]; moved += Math.abs(p[0] - drag[0]) + Math.abs(p[1] - drag[1]); drag = p; mapDraw(); }
      return;
    }
    const n = mapHit(p[0], p[1]);
    if (n !== MAP.hover) { MAP.hover = n; mapDraw(); }
    cv.style.cursor = n ? 'pointer' : 'grab';
    if (n) { tip.textContent = n.tip; tip.style.left = Math.min(p[0] + 14, cv.clientWidth - 210) + 'px'; tip.style.top = (p[1] + 14) + 'px'; tip.classList.add('visible'); } else tip.classList.remove('visible');
  });
  const up = (e) => {
    const p = local(e); pts.delete(e.pointerId); if (pts.size < 2) pinch = 0;
    if (moved < 6 && pts.size === 0) {
      const n = mapHit(p[0], p[1]);
      if (n && n.read && e.pointerType !== 'mouse' && MAP.armed !== n) {           // touch: first tap shows what it is
        MAP.armed = n; MAP.hover = n; tip.textContent = n.tip; tip.style.left = Math.min(p[0] + 14, cv.clientWidth - 210) + 'px'; tip.style.top = (p[1] + 14) + 'px'; tip.classList.add('visible'); mapDraw();
      } else if (n) go(n.go);
    }
    drag = null;
  };
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', (e) => { pts.delete(e.pointerId); drag = null; pinch = 0; });
  cv.addEventListener('pointerleave', () => { if (MAP.hover) { MAP.hover = null; mapDraw(); } tip.classList.remove('visible'); });
  cv.addEventListener('wheel', (e) => { e.preventDefault(); const p = local(e); mapZoom(Math.exp(-e.deltaY * 0.0015), p[0], p[1]); }, { passive: false });
  $('map-zoom-in').onclick = () => mapZoom(1.3, cv.clientWidth / 2, cv.clientHeight / 2);
  $('map-zoom-out').onclick = () => mapZoom(1 / 1.3, cv.clientWidth / 2, cv.clientHeight / 2);
  $('map-zoom-reset').onclick = () => { mapFit(); mapDraw(); };
  const mm = $('minimap-canvas');
  if (mm) mm.onclick = (e) => {
    if (!MAP.mini) return;
    const r = mm.getBoundingClientRect(), m = MAP.mini;
    const x = (e.clientX - r.left - m.ox) / m.s + m.x0, y = (e.clientY - r.top - m.oy) / m.s + m.y0;
    MAP.tx = cv.clientWidth / 2 - x * MAP.k; MAP.ty = cv.clientHeight / 2 - y * MAP.k; mapDraw();
  };
}
window.addEventListener('resize', () => { if (S.view === 'map' && MAP.cv) mapDraw(); });
window.MAP = MAP;

/* ---------- wiring ---------- */
$('lang-tabs').addEventListener('click', (ev) => { const b = ev.target.closest('button[data-lang]'); if (b) setLang(b.dataset.lang); });
$('view-tabs').addEventListener('click', (ev) => {
  const b = ev.target.closest('button[data-view]'); if (!b) return;
  const v = b.dataset.view;
  go(v === 'kandas' ? (S.kanda ? `#/${S.kanda}${S.canto ? '/' + S.canto : ''}` : '#/') : v === 'browse' ? '#/names' : v === 'focus' ? (S.name ? '#/name/' + encodeURIComponent(S.name) : '#/name') : v === 'map' ? (S.mapKanda ? `#/map/${S.mapKanda}${S.mapCanto ? '/' + S.mapCanto : ''}` : '#/map') : '#/chat');
});
let qTimer = null;
$('q').addEventListener('input', (ev) => {
  clearTimeout(qTimer);
  qTimer = setTimeout(() => { S.q = ev.target.value; S.limit = 150; go(S.q.trim() ? '#/search/' + encodeURIComponent(S.q.trim()) : '#/'); }, 350);
});
window.addEventListener('hashchange', route);
setLang(S.lang);
route();
