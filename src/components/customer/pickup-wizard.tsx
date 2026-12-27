"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import WastePhotoUpload from "@/components/customer/waste-photo-upload";
import type { WasteImageUpload } from "@/features/requests/waste-upload.api";
import { useRouter } from "next/navigation";
import { createPickupRequest } from "@/features/requests/request.api";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  CalendarDays,
  MapPin,
  Package,
  ClipboardCheck,
  Plus,
  Minus,
  UploadCloud,
  X,
  Truck,
  Info
} from "lucide-react";

import {
  motion,
  AnimatePresence,
  useReducedMotion
} from "motion/react";

import { toast } from "sonner";
import { useRef } from "react";
import { usePublicCategories } from "@/features/categories/use-public-categories";
import CategoryFeedback from "@/components/categories/category-feedback";
import { usePublicAreas } from "@/features/areas/use-public-areas";

import {
  wasteStepSchema,
  locationStepSchema,
  scheduleStepSchema,
  pickupSchema
} from "@/features/pickup/pickup-schema";

import type { PickupDraft } from "@/types/pickup";

const steps = [
  { label: "Materials", icon: Package },
  { label: "Location", icon: MapPin },
  { label: "Schedule", icon: CalendarDays },
  { label: "Review", icon: ClipboardCheck }
];

const slots = [
  { value: "09:00-12:00", label: "Morning", time: "9 AM - 12 PM" },
  { value: "12:00-15:00", label: "Afternoon", time: "12 PM - 3 PM" },
  { value: "15:00-18:00", label: "Evening", time: "3 PM - 6 PM" }
];




const money = (amount: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 2
  }).format(amount);

function localToday() {
  const d = new Date();

  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0")
  ].join("-");
}

