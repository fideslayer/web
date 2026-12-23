// cspell:disable

export const RUN_VERDICT_TRANSLATIONS_HI = {
  "ui.runVerdict.verdictLabel": "निर्णय",
  "ui.runVerdict.subtitleRun": "रन {runId}",
  "ui.runVerdict.confidence": "भरोसा",
  "ui.runVerdict.pendingReviewBody":
    "रन पूरा हो गया है और समीक्षा के निर्णय की प्रतीक्षा कर रहा है।",
  "ui.runVerdict.noRunBody": "इस लिंक के लिए कोई रन नहीं है।",
  "ui.runVerdict.notRunYetBody": "रन तैयार है और अभी शुरू नहीं हुआ है।",
  "ui.runVerdict.gateLoadingBody":
    "इस कमिट के लिए रजिस्ट्री का निर्णय लोड हो रहा है।",
  "ui.runVerdict.gateErrorBody":
    "रजिस्ट्री का निर्णय लोड नहीं हो सका। पेज दोबारा लोड करें।",
  "ui.runVerdict.repositoryListFailed":
    "🙈 माफ़ करें, हम रिपॉज़िटरी सूची नहीं पढ़ सके: {cause} यह पेज अपने अनुरोधों में रिपॉज़िटरी id नहीं जोड़ सकता। फिर कोशिश करने के लिए पेज रीलोड करें।",
  "ui.runVerdict.repositoryNotLinked":
    "🧩 {repository} इस System से जुड़ी नहीं है, इसलिए यह पेज अपने अनुरोधों में रिपॉज़िटरी id नहीं जोड़ सकता। इसे System से जोड़ें, फिर पेज रीलोड करें।",
  "ui.runVerdict.startFailed":
    "🙈 माफ़ करें, हम पुष्टि नहीं कर सके कि रन शुरू हुए: {cause} फिर कोशिश करने के लिए बटन दबाएं।",
  "ui.runVerdict.runLoadFailed":
    "🙈 माफ़ करें, हम यह रन लोड नहीं कर सके: {cause} फिर कोशिश करने के लिए पेज रीलोड करें।",
  "ui.runVerdict.cause.network": "हम सर्वर तक नहीं पहुंच सके। अपना कनेक्शन जांचें।",
  "ui.runVerdict.cause.access":
    "हम इस वर्कस्पेस की रजिस्ट्री तक पहुंच नहीं पा सके ({reason})।",
  "ui.runVerdict.cause.server": "हमारे सर्वर में त्रुटि हुई।",
  "ui.runVerdict.cause.refused": "रजिस्ट्री ने अनुरोध अस्वीकार किया ({reason})।",
  "ui.runVerdict.cause.not_linked": "System इस रिपॉज़िटरी से जुड़ा नहीं है।",
  "ui.runVerdict.cause.other": "हमारी ओर से कुछ गड़बड़ हुई ({reason})।",
  "ui.runVerdict.traceCode": "ट्रेस कोड: {code}",
  "ui.runVerdict.progressLabel": "रन की प्रगति",
  "ui.runVerdict.phaseComplete": "पूर्ण",
  "ui.runVerdict.liveLogLabel": "लाइव लॉग",
  "ui.runVerdict.bugVideoCaption": "एजेंट द्वारा रिकॉर्ड किया गया बग वीडियो",
  "ui.runVerdict.openRun": "रन खोलें",
  "ui.runVerdict.seeRunReport": "रन रिपोर्ट देखें",
  "ui.runVerdict.promptText":
    "FidesLayer रन {runId} खोलें और उसका निर्णय जांचें: {runUrl}",
  "ui.runVerdict.previewGoal":
    "आपका AI एजेंट रन {runId} खोलता है और उसका निर्णय बताता है।",
  "ui.runVerdict.previewPrompt": "प्रॉम्प्ट",
  "ui.runVerdict.previewHint": "कॉपी करने के लिए क्लिक करें",
  "ui.notApplicable.missing": "इस कमिट के लिए कोई लागू-नहीं रिकॉर्ड नहीं है।",
  "ui.notApplicable.openPullRequest": "पुल रिक्वेस्ट खोलें",
  "ui.notApplicable.promptText":
    "Pull request {repository} #{pr} खोलें और लागू-नहीं कारण यहां देखें: {url}",
  "ui.notApplicable.reasonLabel": "कारण",
  "ui.notApplicable.showFull": "पूरा कारण दिखाएं",
  "ui.notApplicable.showLess": "कम दिखाएं",
  "ui.notApplicable.subtitle": "{repository} · PR #{pr} · head {sha}",
  "ui.notApplicable.verdictWord": "लागू नहीं",
  "ui.runVerdict.headSha": "head {sha}",
  "ui.runVerdict.flowsFailed": "फ़्लो विफल",
  "ui.runVerdict.stepsFailed": "स्टेप विफल",
  "ui.runVerdict.flowsFailedLine": "{total} में से {failed} फ़्लो विफल",
  "ui.runVerdict.checkRed": "check लाल",
  "ui.runVerdict.noRunPromptTarget": "{repository}#{pr}",
  "ui.runVerdict.noRunPromptTargetUnknown": "पुल रिक्वेस्ट",
  "ui.runVerdict.noRunPromptText":
    "FidesLayer के पास {target} के लिए कोई रन नहीं है। गेट इसे जाँच सके, इसलिए इस पुल रिक्वेस्ट के लिए System के flows चलाएँ: {flowsUrl}",
  "ui.runVerdict.noRunCopyTitle": "प्रॉम्प्ट कॉपी करें",
  "ui.runVerdict.noRunCopyBody":
    "इसे अपने AI एजेंट में चिपकाएँ। वह योजना लिखता है, flows चलाता है और परिणाम भेजता है।",
  "ui.runVerdict.noRunManualTitle": "मैन्युअली चलाएँ",
  "ui.runVerdict.noRunManualBody": "flows स्वयं जाँचें और सबूत अपलोड करें।",
  "ui.runVerdict.noRunSetupTitle": "FidesLayer सेटअप",
  "ui.runVerdict.noRunSetupBody":
    "MCP सर्वर और GitHub App कनेक्ट करें ताकि हर push पर रन शुरू हों।",
};
