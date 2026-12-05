'use client';

import CategoryTree from "@/components/vimi/CategoryTree";
import { useRouter } from "next/navigation";
import { useTableRevision } from "@/lib/liveTables";
import React, { useEffect, useState } from "react";
import Link from 'next/link';
import { LayoutGrid } from "lucide-react";
import PageHeader from "@/components/vimi/PageHeader";
import { EmptyState, ErrorState, LoadingState } from "@/components/vimi/States";
import { listPublicCategories } from "@/lib/supabaseCatalog";

export default function Categories() {
  const router = useRouter();
  const revision = useTableRevision("categories");
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    const loadCategories = async () => {
      setLoading(true);
      setError("");
      try {
        const rows = (await listPublicCategories());
        if (active) {
          const next = rows || [];
          setCategories(next);
        }
      } catch (loadError) {
        if (active) setError(loadError?.message || "Kategoriyalarni yuklab bo‘lmadi.");
      } finally {
        if (active) setLoading(false);
      }
    };
    loadCategories();
    return () => { active = false; };
  }, [reloadKey, revision]);

  return (
    <div className="workspace-page animate-fade-in space-y-5">
      <PageHeader
        title="Kategoriyalar"
        subtitle="Mahsulotlarni yo‘nalishlar bo‘yicha toping."
        backTo="/"
        action={null}
        className=""
      />

      {loading ? (
        <LoadingState className="" />
      ) : error ? (
        <ErrorState title={error} onRetry={() => setReloadKey((key) => key + 1)} className="" />
      ) : categories.length === 0 ? (
        <EmptyState
          icon={LayoutGrid}
          title="Kategoriyalar hali mavjud emas"
          description="Mahsulot katalogiga o‘tib, barcha mahsulotlarni ko‘rishingiz mumkin."
          className=""
          action={
            <Link href="/catalog" className="text-sm font-medium text-primary hover:underline">
              Mahsulotlarni ko‘rish
            </Link>
          }
        />
      ) : (
        <div className="rounded-2xl border border-border bg-card p-2">
          <CategoryTree categories={categories} onSelect={id => router.push("/catalog?categoryId=" + encodeURIComponent(id))} />
        </div>
      )}
    </div>
  );
}
