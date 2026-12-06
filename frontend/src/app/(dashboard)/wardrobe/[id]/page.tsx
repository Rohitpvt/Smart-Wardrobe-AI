"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import { getImageUrl } from "@/lib/image-url";
import { toast } from "sonner";
import Image from "next/image";
import { ClothingItem, CATEGORIES, SEASONS } from "@/types/wardrobe";
import { m } from "framer-motion";
import {
  ArrowLeft,
  Edit2,
  Trash2,
  Layers,
  Droplets,
  Wind,
  Sparkles,
  AlertCircle,
  BarChart3,
  ScanFace,
  Shirt,
} from "lucide-react";

import { fadeUp, staggerContainer as stagger } from "@/lib/animations";

export default function ClothingItemDetailPage(props: { params: Promise<{ id: string }> }) {
  const params = use(props.params);
  const router = useRouter();
  const queryClient = useQueryClient();
  const itemId = params.id;
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState<Record<string, string>>({});

  const { data: item, isLoading, error } = useQuery({
    queryKey: ["wardrobe", itemId],
    queryFn: async () => {
      const res = await api.get<ClothingItem>(`/wardrobe/${itemId}`);
      return res.data;
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: Record<string, string>) => api.put(`/wardrobe/${itemId}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wardrobe", itemId] });
      queryClient.invalidateQueries({ queryKey: ["wardrobe"] });
      setEditing(false);
      toast.success("Item updated successfully");
    },
    onError: () => {
      toast.error("Failed to update item");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => api.delete(`/wardrobe/${itemId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wardrobe"] });
      toast.success("Item deleted successfully");
      router.push("/wardrobe");
    },
    onError: () => {
      toast.error("Failed to delete item");
    },
  });

  const startEditing = () => {
    if (!item) return;
    setEditData({
      name: item.name,
      clothing_type: item.clothing_type,
      category: item.category,
      color: item.color,
      pattern: item.pattern || "",
      material: item.material || "",
      season: item.season || "",
      brand: item.brand || "",
      notes: item.notes || "",
      purchase_price: item.purchase_price ? item.purchase_price.toString() : "",
      purchase_date: item.purchase_date || "",
    });
    setEditing(true);
  };

  const fields = [
    { key: "name", label: "Name", required: true },
    { key: "clothing_type", label: "Type", required: true },
    { key: "category", label: "Category", required: true, options: CATEGORIES },
    { key: "color", label: "Color", required: true },
    { key: "pattern", label: "Pattern" },
    { key: "material", label: "Material" },
    { key: "season", label: "Season", options: SEASONS },
    { key: "brand", label: "Brand" },
    { key: "purchase_price", label: "Purchase Price ($)", type: "number" },
    { key: "purchase_date", label: "Purchase Date", type: "date" },
    { key: "notes", label: "Notes" },
  ];

  const inputClass =
    "w-full px-4 py-3 rounded-none border border-[rgba(16,16,16,0.14)] bg-[#EFEDE8] text-sm text-[#101010] focus:outline-none focus:border-[#101010] transition-colors";
  const labelClass =
    "block text-[10px] font-medium text-[#4A4741] uppercase tracking-[0.18em] mb-2";

  /* ─── LOADING SKELETON (ZERO CLS) ─── */
  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto space-y-8 animate-pulse">
        {/* Breadcrumb Skeleton */}
        <div className="h-6 w-32 bg-[#E4E1DC] rounded-none mb-8" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Left Column Skeleton */}
          <div className="lg:col-span-5 space-y-6">
            <div className="aspect-[3/4] rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)]" />
            <div className="grid grid-cols-2 gap-4">
              <div className="h-12 bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none" />
              <div className="h-12 bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none" />
            </div>
          </div>

          {/* Right Column Skeleton */}
          <div className="lg:col-span-7 space-y-8">
            <div>
              <div className="h-10 w-3/4 bg-[#E4E1DC] rounded-none mb-4" />
              <div className="h-6 w-1/2 bg-[#E4E1DC] rounded-none" />
            </div>

            <div className="h-64 bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none" />

            <div className="grid grid-cols-2 gap-4">
              <div className="h-32 bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none" />
              <div className="h-32 bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none" />
              <div className="h-32 bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none" />
              <div className="h-32 bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ─── ERROR STATE ─── */
  if (error || !item) {
    return (
      <div className="max-w-3xl mx-auto py-12 sm:py-24 px-4 sm:px-6 text-center rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)]">
        <div className="w-16 h-16 mx-auto rounded-none bg-[#E4E1DC] flex items-center justify-center border border-[rgba(16,16,16,0.14)] mb-6">
          <AlertCircle className="w-8 h-8 text-[#101010]" />
        </div>
        <h2 className="text-2xl font-extrabold uppercase tracking-[-0.03em] text-[#101010] mb-2">
          Item Not Found
        </h2>
        <p className="text-sm text-[#4A4741] mb-8 max-w-md mx-auto">
          This item may have been deleted or you don&apos;t have permission to view it.
        </p>
        <button
          type="button"
          onClick={() => router.push("/wardrobe")}
          className="ds-btn-primary gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Wardrobe
        </button>
      </div>
    );
  }

  /* ─── CALCULATE AI CONFIDENCE / COMPLETENESS ─── */
  const totalFields = fields.length;
  const filledFields = fields.filter((f) => item[f.key as keyof ClothingItem]).length;
  const completenessScore = Math.round((filledFields / totalFields) * 100);

  return (
    <m.div initial="hidden" animate="visible" variants={stagger} className="max-w-7xl mx-auto space-y-8 pb-16">
      {/* ═══ NAVIGATION ═══ */}
      <m.button
        type="button"
        variants={fadeUp}
        onClick={() => router.push("/wardrobe")}
        className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A4741] hover:text-[#101010] flex items-center gap-3 transition-colors mb-2 group cursor-pointer"
      >
        <div className="w-8 h-8 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] flex items-center justify-center group-hover:border-[#101010] transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </div>
        Back to Wardrobe
      </m.button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* ═══ SECTION 1: HERO DETAIL (LEFT) ═══ */}
        <m.div variants={fadeUp} className="lg:col-span-5 space-y-6">
          <div className="relative aspect-[3/4] rounded-none overflow-hidden bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] group">
            {getImageUrl(item.image_url) ? (
              <Image
                src={getImageUrl(item.image_url) as string}
                alt={item.name}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
                unoptimized={true}
                className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-[#E4E1DC]">
                <Shirt className="w-1/3 h-1/3 text-[#8A8781]" />
              </div>
            )}

            {/* Editorial Badges */}
            <div className="absolute top-4 left-4 right-4 flex justify-between gap-2 z-20 pointer-events-none">
              <span className="px-3 py-1.5 rounded-none bg-[#EFEDE8]/95 border border-[rgba(16,16,16,0.14)] text-[10px] font-medium text-[#101010] uppercase tracking-[0.18em]">
                {item.category}
              </span>
              {item.season && (
                <span className="px-3 py-1.5 rounded-none bg-[#EFEDE8]/95 border border-[rgba(16,16,16,0.14)] text-[10px] font-medium text-[#4A4741] uppercase tracking-[0.18em]">
                  {item.season.replace("_", " ")}
                </span>
              )}
            </div>
          </div>

          {/* ═══ SECTION 4: QUICK ACTIONS ═══ */}
          {!editing && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <button
                type="button"
                onClick={startEditing}
                className="ds-btn-secondary gap-2 w-full"
              >
                <Edit2 className="w-4 h-4" />
                Edit Item
              </button>
              <button
                type="button"
                onClick={() => {
                  toast.error("Are you sure you want to delete this item?", {
                    action: {
                      label: "Delete",
                      onClick: () => deleteMutation.mutate(),
                    },
                  });
                }}
                disabled={deleteMutation.isPending}
                className="flex items-center justify-center gap-2 px-4 py-3.5 rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] text-[11px] font-medium uppercase tracking-[0.18em] text-[#101010] hover:bg-[#101010] hover:text-[#EFEDE8] hover:border-[#101010] transition-colors disabled:opacity-50 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>{deleteMutation.isPending ? "Deleting..." : "Delete"}</span>
              </button>
            </div>
          )}
        </m.div>

        {/* ═══ SECTION 1: HERO DETAIL (RIGHT) ═══ */}
        <m.div variants={stagger} className="lg:col-span-7 space-y-8">
          {editing ? (
            <m.div
              variants={fadeUp}
              className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-4 sm:p-6 md:p-8 space-y-6"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-none bg-[#E4E1DC] flex items-center justify-center text-[#101010] border border-[rgba(16,16,16,0.14)] shrink-0">
                  <Edit2 className="w-4 h-4" />
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold uppercase tracking-[-0.03em] text-[#101010]">
                  Edit Item Profile
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                {fields.map((field) => (
                  <div key={field.key} className={field.key === "notes" ? "md:col-span-2" : ""}>
                    <label className={labelClass}>
                      {field.label} {field.required && <span className="text-[#101010]">*</span>}
                    </label>
                    {field.options ? (
                      <select
                        value={editData[field.key] || ""}
                        onChange={(e) => setEditData((p) => ({ ...p, [field.key]: e.target.value }))}
                        className={`${inputClass} appearance-none cursor-pointer`}
                      >
                        <option value="">Select...</option>
                        {field.options.map((o) => (
                          <option key={o} value={o}>
                            {o.replace("_", " ")}
                          </option>
                        ))}
                      </select>
                    ) : field.key === "notes" ? (
                      <textarea
                        value={editData[field.key] || ""}
                        onChange={(e) => setEditData((p) => ({ ...p, [field.key]: e.target.value }))}
                        rows={4}
                        className={`${inputClass} resize-none`}
                      />
                    ) : (
                      <input
                        type={field.type || "text"}
                        value={editData[field.key] || ""}
                        onChange={(e) => setEditData((p) => ({ ...p, [field.key]: e.target.value }))}
                        className={inputClass}
                      />
                    )}
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 sm:gap-4 pt-4 border-t border-[rgba(16,16,16,0.14)] mt-6">
                <button
                  type="button"
                  onClick={() => updateMutation.mutate(editData)}
                  disabled={updateMutation.isPending}
                  className="ds-btn-primary flex-1 sm:flex-none"
                >
                  {updateMutation.isPending ? "Saving..." : "Save Changes"}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="ds-btn-secondary flex-1 sm:flex-none"
                >
                  Cancel
                </button>
              </div>
            </m.div>
          ) : (
            <>
              {/* Header Info */}
              <m.div variants={fadeUp} className="pb-6 border-b border-[rgba(16,16,16,0.14)]">
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-3">
                  <span className="text-[#101010] text-[11px] font-medium tracking-[0.18em] uppercase">
                    {item.brand || "Unknown Brand"}
                  </span>
                  <span className="text-[#8A8781]">·</span>
                  <span className="text-[#8A8781] text-[11px] uppercase tracking-[0.18em]">
                    {new Date(item.created_at).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </span>
                </div>
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold uppercase tracking-[-0.03em] text-[#101010] mb-4">
                  {item.name}
                </h1>
                <p className="text-sm md:text-base text-[#4A4741] leading-relaxed max-w-2xl">
                  {item.notes ||
                    "No additional notes provided for this item. Add notes to help the AI better understand how you wear this piece."}
                </p>
              </m.div>

              {/* ═══ SECTION 2: AI ANALYSIS PANEL ═══ */}
              <m.div
                variants={fadeUp}
                className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-4 sm:p-6 md:p-8 hover:border-[#101010] transition-colors"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6 sm:mb-8">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-none bg-[#E4E1DC] flex items-center justify-center text-[#101010] border border-[rgba(16,16,16,0.14)]">
                      <ScanFace className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold uppercase tracking-[-0.02em] text-[#101010]">
                        AI Analysis
                      </h3>
                      <p className="text-[10px] uppercase tracking-[0.18em] text-[#8A8781]">
                        Extracted Metadata Attributes
                      </p>
                    </div>
                  </div>

                  {/* AI Confidence Score Indicator */}
                  <div className="flex flex-col items-end">
                    <span className="text-3xl font-extrabold text-[#101010]">{completenessScore}%</span>
                    <span className="text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.18em]">
                      Metadata Score
                    </span>
                  </div>
                </div>

                <div className="space-y-6">
                  {/* Progress Bar */}
                  <div>
                    <div className="flex justify-between text-[10px] uppercase tracking-[0.18em] mb-2">
                      <span className="text-[#8A8781]">Data Completeness</span>
                      <span className="text-[#101010] font-medium">{completenessScore}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-[#DCD9D3] rounded-none overflow-hidden">
                      <m.div
                        initial={{ width: 0 }}
                        animate={{ width: `${completenessScore}%` }}
                        transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
                        className="h-full bg-[#101010] rounded-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-[rgba(16,16,16,0.14)]">
                    <div>
                      <p className="text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.18em] mb-1">
                        Color
                      </p>
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-full border border-[rgba(16,16,16,0.14)] shrink-0"
                          style={{ backgroundColor: item.color.toLowerCase() }}
                        />
                        <span className="text-sm font-semibold text-[#101010]">{item.color}</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.18em] mb-1">
                        Material
                      </p>
                      <span className="text-sm font-semibold text-[#101010]">{item.material || "—"}</span>
                    </div>
                    <div>
                      <p className="text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.18em] mb-1">
                        Pattern
                      </p>
                      <span className="text-sm font-semibold text-[#101010]">{item.pattern || "—"}</span>
                    </div>
                    <div>
                      <p className="text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.18em] mb-1">
                        Type
                      </p>
                      <span className="text-sm font-semibold text-[#101010] truncate block">
                        {item.clothing_type}
                      </span>
                    </div>
                  </div>
                </div>
              </m.div>

              {/* ═══ SECTION 3: STYLE INSIGHTS ═══ */}
              <m.div variants={stagger} className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                <m.div
                  variants={fadeUp}
                  className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-4 sm:p-5 hover:border-[#101010] transition-colors"
                >
                  <div className="w-8 h-8 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] flex items-center justify-center text-[#101010] mb-4">
                    <Layers className="w-4 h-4" />
                  </div>
                  <p className="text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.18em] mb-1">
                    Classification
                  </p>
                  <p className="text-base font-extrabold uppercase tracking-[-0.02em] text-[#101010]">
                    {item.category}
                  </p>
                </m.div>

                <m.div
                  variants={fadeUp}
                  className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-5 hover:border-[#101010] transition-colors"
                >
                  <div className="w-8 h-8 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] flex items-center justify-center text-[#101010] mb-4">
                    <Wind className="w-4 h-4" />
                  </div>
                  <p className="text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.18em] mb-1">
                    Season Suitability
                  </p>
                  <p className="text-base font-extrabold uppercase tracking-[-0.02em] text-[#101010]">
                    {item.season ? item.season.replace("_", " ") : "All Season"}
                  </p>
                </m.div>

                <m.div
                  variants={fadeUp}
                  className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-5 hover:border-[#101010] transition-colors"
                >
                  <div className="w-8 h-8 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] flex items-center justify-center text-[#101010] mb-4">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <p className="text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.18em] mb-1">
                    Wardrobe Role
                  </p>
                  <p className="text-base font-extrabold uppercase tracking-[-0.02em] text-[#101010]">
                    {item.brand ? "Statement Piece" : "Core Basic"}
                  </p>
                </m.div>

                <m.div
                  variants={fadeUp}
                  className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-5 hover:border-[#101010] transition-colors"
                >
                  <div className="w-8 h-8 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] flex items-center justify-center text-[#101010] mb-4">
                    <BarChart3 className="w-4 h-4" />
                  </div>
                  <p className="text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.18em] mb-1">
                    Total Wears
                  </p>
                  <p className="text-base font-extrabold uppercase tracking-[-0.02em] text-[#101010]">
                    {item.worn_count || 0}
                  </p>
                </m.div>
              </m.div>

              {/* ═══ SECTION 5: RELATED ITEMS PLACEHOLDER ═══ */}
              <m.div
                variants={fadeUp}
                className="bg-[#E4E1DC]/50 border border-[rgba(16,16,16,0.14)] rounded-none p-6 sm:p-8 flex flex-col items-center justify-center text-center"
              >
                <div className="w-12 h-12 rounded-none bg-[#EFEDE8] flex items-center justify-center text-[#8A8781] mb-4 border border-[rgba(16,16,16,0.14)]">
                  <Droplets className="w-5 h-5" />
                </div>
                <h3 className="text-base font-extrabold uppercase tracking-[-0.02em] text-[#101010] mb-1">
                  AI Related Pieces
                </h3>
                <p className="text-sm text-[#4A4741] max-w-sm">
                  Our models are learning your style. Personalized outfit pairings for this item will appear here soon.
                </p>
              </m.div>
            </>
          )}
        </m.div>
      </div>
    </m.div>
  );
}
