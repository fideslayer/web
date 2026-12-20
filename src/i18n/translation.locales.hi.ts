import { PLUGIN_TRANSLATIONS_LOCALES } from "../app/dynamic-dashboard/plugins/plugin-translations.locales";
import { AUTH_CALLBACK_TRANSLATIONS_LOCALES } from "../auth/callback/auth-callback.translation.locales";
import { ADDITIONAL_TRANSLATIONS_LOCALES } from "./additional.translation.locales";
import { WORKFLOW_TRANSLATIONS_LOCALES } from "./workflow.translation.locales";
import { SETUP_DESCRIPTION_TRANSLATIONS_LOCALES } from "./setup-description.translation.locales";
import { ONBOARDING_TRANSLATIONS_LOCALES } from "./onboarding.translation.locales";
import { WORKSPACE_REPORT_TRANSLATIONS_LOCALES } from "./workspace-report/workspace-report.translation.locales";
import { AGENT_TRANSLATIONS_LOCALES } from "./agent.translation.locales";

export const TRANSLATIONS_LOCALES_HI = {
  ...PLUGIN_TRANSLATIONS_LOCALES.hi,
  ...AUTH_CALLBACK_TRANSLATIONS_LOCALES.hi,
  ...ADDITIONAL_TRANSLATIONS_LOCALES.hi,
  ...WORKFLOW_TRANSLATIONS_LOCALES.hi,
  ...SETUP_DESCRIPTION_TRANSLATIONS_LOCALES.hi,
  ...ONBOARDING_TRANSLATIONS_LOCALES.hi,
  ...WORKSPACE_REPORT_TRANSLATIONS_LOCALES.hi,
  ...AGENT_TRANSLATIONS_LOCALES.hi,
  "app.auth.checkingSession.detail":
    "FidesLayer तक सुरक्षित पहुंच तैयार की जा रही है।",
  "app.auth.checkingSession.title": "आपके सत्र की जाँच हो रही है",
  "app.auth.config.detail":
    "संरक्षित उत्पाद यूआई परोसने से पहले {missing} सेट करें।",
  "app.auth.config.missingSettings": "छूटी हुई सेटिंग्स",
  "app.auth.config.missingStatus": "गायब",
  "app.auth.config.section": "कॉन्फ़िगरेशन",
  "app.auth.config.title": "Auth0 कॉन्फ़िगरेशन आवश्यक है",
  "app.auth.error.title": "प्रमाणीकरण विफल होना",
  "app.auth.passwordless.codeHint":
    "इसे आने में कुछ सेकंड लग सकते हैं. अपना स्पैम फ़ोल्डर भी जांचें.",
  "app.auth.passwordless.codeSentTo": "कोड भेजा गया",
  "app.auth.passwordless.codeLabel": "सत्यापन कोड",
  "app.auth.passwordless.differentEmail": "किसी भिन्न ईमेल का उपयोग करें",
  "app.auth.passwordless.emailHint":
    "अपने FidesLayer खाते से जुड़े ईमेल का उपयोग करें।",
  "app.auth.passwordless.emailLabel": "मेल पता",
  "app.auth.passwordless.progress": "साइन-इन प्रगति पर है",
  "app.auth.passwordless.resend": "पुन: कोड भेजे",
  "app.auth.passwordless.sendCode": "सत्यापन कोड भेजें",
  "app.auth.passwordless.verify": "सत्यापित करें",
  "app.auth.passwordless.verifyAndContinue": "सत्यापित करें और जारी रखें",
  "app.auth.passwordless.verifyDetail":
    "जारी रखने के लिए हमारे द्वारा भेजा गया छह अंकों का कोड दर्ज करें।",
  "app.auth.passwordless.verifyTitle": "अपने ईमेल की जाँच करें",
  "app.auth.signIn.oidcAction": "अपने आइडेंटिटी प्रदाता से साइन इन करें",
  "app.auth.signIn.action": "Auth0 के साथ जारी रखें",
  "app.auth.signIn.detail":
    "संरक्षित प्रवाह, रन, साक्ष्य और कार्यक्षेत्र सेटिंग्स तक पहुंचने के लिए अपने Auth0 खाते का उपयोग करें।",
  "app.auth.signIn.title": "फ़ाइड्सलेयर में साइन इन करें",
  "app.auth.signedIn": "साइन इन किया गया",
  "app.auth.signOut": "साइन आउट",
  "app.auth.surface": "सुरक्षित पहुंच",
  "app.layout.activeSystem": "सक्रिय प्रणाली",
  "app.layout.confidenceSpeedometer": "आत्मविश्वास स्पीडोमीटर",
  "app.layout.newFlow": "+ नया प्रवाह",
  "app.layout.create": "बनाएं",
  "app.layout.createMenuAria": "मेनू बनाएं",
  "app.layout.createIn": "{name} में बनाएं",
  "app.layout.accountSettings": "खाता सेटिंग्स",
  "app.layout.createSystem": "सिस्टम बनाएं",
  "app.layout.createFlow": "प्रवाह बनाएँ",
  "app.layout.createReport": "रिपोर्ट बनाएं",
  "app.layout.createRun": "रन बनाएं",
  "app.layout.workspaceTransfer": "कार्यस्थल स्थानांतरण",
  "app.layout.exportWorkspace": "कार्यक्षेत्र निर्यात करें",
  "app.layout.importWorkspace": "कार्यक्षेत्र आयात करें",
  "app.layout.importingWorkspace": "कार्यस्थान आयात किया जा रहा है...",
  "app.layout.profile": "प्रोफ़ाइल",
  "app.layout.profileAria": "प्रोफ़ाइल मेनू खोलें",
  "app.layout.selectSystem": "एक सिस्टम चुनें",
  "app.layout.systemFlows": "सिस्टम प्रवाह",
  "app.layout.systemRequired":
    "फ़्लो बनाने या रन की समीक्षा करने से पहले कार्यस्थान होम पर एक सिस्टम का चयन करें।",
  "app.layout.systemRuns": "सिस्टम चलता है",
  "app.layout.systems": "प्रणाली",
  "app.layout.tag": "कार्यक्षेत्र → सिस्टम → प्रवाह + वातावरण → रन",
  "app.layout.validationReview": "सत्यापन समीक्षा",
  "app.layout.workspace": "कार्यस्थान",
  "app.layout.workspaceSettings": "कार्यस्थल सेटिंग्स",
  "app.settings.language.description":
    "इस ब्राउज़र में उपयोग की जाने वाली इंटरफ़ेस भाषा चुनें।",
  "app.settings.language.title": "भाषा",
  "app.settings.language.english": "अंग्रेज़ी",
  "app.settings.language.hebrew": "यहूदी",
  "app.settings.language.hindi": "हिन्दी",
  "app.settings.language.spanish": "स्पैनिश",
  "app.settings.language.groupAria": "इंटरफ़ेस भाषा चुनें",
  "app.settings.language.switcherAria": "इंटरफ़ेस भाषा",
  "app.settings.user.description":
    "केवल अपने खाते के लिए डिवाइस-विशिष्ट समीक्षा प्राथमिकताओं को नियंत्रित करें।",
  "app.settings.user.eyebrow": "उपयोगकर्ता सेटिंग्स",
  "app.settings.user.title": "व्यक्तिगत प्राथमिकताएँ",
  "app.settings.user.appearance.description":
    "इस डिवाइस पर FidesLayer में उपयोग की जाने वाली रंग थीम चुनें।",
  "app.settings.user.appearance.title": "उपस्थिति",
  "app.settings.user.debugging.description":
    "रनटाइम आंतरिक के लिए केवल डेवलपर दृश्यता।",
  "app.settings.user.debugging.title": "डिबगिंग",
  "app.settings.userSettings": "उपयोगकर्ता सेटिंग्स",
  "app.settings.account.deleteTitle": "खाता हटा दो",
  "app.settings.account.deleteDescription":
    "अपने FidesLayer डेटा और Auth0 खाते को स्थायी रूप से हटा दें। इसे असंपादित नहीं किया जा सकता है।",
  "app.settings.account.deleteAction": "मेरा एकाउंट हटा दो",
  "app.settings.account.deleteConfirmTitle":
    "क्या आप इस खाते को हटाने के लिए सुनिश्चित हैं?",
  "app.settings.account.deleteConfirmDescription":
    "सभी खाता पहुंच और सहेजे गए कार्यस्थान डेटा को स्थायी रूप से हटा दिया जाएगा।",
  "app.settings.account.confirmDelete": "खाता स्थायी रूप से हटाएँ",
  "app.settings.account.cancel": "रद्द करना",
  "app.settings.account.deleting": "खाता हटाया जा रहा है...",
  "app.settings.account.deleteError":
    "हम आपका खाता नहीं हटा सके. कृपया पुन: प्रयास करें।",
  "app.theme.dark": "अँधेरा",
  "app.theme.groupAria": "रंग थीम चुनें",
  "app.theme.label": "विषय",
  "app.theme.light": "रोशनी",
  "app.theme.switcherAria": "थीम मोड",
};
