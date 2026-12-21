"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type ScanResult = {
  success: boolean;
  attendance_id: string;
  attendance_status: "present";
  attendance_source: "qr";
  checked_in_at: string;
  member_name: string;
  membership_number: string;
  chapter_name: string;
};

type AttendanceRow = {
  session_id: string;
  attendance_status: "present" | "absent" | "excused";
  attendance_source: "manual" | "imported" | "qr";
  checked_in_at: string | null;
};

type DetectedCode = { rawValue: string };
type Detector = { detect: (source: HTMLVideoElement) => Promise<DetectedCode[]> };
type DetectorConstructor = new (options?: { formats: string[] }) => Detector;

function extractMemberToken(value: string): string | null {
  const input = value.trim();
  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (uuidPattern.test(input)) return input;
  try {
    const parsed = new URL(input);
    const match = parsed.pathname.match(/\/verify\/member\/([0-9a-f-]{36})\/?$/i);
    return match && uuidPattern.test(match[1]) ? match[1] : null;
  } catch {
    return null;
  }
}

function attendanceErrorMessage(error: { message?: string; code?: string }): { message: string; duplicate: boolean } {
  const raw = error.message || "";
  if (error.code === "23505" || /already.*(record|check|mark)|duplicate|unique constraint/i.test(raw)) {
    return {
      message: "Attendance is already recorded for this member in this session. The existing record was kept unchanged.",
      duplicate: true,
    };
  }
  if (/outside.*session|session.*(not open|ended|window)|check.?in.*window/i.test(raw)) {
    return { message: "This attendance session is not currently open for QR check-in.", duplicate: false };
  }
  if (/invalid.*(token|qr)|token.*(invalid|expired|not found)/i.test(raw)) {
    return { message: "This Digital ID QR is invalid or no longer active. Ask the member to open their current Digital ID.", duplicate: false };
  }
  if (/permission|not authorized|not permitted/i.test(raw)) {
    return { message: "Your account is not authorized to record attendance for this activity.", duplicate: false };
  }
  if (/membership.*(inactive|not active)|member.*(inactive|not active)/i.test(raw)) {
    return { message: "This membership is not currently active, so attendance could not be recorded.", duplicate: false };
  }
  return { message: raw || "QR attendance could not be recorded. Please try again or use the manual attendance process.", duplicate: false };
}

