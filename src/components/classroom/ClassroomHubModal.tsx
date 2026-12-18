/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  X,
  Users,
  Radio,
  CheckCircle2,
  Copy,
  Check,
  Send,
  PlusCircle,
  BookOpen,
  AlertTriangle,
  Cloud,
  LogIn
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import {
  createCloudClassroom,
  getCloudClassroom,
  submitToCloudClassroom,
  subscribeClassroomSubmissions,
  normalizeRoomCode,
  CloudClassroomMeta,
} from '../../lib/firestoreSync';

export interface ClassroomSubmissionItem {
  id: string;
  studentName: string;
  rollNo: string;
  practicalId: string;
  practicalTitle: string;
  verifiedResult: string;
  quizScore?: string;
  journalNote?: string;
  submittedAt: string;
}

export interface ClassroomRoomInfo {
  code: string;
  teacherName: string;
  className: string;
  assignedPracticals: string[];
  createdAt: string;
  submissions: ClassroomSubmissionItem[];
}

interface ClassroomHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialRoomCode?: string;
  defaultStudentName?: string;
  defaultRollNo?: string;
  defaultPracticalId?: string;
  defaultVerifiedSummary?: string;
  defaultRole?: 'student' | 'teacher';
}

export const ClassroomHubModal: React.FC<ClassroomHubModalProps> = ({
  isOpen,
  onClose,
  initialRoomCode = '',
  defaultStudentName = '',
  defaultRollNo = '',
  defaultPracticalId = 'ohms_law',
  defaultVerifiedSummary = '',
  defaultRole = 'student',
}) => {
  const { language } = useLanguage();
  const { user, authReady, authLoading, signInWithGoogle } = useAuth();
  const tr = (gu: string, en: string, hi: string) =>
    language === 'en' ? en : language === 'hi' ? hi : gu;

  const [syncBackend, setSyncBackend] = useState<'express' | 'firestore'>('express');
  const [roleTab, setRoleTab] = useState<'student' | 'teacher'>(defaultRole);
  const [roomCodeInput, setRoomCodeInput] = useState<string>(
    () => (initialRoomCode || localStorage.getItem('scilab12_classroom_code') || 'PHY12A').toUpperCase()
  );
  const [activeRoom, setActiveRoom] = useState<ClassroomRoomInfo | null>(null);
  const [cloudMeta, setCloudMeta] = useState<CloudClassroomMeta | null>(null);
  const [sseConnected, setSseConnected] = useState<boolean>(false);
  const [loadingRoom, setLoadingRoom] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Student submit fields
  const [studentName, setStudentName] = useState<string>(defaultStudentName || 'Aarav Patel');
  const [rollNo, setRollNo] = useState<string>(defaultRollNo || '12');
  const [practicalId, setPracticalId] = useState<string>(defaultPracticalId || 'ohms_law');
  const [verifiedResult, setVerifiedResult] = useState<string>(
    defaultVerifiedSummary || "Ohm's Law Verified Resistance Mean R = 8.00 Ω"
  );
  const [quizScore, setQuizScore] = useState<string>('5/5');
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Teacher create room fields
  const [teacherName, setTeacherName] = useState<string>('Prof. H. Patel');
  const [className, setClassName] = useState<string>('Class 12 Science — Practical Batch A');
  const [customCode, setCustomCode] = useState<string>('');
  const [creatingRoom, setCreatingRoom] = useState<boolean>(false);
  const [copiedInvite, setCopiedInvite] = useState<boolean>(false);

  useEffect(() => {
    if (initialRoomCode) {
      setRoomCodeInput(initialRoomCode.toUpperCase());
    }
  }, [initialRoomCode]);

  useEffect(() => {
    if (defaultRole) {
      setRoleTab(defaultRole);
    }
  }, [defaultRole, isOpen]);

  useEffect(() => {
    if (defaultStudentName) setStudentName(defaultStudentName);
  }, [defaultStudentName]);

  useEffect(() => {
    if (defaultRollNo) setRollNo(defaultRollNo);
  }, [defaultRollNo]);

  useEffect(() => {
    if (defaultVerifiedSummary) setVerifiedResult(defaultVerifiedSummary);
  }, [defaultVerifiedSummary]);

  const connectToRoom = async (codeToLoad: string, targetBackend: 'express' | 'firestore' = syncBackend) => {
    const cleanCode = normalizeRoomCode(codeToLoad) || codeToLoad.trim().toUpperCase();
    if (!cleanCode) return;
    setLoadingRoom(true);
    setErrorMsg(null);
    try {
      if (targetBackend === 'firestore') {
        if (!user || !user.emailVerified) {
          setErrorMsg(
            tr(
              'Cloud Firestore રૂમ ખોલવા કૃપા કરીને Google વડે સાઇન ઇન કરો.',
              'Please sign in with Google to load a Cloud Firestore classroom.',
              'Cloud Firestore रूम खोलने के लिए कृपया Google से साइन इन करें।'
            )
          );
          setActiveRoom(null);
          setCloudMeta(null);
          return;
        }
        const meta = await getCloudClassroom(cleanCode);
        if (!meta) {
          throw new Error(`Cloud Firestore room ${cleanCode} not found. Teacher can create it first.`);
        }
        setCloudMeta(meta);
        setActiveRoom({
          code: meta.code,
          teacherName: meta.teacherName,
          className: meta.className,
          assignedPracticals: meta.assignedPracticals,
          createdAt: meta.createdAtIso,
          submissions: [],
        });
        localStorage.setItem('scilab12_classroom_code', meta.code);
      } else {
        const res = await fetch(`/api/classroom/${encodeURIComponent(cleanCode)}`);
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data?.error || `Classroom ${cleanCode} not found`);
        }
        setCloudMeta(null);
        setActiveRoom(data.room);
        localStorage.setItem('scilab12_classroom_code', cleanCode);
      }
    } catch (err: any) {
      setActiveRoom(null);
      setCloudMeta(null);
      setErrorMsg(err?.message || 'Unable to load classroom.');
    } finally {
      setLoadingRoom(false);
    }
  };

  useEffect(() => {
    if (isOpen && roomCodeInput) {
      void connectToRoom(roomCodeInput, syncBackend);
    }
  }, [isOpen, syncBackend, user?.uid]);

  // Live Server-Sent Events (SSE) subscription for Express mode
  useEffect(() => {
    if (!isOpen || syncBackend !== 'express' || !activeRoom?.code) {
      setSseConnected(false);
      return;
    }

    const source = new EventSource(`/api/classroom/${encodeURIComponent(activeRoom.code)}/stream`);
    source.addEventListener('snapshot', (event: MessageEvent) => {
      try {
        const snapshot = JSON.parse(event.data) as ClassroomRoomInfo;
        setActiveRoom(snapshot);
        setSseConnected(true);
      } catch {
        // ignore parse edge case
      }
    });

    source.addEventListener('submission_added', (event: MessageEvent) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload?.submission) {
          setActiveRoom((prev) => {
            if (!prev) return prev;
            const exists = prev.submissions.some((s) => s.id === payload.submission.id);
            if (exists) return prev;
            return {
              ...prev,
              submissions: [payload.submission, ...prev.submissions],
            };
          });
        }
      } catch {
        // ignore parse edge case
      }
    });

    source.addEventListener('room_updated', (event: MessageEvent) => {
      try {
        const updated = JSON.parse(event.data) as ClassroomRoomInfo;
        setActiveRoom(updated);
      } catch {
        // ignore parse edge case
      }
    });

    source.onerror = () => {
      setSseConnected(false);
    };

    return () => {
      source.close();
      setSseConnected(false);
    };
  }, [isOpen, syncBackend, activeRoom?.code]);

  // Live Cloud Firestore onSnapshot subscription for Firestore mode (auth-gated)
  useEffect(() => {
    if (!isOpen || syncBackend !== 'firestore' || !authReady || !user?.uid || !user.emailVerified || !cloudMeta?.code) {
      return;
    }
    const isTeacher = cloudMeta.teacherUid === user.uid;
    const unsubscribe = subscribeClassroomSubmissions(
      cloudMeta.code,
      user.uid,
      isTeacher,
      (subs) => {
        setSseConnected(true);
        setActiveRoom((prev) =>
          prev
            ? {
                ...prev,
                submissions: subs.map((s) => ({
                  id: s.id,
                  studentName: s.studentName,
                  rollNo: s.rollNo,
                  practicalId: s.practicalId,
                  practicalTitle: s.practicalTitle,
                  verifiedResult: s.verifiedResult,
                  quizScore: s.quizScore,
                  submittedAt: s.submittedAtIso,
                })),
              }
            : prev
        );
      },
      (err: any) => {
        setErrorMsg(err?.message || 'Firestore live sync permission error.');
      }
    );
    return () => unsubscribe();
  }, [isOpen, syncBackend, authReady, user?.uid, user?.emailVerified, cloudMeta?.code, cloudMeta?.teacherUid]);

  if (!isOpen) return null;

  const handleSubmitResult = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetCode = (activeRoom?.code || roomCodeInput).trim().toUpperCase();
    if (!targetCode || !studentName.trim() || !verifiedResult.trim()) return;

    setSubmitting(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      if (syncBackend === 'firestore') {
        let activeUid = user?.uid;
        if (!activeUid || !user?.emailVerified) {
          const signedIn = await signInWithGoogle();
          if (!signedIn) return;
          activeUid = signedIn.uid;
        }
        await submitToCloudClassroom({
          roomCode: targetCode,
          studentUid: activeUid,
          studentName: studentName.trim(),
          rollNo: rollNo.trim() || '01',
          practicalId,
          practicalTitle: practicalId,
          verifiedResult: verifiedResult.trim(),
          quizScore: quizScore.trim(),
        });
      } else {
        const res = await fetch(`/api/classroom/${encodeURIComponent(targetCode)}/submit`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studentName: studentName.trim(),
            rollNo: rollNo.trim() || '01',
            practicalId,
            practicalTitle: practicalId,
            verifiedResult: verifiedResult.trim(),
            quizScore: quizScore.trim(),
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data?.error || 'Failed to sync result.');
        }
        setActiveRoom(data.room);
      }
      setStatusMsg(
        tr(
          `રૂમ ${targetCode} માં તમારું પરિણામ લાઈવ સિંક થઈ ગયું!`,
          `Result synced live to Classroom ${targetCode}!`,
          `रूम ${targetCode} में आपका परिणाम लाइव सिंक हो गया!`
        )
      );
      setTimeout(() => setStatusMsg(null), 4000);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacherName.trim() || !className.trim()) return;

    setCreatingRoom(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      if (syncBackend === 'firestore') {
        let activeUser = user;
        if (!activeUser) {
          activeUser = await signInWithGoogle();
          if (!activeUser) return;
        }
        const meta = await createCloudClassroom({
          teacherUid: activeUser.uid,
          teacherName: teacherName.trim(),
          className: className.trim(),
          roomCode: customCode.trim().toUpperCase() || undefined,
          assignedPracticals: ['ohms_law', 'redox_titration_mohr', 'prism_deviation'],
        });
        setCloudMeta(meta);
        setRoomCodeInput(meta.code);
        setActiveRoom({
          code: meta.code,
          teacherName: meta.teacherName,
          className: meta.className,
          assignedPracticals: meta.assignedPracticals,
          createdAt: meta.createdAtIso,
          submissions: [],
        });
        localStorage.setItem('scilab12_classroom_code', meta.code);
        setCustomCode('');
        setStatusMsg(
          tr(
            `Cloud Firestore ક્લાસરૂમ કોડ ${meta.code} બની ગયો!`,
            `Cloud Firestore Classroom ${meta.code} created! Share code or link with students.`,
            `Cloud Firestore क्लासरूम कोड ${meta.code} बन गया!`
          )
        );
      } else {
        const res = await fetch('/api/classroom/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            teacherName: teacherName.trim(),
            className: className.trim(),
            roomCode: customCode.trim().toUpperCase() || undefined,
            assignedPracticals: ['ohms_law', 'redox_titration_mohr', 'prism_deviation'],
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data?.error || 'Could not create classroom room');
        }
        localStorage.setItem(`scilab12_teacher_token_${data.room.code}`, data.teacherToken);
        localStorage.setItem('scilab12_classroom_code', data.room.code);
        setCloudMeta(null);
        setRoomCodeInput(data.room.code);
        setActiveRoom(data.room);
        setCustomCode('');
        setStatusMsg(
          tr(
            `લાઈવ ક્લાસરૂમ કોડ ${data.room.code} બની ગયો! વિદ્યાર્થીઓને લિંક શેર કરો.`,
            `Live Classroom ${data.room.code} created! Share invite URL with students.`,
            `लाइव क्लासरूम कोड ${data.room.code} तैयार हो गया!`
          )
        );
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to create room.');
    } finally {
      setCreatingRoom(false);
    }
  };

  const inviteUrl = activeRoom
    ? `${window.location.origin}/?room=${activeRoom.code}`
    : `${window.location.origin}/?room=PHY12A`;

  const handleCopyInvite = () => {
    navigator.clipboard.writeText(inviteUrl);
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/85 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-[#020617] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-4 sm:p-5 bg-[#0F172A] border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-cyan-950 border border-cyan-800 flex items-center justify-center text-cyan-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold text-slate-100">
                  {tr(
                    'લાઈવ ક્લાસરૂમ સિંક & ટીચર ડેશબોર્ડ',
                    'Live Classroom Sync & Teacher Dashboard',
                    'लाइव क्लासरूम सिंक एवं टीचर डैशबोर्ड'
                  )}
                </h2>
                <span className="text-[10px] font-mono tabular-nums px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-cyan-300">
                  {syncBackend === 'firestore'
                    ? 'Cloud Firestore'
                    : sseConnected
                    ? 'SSE Live'
                    : 'Express API'}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {tr(
                  'દરેક ઉપકરણ પર વિદ્યાર્થીઓના પ્રયોગ અને પરિણામો Express SSE અથવા Cloud Firestore દ્વારા શિક્ષકને મોકલો.',
                  'Cross-device classroom sync powered by Express SSE & Cloud Firestore persistence.',
                  'प्रत्येक डिवाइस से छात्रों के प्रयोग परिणाम Express SSE व Cloud Firestore से शिक्षक को भेजें।'
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white bg-slate-900 border border-slate-800 rounded-xl transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Backend Mode Bar + Role Switch Tabs */}
        <div className="px-4 py-2 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSyncBackend('express')}
              className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                syncBackend === 'express'
                  ? 'bg-cyan-950 border border-cyan-500/60 text-cyan-200'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              Express SSE (Zero-Login)
            </button>
            <button
              type="button"
              onClick={() => setSyncBackend('firestore')}
              className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition cursor-pointer ${
                syncBackend === 'firestore'
                  ? 'bg-emerald-950 border border-emerald-500/60 text-emerald-200'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Cloud className="w-3.5 h-3.5" />
              <span>Cloud Firestore</span>
            </button>
          </div>

          {syncBackend === 'firestore' && !user && (
            <button
              type="button"
              disabled={authLoading}
              onClick={() => void signInWithGoogle()}
              className="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[11px] flex items-center gap-1.5 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{tr('Google સાઇન-ઇન કરો', 'Sign In with Google', 'Google से साइन इन करें')}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 p-2.5 bg-[#0F172A]/60 border-b border-slate-800 text-xs font-bold">
          <button
            type="button"
            onClick={() => setRoleTab('student')}
            className={`p-2 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
              roleTab === 'student'
                ? 'bg-cyan-600 text-slate-950'
                : 'bg-[#020617] text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            <span>{tr('વિદ્યાર્થી પરિણામ સિંક (Student)', 'Student Sync View', 'छात्र परिणाम सिंक')}</span>
          </button>

          <button
            type="button"
            onClick={() => setRoleTab('teacher')}
            className={`p-2 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
              roleTab === 'teacher'
                ? 'bg-emerald-600 text-slate-950'
                : 'bg-[#020617] text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>{tr('શિક્ષક લાઈવ ફીડ (Teacher)', 'Teacher Live Room', 'शिक्षक लाइव डैशबोर्ड')}</span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-200 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {statusMsg && (
            <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-700 text-emerald-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{statusMsg}</span>
            </div>
          )}

          {/* Room Join Bar */}
          <div className="p-3.5 rounded-xl bg-[#0F172A] border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 flex-1">
              <span className="text-xs text-slate-400 font-semibold whitespace-nowrap">
                {tr('રૂમ કોડ:', 'Room Code:', 'रूम कोड:')}
              </span>
              <input
                type="text"
                value={roomCodeInput}
                onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                placeholder="PHY12A"
                className="w-32 bg-[#020617] border border-slate-700 focus:border-cyan-500 rounded-lg px-2.5 py-1.5 text-xs font-mono tabular-nums text-cyan-300 uppercase outline-none"
              />
              <button
                type="button"
                disabled={loadingRoom}
                onClick={() => connectToRoom(roomCodeInput)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition cursor-pointer"
              >
                {loadingRoom ? tr('જોડાય છે...', 'Loading...', 'लोड हो रहा है...') : tr('રૂમ ખોલો', 'Load Room', 'रूम खोलें')}
              </button>
            </div>

            {activeRoom && (
              <button
                type="button"
                onClick={handleCopyInvite}
                className="px-3 py-1.5 rounded-lg bg-[#020617] hover:bg-slate-900 border border-slate-700 text-xs text-cyan-300 font-mono flex items-center gap-1.5 transition cursor-pointer"
              >
                {copiedInvite ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedInvite ? 'Copied ?room=' + activeRoom.code : `Copy Invite (?room=${activeRoom.code})`}</span>
              </button>
            )}
          </div>

          {activeRoom && (
            <div className="p-3 rounded-xl bg-[#0F172A]/70 border border-slate-800 text-xs flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-bold text-slate-100 block">{activeRoom.className}</span>
                <span className="text-slate-400">
                  {tr('શિક્ષક:', 'Instructor:', 'शिक्षक:')} {activeRoom.teacherName}
                </span>
              </div>
              <div className="font-mono tabular-nums text-[11px] text-emerald-400">
                {activeRoom.submissions.length} {tr('સબમિશન પ્રાપ્ત', 'Live Submissions', 'सबमिशन प्राप्त')}
              </div>
            </div>
          )}

          {/* Student View */}
          {roleTab === 'student' && (
            <form onSubmit={handleSubmitResult} className="p-4 rounded-xl bg-[#0F172A] border border-slate-800 space-y-3">
              <h3 className="text-xs font-bold text-cyan-300 uppercase tracking-wider">
                {tr('પ્રયોગનું પરિણામ લાઈવ મોકલો', 'Submit Lab Readings to Teacher', 'प्रयोग परिणाम लाइव भेजें')}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">{tr('વિદ્યાર્થીનું નામ', 'Student Name', 'छात्र नाम')}</label>
                  <input
                    type="text"
                    required
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    className="w-full bg-[#020617] border border-slate-800 rounded-lg px-3 py-2 text-slate-100 outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">{tr('રોલ નંબર', 'Roll No', 'रोल नं.')}</label>
                  <input
                    type="text"
                    value={rollNo}
                    onChange={(e) => setRollNo(e.target.value)}
                    className="w-full bg-[#020617] border border-slate-800 rounded-lg px-3 py-2 text-slate-100 outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">{tr('ક્વિઝ સ્કોર', 'Quiz / Viva Score', 'क्विज़ स्कोर')}</label>
                  <input
                    type="text"
                    value={quizScore}
                    onChange={(e) => setQuizScore(e.target.value)}
                    className="w-full bg-[#020617] border border-slate-800 rounded-lg px-3 py-2 text-slate-100 outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">{tr('પ્રયોગ ID', 'Practical ID', 'प्रयोग ID')}</label>
                  <select
                    value={practicalId}
                    onChange={(e) => setPracticalId(e.target.value)}
                    className="w-full bg-[#020617] border border-slate-800 rounded-lg px-3 py-2 text-slate-100 outline-none focus:border-cyan-500"
                  >
                    <option value="ohms_law">ohms_law (Ohm's Law)</option>
                    <option value="meter_bridge">meter_bridge (Meter Bridge)</option>
                    <option value="redox_titration_mohr">redox_titration_mohr (KMnO4 vs Mohr's Salt)</option>
                    <option value="titration_acid_base">titration_acid_base (NaOH vs HCl)</option>
                    <option value="prism_deviation">prism_deviation (Prism Optics)</option>
                    <option value="p12_dual_nature">p12_dual_nature (Photoelectric Effect)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">{tr('વેરિફાઇડ પરિણામ / રીડિંગ', 'Verified Reading Summary', 'सत्यापित परिणाम')}</label>
                  <input
                    type="text"
                    required
                    value={verifiedResult}
                    onChange={(e) => setVerifiedResult(e.target.value)}
                    className="w-full bg-[#020617] border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-mono text-[11px] outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {submitting
                    ? tr('સિંક થઈ રહ્યું છે...', 'Syncing...', 'सिंक हो रहा है...')
                    : tr('ક્લાસરૂમમાં લાઈવ સબમિટ કરો', 'Submit Live to Classroom', 'क्लासरूम में लाइव सबमिट करें')}
                </span>
              </button>
            </form>
          )}

          {/* Teacher View: Create New Room */}
          {roleTab === 'teacher' && (
            <form onSubmit={handleCreateRoom} className="p-4 rounded-xl bg-[#0F172A] border border-slate-800 space-y-3">
              <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold uppercase tracking-wider">
                <PlusCircle className="w-4 h-4 text-emerald-400" />
                <span>{tr('નવો લાઈવ ક્લાસરૂમ રૂમ બનાવો', 'Create New Live Classroom Room', 'नया लाइव क्लासरूम बनाएँ')}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">{tr('શિક્ષકનું નામ', 'Teacher Name', 'शिक्षक नाम')}</label>
                  <input
                    type="text"
                    required
                    value={teacherName}
                    onChange={(e) => setTeacherName(e.target.value)}
                    className="w-full bg-[#020617] border border-slate-800 rounded-lg px-3 py-2 text-slate-100 outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">{tr('બેચ / વર્ગ નામ', 'Class / Batch Name', 'कक्षा / बैच नाम')}</label>
                  <input
                    type="text"
                    required
                    value={className}
                    onChange={(e) => setClassName(e.target.value)}
                    className="w-full bg-[#020617] border border-slate-800 rounded-lg px-3 py-2 text-slate-100 outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">{tr('વૈકલ્પિક કોડ (Optional)', 'Custom Code (4-10 chars)', 'कस्टम कोड (वैकल्पिक)')}</label>
                  <input
                    type="text"
                    value={customCode}
                    onChange={(e) => setCustomCode(e.target.value.toUpperCase())}
                    placeholder="LAB12B"
                    className="w-full bg-[#020617] border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-mono uppercase outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={creatingRoom}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>
                  {creatingRoom
                    ? tr('બનાવે છે...', 'Creating...', 'बनाया जा रहा है...')
                    : tr('નવો રૂમ કોડ બનાવો', 'Create Classroom Room', 'क्लासरूम रूम बनाएँ')}
                </span>
              </button>
            </form>
          )}

          {/* Live Submissions Feed (Shared visibility so both student & teacher verify real-time sync) */}
          <div className="rounded-xl bg-[#0F172A] border border-slate-800 overflow-hidden">
            <div className="px-3.5 py-2.5 border-b border-slate-800 flex items-center justify-between text-xs font-bold text-slate-200">
              <span className="flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
                <span>{tr('લાઈવ વિદ્યાર્થી સબમિશન સ્ટ્રીમ (SSE)', 'Live Submission Feed (SSE Real-Time)', 'लाइव छात्र सबमिशन फ़ीड (SSE)')}</span>
              </span>
              <span className="font-mono tabular-nums text-[11px] text-slate-400">
                Room: {activeRoom?.code || '--'}
              </span>
            </div>

            <div className="divide-y divide-slate-800/80 max-h-56 overflow-y-auto">
              {!activeRoom || activeRoom.submissions.length === 0 ? (
                <div className="p-4 text-xs text-slate-500 text-center">
                  {tr(
                    'હજી કોઈ સબમિશન નથી — ઉપરના ફોર્મથી ટેસ્ટ પરિણામ સબમિટ કરીને લાઈવ SSE અપડેટ જુઓ.',
                    'No submissions yet in this room. Submit a verified reading above to watch live SSE sync.',
                    'इस रूम में अभी कोई सबमिशन नहीं है — ऊपर से रीडिंग सबमिट करके लाइव SSE अपडेट देखें।'
                  )}
                </div>
              ) : (
                activeRoom.submissions.map((sub) => (
                  <div key={sub.id} className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-100">{sub.studentName}</span>
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#020617] border border-slate-800 text-slate-400">
                          Roll #{sub.rollNo}
                        </span>
                        <span className="font-mono text-[10px] text-cyan-400">{sub.practicalId}</span>
                      </div>
                      <p className="text-[11px] font-mono text-emerald-300 mt-0.5 break-words">
                        {sub.verifiedResult}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 font-mono tabular-nums text-[10px] text-slate-400 shrink-0">
                      {sub.quizScore && <span className="text-amber-300">Score: {sub.quizScore}</span>}
                      <span>{new Date(sub.submittedAt).toLocaleTimeString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
