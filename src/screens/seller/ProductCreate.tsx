import React from "react";
import { useRouter } from 'next/navigation';
import { createProduct } from "@/lib/supabaseCatalog";
import { useBusiness } from "@/lib/BusinessContext";
import { useToast } from "@/components/ui/use-toast";
import ProductForm from "@/components/vimi/ProductForm";
import PageHeader from "@/components/vimi/PageHeader";
import { EmptyState } from "@/components/vimi/States";

export default function ProductCreate() {
  const router = useRouter();
  const { selectedBusiness: biz } = useBusiness();
  const productsPath = biz ? `/business/${biz.id}/products` : "/business";
  const { toast } = useToast();

  if (!biz) return (
    <div className="space-y-4">
      <PageHeader title="Yangi mahsulot" backTo={productsPath} />
      <EmptyState title="Avval biznes tanlang" />
    </div>
  );

  const submit = async (data) => {
    const product = await createProduct({ business_id: biz.id, ...data });
    toast({ title: "Mahsulot yaratildi" });
    router.push(`${productsPath}/${product.id}`);
  };

  return <ProductForm businessId={biz.id} onSubmit={submit} submitLabel="Mahsulot yaratish" backTo={productsPath} />;
}