export default function MemberQrAttendanceScanner({
  activityId,
  activityTitle,
  sessionId,
  sessionName,
  startsAt,
  endsAt,
  initialAttendance,
}: {
  activityId: string;
  activityTitle: string;
  sessionId: string;
  sessionName: string;
  startsAt: string;
  endsAt: string;
  initialAttendance: AttendanceRow[];
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const recentlyScannedTokenRef = useRef<{ token: string; until: number } | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraSupported, setCameraSupported] = useState<boolean | null>(null);
  const [manualValue, setManualValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [summaryError, setSummaryError] = useState("");
  const [lastResult, setLastResult] = useState<ScanResult | null>(null);
  const [resumeCameraAfterResult, setResumeCameraAfterResult] = useState(false);
  const [attendanceRows, setAttendanceRows] = useState<AttendanceRow[]>(initialAttendance);

  const summary = useMemo(() => ({
    total: attendanceRows.length,
    present: attendanceRows.filter((row) => row.attendance_status === "present").length,
    qr: attendanceRows.filter((row) => row.attendance_source === "qr").length,
  }), [attendanceRows]);

  async function refreshAttendance() {
    const supabase = createClient();
    const { data, error: refreshError } = await supabase.rpc("get_activity_attendance", {
      p_activity_id: activityId,
    });
    if (refreshError) {
      setSummaryError("Attendance summary could not be refreshed. The recorded check-in remains saved.");
      return;
    }
    const rows = (data ?? []) as AttendanceRow[];
    setAttendanceRows(rows.filter((row) => row.session_id === sessionId));
    setSummaryError("");
  }

  useEffect(() => {
    const available = typeof window !== "undefined"
      && "BarcodeDetector" in window
      && !!navigator.mediaDevices?.getUserMedia;
    setCameraSupported(available);
  }, []);

  useEffect(() => {
    void refreshAttendance();
    const interval = window.setInterval(() => { void refreshAttendance(); }, 15000);
    return () => window.clearInterval(interval);
    // The activity and session remain fixed for this scanner page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activityId, sessionId]);

  useEffect(() => {
    if (!lastResult) return;
    const timer = window.setTimeout(() => {
      setLastResult(null);
      setNotice("");
      if (resumeCameraAfterResult) setCameraActive(true);
      setResumeCameraAfterResult(false);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [lastResult, resumeCameraAfterResult]);

  useEffect(() => {
    if (!cameraActive) return;
    let stopped = false;
    let stream: MediaStream | null = null;
    let frameId = 0;
    let detecting = false;

    async function start() {
      try {
        const DetectorClass = (window as unknown as { BarcodeDetector?: DetectorConstructor }).BarcodeDetector;
        if (!DetectorClass || !navigator.mediaDevices?.getUserMedia) {
          setError("Camera QR scanning is not supported by this browser. Use the manual QR value field instead.");
          setCameraActive(false);
          return;
        }
        const detector = new DetectorClass({ formats: ["qr_code"] });
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: "environment" } },
        });
        const video = videoRef.current;
        if (stopped || !video) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        video.srcObject = stream;
        await video.play();

        const scanFrame = async () => {
          if (stopped) return;
          if (!detecting && video.readyState >= 2) {
            detecting = true;
            try {
              const codes = await detector.detect(video);
              const value = codes[0]?.rawValue;
              if (value) {
                const token = extractMemberToken(value);
                setCameraActive(false);
                if (token) {
                  const recent = recentlyScannedTokenRef.current;
                  if (recent?.token === token && recent.until > Date.now()) {
                    // Ignore the same QR while the previous result is still being cleared.
                  } else {
                    recentlyScannedTokenRef.current = { token, until: Date.now() + 8000 };
                    setResumeCameraAfterResult(true);
                    void submitToken(token, "camera");
                  }
                } else {
                  setError("This QR code is not a Subang membership QR code. Please scan the member's Digital ID.");
                  setResumeCameraAfterResult(false);
                }
                return;
              }
            } catch {
              // Transient camera-frame decode errors are normal; keep scanning.
            } finally {
              detecting = false;
            }
          }
          if (!stopped) frameId = window.requestAnimationFrame(scanFrame);
        };
        frameId = window.requestAnimationFrame(scanFrame);
      } catch {
        setError("We could not access the camera. Allow camera access in your browser, or use the manual QR value field.");
        setCameraActive(false);
      }
    }

    void start();
    return () => {
      stopped = true;
      if (frameId) window.cancelAnimationFrame(frameId);
      stream?.getTracks().forEach((track) => track.stop());
      if (videoRef.current) videoRef.current.srcObject = null;
    };
    // submitToken is intentionally invoked by the active scan handler.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cameraActive]);

  async function submitToken(value: string, source: "camera" | "manual" = "manual") {
    const token = extractMemberToken(value);
    if (!token) {
      setError("Enter a valid Subang Digital ID QR URL or QR token.");
      return;
    }
    if (busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    setLastResult(null);
    try {
      const supabase = createClient();
      const { data, error: rpcError } = await supabase.rpc("record_activity_attendance_by_member_qr", {
        p_session_id: sessionId,
        p_member_token: token,
      });
      if (rpcError) {
        const friendly = attendanceErrorMessage(rpcError);
        setError(friendly.message);
        setResumeCameraAfterResult(false);
        if (friendly.duplicate && source === "camera") {
          window.setTimeout(() => {
            setError("");
            setCameraActive(true);
          }, 2500);
        }
        return;
      }
      const result = data as ScanResult;
      if (!result?.success || !result.attendance_id) {
        setError("The scanner did not receive a confirmed attendance record. Please check the activity attendance list before trying again.");
        setResumeCameraAfterResult(false);
        return;
      }
      setLastResult(result);
      setNotice("Attendance successfully recorded.");
      setManualValue("");
      await refreshAttendance();
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "QR attendance could not be recorded.";
      setError(message);
      setResumeCameraAfterResult(false);
    } finally {
      setBusy(false);
    }
  }

  function resetForNextMember() {
    setLastResult(null);
    setNotice("");
    setError("");
    setResumeCameraAfterResult(false);
    setManualValue("");
    if (cameraSupported) setCameraActive(true);
  }

  return (
    <div className="mt-8 space-y-6">
      <section className="border border-[#470112]/10 bg-white p-6 md:p-8">
        <p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#045B01]">QR attendance scanner</p>
        <h2 className="mt-2 text-2xl font-extrabold text-[#470112]">{activityTitle}</h2>
        <p className="mt-2 text-sm font-semibold text-[#241b1d]/70">{sessionName}</p>
        <p className="mt-1 text-xs text-[#241b1d]/55">
          {new Date(startsAt).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Manila" })}
          {" – "}
          {new Date(endsAt).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Manila" })}
          {" · Philippine time"}
        </p>

        <div className="mt-6 grid grid-cols-3 gap-3" aria-live="polite">
          <div className="border border-[#470112]/10 bg-[#faf7f2] p-3"><p className="text-xs text-[#241b1d]/55">Total records</p><p className="mt-1 text-2xl font-extrabold text-[#470112]">{summary.total}</p></div>
          <div className="border border-[#470112]/10 bg-[#faf7f2] p-3"><p className="text-xs text-[#241b1d]/55">Present</p><p className="mt-1 text-2xl font-extrabold text-[#045B01]">{summary.present}</p></div>
          <div className="border border-[#470112]/10 bg-[#faf7f2] p-3"><p className="text-xs text-[#241b1d]/55">QR check-ins</p><p className="mt-1 text-2xl font-extrabold text-[#00619F]">{summary.qr}</p></div>
        </div>
        {summaryError && <p role="status" className="mt-3 text-xs text-amber-800">{summaryError}</p>}
        <p className="mt-2 text-xs text-[#241b1d]/45">Attendance summary refreshes automatically every 15 seconds.</p>

        <div className="mt-5 border-l-4 border-[#B28A3B] bg-[#FBF7ED] p-4 text-sm leading-6 text-[#470112]">
          Before scanning, check that the person presenting the Digital ID matches the name printed on it. A QR credential can be copied or shared and does not independently prove the holder's identity.
        </div>
        {error && <p role="alert" className="mt-5 border border-red-200 bg-red-50 p-4 text-sm text-red-900">{error}</p>}
        {notice && <p role="status" className="mt-5 border border-green-200 bg-green-50 p-4 text-sm text-green-900">{notice}</p>}

        {lastResult && (
          <div className="mt-5 border border-green-700/25 bg-green-50 p-5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-green-800">Attendance recorded</p>
            <h3 className="mt-2 text-xl font-extrabold text-[#14532d]">{lastResult.member_name}</h3>
            <p className="mt-1 text-sm text-green-900">{lastResult.membership_number} · {lastResult.chapter_name}</p>
            <p className="mt-3 text-xs text-green-900">
              Present · QR · {new Date(lastResult.checked_in_at).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Manila" })}
            </p>
            {resumeCameraAfterResult && <p className="mt-3 text-xs text-green-800">The camera will be ready for the next member automatically in a few seconds.</p>}
            <button type="button" onClick={resetForNextMember} className="mt-4 border border-green-800/30 px-4 py-2 text-sm font-bold text-green-900">
              Scan next member
            </button>
          </div>
        )}

        {!lastResult && (
          <>
            {cameraActive && (
              <div className="mt-6 overflow-hidden border border-[#470112]/15 bg-black">
                <video ref={videoRef} muted playsInline className="aspect-video w-full object-cover" />
                <p className="bg-[#470112] px-4 py-3 text-center text-xs font-bold text-white">Point the camera at the member's Digital ID QR code.</p>
              </div>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              {cameraSupported && (
                <button type="button" disabled={busy} onClick={() => { setError(""); setCameraActive((value) => !value); }} className="bg-[#470112] px-5 py-3 text-sm font-bold text-white disabled:opacity-50">
                  {cameraActive ? "Stop camera" : "Start camera scanner"}
                </button>
              )}
              {cameraSupported === false && <p className="text-sm text-[#241b1d]/65">Camera scanning is unavailable in this browser. You can still use the manual QR value field below.</p>}
            </div>
            <form onSubmit={(event) => { event.preventDefault(); void submitToken(manualValue, "manual"); }} className="mt-7 border-t border-[#470112]/10 pt-6">
              <label className="block text-sm font-bold text-[#470112]">
                Manual QR value
                <input value={manualValue} onChange={(event) => setManualValue(event.target.value)} placeholder="Paste the Digital ID QR URL or token" className="mt-2 w-full border border-[#470112]/20 px-3 py-3 text-sm font-normal" autoComplete="off" />
              </label>
              <button type="submit" disabled={busy || !manualValue.trim()} className="mt-3 bg-[#045B01] px-5 py-3 text-sm font-bold text-white disabled:opacity-50">
                {busy ? "Recording attendance…" : "Record QR attendance"}
              </button>
            </form>
          </>
        )}
      </section>
      <Link href={`/admin/activities/${activityId}`} className="inline-block text-sm font-bold text-[#00619F] hover:underline">← Back to activity record and audit history</Link>
    </div>
  );
}
