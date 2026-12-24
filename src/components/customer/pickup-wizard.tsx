"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  MapPin,
  CalendarDays,
  Recycle,
  ClipboardCheck,
  Upload,
  X,
  Info
} from "lucide-react";
import { toast } from "sonner";

import { demoCategories } from "@/data/waste-categories";
import { demoServiceAreas } from "@/data/service-areas";
import type { PickupDraft } from "@/types/pickup";

import {
  wasteStepSchema,
  locationStepSchema,
  scheduleStepSchema,
  pickupSchema
} from "@/features/pickup/pickup-schema";

const steps = [
  { label: "Waste", icon: Recycle },
  { label: "Location", icon: MapPin },
  { label: "Schedule", icon: CalendarDays },
  { label: "Review", icon: ClipboardCheck },
];

const timeSlots = [
  { value: "09:00-12:00", label: "Morning", time: "9 AM - 12 PM" },
  { value: "12:00-15:00", label: "Afternoon", time: "12 PM - 3 PM" },
  { value: "15:00-18:00", label: "Evening", time: "3 PM - 6 PM" },
];

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 outline-none focus:border-green-700 focus:ring-4 focus:ring-green-100";

const currency = (amount: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    minimumFractionDigits: 2,
  }).format(amount);

function localToday() {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export default function PickupWizard() {
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [today, setToday] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");

  const [draft, setDraft] = useState<PickupDraft>({
    items: [],
    areaId: "",
    address: "",
    preferredDate: "",
    preferredTime: "",
    description: "",
  });

  const categories = demoCategories.filter(c => c.active);
  const areas = demoServiceAreas.filter(a => a.active);

  useEffect(() => {
    setToday(localToday());

    const categoryId = new URLSearchParams(
      window.location.search
    ).get("category");

    if (demoCategories.some(c => c.id === categoryId && c.active)) {
      setDraft(previous => ({
        ...previous,
        items: previous.items.length
          ? previous.items
          : [{ categoryId: categoryId!, estimatedWeight: 1 }],
      }));
    }
  }, []);

  useEffect(() => {
    if (!image) {
      setImagePreview("");
      return;
    }

    const url = URL.createObjectURL(image);
    setImagePreview(url);

    return () => URL.revokeObjectURL(url);
  }, [image]);

  const totalWeight = draft.items.reduce(
    (sum, item) => sum + item.estimatedWeight, 0
  );

  const totalFee = draft.items.reduce((sum, item) => {
    const category = categories.find(c => c.id === item.categoryId);

    return sum + item.estimatedWeight * (category?.pricePerKg || 0);
  }, 0);

  function toggleCategory(categoryId: string) {
    setError("");

    setDraft(previous => ({
      ...previous,
      items: previous.items.some(item => item.categoryId === categoryId)
        ? previous.items.filter(item => item.categoryId !== categoryId)
        : [...previous.items, { categoryId, estimatedWeight: 1 }],
    }));
  }

  function updateWeight(categoryId: string, weight: number) {
    setDraft(previous => ({
      ...previous,
      items: previous.items.map(item =>
        item.categoryId === categoryId
          ? { ...item, estimatedWeight: weight }
          : item
      ),
    }));
  }

  function handleImage(file?: File) {
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Select a JPG, PNG or WebP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5 MB.");
      return;
    }

    setImage(file);
  }

  function nextStep() {
    setError("");

    const result =
      step === 0
        ? wasteStepSchema.safeParse(draft.items)
        : step === 1
          ? locationStepSchema.safeParse(draft)
          : scheduleStepSchema.safeParse(draft);

    if (!result.success) {
      setError(result.error.issues[0]?.message || "Check your information.");
      return;
    }

    if (step === 1 && !areas.some(a => a.id === draft.areaId)) {
      setError("Select an available service area.");
      return;
    }

    if (step === 2 && draft.preferredDate < localToday()) {
      setError("Pickup date cannot be in the past.");
      return;
    }

    setStep(previous => Math.min(previous + 1, 3));
  }

  function submitRequest() {
    const result = pickupSchema.safeParse(draft);

    if (!result.success) {
      toast.error(result.error.issues[0]?.message || "Invalid request");
      return;
    }

    if (draft.preferredDate < localToday()) {
      toast.error("Select a valid pickup date.");
      return;
    }

    toast.info(
      "Request validated. Submission will be enabled after backend integration."
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">

      <div>
        <p className="text-xs font-bold tracking-widest text-green-700">
          COLLECTION SERVICE
        </p>

        <h2 className="mt-3 text-3xl font-bold md:text-4xl">
          Request Waste Pickup
        </h2>

        <p className="mt-3 text-slate-600">
          Schedule a collection in four simple steps.
        </p>
      </div>

      <div className="grid grid-cols-4 gap-2 rounded-2xl border bg-white p-4 md:p-6">
        {steps.map(({ label, icon: Icon }, index) => (
          <div key={label} className="flex flex-col items-center gap-3 text-center">
            <div className={`flex h-11 w-11 items-center justify-center rounded-full ${
              index <= step
                ? "bg-[#14532d] text-white"
                : "bg-slate-100 text-slate-400"
            }`}>
              {index < step ? <Check size={20} /> : <Icon size={20} />}
            </div>

            <span className={`text-xs font-semibold sm:text-sm ${
              index === step ? "text-green-900" : "text-slate-500"
            }`}>
              {label}
            </span>
          </div>
        ))}
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[1fr_320px]">

        <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 md:p-8">

          {step === 0 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-2xl font-bold">
                  Select waste categories
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Choose one or more categories and enter estimated weights.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {categories.map(category => {
                  const item = draft.items.find(
                    i => i.categoryId === category.id
                  );

                  return (
                    <article
                      key={category.id}
                      className={`overflow-hidden rounded-2xl border-2 ${
                        item
                          ? "border-green-700"
                          : "border-slate-100"
                      }`}
                    >
                      <button
                        type="button"
                        aria-pressed={Boolean(item)}
                        onClick={() => toggleCategory(category.id)}
                        className="block w-full text-left"
                      >
                        <div className="relative aspect-[16/9] bg-green-50">
                          <Image
                            src={category.image}
                            alt={category.name}
                            fill
                            sizes="(max-width: 640px) 100vw, 400px"
                            className="object-cover"
                          />

                          <div className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full ${
                            item
                              ? "bg-green-800 text-white"
                              : "border bg-white"
                          }`}>
                            {item && <Check size={18} />}
                          </div>
                        </div>

                        <div className="p-4">
                          <h4 className="font-bold">{category.name}</h4>

                          <p className="mt-2 text-sm font-semibold text-green-800">
                            {currency(category.pricePerKg)} / kg
                          </p>
                        </div>
                      </button>

                      {item && (
                        <div className="border-t bg-green-50 p-4">
                          <label
                            htmlFor={`weight-${category.id}`}
                            className="mb-2 block text-xs font-semibold"
                          >
                            Estimated weight (kg)
                          </label>

                          <input
                            id={`weight-${category.id}`}
                            type="number"
                            min="0.1"
                            max="1000"
                            step="0.1"
                            value={item.estimatedWeight || ""}
                            onChange={e => updateWeight(
                              category.id,
                              Number(e.target.value)
                            )}
                            className={inputClass}
                          />
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>

              <div>
                <label htmlFor="description" className="mb-2 block text-sm font-semibold">
                  Additional details (optional)
                </label>

                <textarea
                  id="description"
                  rows={4}
                  maxLength={1000}
                  value={draft.description}
                  onChange={e => setDraft(previous => ({
                    ...previous,
                    description: e.target.value
                  }))}
                  placeholder="Tell us anything useful about your waste..."
                  className={inputClass}
                />
              </div>

              <div>
                <p className="mb-3 text-sm font-semibold">
                  Waste photo (optional)
                </p>

                {imagePreview ? (
                  <div className="relative aspect-video max-w-sm overflow-hidden rounded-2xl border">
                    <Image
                      src={imagePreview}
                      alt="Selected waste preview"
                      fill
                      unoptimized
                      className="object-cover"
                    />

                    <button
                      type="button"
                      aria-label="Remove selected image"
                      onClick={() => setImage(null)}
                      className="absolute right-3 top-3 rounded-full bg-white p-2 shadow"
                    >
                      <X size={20} />
                    </button>
                  </div>
                ) : (
                  <label className="flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed border-slate-200 p-8 text-center hover:bg-green-50">
                    <Upload size={28} className="text-green-800" />

                    <span className="mt-3 text-sm font-semibold">
                      Click to upload a photo
                    </span>

                    <span className="mt-2 text-xs text-slate-500">
                      JPG, PNG or WebP - maximum 5 MB
                    </span>

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      onChange={e => handleImage(e.target.files?.[0])}
                    />
                  </label>
                )}
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-2xl font-bold">Pickup location</h3>
                <p className="mt-2 text-sm text-slate-500">
                  Tell us where the waste should be collected.
                </p>
              </div>

              <div>
                <label htmlFor="area" className="mb-2 block text-sm font-semibold">
                  Service area
                </label>

                <select
                  id="area"
                  value={draft.areaId}
                  onChange={e => setDraft(previous => ({
                    ...previous,
                    areaId: e.target.value
                  }))}
                  className={inputClass}
                >
                  <option value="">Select service area</option>

                  {areas.map(area => (
                    <option key={area.id} value={area.id}>
                      {area.name}
                    </option>
                  ))}
                </select>

                <p className="mt-2 text-xs text-slate-500">
                  Preview service areas. Live availability will come from the server.
                </p>
              </div>

              <div>
                <label htmlFor="address" className="mb-2 block text-sm font-semibold">
                  Complete pickup address
                </label>

                <textarea
                  id="address"
                  rows={5}
                  maxLength={500}
                  value={draft.address}
                  onChange={e => setDraft(previous => ({
                    ...previous,
                    address: e.target.value
                  }))}
                  placeholder="House, road, neighborhood and nearby landmark"
                  className={inputClass}
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-2xl font-bold">Schedule your pickup</h3>

                <p className="mt-2 text-sm text-slate-500">
                  Select your preferred collection date and time.
                </p>
              </div>

              <div>
                <label htmlFor="date" className="mb-2 block text-sm font-semibold">
                  Preferred date
                </label>

                <input
                  id="date"
                  type="date"
                  min={today || undefined}
                  value={draft.preferredDate}
                  onChange={e => setDraft(previous => ({
                    ...previous,
                    preferredDate: e.target.value
                  }))}
                  className={inputClass}
                />
              </div>

              <div>
                <p className="mb-3 text-sm font-semibold">
                  Preferred time slot
                </p>

                <div className="grid gap-3 sm:grid-cols-3">
                  {timeSlots.map(slot => (
                    <button
                      type="button"
                      key={slot.value}
                      aria-pressed={draft.preferredTime === slot.value}
                      onClick={() => setDraft(previous => ({
                        ...previous,
                        preferredTime: slot.value
                      }))}
                      className={`rounded-2xl border p-5 text-left ${
                        draft.preferredTime === slot.value
                          ? "border-green-700 bg-green-50"
                          : "border-slate-200"
                      }`}
                    >
                      <CalendarDays size={22} className="text-green-800" />
                      <p className="mt-3 font-bold">{slot.label}</p>
                      <p className="mt-1 text-xs text-slate-500">{slot.time}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 rounded-xl bg-blue-50 p-4 text-sm leading-6 text-blue-900">
                <Info size={20} className="shrink-0" />
                Your preferred schedule is subject to operator confirmation.
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-2xl font-bold">Review your request</h3>
                <p className="mt-2 text-sm text-slate-500">
                  Confirm all details before submitting.
                </p>
              </div>

              <div className="rounded-2xl border p-5">
                <div className="mb-4 flex justify-between">
                  <h4 className="font-bold">Waste details</h4>

                  <button
                    onClick={() => setStep(0)}
                    className="text-sm font-semibold text-green-800"
                  >
                    Edit
                  </button>
                </div>

                {draft.items.map(item => {
                  const category = categories.find(c => c.id === item.categoryId);

                  return (
                    <div key={item.categoryId} className="flex justify-between gap-3 border-t py-3 text-sm">
                      <span>{category?.name}</span>
                      <span>{item.estimatedWeight} kg</span>
                    </div>
                  );
                })}

                {draft.description && (
                  <p className="mt-3 break-words text-sm text-slate-600">
                    {draft.description}
                  </p>
                )}

                {image && (
                  <p className="mt-3 break-all text-xs text-slate-500">
                    Attached photo: {image.name}
                  </p>
                )}
              </div>

              <div className="rounded-2xl border p-5">
                <div className="mb-4 flex justify-between">
                  <h4 className="font-bold">Pickup location</h4>

                  <button
                    onClick={() => setStep(1)}
                    className="text-sm font-semibold text-green-800"
                  >
                    Edit
                  </button>
                </div>

                <p className="text-sm font-semibold">
                  {areas.find(a => a.id === draft.areaId)?.name}
                </p>

                <p className="mt-2 break-words text-sm text-slate-600">
                  {draft.address}
                </p>
              </div>

              <div className="rounded-2xl border p-5">
                <div className="mb-4 flex justify-between">
                  <h4 className="font-bold">Preferred schedule</h4>

                  <button
                    onClick={() => setStep(2)}
                    className="text-sm font-semibold text-green-800"
                  >
                    Edit
                  </button>
                </div>

                <p className="text-sm">{draft.preferredDate}</p>

                <p className="mt-2 text-sm text-slate-600">
                  {timeSlots.find(s => s.value === draft.preferredTime)?.time}
                </p>
              </div>
            </div>
          )}

          {error && (
            <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="mt-8 flex items-center justify-between gap-3 border-t pt-6">

            {step > 0 ? (
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setStep(previous => previous - 1);
                }}
                className="flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold"
              >
                <ArrowLeft size={17} /> Back
              </button>
            ) : <div />}

            <button
              type="button"
              onClick={step === 3 ? submitRequest : nextStep}
              className="flex items-center gap-2 rounded-xl bg-[#14532d] px-5 py-3.5 text-sm font-semibold text-white hover:bg-green-800"
            >
              {step === 3 ? "Validate Request" : "Continue"}
              <ArrowRight size={17} />
            </button>
          </div>
        </section>

        <aside className="rounded-2xl border border-slate-200 bg-white p-6 xl:sticky xl:top-28">
          <h3 className="text-xl font-bold">Pickup summary</h3>

          <div className="mt-5 space-y-4">
            {draft.items.length === 0 && (
              <p className="text-sm text-slate-500">
                No waste categories selected.
              </p>
            )}

            {draft.items.map(item => {
              const category = categories.find(c => c.id === item.categoryId);

              return (
                <div key={item.categoryId} className="flex justify-between gap-3 text-sm">
                  <div>
                    <p className="font-semibold">{category?.name}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {item.estimatedWeight} kg
                    </p>
                  </div>

                  <span className="font-semibold">
                    {currency(item.estimatedWeight * (category?.pricePerKg || 0))}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex justify-between border-t pt-5 text-sm">
            <span>Total weight</span>
            <strong>{Number(totalWeight.toFixed(2))} kg</strong>
          </div>

          <div className="mt-5 rounded-2xl bg-[#edf4ea] p-5">
            <p className="text-xs font-semibold text-green-800">
              ESTIMATED COLLECTION FEE
            </p>

            <p className="mt-2 text-3xl font-bold text-green-900">
              {currency(totalFee)}
            </p>
          </div>

          <p className="mt-4 text-xs leading-6 text-slate-500">
            Preview pricing. The final collection fee will be based
            on actual measured weight and server-verified rates.
          </p>
        </aside>
      </div>
    </div>
  );
}
