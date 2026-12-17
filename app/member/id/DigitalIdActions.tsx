"use client";

import { useRef, useState, type ReactNode } from "react";
import { toPng } from "html-to-image";

export default function DigitalIdActions({
  children,
  filename,
}: {
  children: ReactNode;
  filename: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");

  async function downloadCard() {
    if (!cardRef.current || isDownloading) return;

    setIsDownloading(true);
    setDownloadError("");

    try {
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 3,
        cacheBust: true,
        backgroundColor: "#FFFFFF",
      });
      const link = document.createElement("a");
      link.download = filename;
      link.href = dataUrl;
      link.click();
    } catch {
      setDownloadError("The card image could not be generated. Please use the Print / Save as PDF option instead.");
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap gap-3 print:hidden">
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center justify-center bg-[#470112] px-5 py-3 text-sm font-bold text-white hover:bg-[#620018]"
        >
          Print / Save as PDF
        </button>
        <button
          type="button"
          onClick={downloadCard}
          disabled={isDownloading}
          className="inline-flex items-center justify-center border border-[#470112]/40 px-5 py-3 text-sm font-bold text-[#470112] hover:bg-[#470112]/5 disabled:cursor-wait disabled:opacity-60"
        >
          {isDownloading ? "Preparing image..." : "Download ID as PNG"}
        </button>
      </div>
      {downloadError && (
        <p role="alert" className="mb-4 text-sm text-red-700 print:hidden">
          {downloadError}
        </p>
      )}
      <div ref={cardRef}>{children}</div>
    </>
  );
}
