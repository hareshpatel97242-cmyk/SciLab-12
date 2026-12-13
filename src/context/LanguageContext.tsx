/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { PracticalInfo } from '../types';

import { PHYSICS_A_TRANSLATIONS } from '../data/practicalsTranslationsPhysicsA';
import { PHYSICS_B_TRANSLATIONS } from '../data/practicalsTranslationsPhysicsB';
import { CHEMISTRY_TRANSLATIONS } from '../data/practicalsTranslationsChemistry';

export type AppLanguage = 'gu' | 'en' | 'hi';

const LANGUAGE_STORAGE_KEY = 'scilab12_app_language';

const TRANSLATIONS = {
  gu: {
    langName: 'ગુજરાતી',
    langNative: 'ગુજરાતી',
    langShort: 'ગુજ',
    speechLocale: 'gu-IN',
    // Header & Nav
    appSubtitle: 'આભાસી પ્રેક્ટિકલ લેબ આસિસ્ટન્ટ (ગુજરાતી માધ્યમ)',
    boardClassBadge: 'ધોરણ-૧૨ સાયન્સ',
    creatorPrefix: '✨ નિર્માતા: પટેલ જીગર (Patel Jigar)',
    creatorFooter: '✨ બનાવનાર: પટેલ જીગર (Patel Jigar • ધોરણ-૧૨ સાયન્સ વિદ્યાર્થી)',
    navAiMode: '✨ AI વોઇસ',
    navAssistant: 'લેબ આસિસ્ટન્ટ',
    navExtraLab: '⭐ એક્સ્ટ્રા પ્રયોગો',
    navPhysics: 'ભૌતિકવિજ્ઞાન',
    navChemistry: 'રસાયણવિજ્ઞાન',
    navJournal: 'નોંધપોથી',
    streakUnit: 'દિવસ',
    searchBtn: 'પ્રયોગ શોધો',
    masterLabBtn: 'માસ્ટર લેબ (Adv. Physics)',
    masterLabMobile: 'ફિઝિક્સ માસ્ટર લેબ ખોલો (Class 12 Advanced Lab)',
    offlineHtmlBtn: 'ઓફલાઇન',
    partnerAppBtn: 'પાર્ટનર એપ',
    partnerAppMobile: '🔗 પાર્ટનર સ્ટડી AI એપ ખોલો (Connected App)',
    hackathonKitBtn: 'હેકાથોન કિટ',
    hackathonKitMobile: '🏆 હેકાથોન કિટ (PPT, વિડીયો ડેમો & સોલો ગાઇડ)',
    aiCodeBtn: 'AI API કોડ',
    aiCodeMobile: 'AI API નો તમામ કોડ & PDF ડાઉનલોડ',
    liveLabSelect: 'લાઈવ લેબ પસંદ કરો:',
    languageSwitchBtn: 'ભાષા',
    // App & Footer
    floatingAiBtn: '✨ AI પ્રશ્ન પૂછો / બોલો',
    mobileAi: 'AI મોડ',
    mobileAssistant: 'આસિસ્ટન્ટ',
    mobileExtra: 'એક્સ્ટ્રા',
    mobilePhysics: 'ભૌતિક',
    mobileChemistry: 'રસાયણ',
    mobileJournal: 'જર્નલ',
    mobileSearch: 'શોધો',
    footerDesc: '— ધોરણ ૧૨ સાયન્સ વર્ચ્યુઅલ પ્રેક્ટિકલ લેબ સિમ્યુલેટર',
    footerResponsive: '૧૦૦% મોબાઇલ રિસ્પોન્સિવ',
    footerMedium: 'સંપૂર્ણ ગુજરાતી માધ્યમ',
    offlineBanner: 'ઓફલાઇન મોડ — કેશ કરેલા પ્રયોગો ચાલુ છે',
    pwaInstallShort: 'એપ ઇન્સ્ટોલ',
    pwaInstallFull: '📲 એપ ઇન્સ્ટોલ કરો (PWA App)',
    // VirtualLabAssistant
    vlaBannerTitle: 'આભાસી પ્રેક્ટિકલ લેબ આસિસ્ટન્ટ (SciLab 12)',
    vlaBannerCount: '૨૫ પ્રયોગો ઉપલબ્ધ',
    vlaBannerDesc: 'ધોરણ-૧૨ ભૌતિકવિજ્ઞાન (વિભાગ-અ અને વિભાગ-બ) તથા રસાયણવિજ્ઞાનના તમામ પ્રેક્ટિકલ્સનું સંપૂર્ણ જ્ઞાન, સૂત્રો અને લાઈવ સિમ્યુલેશન',
    subTabLiveLab: '🔬 લાઈવ લેબ (Live Lab)',
    subTabGuide: 'સ્ટેપ-બાય-સ્ટેપ (8 Steps)',
    subTabTable: 'અવલોકન કોઠો (Readings)',
    subTabCalc: 'લાઈવ કેલ્ક્યુલેટર',
    subTabViva: 'વાઇવા પ્રશ્નોત્તરી (Viva)',
    subTabQuiz: 'પ્રેક્ટિસ ક્વિઝ (Quiz)',
    subTabColor: 'રંગ કસોટીઓ',
    subTabChat: 'AI ચર્ચા',
    filterLabel: 'વિભાગ ફિલ્ટર:',
    filterAll: 'બધા પ્રયોગો',
    filterSecA: 'ફિઝિક્સ વિભાગ-અ (Section-A)',
    filterSecB: 'ફિઝિક્સ વિભાગ-બ (Section-B)',
    filterChem: 'રસાયણવિજ્ઞાન (Chemistry)',
    quickSearchPlaceholder: 'ઝડપી શોધ (દા.ત. મીટર બ્રિજ)...',
    searchMenuBtn: 'સર્ચ મેનૂ',
    guideBookmarkSaved: 'સેવ થયેલ',
    guideBookmarkSave: 'સેવ કરો',
    guideQuizBtn: 'પ્રેક્ટિસ ક્વિઝ',
    guideCalcBtn: 'કેલ્ક્યુલેટર',
    guideListenBtn: 'સાંભળો',
    guideStopListenBtn: 'વાચન રોકો',
    guideCopyBtn: 'કોપી',
    guideCopiedBtn: 'કોપી થઈ!',
    step12Title: 'પ્રયોગનું નામ અને હેતુ (Aim):',
    step3Title: 'જરૂરી સાધનો અને રસાયણો (Apparatus & Chemicals):',
    apparatusHeading: 'સાધનો (Apparatus):',
    chemicalsHeading: 'રસાયણો (Chemicals):',
    step4Title: 'સિદ્ધાંત અને સૂત્રો (Theory & Formulas):',
    step5Title: 'સ્ટેપ-બાય-સ્ટેપ પ્રાયોગિક પદ્ધતિ (Step-by-step Procedure):',
    step67Title: 'અવલોકન કોઠો અને ગણતરી (Calculations):',
    step67CalcFallback: 'આ પ્રયોગ માટે લાઈવ રીડિંગ્સ દાખલ કરી આપમેળે ચોક્કસ પરિણામ મેળવવા માટે કેલ્ક્યુલેટર ખોલો:',
    viewObsTableBtn: 'અવલોકન કોઠો જુઓ',
    liveCalcBtn: 'લાઈવ કેલ્ક્યુલેટર',
    step8Title: 'સાવચેતીઓ (Precautions):',
    translateExplainBtn: '',
    obsTableTitle: 'પ્રાયોગિક અવલોકન કોઠો અને નમૂના રીડિંગ્સ (Observation Table)',
    obsTableSub: 'પ્રમાણભૂત જર્નલ ફોર્મેટ',
    obsResultHeading: 'પરિણામ અને સરેરાશ ગણતરી (Result):',
    calcMainTitle: 'ઇન્ટરેક્ટિવ પ્રાયોગિક રીડિંગ કેલ્ક્યુલેટર (Live Lab Calculator)',
    calcMainSub: 'તમારા સાધનોના રીડિંગ્સ દાખલ કરો અને આપમેળે ચોક્કસ ગણતરી અને પરિણામ મેળવો',
    vlaChatTitle: 'AI પ્રેક્ટિકલ લેબ ગુરુ',
    vlaChatStatus: 'તરત જવાબ મોડ સક્રિય',
    vlaChatSub: 'ધોરણ-૧૨ ભૌતિક & રસાયણ વિજ્ઞાન ઇન્સ્ટન્ટ આસિસ્ટન્ટ',
    vlaSpeedTurbo: 'સુપર ફાસ્ટ (ઇન્સ્ટન્ટ)',
    vlaSpeedDetailed: 'વિગતવાર',
    vlaChatClear: 'સાફ કરો',
    vlaChatQuickLabel: 'તરત પ્રશ્ન પૂછવા ક્લિક કરો:',
    vlaChatPlaceholder: 'તરત પ્રશ્ન પૂછો અથવા બોલવા માટે માઇક દબાવો...',
    vlaChatListening: 'હું સાંભળી રહ્યો છું, પ્રશ્ન બોલો...',
    vlaChatAskBtn: 'પૂછો',
    vlaWelcome:
      'નમસ્તે વિદ્યાર્થી મિત્ર! હું તમારો ધોરણ-૧૨ સાયન્સ (Physics & Chemistry) નો આભાસી પ્રેક્ટિકલ લેબ આસિસ્ટન્ટ છું.\n\nભૌતિકવિજ્ઞાન વિભાગ-અ (Section-A) અને વિભાગ-બ (Section-B) ના તમામ પ્રયોગો તથા રસાયણવિજ્ઞાનના પ્રેક્ટિકલ્સનું સંપૂર્ણ જ્ઞાન અહીં ઉપલબ્ધ છે.\n\nતમે કોઈપણ પ્રયોગ પસંદ કરી શકો છો, તેના ૮ તબક્કાવાર સ્ટેપ્સ, નમૂના અવલોકન કોઠો, મૌખિક પ્રશ્નોત્તરી (Viva), લાઈવ કેલ્ક્યુલેટર અને રંગ પરિવર્તન કસોટીઓ જોઈ શકો છો!',
    // AiTutorMode
    aiGuruBadge: 'લાઈવ AI ગુરુ',
    aiCandidateLabel: 'ઉમેદવાર:',
    aiVoiceOn: 'અવાજ: ચાલુ',
    aiVoiceOff: 'અવાજ: બંધ',
    aiListeningText: '🎙️ હું સાંભળી રહ્યો છું, તમારો પ્રશ્ન બોલો...',
    aiSpeakingText: '✨ AI ગુરુ અવાજમાં જવાબ આપી રહ્યા છે...',
    aiOnlineText: '✨ હું લાઈવ છું! પ્રશ્ન બોલો, ટાઈપ કરો અથવા ચોપડીનો ફોટો પાડો.',
    aiActiveChapterLabel: 'સક્રિય પ્રકરણ:',
    aiPhotoAskBtn: '📷 ચોપડીનો ફોટો પાડીને પૂછો',
    aiQuickAskLabel: 'ઝડપી પૂછો:',
    aiYourQuestion: 'તમારો પ્રશ્ન',
    aiVoiceTag: '🎙️ વોઇસ',
    aiPhotoTag: '📷 ફોટો',
    aiThinkingText: 'AI ગુરુ ફોટો/પ્રશ્ન તપાસીને જવાબ તૈયાર કરી રહ્યા છે...',
    aiListenAloudBtn: '🔊 આ અવાજમાં સાંભળો',
    aiStopAudioBtn: 'રોકો',
    aiSpeakBtn: 'બોલીને પૂછો',
    aiStopSpeakBtn: 'બોલવાનું રોકો',
    aiPhotoBtnShort: 'ફોટો',
    aiGalleryBtnShort: 'ગેલેરી',
    aiInputPlaceholder: 'અહીં તમારો પ્રશ્ન લખો...',
    aiInputPhotoPlaceholder: 'ફોટા સાથે પ્રશ્ન લખો...',
    aiSendBtn: 'મોકલો',
    aiWelcomeText:
      'નમસ્તે બેટા. ચોક્કસ, આપણે અભ્યાસ શરૂ કરીએ. તમારો પ્રશ્ન પૂછો, હું તમને સમજાવવા માટે તૈયાર છું. જો કોઈ ચોપડી કે દાખલામાં ડાઉટ હોય, તો નીચે કેમેરા કે ગેલેરી બટન દબાવીને તેનો ફોટો પણ પાડી શકો છો!',
    // UniversalLiveLab
    ullSimBadge: 'લાઈવ લેબ સિમ્યુલેટર',
    ullGuideBtn: '૮-સ્ટેપ માર્ગદર્શિકા',
    ullQuizBtn: 'પ્રેક્ટિસ ક્વિઝ',
    ullPowerOn: 'પાવર ON',
    ullPowerOff: 'પાવર OFF',
    ullTabSim: 'ઇન્ટરેક્ટિવ સાધનો અને પ્રયોગ',
    ullTabReadings: 'નોંધેલા અવલોકનો',
    ullTabViva: 'વાઇવા પ્રશ્નો',
    // Quiz
    quizBadge: 'પ્રેક્ટિસ ક્વિઝ',
    quizSub: 'પ્રયોગના સિદ્ધાંત, સાધનો, સૂત્રો, આલેખ અને સાવચેતીઓ આધારિત વૈચારિક MCQs',
    quizStudyMode: 'અભ્યાસ મોડ',
    quizExamMode: 'પરીક્ષા મોડ',
    quizNewAi: '✨ નવા AI પ્રશ્નો',
    quizGenerating: 'AI પ્રશ્નો બની રહ્યા છે...',
    quizQuestionLabel: 'પ્રશ્ન',
    quizReadBtn: 'વાંચો',
    quizStopReadBtn: 'રોકો',
    quizPrevBtn: 'પાછળ',
    quizNextBtn: 'આગળ',
    quizSubmitBtn: 'પરિણામ સબમિટ કરો',
    quizViewResultBtn: 'પરિણામ જુઓ',
    quizRetakeBtn: 'ફરીથી ક્વિઝ આપો',
    quizSaveScoreBtn: 'જર્નલમાં સ્કોર નોંધો',
    quizSavedScoreBtn: 'જર્નલમાં સ્કોર સાચવાયો!',
    quizExplanationHeading: 'વૈચારિક અને પ્રાયોગિક સમજૂતી (Scientific Explanation):',
    quizAskAiBtn: 'AI આસિસ્ટન્ટને પૂછો',
    // Search Modal
    searchTitle: 'પ્રયોગ શોધો (Search Science Practicals)',
    searchCountBadge: '૨૫+ પ્રયોગો',
    searchSub: 'નામ, સાધન, સિદ્ધાંત કે કીવર્ડ દ્વારા કોઈપણ પ્રયોગ તાત્કાલિક શોધો',
    searchPlaceholder: 'પ્રયોગનું નામ ટાઈપ કરો... (દા.ત. ઓહ્મનો નિયમ, પ્રિઝમ, ડાયોડ, ટાઇટ્રેશન, મીટર બ્રિજ...)',
    searchClose: 'બંધ કરો',
    // Journal & Extra Lab
    journalTitle: 'વિદ્યાર્થી પ્રોફાઇલ અને જર્નલ (Student Journal)',
    journalSub: 'ધોરણ-૧૨ સાયન્સ પ્રેક્ટિકલ રેકોર્ડ બુક',
    extraSuiteBadge: 'નવો એક્સ્ટ્રા મોડ (Extra Practicals Suite)',
    extraTitle: 'વધારાના આધુનિક પ્રાયોગિક વર્ચ્યુઅલ બેન્ચ (Class 12 Master Lab)',
    extraDesc: 'ચેપ્ટર ૧૧ (ફોટોઇલેક્ટ્રિક અસર), ચેપ્ટર ૧૨ (હાઇડ્રોજન સ્પેક્ટ્રમ & રૂધરફર્ડ), ચેપ્ટર ૧૩ (રેડિયોએક્ટિવ ક્ષય), અને ચેપ્ટર ૧૪ (p-n ડાયોડ, ઝેનર રેગ્યુલેટર, લોજિક ગેટ્સ) નું લાઈવ ઇન્ટરેક્ટિવ સિમ્યુલેશન.',
  },

  en: {
    langName: 'English',
    langNative: 'English',
    langShort: 'ENG',
    speechLocale: 'en-IN',
    // Header & Nav
    appSubtitle: 'Virtual Practical Lab Assistant (English Medium)',
    boardClassBadge: 'Class 12 Science',
    creatorPrefix: '✨ Creator: Patel Jigar',
    creatorFooter: '✨ Created by Patel Jigar (Class 12 Science Student)',
    navAiMode: '✨ AI Voice',
    navAssistant: 'Lab Assistant',
    navExtraLab: '⭐ Extra Labs',
    navPhysics: 'Physics Lab',
    navChemistry: 'Chemistry Lab',
    navJournal: 'Journal',
    streakUnit: 'Days',
    searchBtn: 'Search Practical',
    masterLabBtn: 'Master Lab (Adv. Physics)',
    masterLabMobile: 'Open Physics Master Lab (Class 12 Advanced Lab)',
    offlineHtmlBtn: 'Offline',
    partnerAppBtn: 'Partner App',
    partnerAppMobile: '🔗 Open Partner Study AI App (Connected App)',
    hackathonKitBtn: 'Hackathon Kit',
    hackathonKitMobile: '🏆 Hackathon Kit (PPT, Video Demo & Solo Guide)',
    aiCodeBtn: 'AI API Code',
    aiCodeMobile: 'Download Complete AI Backend Code & PDF',
    liveLabSelect: 'Select Live Lab:',
    languageSwitchBtn: 'Language',
    // App & Footer
    floatingAiBtn: '✨ Ask AI / Speak',
    mobileAi: 'AI Mode',
    mobileAssistant: 'Assistant',
    mobileExtra: 'Extra',
    mobilePhysics: 'Physics',
    mobileChemistry: 'Chem',
    mobileJournal: 'Journal',
    mobileSearch: 'Search',
    footerDesc: '— Class 12 Science Virtual Practical Lab Simulator',
    footerResponsive: '100% Mobile & Smartboard Ready',
    footerMedium: 'Full English Medium',
    offlineBanner: 'Offline Mode — Cached simulations are active',
    pwaInstallShort: 'Install App',
    pwaInstallFull: '📲 Install App (PWA App)',
    // VirtualLabAssistant
    vlaBannerTitle: 'Virtual Practical Lab Assistant (SciLab 12)',
    vlaBannerCount: '29 Practicals Ready',
    vlaBannerDesc: 'Complete Class 12 Physics (Section A & B) and Chemistry practical guides, observation tables, live calculators, viva Q&A, and interactive simulations.',
    subTabLiveLab: '🔬 Live Lab',
    subTabGuide: '8-Step Guide',
    subTabTable: 'Observation Table',
    subTabCalc: 'Live Calculator',
    subTabViva: 'Viva Questions',
    subTabQuiz: 'Practice Quiz',
    subTabColor: 'Color Lab',
    subTabChat: 'AI Chat',
    filterLabel: 'Section Filter:',
    filterAll: 'All Practicals',
    filterSecA: 'Physics Section-A',
    filterSecB: 'Physics Section-B',
    filterChem: 'Chemistry',
    quickSearchPlaceholder: 'Quick search (e.g. Meter Bridge)...',
    searchMenuBtn: 'Search Menu',
    guideBookmarkSaved: 'Saved',
    guideBookmarkSave: 'Save',
    guideQuizBtn: 'Practice Quiz',
    guideCalcBtn: 'Calculator',
    guideListenBtn: 'Listen',
    guideStopListenBtn: 'Stop',
    guideCopyBtn: 'Copy',
    guideCopiedBtn: 'Copied!',
    step12Title: 'Experiment Title & Aim:',
    step3Title: 'Apparatus & Chemicals Required:',
    apparatusHeading: 'Apparatus:',
    chemicalsHeading: 'Chemicals:',
    step4Title: 'Theory & Formulas:',
    step5Title: 'Step-by-Step Procedure:',
    step67Title: 'Observation Table & Calculations:',
    step67CalcFallback: 'Enter your instrument readings in the Live Calculator to get automatic results with units:',
    viewObsTableBtn: 'View Observation Table',
    liveCalcBtn: 'Live Calculator',
    step8Title: 'Precautions:',
    translateExplainBtn: '✨ Ask Live AI Guru to Explain Formula & Viva',
    obsTableTitle: 'Practical Observation Table & Sample Readings',
    obsTableSub: 'Standard Lab Journal Format',
    obsResultHeading: 'Result & Mean Calculation:',
    calcMainTitle: 'Interactive Practical Readings Calculator (Live Lab Calculator)',
    calcMainSub: 'Enter your apparatus readings and get instant step-by-step calculations & results',
    vlaChatTitle: 'AI Practical Lab Guru',
    vlaChatStatus: 'Instant Answer Mode Active',
    vlaChatSub: 'Class 12 Physics & Chemistry Live AI Assistant',
    vlaSpeedTurbo: 'Super Fast (Instant)',
    vlaSpeedDetailed: 'Detailed',
    vlaChatClear: 'Clear',
    vlaChatQuickLabel: 'Click for instant questions:',
    vlaChatPlaceholder: 'Type your question or press mic to speak...',
    vlaChatListening: 'Listening... please speak your question...',
    vlaChatAskBtn: 'Ask',
    vlaWelcome:
      'Hello Student! Welcome to SciLab 12 — your Class 12 Science (Physics & Chemistry) Virtual Practical Lab Assistant.\n\nAll 29 Physics and Chemistry practicals feature full English 8-step guides, formulas, sample observation tables, live calculators, viva Q&A, color tests, and interactive simulators.\n\nSelect any practical above or ask Live AI Guru anything in English!',
    // AiTutorMode
    aiGuruBadge: 'Live AI Guru',
    aiCandidateLabel: 'Creator:',
    aiVoiceOn: 'Voice: ON',
    aiVoiceOff: 'Voice: OFF',
    aiListeningText: '🎙️ Listening... please speak your science question...',
    aiSpeakingText: '✨ AI Guru is speaking the answer aloud...',
    aiOnlineText: '✨ I am Live! Speak, type, or upload a textbook photo to solve doubts.',
    aiActiveChapterLabel: 'Active Chapter:',
    aiPhotoAskBtn: '📷 Snap Book Photo & Ask',
    aiQuickAskLabel: 'Quick Ask:',
    aiYourQuestion: 'Your Question',
    aiVoiceTag: '🎙️ Voice',
    aiPhotoTag: '📷 Photo',
    aiThinkingText: 'AI Guru is analyzing your question/photo...',
    aiListenAloudBtn: '🔊 Listen Aloud',
    aiStopAudioBtn: 'Stop',
    aiSpeakBtn: 'Speak Question',
    aiStopSpeakBtn: 'Stop Listening',
    aiPhotoBtnShort: 'Camera',
    aiGalleryBtnShort: 'Gallery',
    aiInputPlaceholder: 'Type your science question here...',
    aiInputPhotoPlaceholder: 'Add a question about this photo...',
    aiSendBtn: 'Send',
    aiWelcomeText:
      'Hello! Ready to start learning. Ask any Class 12 Physics or Chemistry question by voice or text, or snap a photo of your textbook numerical/diagram using the camera or gallery button below!',
    // UniversalLiveLab
    ullSimBadge: 'Live Lab Simulator',
    ullGuideBtn: '8-Step Guide',
    ullQuizBtn: 'Practice Quiz',
    ullPowerOn: 'Power ON',
    ullPowerOff: 'Power OFF',
    ullTabSim: 'Interactive Apparatus & Simulation',
    ullTabReadings: 'Recorded Readings',
    ullTabViva: 'Viva Questions',
    // Quiz
    quizBadge: 'Class 12 Practice Quiz',
    quizSub: 'Conceptual MCQs on experiment theory, apparatus, formulas, graphs & precautions',
    quizStudyMode: 'Study Mode',
    quizExamMode: 'Exam Mode',
    quizNewAi: '✨ New AI Questions',
    quizGenerating: 'Generating AI Questions...',
    quizQuestionLabel: 'Question',
    quizReadBtn: 'Read',
    quizStopReadBtn: 'Stop',
    quizPrevBtn: 'Previous',
    quizNextBtn: 'Next',
    quizSubmitBtn: 'Submit Quiz',
    quizViewResultBtn: 'View Result',
    quizRetakeBtn: 'Retake Quiz',
    quizSaveScoreBtn: 'Save Score to Journal',
    quizSavedScoreBtn: 'Score Saved to Journal!',
    quizExplanationHeading: 'Scientific Explanation:',
    quizAskAiBtn: 'Ask AI Assistant',
    // Search Modal
    searchTitle: 'Search Practicals & Syllabus Chapters',
    searchCountBadge: '29 Practicals',
    searchSub: 'Instantly find any practical by name, apparatus, theory, or keyword',
    searchPlaceholder: 'Type practical name... (e.g. Ohm’s Law, Prism, Diode, Titration, Meter Bridge...)',
    searchClose: 'Close',
    // Journal & Extra Lab
    journalTitle: 'Student Profile & Practical Journal',
    journalSub: 'Class 12 Science Practical Record Book',
    extraSuiteBadge: 'Extra Practicals Suite',
    extraTitle: 'Modern Physics Virtual Lab Bench (Class 12 Master Lab)',
    extraDesc: 'Interactive simulations for Chapter 11 (Photoelectric Effect), Chapter 12 (Atoms & Hydrogen Spectrum), Chapter 13 (Radioactive Decay), and Chapter 14 (Diode, Zener & Logic Gates).',
  },

  hi: {
    langName: 'हिन्दी',
    langNative: 'हिन्दी',
    langShort: 'हिन्दी',
    speechLocale: 'hi-IN',
    // Header & Nav
    appSubtitle: 'वर्चुअल प्रैक्टिकल लैब असिस्टेंट (हिन्दी माध्यम)',
    boardClassBadge: 'कक्षा 12 विज्ञान',
    creatorPrefix: '✨ निर्माता: पटेल जीगर (Patel Jigar)',
    creatorFooter: '✨ निर्माता: पटेल जीगर (Patel Jigar • कक्षा 12 विज्ञान छात्र)',
    navAiMode: '✨ AI वॉयस',
    navAssistant: 'लैब असिस्टेंट',
    navExtraLab: '⭐ एक्स्ट्रा प्रयोग',
    navPhysics: 'भौतिक विज्ञान',
    navChemistry: 'रसायन विज्ञान',
    navJournal: 'जर्नल',
    streakUnit: 'दिन',
    searchBtn: 'प्रयोग खोजें',
    masterLabBtn: 'मास्टर लैब (Adv. Physics)',
    masterLabMobile: 'फिजिक्स मास्टर लैब खोलें (Class 12 Advanced Lab)',
    offlineHtmlBtn: 'ऑफलाइन',
    partnerAppBtn: 'पार्टनर ऐप',
    partnerAppMobile: '🔗 पार्टनर स्टडी AI ऐप खोलें (Connected App)',
    hackathonKitBtn: 'हैकाथॉन किट',
    hackathonKitMobile: '🏆 हैकाथॉन किट (PPT, वीडियो डेमो और गाइड)',
    aiCodeBtn: 'AI API कोड',
    aiCodeMobile: 'AI API का पूरा कोड और PDF डाउनलोड करें',
    liveLabSelect: 'लाइव लैब चुनें:',
    languageSwitchBtn: 'भाषा',
    // App & Footer
    floatingAiBtn: '✨ AI प्रश्न पूछें / बोलें',
    mobileAi: 'AI मोड',
    mobileAssistant: 'असिस्टेंट',
    mobileExtra: 'एक्स्ट्रा',
    mobilePhysics: 'भौतिक',
    mobileChemistry: 'रसायन',
    mobileJournal: 'जर्नल',
    mobileSearch: 'खोजें',
    footerDesc: '— कक्षा 12 विज्ञान वर्चुअल प्रैक्टिकल लैब सिम्युलेटर',
    footerResponsive: '100% मोबाइल और स्मार्टबोर्ड तैयार',
    footerMedium: 'पूर्ण हिन्दी माध्यम',
    offlineBanner: 'ऑफलाइन मोड — सेव किए गए प्रयोग चालू हैं',
    pwaInstallShort: 'ऐप इंस्टॉल',
    pwaInstallFull: '📲 ऐप इंस्टॉल करें (PWA App)',
    // VirtualLabAssistant
    vlaBannerTitle: 'वर्चुअल प्रैक्टिकल लैब असिस्टेंट (SciLab 12)',
    vlaBannerCount: '29 प्रयोग उपलब्ध',
    vlaBannerDesc: 'कक्षा 12 भौतिक विज्ञान (भाग-अ व ब) तथा रसायन विज्ञान के सभी प्रयोगों की जानकारी, सूत्र, प्रेक्षण तालिका और लाइव सिम्युलेटर।',
    subTabLiveLab: '🔬 लाइव लैब (Live Lab)',
    subTabGuide: '8-स्टेप गाइड',
    subTabTable: 'प्रेक्षण तालिका (Table)',
    subTabCalc: 'लाइव कैलकुलेटर',
    subTabViva: 'वाइवा प्रश्न (Viva)',
    subTabQuiz: 'प्रैक्टिस क्विज़ (Quiz)',
    subTabColor: 'रंग परीक्षण',
    subTabChat: 'AI चैट',
    filterLabel: 'विभाग फ़िल्टर:',
    filterAll: 'सभी प्रयोग',
    filterSecA: 'भौतिक भाग-अ (Section-A)',
    filterSecB: 'भौतिक भाग-ब (Section-B)',
    filterChem: 'रसायन विज्ञान (Chemistry)',
    quickSearchPlaceholder: 'त्वरित खोज (जैसे मीटर ब्रिज)...',
    searchMenuBtn: 'खोज मेनू',
    guideBookmarkSaved: 'सेव किया गया',
    guideBookmarkSave: 'सेव करें',
    guideQuizBtn: 'प्रैक्टिस क्विज़',
    guideCalcBtn: 'कैलकुलेटर',
    guideListenBtn: 'सुनें',
    guideStopListenBtn: 'रोकें',
    guideCopyBtn: 'कॉपी',
    guideCopiedBtn: 'कॉपी हुआ!',
    step12Title: 'प्रयोग का नाम और उद्देश्य (Aim):',
    step3Title: 'आवश्यक उपकरण और रसायन (Apparatus & Chemicals):',
    apparatusHeading: 'उपकरण (Apparatus):',
    chemicalsHeading: 'रसायन (Chemicals):',
    step4Title: 'सिद्धांत और सूत्र (Theory & Formulas):',
    step5Title: 'प्रयोग की विधि (Step-by-step Procedure):',
    step67Title: 'प्रेक्षण तालिका और गणना (Calculations):',
    step67CalcFallback: 'इस प्रयोग की सटीक गणना के लिए लाइव कैलकुलेटर में अपने मान दर्ज करें:',
    viewObsTableBtn: 'प्रेक्षण तालिका देखें',
    liveCalcBtn: 'लाइव कैलकुलेटर',
    step8Title: 'सावधानियाँ (Precautions):',
    translateExplainBtn: '✨ पूरा प्रयोग, सूत्र और वाइवा हिन्दी में समझें (AI गुरु)',
    obsTableTitle: 'प्रायोगिक प्रेक्षण तालिका और नमूना रीडिंग (Observation Table)',
    obsTableSub: 'मानक बोर्ड जर्नल प्रारूप',
    obsResultHeading: 'परिणाम और औसत गणना (Result):',
    calcMainTitle: 'इंटरैक्टिव प्रयोग रीडिंग कैलकुलेटर (Live Lab Calculator)',
    calcMainSub: 'अपने उपकरण की रीडिंग डालें और तुरंत सटीक गणना और परिणाम प्राप्त करें',
    vlaChatTitle: 'AI प्रैक्टिकल लैब गुरु',
    vlaChatStatus: 'त्वरित उत्तर मोड सक्रिय',
    vlaChatSub: 'कक्षा 12 भौतिक व रसायन विज्ञान लाइव AI असिस्टेंट',
    vlaSpeedTurbo: 'सुपर फास्ट (तुरंत)',
    vlaSpeedDetailed: 'विस्तृत',
    vlaChatClear: 'साफ़ करें',
    vlaChatQuickLabel: 'तुरंत प्रश्न पूछने के लिए क्लिक करें:',
    vlaChatPlaceholder: 'अपना प्रश्न लिखें या बोलने के लिए माइक दबाएं...',
    vlaChatListening: 'मैं सुन रहा हूँ, अपना प्रश्न बोलें...',
    vlaChatAskBtn: 'पूछें',
    vlaWelcome:
      'नमस्ते विद्यार्थी! कक्षा 12 विज्ञान (Physics & Chemistry) के वर्चुअल प्रैक्टिकल लैब असिस्टेंट में आपका स्वागत है।\n\nयहाँ आप भौतिक विज्ञान और रसायन विज्ञान के सभी प्रयोगों के लाइव सिम्युलेटर, सूत्र, प्रेक्षण तालिका और वाइवा प्रश्न देख सकते हैं।\n\nकिसी भी प्रयोग को हिन्दी में विस्तार से समझने के लिए नीचे दिए गए "हिन्दी में समझें (AI गुरु)" बटन या AI चैट का उपयोग करें!',
    // AiTutorMode
    aiGuruBadge: 'लाइव AI गुरु',
    aiCandidateLabel: 'निर्माता:',
    aiVoiceOn: 'आवाज़: चालू',
    aiVoiceOff: 'आवाज़: बंद',
    aiListeningText: '🎙️ मैं सुन रहा हूँ, अपना प्रश्न बोलें...',
    aiSpeakingText: '✨ AI गुरु आवाज़ में उत्तर समझा रहे हैं...',
    aiOnlineText: '✨ मैं लाइव हूँ! बोलकर, लिखकर या किताब का फोटो खींचकर अपना डाउट पूछें।',
    aiActiveChapterLabel: 'सक्रिय अध्याय:',
    aiPhotoAskBtn: '📷 किताब का फोटो खींचकर पूछें',
    aiQuickAskLabel: 'त्वरित पूछें:',
    aiYourQuestion: 'आपका प्रश्न',
    aiVoiceTag: '🎙️ वॉइस',
    aiPhotoTag: '📷 फोटो',
    aiThinkingText: 'AI गुरु आपका प्रश्न/फोटो समझकर उत्तर तैयार कर रहे हैं...',
    aiListenAloudBtn: '🔊 आवाज़ में सुनें',
    aiStopAudioBtn: 'रोकें',
    aiSpeakBtn: 'बोलकर पूछें',
    aiStopSpeakBtn: 'बोलना रोकें',
    aiPhotoBtnShort: 'फोटो',
    aiGalleryBtnShort: 'गैलरी',
    aiInputPlaceholder: 'यहाँ अपना प्रश्न लिखें...',
    aiInputPhotoPlaceholder: 'फोटो के साथ प्रश्न लिखें...',
    aiSendBtn: 'भेजें',
    aiWelcomeText:
      'नमस्ते बेटा! आइए पढ़ाई शुरू करें। अपना कोई भी विज्ञान का प्रश्न बोलकर या लिखकर पूछें। यदि किसी किताब या सवाल में डाउट हो, तो नीचे कैमरा या गैलरी बटन से फोटो भी भेज सकते हैं!',
    // UniversalLiveLab
    ullSimBadge: 'लाइव लैब सिम्युलेटर',
    ullGuideBtn: '8-स्टेप गाइड',
    ullQuizBtn: 'प्रैक्टिस क्विज़',
    ullPowerOn: 'पावर ON',
    ullPowerOff: 'पावर OFF',
    ullTabSim: 'इंटरैक्टिव उपकरण और प्रयोग',
    ullTabReadings: 'दर्ज प्रेक्षण',
    ullTabViva: 'वाइवा प्रश्न',
    // Quiz
    quizBadge: 'प्रैक्टिस क्विज़ (MCQs)',
    quizSub: 'प्रयोग के सिद्धांत, उपकरण, सूत्र, ग्राफ और सावधानियों पर आधारित प्रश्न',
    quizStudyMode: 'अभ्यास मोड',
    quizExamMode: 'परीक्षा मोड',
    quizNewAi: '✨ नए AI प्रश्न बनाएँ',
    quizGenerating: 'AI प्रश्न बन रहे हैं...',
    quizQuestionLabel: 'प्रश्न',
    quizReadBtn: 'सुनें',
    quizStopReadBtn: 'रोकें',
    quizPrevBtn: 'पिछला',
    quizNextBtn: 'अगला',
    quizSubmitBtn: 'परिणाम देखें',
    quizViewResultBtn: 'परिणाम देखें',
    quizRetakeBtn: 'फिर से क्विज़ दें',
    quizSaveScoreBtn: 'जर्नल में स्कोर सहेजें',
    quizSavedScoreBtn: 'जर्नल में सहेजा गया!',
    quizExplanationHeading: 'वैज्ञानिक व्याख्या (Scientific Explanation):',
    quizAskAiBtn: 'AI असिस्टेंट से पूछें',
    // Search Modal
    searchTitle: 'प्रयोग खोजें (Search Practicals)',
    searchCountBadge: '25+ प्रयोग',
    searchSub: 'नाम, उपकरण, सिद्धांत या कीवर्ड से कोई भी प्रयोग तुरंत खोजें',
    searchPlaceholder: 'प्रयोग का नाम लिखें... (जैसे ओम का नियम, प्रिज्म, डायोड, अनुमापन...)',
    searchClose: 'बंद करें',
    // Journal & Extra Lab
    journalTitle: 'विद्यार्थी प्रोफ़ाइल और जर्नल (Student Journal)',
    journalSub: 'कक्षा 12 विज्ञान प्रैक्टिकल रिकॉर्ड बुक',
    extraSuiteBadge: 'एक्स्ट्रा प्रैक्टिकल्स मोड',
    extraTitle: 'आधुनिक भौतिकी वर्चुअल लैब बेंच (Class 12 Master Lab)',
    extraDesc: 'अध्याय 11 (प्रकाश विद्युत प्रभाव), अध्याय 12 (परमाणु और स्पेक्ट्रम), अध्याय 13 (रेडियोधर्मी क्षय), और अध्याय 14 (डायोड, ज़ेनर, लॉजिक गेट्स) का लाइव सिम्युलेशन।',
  },
} as const;

