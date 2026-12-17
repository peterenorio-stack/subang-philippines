"use client";

import { useEffect, useRef, useState } from "react";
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

export default function MemberQrAttendanceScanner({
  activityId,
  activityTitle,
  sessionId,
  sessionName,
  startsAt,
  endsAt,
}: {
  activityId: string;
  activityTitle: string;
  sessionId: string;
  sessionName: string;
  startsAt: string;
  endsAt: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraSupported, setCameraSupported] = useState<boolean | null>(null);
  const [manualValue, setManualValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [lastResult, setLastResult] = useState<ScanResult | null>(null);

  useEffect(() => {
    const available = typeof window !== "undefined"
      && "BarcodeDetector" in window
      && !!navigator.mediaDevices?.getUserMedia;
    setCameraSupported(available);
  }, []);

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
                if (token) {
                  setCameraActive(false);
                  void submitToken(token);
                  return;
                }
                setCameraActive(false);
                setError("This QR code is not a Subang membership QR code. Please scan the member's Digital ID.");
                return;
              }
            } catch {
              // Continue scanning; transient camera-frame decode errors are normal.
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

  async function submitToken(value: string) {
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
      if (rpcError) throw rpcError;
      setLastResult(data as ScanResult);
      setNotice("Attendance successfully recorded.");
      setManualValue("");
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "QR attendance could not be recorded.";
      setError(message);
    } finally {
      setBusy(false);
    }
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
            <button type="button" onClick={() => { setLastResult(null); setNotice(""); setError(""); }} className="mt-4 border border-green-800/30 px-4 py-2 text-sm font-bold text-green-900">
              Ready for next member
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
            <form onSubmit={(event) => { event.preventDefault(); void submitToken(manualValue); }} className="mt-7 border-t border-[#470112]/10 pt-6">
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
      <Link href={`/admin/activities/${activityId}`} className="inline-block text-sm font-bold text-[#00619F] hover:underline">← Back to activity record</Link>
    </div>
  );
}
