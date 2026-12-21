"use client";

import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const BUCKET = "member-profile-photos";
const MAX_BYTES = 1024 * 1024;

export default function MemberProfilePhoto({
  initialUrl,
}: {
  initialUrl: string | null;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [photoUrl, setPhotoUrl] = useState(initialUrl);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  async function uploadPhoto(file?: File) {
    if (!file || busy) return;
    setMessage("");
    setIsError(false);

    if (file.size > MAX_BYTES) {
      setIsError(true);
      setMessage("Please choose a photo that is no larger than 1 MB.");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    const extensions: Record<string, string> = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
    };
    const extension = extensions[file.type];
    if (!extension) {
      setIsError(true);
      setMessage("Use a JPG, PNG, or WebP image.");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    setBusy(true);
    try {
      // Decode the image before upload so renamed non-image files are rejected.
      const decoded = await createImageBitmap(file);
      decoded.close();

      const supabase = createClient();
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) throw new Error("Please sign in again before uploading.");

      const path = user.id + "/" + crypto.randomUUID() + "." + extension;
      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(path, file, {
          contentType: file.type,
          cacheControl: "3600",
          upsert: false,
        });
      if (uploadError) throw uploadError;

      const { data: previousPath, error: saveError } = await supabase.rpc(
        "set_my_profile_photo_path",
        { p_path: path }
      );

      if (saveError) {
        await supabase.storage.from(BUCKET).remove([path]);
        throw saveError;
      }

      const { data: signed, error: signedError } = await supabase.storage
        .from(BUCKET)
        .createSignedUrl(path, 60 * 60);
      if (signedError || !signed?.signedUrl) {
        setPhotoUrl(null);
        setMessage("Your photo was saved. Refresh this page if it does not appear yet.");
      } else {
        setPhotoUrl(signed.signedUrl);
        setMessage("Profile picture updated successfully.");
      }

      if (previousPath && previousPath !== path) {
        await supabase.storage.from(BUCKET).remove([previousPath]);
      }
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : "The photo could not be uploaded. Please try again.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <section className="mt-8 border border-[#470112]/10 bg-white p-6 sm:p-8">
      <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
        <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#B28A3B]/50 bg-[#FBF7ED]">
          {photoUrl ? (
            <img src={photoUrl} alt="Your member profile" className="h-full w-full object-cover" />
          ) : (
            <span className="text-3xl font-extrabold text-[#470112]">SUBANG</span>
          )}
        </div>
        <div className="min-w-0">
          <h2 className="text-lg font-extrabold text-[#470112]">Profile picture</h2>
          <p className="mt-1 text-sm leading-6 text-[#241b1d]/70">
            Upload a clear portrait photo. It will appear on your Digital Membership ID.
          </p>
          <p className="mt-1 text-xs text-[#241b1d]/55">JPG, PNG, or WebP. Maximum file size: 1 MB.</p>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="mt-4 block w-full max-w-sm text-sm text-[#241b1d] file:mr-3 file:border-0 file:bg-[#470112] file:px-4 file:py-2 file:font-bold file:text-white"
            disabled={busy}
            onChange={(event) => uploadPhoto(event.target.files?.[0])}
          />
          {busy && <p className="mt-2 text-sm font-semibold text-[#045B01]">Uploading your photo...</p>}
          {message && (
            <p role="status" className={`mt-2 text-sm ${isError ? "text-red-700" : "text-[#045B01]"}`}>
              {message}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