export type TranslationKeys = typeof TRANSLATIONS['gu'];

export function getChapterOptions(lang: AppLanguage): string[] {
  if (lang === 'en') {
    return [
      'Dual Nature of Radiation & Matter (Photoelectric Effect)',
      'Atoms & Hydrogen Spectrum (Bohr Model)',
      'Nuclei & Radioactive Decay',
      'Semiconductor Diodes & Logic Gates',
      'Kinematics & Physics Basics',
      "Ohm's Law & Electrical Circuits",
      'Meter Bridge & Galvanometer',
      'Potentiometer (EMF & Internal Resistance)',
      'Prism & Ray Optics',
      'Acid-Base Titration (Volumetric Analysis)',
      "Redox Titration (KMnO4 & Mohr's Salt)",
      'Inorganic Salt Analysis (Cation & Anion)',
      'Organic Functional Group Tests',
    ];
  }
  if (lang === 'hi') {
    return [
      'विकिरण तथा द्रव्य की द्वैत प्रकृति (Dual Nature)',
      'परमाणु और हाइड्रोजन स्पेक्ट्रम (Atoms)',
      'नाभिक और रेडियोधर्मी क्षय (Nuclei)',
      'अर्धचालक और लॉजिक गेट्स (Semiconductors)',
      'गतिकी और भौतिक विज्ञान (Kinematics & Physics)',
      'ओम का नियम और परिपथ (Ohm’s Law & Circuits)',
      'मीटर ब्रिज और गैल्वेनोमीटर (Meter Bridge)',
      'विभवमापी (Potentiometer EMF)',
      'प्रिज्म और प्रकाशिकी (Prism & Optics)',
      'अम्ल-क्षार अनुमापन (Acid-Base Titration)',
      'रेडॉक्स अनुमापन (KMnO4 व मोहर लवण)',
      'अकार्बनिक लवण विश्लेषण (Salt Analysis)',
      'कार्बनिक क्रियात्मक समूह (Functional Groups)',
    ];
  }
  return [
    'વિકિરણ અને દ્રવ્યની દ્વૈત પ્રકૃતિ (Dual Nature)',
    'પરમાણુઓ અને હાઇડ્રોજન વર્ણપટ (Atoms)',
    'ન્યુક્લિયસ અને રેડિયોએક્ટિવ ક્ષય (Nuclei)',
    'સેમિકન્ડક્ટર અને લોજિક ગેટ્સ (Semiconductors)',
    'ગતિવિજ્ઞાન & ભૌતિકવિજ્ઞાન (Kinematics & Physics)',
    "ઓહ્મનો નિયમ & પરિપથ (Ohm's Law & Circuits)",
    'મીટર બ્રિજ & ગેલ્વેનોમીટર (Meter Bridge)',
    'પોટેન્શિયોમીટર (Potentiometer EMF)',
    'પ્રિઝમ & ઓપ્ટિક્સ (Prism & Optics)',
    'એસિડ-બેઇઝ ટાઇટ્રેશન (Acid-Base Titration)',
    "રેડોક્સ ટાઇટ્રેશન (KMnO4 & Mohr's Salt)",
    'અકાર્બનિક ક્ષાર પૃથક્કરણ (Salt Analysis)',
    'કાર્બનિક ક્રિયાશીલ સમૂહ (Functional Groups)',
  ];
}

