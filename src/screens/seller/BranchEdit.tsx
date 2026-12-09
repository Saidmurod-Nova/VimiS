import React, { useEffect, useState } from "react";
import { useRouter, useParams } from 'next/navigation';
import { getBranch as getBranchSupabase, updateBranch as updateBranchSupabase } from "@/lib/supabaseCatalog";
import PageHeader from "@/components/vimi/PageHeader";
import BranchForm from "@/components/vimi/BranchForm";
import { useToast } from "@/components/ui/use-toast";
import { LoadingState, EmptyState, ErrorState } from "@/components/vimi/States";

export default function BranchEdit() {
  const { id, businessId, branchId } = useParams();
  const ownerBusinessId = businessId || id;
  const router = useRouter();
  const { toast } = useToast();
  const [branch, setBranch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      setError("");
      try {
        const record = (await getBranchSupabase(branchId));
        setBranch(record?.business_id === ownerBusinessId ? record : null);
      } catch (e) {
        console.error("Filialni yuklab bo‘lmadi.", e);
        setError(e?.message || "Filialni yuklab bo‘lmadi.");
      } finally { setLoading(false); }
    })();
  }, [branchId, ownerBusinessId]);

  const onSubmit = async (data) => {
    setSaving(true);
    const payload: Record<string, unknown> = { branch_id: branchId, name: data.name, address: data.address, phone: data.phone, working_hours: data.working_hours, latitude: data.latitude, longitude: data.longitude };
    if (data.geo) { payload.geo_area_id = data.geo.geo_area_id; payload.country = data.geo.country; payload.region = data.geo.region; payload.city = data.geo.city; payload.district = data.geo.district; }
    try {
      const { branch_id, ...patch } = payload;
      await updateBranchSupabase(branchId, patch);
      toast({ title: "Filial yangilandi" });
      router.push(`/business/${ownerBusinessId}/branches/${branchId}`);
    } catch (err) {
      toast({ title: err.response?.data?.error || "Yangilanmadi", variant: "destructive" });
    } finally { setSaving(false); }
  };

  if (loading) return <div className="space-y-4"><PageHeader title="Tahrirlash" backTo={`/business/${ownerBusinessId}/branches/${branchId}`} /><LoadingState /></div>;
  if (error) return <div className="space-y-4"><PageHeader title="Tahrirlash" backTo={`/business/${ownerBusinessId}/branches/${branchId}`} /><ErrorState title={error} /></div>;
  if (!branch) return <div className="space-y-4"><PageHeader title="Tahrirlash" backTo={`/business/${ownerBusinessId}/branches/${branchId}`} /><EmptyState title="Filial topilmadi" /></div>;
  return <div className="animate-fade-in space-y-6"><PageHeader title="Filialni tahrirlash" backTo={`/business/${ownerBusinessId}/branches/${branchId}`} /><BranchForm initial={branch} onSubmit={onSubmit} loading={saving} submitLabel="Saqlash" /></div>;
}