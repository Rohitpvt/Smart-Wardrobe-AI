"use client";

import { useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import { getApiErrorMessage } from "@/lib/api-error";
import { CATEGORIES, SEASONS } from "@/types/wardrobe";
import { toast } from "sonner";
import Image from "next/image";
import { m, AnimatePresence } from "framer-motion";
import {
  UploadCloud,
  Image as ImageIcon,
  Zap,
  ScanFace,
  CheckCircle2,
  ShieldCheck,
  FileImage,
} from "lucide-react";

type Step = "select" | "analyzing" | "review";

import { fadeUp, staggerContainer as stagger } from "@/lib/animations";

export default function UploadPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<Step>("select");
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [confidence, setConfidence] = useState<number | null>(null);
  const [isAiGenerated, setIsAiGenerated] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    clothing_type: "",
    category: "",
    color: "",
    pattern: "",
    material: "",
    season: "",
    brand: "",
    notes: "",
    purchase_price: "",
    purchase_date: "",
  });

  const analyzeMutation = useMutation({
    mutationFn: async (file: File) => {
      const data = new FormData();
      data.append("image", file);
      const res = await api.post("/uploads/analyze", data, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 60000, // AI analysis can take longer than the default 10s
      });
      return res.data;
    },
    onSuccess: (data) => {
      setFormData({
        name: data.name || "",
        clothing_type: data.clothing_type || "",
        category: data.category || "",
        color: data.color || "",
        pattern: data.pattern || "",
        material: data.material || "",
        season: data.season || "",
        brand: data.brand || "",
        notes: "",
        purchase_price: "",
        purchase_date: "",
      });
      setConfidence(data.confidence_score);
      setIsAiGenerated(true);
      setStep("review");
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, "AI analysis failed. Please enter details manually."));
      // Fallback to manual entry
      setStep("review");
    },
  });

  const handleFileSelect = useCallback(
    (file: File) => {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("File size must be less than 5MB");
        return;
      }
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        toast.error("File must be JPEG, PNG, or WEBP");
        return;
      }
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target?.result as string);
      reader.readAsDataURL(file);

      // Automatically trigger analysis
      setStep("analyzing");
      analyzeMutation.mutate(file);
    },
    [analyzeMutation]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragActive(false);
      if (e.dataTransfer.files[0]) {
        handleFileSelect(e.dataTransfer.files[0]);
      }
    },
    [handleFileSelect]
  );

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!selectedFile) throw new Error("No file selected");
      const data = new FormData();
      data.append("image", selectedFile);
      Object.entries(formData).forEach(([key, value]) => {
        if (value) data.append(key, value);
      });
      if (confidence !== null) {
        data.append("ai_confidence", confidence.toString());
      }
      data.append("ai_generated", isAiGenerated.toString());

      return api.post("/wardrobe", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    },
    onSuccess: () => {
      toast.success("Item saved to wardrobe!");
      router.push("/wardrobe");
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, "Upload failed"));
    },
  });

  const isFormValid =
    selectedFile && formData.name && formData.clothing_type && formData.category && formData.color;

  const getFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const inputClass =
    "w-full px-4 py-3 rounded-none border border-[rgba(16,16,16,0.14)] bg-[#EFEDE8] text-sm text-[#101010] placeholder:text-[#8A8781] focus:outline-none focus:border-[#101010] transition-colors";
  const labelClass =
    "block text-[10px] font-medium text-[#4A4741] uppercase tracking-[0.18em] mb-2";

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-16">
      {/* ═══ SECTION 1: UPLOAD HERO ═══ */}
      <m.section
        initial="hidden"
        animate="visible"
        variants={fadeUp}
        className="rounded-none p-4 sm:p-6 md:p-12 bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)]"
      >
        <div className="max-w-2xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] flex items-center justify-center text-[#101010]">
              <ScanFace className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-medium text-[#8A8781] tracking-[0.22em] uppercase">
              AI Ingestion
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold uppercase tracking-[-0.03em] text-[#101010] mb-4">
            Upload New Garment
          </h1>
          <p className="text-sm md:text-base text-[#4A4741] leading-relaxed mb-8">
            Add a new piece to your digital wardrobe. Our AI will automatically extract metadata like category, color, material, and season in seconds.
          </p>

          <div className="flex flex-wrap gap-3 text-[10px] font-medium uppercase tracking-[0.18em] text-[#4A4741]">
            <div className="flex items-center gap-2 px-3 py-2 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)]">
              <FileImage className="w-3.5 h-3.5 text-[#8A8781]" />
              JPG, PNG, WEBP
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#101010]" />
              Secure & Private
            </div>
          </div>
        </div>
      </m.section>

      <AnimatePresence mode="wait">
        {step === "select" && (
          <m.div
            key="select"
            initial="hidden"
            animate="visible"
            exit={{ opacity: 0, y: -20, transition: { duration: 0.3 } }}
            variants={fadeUp}
          >
            {/* ═══ SECTION 2: UPLOAD DROPZONE ═══ */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`relative group rounded-none p-6 sm:p-12 md:p-24 text-center cursor-pointer transition-colors duration-300 border ${
                dragActive
                  ? "border-[#101010] bg-[#DCD9D3]"
                  : "border-dashed border-[rgba(16,16,16,0.28)] bg-[#EFEDE8] hover:border-[#101010] hover:bg-[#E4E1DC]"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                aria-label="Upload garment image"
              />

              <div className="relative z-10 flex flex-col items-center justify-center space-y-6 pointer-events-none">
                <div
                  className={`w-16 h-16 sm:w-20 sm:h-20 rounded-none border flex items-center justify-center transition-colors duration-300 ${
                    dragActive
                      ? "bg-[#101010] border-[#101010] text-[#EFEDE8]"
                      : "bg-[#E4E1DC] border-[rgba(16,16,16,0.14)] text-[#101010]"
                  }`}
                >
                  <UploadCloud className="w-7 h-7 sm:w-8 sm:h-8" />
                </div>

                <div>
                  <h3 className="text-xl sm:text-2xl font-extrabold uppercase tracking-[-0.03em] text-[#101010] mb-2">
                    Drag & Drop Your Image Here
                  </h3>
                  <p className="text-sm text-[#4A4741]">
                    or <span className="underline text-[#101010] font-medium">browse files</span> from your device
                  </p>
                </div>

                <p className="text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.18em] pt-4 border-t border-[rgba(16,16,16,0.14)] w-48 mx-auto">
                  Maximum file size: 5MB
                </p>
              </div>
            </div>
          </m.div>
        )}

        {step === "analyzing" && (
          <m.div
            key="analyzing"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, y: -20, transition: { duration: 0.3 } }}
            className="rounded-none p-6 sm:p-12 md:p-24 text-center bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] relative overflow-hidden"
          >
            {/* Scanning Bar */}
            <div className="absolute top-0 left-0 w-full h-1 bg-[#101010] animate-pulse" />

            <div className="relative z-10 flex flex-col items-center justify-center space-y-6 sm:space-y-8">
              {/* Preview */}
              <div className="relative w-36 h-36 sm:w-48 sm:h-48 rounded-none overflow-hidden border border-[rgba(16,16,16,0.14)] bg-[#E4E1DC]">
                {preview ? (
                  <Image src={preview} alt="Analyzing preview" fill unoptimized={true} className="object-cover" />
                ) : (
                  <div className="w-full h-full bg-[#E4E1DC]" />
                )}
                <div className="absolute inset-0 bg-[#101010]/10 animate-pulse" />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-center gap-2 text-[#101010] mb-2">
                  <Zap className="w-5 h-5 animate-pulse" />
                  <h3 className="text-2xl font-extrabold uppercase tracking-[-0.03em]">
                    AI Analysis in Progress
                  </h3>
                </div>
                <p className="text-sm text-[#4A4741] max-w-md mx-auto leading-relaxed">
                  Our intelligence engine is currently extracting structural metadata, categorizing items, and identifying styling attributes...
                </p>
              </div>
            </div>
          </m.div>
        )}

        {step === "review" && (
          <m.div
            key="review"
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12"
          >
            {/* ═══ SECTION 4: IMAGE PREVIEW (LEFT) ═══ */}
            <m.div variants={fadeUp} className="lg:col-span-5 space-y-6">
              <div className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-4">
                <div className="aspect-[3/4] rounded-none overflow-hidden bg-[#E4E1DC] relative group mb-4 border border-[rgba(16,16,16,0.14)]">
                  {preview && (
                    <Image
                      src={preview}
                      alt="Upload preview"
                      fill
                      unoptimized={true}
                      className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    />
                  )}
                </div>

                <div className="px-1 pb-1">
                  <div className="flex items-center gap-3 text-xs text-[#4A4741] mb-4">
                    <ImageIcon className="w-4 h-4 text-[#8A8781]" />
                    <span className="truncate flex-1">{selectedFile?.name || "Uploaded Image"}</span>
                    <span className="text-[#8A8781]">{selectedFile ? getFileSize(selectedFile.size) : ""}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFile(null);
                      setPreview(null);
                      setStep("select");
                    }}
                    className="ds-btn-secondary w-full"
                  >
                    Choose Different Image
                  </button>
                </div>
              </div>
            </m.div>

            {/* ═══ SECTION 5: AI ANALYSIS RESULTS (RIGHT) ═══ */}
            <m.div variants={stagger} className="lg:col-span-7 space-y-8">
              {/* Review Header */}
              <m.div variants={fadeUp} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-[-0.03em] text-[#101010] mb-2">
                    Review Intelligence
                  </h2>
                  <p className="text-sm text-[#4A4741]">
                    Verify the extracted metadata and finalize your item details.
                  </p>
                </div>
                {confidence !== null && (
                  <div className="flex flex-col items-start sm:items-end px-4 py-2 rounded-none border border-[rgba(16,16,16,0.14)] bg-[#E4E1DC] shrink-0 self-start sm:self-auto">
                    <span className="text-2xl font-extrabold text-[#101010]">{confidence}%</span>
                    <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#8A8781]">
                      AI Confidence
                    </span>
                  </div>
                )}
              </m.div>

              {/* Form Grid */}
              <m.div
                variants={fadeUp}
                className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-4 sm:p-6 md:p-8"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                  {/* Name */}
                  <div className="md:col-span-2">
                    <label className={labelClass}>
                      Item Name <span className="text-[#101010]">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                      placeholder="e.g. Classic Denim Jacket"
                      className={inputClass}
                    />
                  </div>

                  {/* Clothing Type */}
                  <div>
                    <label className={labelClass}>
                      Specific Type <span className="text-[#101010]">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.clothing_type}
                      onChange={(e) => setFormData((p) => ({ ...p, clothing_type: e.target.value }))}
                      placeholder="e.g. Graphic Tee"
                      className={inputClass}
                    />
                  </div>

                  {/* Category */}
                  <div>
                    <label className={labelClass}>
                      Category <span className="text-[#101010]">*</span>
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData((p) => ({ ...p, category: e.target.value }))}
                      className={`${inputClass} appearance-none cursor-pointer`}
                    >
                      <option value="">Select category...</option>
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c.charAt(0) + c.slice(1).toLowerCase()}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Color */}
                  <div>
                    <label className={labelClass}>
                      Primary Color <span className="text-[#101010]">*</span>
                    </label>
                    <div className="relative">
                      {formData.color && (
                        <div
                          className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border border-[rgba(16,16,16,0.14)] z-10"
                          style={{ backgroundColor: formData.color.toLowerCase() }}
                        />
                      )}
                      <input
                        type="text"
                        value={formData.color}
                        onChange={(e) => setFormData((p) => ({ ...p, color: e.target.value }))}
                        placeholder="e.g. Navy Blue"
                        className={`${inputClass} ${formData.color ? "pl-11" : "pl-4"}`}
                      />
                    </div>
                  </div>

                  {/* Season */}
                  <div>
                    <label className={labelClass}>Season</label>
                    <select
                      value={formData.season}
                      onChange={(e) => setFormData((p) => ({ ...p, season: e.target.value }))}
                      className={`${inputClass} appearance-none cursor-pointer`}
                    >
                      <option value="">Select season...</option>
                      {SEASONS.map((s) => (
                        <option key={s} value={s}>
                          {s.replace("_", " ").charAt(0) + s.replace("_", " ").slice(1).toLowerCase()}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Pattern */}
                  <div>
                    <label className={labelClass}>Pattern</label>
                    <input
                      type="text"
                      value={formData.pattern}
                      onChange={(e) => setFormData((p) => ({ ...p, pattern: e.target.value }))}
                      placeholder="e.g. Solid"
                      className={inputClass}
                    />
                  </div>

                  {/* Material */}
                  <div>
                    <label className={labelClass}>Material</label>
                    <input
                      type="text"
                      value={formData.material}
                      onChange={(e) => setFormData((p) => ({ ...p, material: e.target.value }))}
                      placeholder="e.g. Cotton"
                      className={inputClass}
                    />
                  </div>

                  {/* Brand */}
                  <div className="md:col-span-2">
                    <label className={labelClass}>Brand</label>
                    <input
                      type="text"
                      value={formData.brand}
                      onChange={(e) => setFormData((p) => ({ ...p, brand: e.target.value }))}
                      placeholder="e.g. Nike"
                      className={inputClass}
                    />
                  </div>

                  {/* Purchase Price */}
                  <div>
                    <label className={labelClass}>Purchase Price ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.purchase_price}
                      onChange={(e) => setFormData((p) => ({ ...p, purchase_price: e.target.value }))}
                      placeholder="e.g. 59.99"
                      className={inputClass}
                    />
                  </div>

                  {/* Purchase Date */}
                  <div>
                    <label className={labelClass}>Purchase Date</label>
                    <input
                      type="date"
                      value={formData.purchase_date}
                      onChange={(e) => setFormData((p) => ({ ...p, purchase_date: e.target.value }))}
                      className={inputClass}
                    />
                  </div>

                  {/* Notes */}
                  <div className="md:col-span-2">
                    <label className={labelClass}>Additional Notes</label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) => setFormData((p) => ({ ...p, notes: e.target.value }))}
                      placeholder="Add any styling tips or fit notes..."
                      rows={3}
                      className={`${inputClass} resize-none`}
                    />
                  </div>
                </div>
              </m.div>

              {/* ═══ SECTION 6: CONFIRMATION AREA ═══ */}
              <m.div
                variants={fadeUp}
                className="bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none p-4 sm:p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
              >
                <div>
                  <h3 className="text-lg font-extrabold uppercase tracking-[-0.02em] text-[#101010] mb-1 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-[#101010]" />
                    Review Complete
                  </h3>
                  <p className="text-sm text-[#4A4741] max-w-md">
                    Metadata extraction successful. Ensure required fields are populated before saving to your digital wardrobe.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => router.push("/wardrobe")}
                    className="flex-1 sm:flex-none ds-btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => saveMutation.mutate()}
                    disabled={!isFormValid || saveMutation.isPending}
                    className="flex-1 sm:flex-none ds-btn-primary disabled:opacity-50"
                  >
                    {saveMutation.isPending ? "Saving..." : "Save to Wardrobe"}
                  </button>
                </div>
              </m.div>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