export function getQuickGreetings(lang: AppLanguage): Array<{ label: string; text: string }> {
  if (lang === 'en') {
    return [
      {
        label: "⚡ Ohm's Law & V-I Graph",
        text: "Explain Ohm's Law and how to find resistance from the V-I graph.",
      },
      {
        label: '👋 Start Learning',
        text: 'Hello! I am ready to revise Class 12 Science practicals. Ask me or guide me.',
      },
      {
        label: 'Photoelectric Effect',
        text: "Explain the Dual Nature Photoelectric Effect experiment, stopping potential, and Planck's constant.",
      },
      {
        label: 'Atoms & Spectrum',
        text: 'Explain Hydrogen spectrum series (Lyman, Balmer) and Bohr atom model.',
      },
      {
        label: 'Nuclei & Half-Life',
        text: 'Explain Radioactive decay law and half-life calculation.',
      },
      {
        label: 'Semiconductors & Gates',
        text: 'Explain p-n junction diode characteristics and basic Logic Gates (AND, OR, NOT).',
      },
      {
        label: 'Titration Pink Color',
        text: 'Why does the solution turn light pink at the end point of acid-base titration using phenolphthalein?',
      },
    ];
  }
  if (lang === 'hi') {
    return [
      {
        label: '⚡ ओम का नियम और V-I ग्राफ',
        text: 'ओम का नियम समझाइए और V-I ग्राफ से प्रतिरोध कैसे ज्ञात करते हैं?',
      },
      {
        label: '👋 नमस्ते (शुरुआत)',
        text: 'नमस्ते गुरुजी! आइए कक्षा 12 विज्ञान प्रैक्टिकल की पढ़ाई शुरू करें।',
      },
      {
        label: 'प्रकाश विद्युत प्रभाव',
        text: 'प्रकाश विद्युत प्रभाव (Photoelectric Effect), निरोधी विभव और प्लांक नियतांक के बारे में समझाइए।',
      },
      {
        label: 'परमाणु और स्पेक्ट्रम',
        text: 'परमाणु मॉडल और हाइड्रोजन स्पेक्ट्रम (लाइमन, बामर श्रेणी) के बारे में समझाइए।',
      },
      {
        label: 'नाभिक और अर्ध-आयु',
        text: 'रेडियोधर्मी क्षय नियम और अर्ध-आयु (Half-life) के बारे में समझाइए।',
      },
      {
        label: 'अर्धचालक और लॉजिक गेट्स',
        text: 'p-n संधि डायोड और लॉजिक गेट्स (AND, OR, NOT) के प्रयोग समझाइए।',
      },
      {
        label: 'अनुमापन में गुलाबी रंग',
        text: 'अम्ल-क्षार अनुमापन में अंतिम बिंदु पर रंगहीन से हल्का गुलाबी रंग क्यों आता है?',
      },
    ];
  }
  return [
    {
      label: '🎙️ વિડીયો ડેમો: ઓહ્મનો નિયમ & V-I આલેખ',
      text: 'ઓહ્મનો નિયમ સમજાવો અને V-I આલેખ પરથી અવરોધ કેવી રીતે શોધાય?',
    },
    {
      label: 'નમસ્તે બેટા (શરૂઆત)',
      text: 'નમસ્તે બેટા. ચોક્કસ, આપણે અભ્યાસ શરૂ કરીએ. તમારો પ્રશ્ન પૂછો, હું તમને સમજાવવા માટે તૈયાર છું.',
    },
    {
      label: 'ફોટોઇલેક્ટ્રિક અસર',
      text: 'વિકિરણ અને દ્રવ્યની દ્વૈત પ્રકૃતિના પ્રયોગ વિશે સમજાવો. સ્ટોપિંગ પોટેન્શિયલ અને પ્લાન્કનો અચળાંક કેવી રીતે શોધાય?',
    },
    {
      label: 'પરમાણુઓ & સ્પેક્ટ્રમ',
      text: 'પરમાણુઓના પ્રયોગ અને હાઇડ્રોજન સ્પેક્ટ્રમ વિશે સમજાવો.',
    },
    {
      label: 'ન્યુક્લિયસ & ક્ષય',
      text: 'ન્યુક્લિયસ અને રેડિયોએક્ટિવ ક્ષયના પ્રયોગ વિશે સમજાવો.',
    },
    {
      label: 'સેમિકન્ડક્ટર & ગેટ્સ',
      text: 'સેમિકન્ડક્ટર ડાયોડ અને લોજિક ગેટ્સના પ્રયોગ વિશે સમજાવો.',
    },
    {
      label: 'ટાઇટ્રેશન રંગ પૂછો',
      text: 'એસિડ-બેઇઝ ટાઇટ્રેશનમાં અંતિમ બિંદુએ રંગહીનમાંથી આછો ગુલાબી રંગ કેમ થાય છે?',
    },
  ];
}

