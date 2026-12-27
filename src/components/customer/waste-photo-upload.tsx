"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  ImagePlus,
  Loader2,
  X,
  CheckCircle2
} from "lucide-react";

import {
  uploadWasteImage,
  type WasteImageUpload
} from "@/features/requests/waste-upload.api";

interface Props {
  value?: WasteImageUpload;
  onChange: (image?: WasteImageUpload) => void;
  onBusyChange: (busy: boolean) => void;
  disabled?: boolean;
}

export default function WastePhotoUpload({
  value,
  onChange,
  onBusyChange,
  disabled = false
}: Props) {

  const inputRef = useRef<HTMLInputElement>(null);
  const lock = useRef(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function select(file?: File) {

    if (!file || disabled || lock.current) return;

    lock.current = true;
    setLoading(true);
    setError("");
    onBusyChange(true);

    try {

      const result = await uploadWasteImage(file);

      onChange(result);

    } catch (err) {

      setError(
        err instanceof Error
          ? err.message
          : "Image upload failed"
      );

    } finally {

      lock.current = false;
      setLoading(false);
      onBusyChange(false);

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  return (
    <div className="mt-4 space-y-3 border-t border-slate-200 pt-4">

      <p className="text-xs font-semibold text-[#123b2b]">
        Material photograph (optional)
      </p>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled={disabled || loading}
        className="hidden"
        onChange={event => {
          void select(event.target.files?.[0]);
        }}
      />

      {value && (
        <div className="relative overflow-hidden rounded-xl border">

          <div className="relative aspect-video bg-slate-100">

            <Image
              src={value.url}
              alt="Uploaded waste material"
              fill
              sizes="(max-width: 768px) 90vw, 320px"
              className="object-cover"
            />

          </div>

          <button
            type="button"
            aria-label="Remove waste photograph"
            disabled={disabled || loading}
            onClick={() => onChange(undefined)}
            className="absolute right-2 top-2 rounded-full bg-white p-2 shadow"
          >
            <X size={16}/>
          </button>

          <div className="flex items-center gap-2 p-3 text-xs text-[#28724d]">
            <CheckCircle2 size={16}/>
            Image uploaded
          </div>

        </div>
      )}

      <button
        type="button"
        disabled={disabled || loading}
        onClick={() => inputRef.current?.click()}
        className="flex w-full flex-col items-center gap-2 rounded-xl border border-dashed border-[#81aa73] bg-[#f1f3ed] px-3 py-5 text-center transition hover:bg-[#e6eddf] disabled:opacity-50"
      >

        {loading ? (
          <Loader2
            size={24}
            className="animate-spin text-[#28724d]"
          />
        ) : (
          <ImagePlus size={24} className="text-[#28724d]"/>
        )}

        <span className="text-sm font-semibold text-[#123b2b]">
          {loading
            ? "Uploading image..."
            : value
              ? "Replace photograph"
              : "Choose photograph"}
        </span>

        <span className="text-xs text-slate-500">
          JPG, PNG or WebP - Max 3 MB
        </span>

      </button>

      {error && (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}

    </div>
  );
}