export default function PickupWizard() {

  const reduced = useReducedMotion();
  const router = useRouter();
  const submitLock = useRef(false);
  const [submitting, setSubmitting] = useState(false);

  const [photos, setPhotos] = useState<
    Record<string, WasteImageUpload>
  >({});

  const busyUploads = useRef(new Set<string>());
  const [uploadCount, setUploadCount] = useState(0);

  function updatePhoto(
    categoryId: string,
    image?: WasteImageUpload
  ) {
    setPhotos(previous => {
      const next = { ...previous };

      if (image) {
        next[categoryId] = image;
      } else {
        delete next[categoryId];
      }

      return next;
    });
  }

  function updateUploadBusy(
    categoryId: string,
    busy: boolean
  ) {
    if (busy) {
      busyUploads.current.add(categoryId);
    } else {
      busyUploads.current.delete(categoryId);
    }

    setUploadCount(busyUploads.current.size);
  }

  const {
    areas,
    loading: areasLoading,
    error: areasError,
    reload: reloadAreas
  } = usePublicAreas();

  const {
    categories,
    loading: categoriesLoading,
    error: categoriesError,
    reload: reloadCategories
  } = usePublicCategories();

  const preselectionDone = useRef(false);

  const [step, setStep] = useState(0);
  const [today, setToday] = useState("");
  const [error, setError] = useState("");
  
  

  const [draft, setDraft] = useState<PickupDraft>({
    items: [],
    areaId: "",
    address: "",
    preferredDate: "",
    preferredTime: "",
    description: ""
  });

  useEffect(() => {
    setToday(localToday());
  }, []);

  useEffect(() => {
    if (
      categoriesLoading ||
      categoriesError ||
      preselectionDone.current
    ) return;

    preselectionDone.current = true;

    const id = new URLSearchParams(
      window.location.search
    ).get("category");

    const category = categories.find(
      item => item._id === id || item.slug === id
    );

    if (category) {
      setDraft(previous => ({
        ...previous,
        items: previous.items.length
          ? previous.items
          : [{
              categoryId: category._id,
              estimatedWeight: 1
            }]
      }));
    }
  }, [categories, categoriesLoading, categoriesError]);



  function updateWeight(id: string, weight: number) {

    if (submitLock.current || busyUploads.current.has(id)) {
      return;
    }

    if (!Number.isFinite(weight)) return;

    const safeWeight = Math.min(
      1000,
      Math.max(0, Math.round(weight * 10) / 10)
    );

    if (safeWeight === 0) {
      updatePhoto(id, undefined);
    }


    setDraft(previous => {

      const remaining = previous.items.filter(
        item => item.categoryId !== id
      );

      return {
        ...previous,
        items: safeWeight > 0
          ? [
              ...remaining,
              {
                ...previous.items.find(item => item.categoryId === id),
                categoryId: id,
                estimatedWeight: safeWeight
              }
            ]
          : remaining
      };

    });

    setError("");

  }

  const totalWeight = draft.items.reduce(
    (sum, item) => sum + item.estimatedWeight,
    0
  );

  const estimatedFee = draft.items.reduce((sum, item) => {

    const category = categories.find(
      c => c._id === item.categoryId
    );

    return sum +
      item.estimatedWeight * (category?.pricePerKg ?? 0);

  }, 0);

  function validateStep() {

    if (categoriesLoading || categoriesError) {
      setError("Please load the available categories first.");
      return false;
    }

    if (categories.length === 0) {
      setError("No active waste categories are available.");
      return false;
    }

    setError("");

    const result =
      step === 0
        ? wasteStepSchema.safeParse(draft.items)
        : step === 1
          ? locationStepSchema.safeParse(draft)
          : step === 2
            ? scheduleStepSchema.safeParse(draft)
            : pickupSchema.safeParse(draft);

    if (!result.success) {

      setError(
        result.error.issues[0]?.message ||
        "Please complete the required information."
      );

      return false;

    }

    if (step === 0 || step === 3) {

      if (!draft.items.every(item =>
        categories.some(c => c._id === item.categoryId)
      )) {
        setError("Please select available materials.");
        return false;
      }

    }

    if (step === 1 || step === 3) {

      if (areasLoading || areasError) {
        setError("Please load the available service areas.");
        return false;
      }

      if (areas.length === 0) {
        setError("No active service areas are available.");
        return false;
      }

      if (!areas.some(area => area._id === draft.areaId)) {
        setError("Please select an available service area.");
        return false;
      }

    }

    if (step >= 2 && draft.preferredDate < localToday()) {

      setError("Please select today or a future date.");
      return false;

    }

    return true;

  }

  async function next() {

    if (busyUploads.current.size > 0) {
      setError("Please wait until image uploads finish.");
      return;
    }

    if (submitLock.current) return;

    if (!validateStep()) return;

    if (step < 3) {
      setStep(previous => previous + 1);
      return;
    }

    const parsed = pickupSchema.safeParse(draft);

    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ||
        "Please review your pickup details."
      );
      return;
    }

    submitLock.current = true;
    setSubmitting(true);
    setError("");

    try {

      const result = await createPickupRequest({
        ...parsed.data,
        items: parsed.data.items.map(item => ({
          categoryId: item.categoryId,
          estimatedWeight: item.estimatedWeight,
          description: item.description || "",
          imageUploadId: photos[item.categoryId]?.uploadId
        }))
      });

      if (!result.success || !result.data?._id) {
        throw new Error("Unable to confirm pickup submission");
      }

      toast.success("Pickup request submitted successfully!");

      router.replace(
        `/dashboard/requests/${result.data._id}`
      );

    } catch (err) {

      const message = err instanceof Error
        ? err.message
        : "Unable to submit pickup request";

      setError(
        `${message}. Check My Requests before retrying.`
      );

      toast.error(message);

      submitLock.current = false;
      setSubmitting(false);
    }
  }

  function goBack() {

    if (submitLock.current || busyUploads.current.size > 0) {
      return;
    }

    setError("");
    setStep(previous => Math.max(0, previous - 1));

  }

  return (
    <div className="mx-auto max-w-[1200px]">

      <div className="mb-8 rounded-[24px] bg-[#123b2b] p-7 text-white md:p-10">

        <div className="flex items-center gap-4">

          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[#c4ee91] text-[#123b2b]">
            <Truck size={28}/>
          </span>

          <div>

            <p className="text-xs font-medium uppercase tracking-widest text-[#c4ee91]">
              EcoLoop collection
            </p>

            <h1 className="mt-2 text-2xl font-semibold tracking-tight md:text-4xl">
              Request a pickup.
            </h1>

          </div>

        </div>

        <p className="mt-5 text-sm leading-7 text-white/75">
          Four simple steps to responsible waste collection.
        </p>

      </div>

      {/* PROGRESS */}

      <div className="mb-8 grid grid-cols-4 gap-2 rounded-2xl border border-slate-200 bg-white p-4 md:p-6">

        {steps.map(({ label, icon: Icon }, i) => (

          <div key={label} className="text-center">

            <div className={`mx-auto grid h-10 w-10 place-items-center rounded-full ${
              i <= step
                ? "bg-[#123b2b] text-white"
                : "bg-[#f1f3ed] text-slate-500"
            }`}>

              {i < step
                ? <Check size={19}/>
                : <Icon size={19}/>
              }

            </div>

            <p
              aria-current={i === step ? "step" : undefined}
              className="mt-3 text-[11px] font-semibold md:text-sm"
            >
              {label}
            </p>

            <div className={`mt-4 h-1 rounded-full ${
              i <= step ? "bg-[#28724d]" : "bg-slate-100"
            }`}/>

          </div>

        ))}

      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[1fr_330px]">

        <section className="min-w-0 rounded-[24px] border border-slate-200 bg-white p-5 md:p-8">

          <AnimatePresence mode="wait">

            <motion.div
              key={step}
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : .22 }}
            >

              {/* MATERIALS */}

              {step === 0 && (

                <>

                  <h2 className="text-2xl font-semibold tracking-tight text-[#123b2b]">
                    What are we collecting?
                  </h2>

                  <p className="mt-2 text-sm text-slate-500">
                    Select your materials and estimated weight.
                  </p>

                  <div className="mt-7">
                    <CategoryFeedback
                      loading={categoriesLoading}
                      error={categoriesError}
                      empty={categories.length === 0}
                      reload={reloadCategories}
                    />
                  </div>

                  <div className="mt-7 grid gap-4 sm:grid-cols-2">

                    {!categoriesLoading && !categoriesError && categories.map(category => {

                      const weight = draft.items.find(
                        item => item.categoryId === category._id
                      )?.estimatedWeight ?? 0;

                      return (

                        <article
                          key={category._id}
                          className={`overflow-hidden rounded-2xl border-2 transition-colors ${
                            weight > 0
                              ? "border-[#28724d] bg-[#f8fbf5]"
                              : "border-slate-100"
                          }`}
                        >

                          <div className="relative aspect-[16/9] overflow-hidden bg-[#f1f3ed]">

                            <Image
                              src={category.image}
                              alt={category.name}
                              fill
                              sizes="(max-width:640px) 100vw, 350px"
                              className="object-cover"
                            />

                            {weight > 0 && (

                              <span className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-[#123b2b] text-white">
                                <Check size={18}/>
                              </span>

                            )}

                          </div>

                          <div className="p-4">

                            <h3 className="font-semibold text-[#123b2b]">
                              {category.name}
                            </h3>

                            <p className="mt-2 text-xs text-slate-500">
                              {money(category.pricePerKg)} / kg
                            </p>

                            <div className="mt-5 flex items-center gap-2">

                              <button
                                type="button"
                                aria-label={`Decrease ${category.name} weight`}
                                disabled={weight === 0 || submitting || busyUploads.current.has(category._id)}
                                onClick={() => updateWeight(category._id, weight - 1)}
                                className="pickup-weight-button"
                              >
                                <Minus size={18}/>
                              </button>

                              <input
                                type="number"
                                aria-label={`${category.name} weight in kilograms`}
                                min={0}
                                max={1000}
                                step={0.1}
                                value={weight}
                                disabled={submitting || busyUploads.current.has(category._id)}
                                onChange={event => updateWeight(
                                  category._id,
                                  Number(event.target.value)
                                )}
                                className="min-w-0 w-full rounded-lg border border-slate-200 p-2 text-center text-sm"
                              />

                              <span className="text-xs text-slate-500">
                                kg
                              </span>

                              <button
                                type="button"
                                aria-label={`Increase ${category.name} weight`}
                                disabled={weight >= 1000 || submitting || busyUploads.current.has(category._id)}
                                onClick={() => updateWeight(category._id, weight + 1)}
                                className="pickup-weight-button"
                              >
                                <Plus size={18}/>
                              </button>

                            </div>
                            {weight > 0 && (
                              <div className="mt-4 border-t border-slate-200 pt-4">
                                <WastePhotoUpload
                                  value={photos[category._id]}
                                  disabled={submitting}
                                  onChange={image =>
                                    updatePhoto(category._id, image)
                                  }
                                  onBusyChange={busy =>
                                    updateUploadBusy(category._id, busy)
                                  }
                                />

                                <div className="mt-4"/>

<label
                                  htmlFor={`description-${category._id}`}
                                  className="text-xs font-semibold text-[#123b2b]"
                                >
                                  Material notes (optional)
                                </label>

                                <textarea
                                  id={`description-${category._id}`}
                                  value={draft.items.find(
                                    item => item.categoryId === category._id
                                  )?.description || ""}
                                  maxLength={1000}
                                  rows={3}
                                  placeholder="Describe this material..."
                                  onChange={event => {
                                    const description = event.target.value;

                                    setDraft(previous => ({
                                      ...previous,
                                      items: previous.items.map(item =>
                                        item.categoryId === category._id
                                          ? { ...item, description }
                                          : item
                                      )
                                    }));
                                  }}
                                  className="mt-2 w-full resize-y rounded-lg border border-slate-200 bg-white p-3 text-sm outline-none focus:border-[#28724d]"
                                />
                              </div>
                            )}


                          </div>

                        </article>

                      );

                    })}

                  </div>

                  <div className="mt-8">

                    <label htmlFor="pickup-description" className="pickup-label">
                      Additional notes (optional)
                    </label>

                    <textarea
                      id="pickup-description"
                      value={draft.description}
                      maxLength={1000}
                      onChange={event => setDraft(previous => ({
                        ...previous,
                        description: event.target.value
                      }))}
                      placeholder="Anything we should know about your waste?"
                      className="pickup-field min-h-28"
                    />

                  </div>

                  

                </>

              )}

              {/* LOCATION */}

              {step === 1 && (

                <>

                  <h2 className="text-2xl font-semibold text-[#123b2b]">
                    Where should we collect?
                  </h2>

                  <p className="mt-2 text-sm text-slate-500">
                    Choose your service area and collection address.
                  </p>

                  <div className="mt-8 space-y-6">

                    <div>

                      {areasError && (
  <div role="alert" className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">
    <p>{areasError}</p>
    <button
      type="button"
      onClick={reloadAreas}
      className="mt-2 font-semibold underline"
    >
      Retry loading areas
    </button>
  </div>
)}

{!areasLoading && !areasError && areas.length === 0 && (
  <p className="mb-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
    No collection coverage is currently available.
  </p>
)}

<label htmlFor="area" className="pickup-label">
                        Service area
                      </label>

                      <select
                        id="area" disabled={areasLoading || !!areasError || areas.length === 0}
                        value={draft.areaId}
                        onChange={event => setDraft(previous => ({
                          ...previous,
                          areaId: event.target.value
                        }))}
                        className="pickup-field"
                      >

                        <option value="">
  {areasLoading
    ? "Loading service areas..."
    : areasError
      ? "Unable to load areas"
      : areas.length === 0
        ? "No service areas available"
        : "Select service area"}
</option>

                        {areas.map(area => (
                          <option key={area._id} value={area._id}>
                            {area.name} - {area.city}
                          </option>
                        ))}

                      </select>

                    </div>

                    <div>

                      <label htmlFor="address" className="pickup-label">
                        Collection address
                      </label>

                      <textarea
                        id="address"
                        value={draft.address}
                        maxLength={500}
                        onChange={event => setDraft(previous => ({
                          ...previous,
                          address: event.target.value
                        }))}
                        placeholder="House, road, area and nearby landmark"
                        className="pickup-field min-h-32"
                      />

                    </div>

                    <div className="flex gap-3 rounded-xl bg-[#f1f3ed] p-5 text-sm text-[#123b2b]">

                      <MapPin size={22} className="shrink-0"/>

                      Provide a clear address so the assigned
                      operator can locate your pickup point.

                    </div>

                  </div>

                </>

              )}

              {/* SCHEDULE */}

              {step === 2 && (

                <>

                  <h2 className="text-2xl font-semibold text-[#123b2b]">
                    When works for you?
                  </h2>

                  <p className="mt-2 text-sm text-slate-500">
                    Choose your preferred collection date and time.
                  </p>

                  <div className="mt-8">

                    <label htmlFor="pickup-date" className="pickup-label">
                      Preferred date
                    </label>

                    <input
                      id="pickup-date"
                      type="date"
                      min={today || undefined}
                      value={draft.preferredDate}
                      onChange={event => setDraft(previous => ({
                        ...previous,
                        preferredDate: event.target.value
                      }))}
                      className="pickup-field"
                    />

                  </div>

                  <fieldset className="mt-8">

                    <legend className="pickup-label">
                      Preferred time slot
                    </legend>

                    <div className="grid gap-3 sm:grid-cols-3">

                      {slots.map(slot => (

                        <button
                          type="button"
                          key={slot.value}
                          aria-pressed={draft.preferredTime === slot.value}
                          onClick={() => setDraft(previous => ({
                            ...previous,
                            preferredTime: slot.value
                          }))}
                          className={`rounded-xl border-2 p-5 text-left ${
                            draft.preferredTime === slot.value
                              ? "border-[#28724d] bg-[#e4efdf]"
                              : "border-slate-100"
                          }`}
                        >

                          <CalendarDays size={24} className="text-[#28724d]"/>

                          <p className="mt-4 font-semibold">
                            {slot.label}
                          </p>

                          <p className="mt-2 text-xs text-slate-500">
                            {slot.time}
                          </p>

                        </button>

                      ))}

                    </div>

                  </fieldset>

                  <p className="mt-6 text-xs leading-6 text-slate-500">
                    The final collection schedule is confirmed
                    after your request is reviewed.
                  </p>

                </>

              )}

              {/* REVIEW */}

              {step === 3 && (

                <>

                  <CheckCircle2 size={42} className="text-[#28724d]"/>

                  <h2 className="mt-5 text-2xl font-semibold text-[#123b2b]">
                    Review your pickup.
                  </h2>

                  <p className="mt-2 text-sm text-slate-500">
                    Check your information before continuing.
                  </p>

                  <div className="mt-8 space-y-4">

                    <div className="pickup-review-card">

                      <div className="flex items-center justify-between">

                        <h3 className="font-semibold">Materials</h3>

                        <button
                          type="button"
                          disabled={submitting} onClick={() => setStep(0)}
                          className="text-sm font-medium text-[#28724d]"
                        >
                          Edit
                        </button>

                      </div>

                      {draft.items.map(item => (

                        <div key={item.categoryId} className="mt-4 flex justify-between gap-3 text-sm">

                          <span>
                            {categories.find(c => c._id === item.categoryId)?.name}
                          </span>

                          <div className="text-right">
                            <strong>{item.estimatedWeight} kg</strong>

                            {photos[item.categoryId] && (
                              <div className="relative ml-auto mt-3 h-24 w-32 overflow-hidden rounded-lg border border-slate-200">
                                <Image
                                  src={photos[item.categoryId].url}
                                  alt="Waste material photograph"
                                  fill
                                  sizes="128px"
                                  className="object-cover"
                                />
                              </div>
                            )}
                            {item.description && (
                              <p className="mt-2 max-w-60 break-words text-xs text-slate-500">
                                {item.description}
                              </p>
                            )}
                          </div>

                        </div>

                      ))}

                      {draft.description && (
                        <p className="mt-4 break-words text-sm text-slate-600">
                          {draft.description}
                        </p>
                      )}

                      

                    </div>

                    <div className="pickup-review-card">

                      <div className="flex justify-between">

                        <h3 className="font-semibold">Location</h3>

                        <button
                          type="button"
                          disabled={submitting} onClick={() => setStep(1)}
                          className="text-sm font-medium text-[#28724d]"
                        >
                          Edit
                        </button>

                      </div>

                      <p className="mt-4 text-sm font-medium">
                        {areas.find(area => area._id === draft.areaId)?.name}
                      </p>

                      <p className="mt-2 break-words text-sm text-slate-600">
                        {draft.address}
                      </p>

                    </div>

                    <div className="pickup-review-card">

                      <div className="flex justify-between">

                        <h3 className="font-semibold">Schedule</h3>

                        <button
                          type="button"
                          disabled={submitting} onClick={() => setStep(2)}
                          className="text-sm font-medium text-[#28724d]"
                        >
                          Edit
                        </button>

                      </div>

                      <p className="mt-4 text-sm">
                        {draft.preferredDate}
                      </p>

                      <p className="mt-2 text-sm text-slate-600">
                        {slots.find(slot => slot.value === draft.preferredTime)?.time}
                      </p>

                    </div>

                  </div>

                </>

              )}

            </motion.div>

          </AnimatePresence>

          {error && (

            <div role="alert" className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>

          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-6">

            <button
              type="button"
              disabled={step === 0 || submitting || uploadCount > 0}
              onClick={goBack}
              className="flex min-h-12 items-center gap-2 rounded-lg border border-slate-200 px-5 text-sm font-medium disabled:opacity-40"
            >
              <ArrowLeft size={18}/>
              Back
            </button>

            <button
              type="button"
              onClick={next} disabled={submitting || uploadCount > 0 || categoriesLoading || !!categoriesError || categories.length === 0}
              className="flex min-h-12 items-center gap-3 rounded-lg bg-[#123b2b] px-6 text-sm font-semibold text-white hover:bg-[#09291f] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Submitting..." : uploadCount > 0 ? "Uploading photographs..." : step === 3 ? "Submit Pickup Request" : "Continue"}
              <ArrowRight size={18}/>
            </button>

          </div>

        </section>

        {/* LIVE SUMMARY */}

        <aside className="rounded-[24px] border border-slate-200 bg-white p-6 xl:sticky xl:top-28">

          <h2 className="text-lg font-semibold text-[#123b2b]">
            Pickup summary
          </h2>

          <p className="mt-2 text-xs text-slate-500">
            Your estimated collection details.
          </p>

          <div className="mt-6 space-y-4">

            {draft.items.length === 0 && (

              <div className="rounded-xl bg-[#f1f3ed] p-5 text-center text-sm text-slate-500">
                No materials selected yet.
              </div>

            )}

            {draft.items.map(item => {

              const category = categories.find(
                c => c._id === item.categoryId
              );

              return (

                <div key={item.categoryId} className="flex justify-between gap-3 text-sm">

                  <div>

                    <p className="font-medium">
                      {category?.name}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {item.estimatedWeight} kg
                    </p>

                  </div>

                  <strong>
                    {money(item.estimatedWeight * (category?.pricePerKg ?? 0))}
                  </strong>

                </div>

              );

            })}

          </div>

          <div className="mt-6 border-t border-slate-100 pt-5">

            <div className="flex justify-between text-sm">

              <span className="text-slate-500">
                Total estimated weight
              </span>

              <strong>{Math.round(totalWeight * 10) / 10} kg</strong>

            </div>

          </div>

          <div className="mt-6 rounded-2xl bg-[#123b2b] p-6 text-white">

            <p className="text-xs text-white/70">
              Estimated collection fee
            </p>

            <p className="mt-3 text-3xl font-semibold text-[#c4ee91]">
              {money(estimatedFee)}
            </p>

          </div>

          <div className="mt-5 flex gap-2 text-xs leading-6 text-slate-500">

            <Info size={17} className="mt-1 shrink-0"/>

            Final fees are calculated using actual collected
            weight and applicable category rates.

          </div>

          <p className="mt-4 text-xs text-amber-700">
            Live category rates and service area availability.
          </p>

        </aside>

      </div>

    </div>
  );
}