export function getPracticalTitle(practical: PracticalInfo, lang: AppLanguage): string {
  if (lang === 'gu') return practical.gujaratiTitle;
  const tr =
    PHYSICS_A_TRANSLATIONS[lang]?.[practical.id] ||
    PHYSICS_B_TRANSLATIONS[lang]?.[practical.id] ||
    CHEMISTRY_TRANSLATIONS[lang]?.[practical.id];
  return tr?.title || practical.title;
}

export function getSectionLabel(practical: PracticalInfo, lang: AppLanguage): string {
  if (lang === 'en') {
    if (practical.section?.includes('Section-A')) return 'Section-A';
    if (practical.section?.includes('Section-B')) return 'Section-B';
    if (practical.section?.includes('Volumetric')) return 'Volumetric';
    if (practical.section?.includes('Inorganic')) return 'Inorganic';
    if (practical.section?.includes('Organic')) return 'Organic';
    return practical.subject === 'physics' ? 'Physics' : 'Chemistry';
  }
  if (lang === 'hi') {
    if (practical.section?.includes('Section-A') || practical.section?.includes('भाग-अ')) return 'भाग-अ (Section-A)';
    if (practical.section?.includes('Section-B') || practical.section?.includes('भाग-ब')) return 'भाग-ब (Section-B)';
    if (practical.section?.includes('Volumetric') || practical.section?.includes('आयतनमितीय')) return 'आयतनमितीय';
    if (practical.section?.includes('Inorganic') || practical.section?.includes('अकार्बनिक')) return 'अकार्बनिक';
    if (practical.section?.includes('Organic') || practical.section?.includes('कार्बनिक')) return 'कार्बनिक';
    return practical.subject === 'physics' ? 'भौतिक विज्ञान' : 'रसायन विज्ञान';
  }
  return practical.section || (practical.subject === 'physics' ? 'ભૌતિકવિજ્ઞાન' : 'રસાયણવિજ્ઞાન');
}

