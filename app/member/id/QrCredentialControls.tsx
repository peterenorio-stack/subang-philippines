"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function QrCredentialControls() {
  const [isRotating, setIsRotating] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function rotateCredential() {
    const confirmed = window.confirm(
      "Reissue your membership QR code? Your current QR code will stop working immediately. You will need to download or print your updated Digital ID."
    );
    if (!confirmed || isRotating) return;

    setIsRotating(true);
    setMessage("");
    setError("");

    try {
      const supabase = createClient();
      const { error: rotateError } = await supabase.rpc("rotate_my_member_qr_token");
      if (rotateError) throw rotateError;

      setMessage("Your old QR credential has been invalidated. Your new QR code is ready.");
      window.location.reload();
    } catch {
      setError("We could not reissue your QR code. Please try again or contact HR/Membership.");
    } finally {
      setIsRotating(false);
    }
  }

  return (
    <section className="mx-auto mt-5 max-w-3xl border border-[#B28A3B]/40 bg-white p-5 print:hidden">
      <h2 className="text-sm font-extrabold text-[#470112]">Lost or exposed QR code?</h2>
      <p className="mt-1 text-xs leading-5 text-[#241b1d]/65">
        Reissue your QR credential if your ID is lost, shared, or suspected to have been copied. Reissuing immediately invalidates the previous QR code.
      </p>
      <button
        type="button"
        onClick={rotateCredential}
        disabled={isRotating}
        className="mt-4 inline-flex items-center justify-center border border-[#470112]/40 px-4 py-2.5 text-sm font-bold text-[#470112] hover:bg-[#470112]/5 disabled:cursor-wait disabled:opacity-60"
      >
        {isRotating ? "Reissuing QR code..." : "Reissue my QR code"}
      </button>
      {message && <p role="status" className="mt-3 text-xs text-green-800">{message}</p>}
      {error && <p role="alert" className="mt-3 text-xs text-red-700">{error}</p>}
    </section>
  );
}