interface LanguageContextValue {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  selectLanguageAndClose: (lang: AppLanguage) => void;
  isLanguageModalOpen: boolean;
  openLanguageModal: () => void;
  closeLanguageModal: () => void;
  t: TranslationKeys;
  getTitle: (practical: PracticalInfo) => string;
  getSection: (practical: PracticalInfo) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

function readSavedLanguage(): AppLanguage {
  if (typeof window === 'undefined') return 'gu';
  try {
    const params = new URLSearchParams(window.location.search);
    const urlLang = params.get('lang');
    if (urlLang === 'gu' || urlLang === 'en' || urlLang === 'hi') {
      return urlLang;
    }
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved === 'gu' || saved === 'en' || saved === 'hi') {
      return saved;
    }
    const navLang = (window.navigator?.language || '').toLowerCase();
    if (navLang.startsWith('hi')) return 'hi';
    if (navLang.startsWith('gu')) return 'gu';
    if (navLang.startsWith('en')) return 'en';
  } catch {
    // Restricted WebView fallback
  }
  return 'gu';
}

function shouldShowLanguageModalOnBoot(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (window.navigator?.webdriver) return false;
    const params = new URLSearchParams(window.location.search);
    if (params.get('lang') || params.get('tab') || params.get('exp') || params.get('room') || params.get('agentic')) {
      return false;
    }
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return !(saved === 'gu' || saved === 'en' || saved === 'hi');
  } catch {
    return false;
  }
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<AppLanguage>(() => readSavedLanguage());
  // Show language selector only on first human visit without deep links or automated browser agents
  const [isLanguageModalOpen, setIsLanguageModalOpen] = useState<boolean>(() => shouldShowLanguageModalOnBoot());

  useEffect(() => {
    try {
      document.documentElement.lang = language;
      document.title =
        language === 'en'
          ? 'SciLab 12 – Class 12 Physics & Chemistry Virtual Lab'
          : language === 'hi'
          ? 'SciLab 12 – कक्षा 12 भौतिक व रसायन वर्चुअल लैब'
          : 'SciLab 12 – ધોરણ 12 સાયન્સ વર્ચ્યુઅલ પ્રેક્ટિકલ લેબ';
      localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      // Non-blocking in private/restricted kiosk modes
    }
  }, [language]);

  const setLanguage = useCallback((lang: AppLanguage) => {
    setLanguageState(lang);
  }, []);

  const selectLanguageAndClose = useCallback((lang: AppLanguage) => {
    setLanguageState(lang);
    setIsLanguageModalOpen(false);
  }, []);

  const openLanguageModal = useCallback(() => {
    setIsLanguageModalOpen(true);
  }, []);

  const closeLanguageModal = useCallback(() => {
    setIsLanguageModalOpen(false);
  }, []);

  const getTitle = useCallback(
    (practical: PracticalInfo) => getPracticalTitle(practical, language),
    [language]
  );

  const getSection = useCallback(
    (practical: PracticalInfo) => getSectionLabel(practical, language),
    [language]
  );

  const t = TRANSLATIONS[language] as TranslationKeys;

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        selectLanguageAndClose,
        isLanguageModalOpen,
        openLanguageModal,
        closeLanguageModal,
        t,
        getTitle,
        getSection,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
