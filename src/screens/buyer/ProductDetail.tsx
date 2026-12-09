'use client';

import React, { useState } from "react";
import { useRouter, useParams } from 'next/navigation';
import { marketplaceApi } from "@/lib/useMarketplace";
import { ShoppingBag, MapPin, Loader2 } from "lucide-react";
import PageHeader from "@/components/vimi/PageHeader";
import Price from "@/components/vimi/Price";
import AvailabilityBadge from "@/components/vimi/AvailabilityBadge";
import { PrimaryButton } from "@/components/vimi/VimiButton";
import { LoadingState, ErrorState } from "@/components/vimi/States";
import { Image } from "@/components/ui/image";
import { useToast } from "@/components/ui/use-toast";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useCart } from "@/lib/CartContext";
import ConfirmDialog from "@/components/vimi/ConfirmDialog";
import CartButton from "@/components/vimi/CartButton";

// Single product detail implementation. Supports both branch-scoped
// (/branch/:branchId/products/:productId) and branch-agnostic (/product/:productId)
// routes. Branch-specific price and availability come from getBranchCatalog;
// when multiple branches exist the buyer selects one before adding to cart.
export default function ProductDetail({ initialProduct = null, initialBusiness = null } = {}) {
  const { branchId, productId } = useParams<Record<string, string>>();
  const router = useRouter();
  const { toast } = useToast();
  const details = marketplaceApi.useProductDetailsQuery(productId);
  const product = details.currentData?.product || initialProduct;
  const business = details.currentData?.business || initialBusiness || initialProduct?.business;
  const branches = details.currentData?.branches || [];
  const selectedBranchId = branches.find(branch => branch.id === branchId)?.id
    || (branches.length === 1 ? branches[0].id : null);
  const catalogQuery = marketplaceApi.useBranchCatalogQuery(selectedBranchId || "", { skip: !selectedBranchId });
  const catalog = catalogQuery.currentData;
  const catalogLoading = catalogQuery.isFetching;
  const catalogError = catalogQuery.isError && "Filial katalogini yuklab bo‘lmadi.";
  const loading = details.isFetching && !product;
  const error = details.error && ('message' in details.error ? details.error.message : 'Mahsulot yuklanmadi.');
  const { addItem } = useCart();
  const [adding, setAdding] = useState(false);
  const [conflictOpen, setConflictOpen] = useState(false);

  if (loading) return <div className="space-y-4"><PageHeader title="Mahsulot" backTo={branchId ? `/branch/${branchId}/products` : "/"} /><LoadingState /></div>;
  if (error) return <div className="space-y-4"><PageHeader title="Mahsulot" backTo={branchId ? `/branch/${branchId}/products` : "/"} /><ErrorState title={error} onRetry={details.refetch} /></div>;

  if (!product) return <ErrorState title="Mahsulot topilmadi" onRetry={details.refetch} />;

  const item = (catalog?.items || []).find((i) => i.product_id === productId);
  const selectedBranch = branches.find((b) => b.id === selectedBranchId);

  const onBranchChange = (v) => {
    // Canonicalize to the branch-scoped route so the link is shareable and
    // back-navigation works from the catalog list.
    router.replace(`/branch/${v}/products/${productId}`);
  };

  const canAdd = item?.available && selectedBranchId && !catalogError;

  const doAdd = async (forceNew) => {
    if (!canAdd || adding) return;
    setAdding(true);
    try {
      const res = await addItem(productId, selectedBranchId, 1, { forceNew });
      if (res && res.conflict) { setConflictOpen(true); return; }
      toast({ title: "Savatga qo'shildi", description: item.name });
    } catch (e) {
      toast({ title: e?.response?.data?.error || "Qo'shib bo'lmadi", variant: "destructive" });
    } finally {
      setAdding(false);
    }
  };
  const onAdd = () => doAdd(false);
  const onConfirmConflict = () => {
    setConflictOpen(false);
    return doAdd(true);
  };

  let availabilityText = "Filialni tanlang";
  if (selectedBranchId) {
    if (catalogLoading && !catalog) availabilityText = "Mavjudlik tekshirilmoqda…";
    else if (catalogError) availabilityText = "Mavjudlikni tekshirib bo‘lmadi";
    else availabilityText = "Mavjud emas";
  }

  return (
    <div className="workspace-page animate-fade-in space-y-5 pb-14 lg:pb-0">
      <PageHeader title={product.name} backTo={branchId ? `/branch/${branchId}/products` : business ? `/store/${business.store_id}` : "/"} />

      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-card lg:grid lg:grid-cols-2">
        <div className="aspect-square w-full bg-secondary lg:aspect-auto lg:min-h-[440px]">
          {product.image_url ? <Image src={product.image_url} alt={product.name} fittingType="fill" className="h-full w-full" /> : <div className="flex h-full w-full items-center justify-center"><ShoppingBag className="h-12 w-12 text-muted-foreground/40" /></div>}
        </div>
        <div className="space-y-3 p-4 sm:p-6 lg:p-8">
          {product.category_name && <p className="text-xs text-muted-foreground">{product.category_name}</p>}
          <p className="text-xl font-semibold">{product.name}</p>
          {business && <button type="button" onClick={() => router.push(`/store/${business.store_id}`)} className="inline-flex items-center gap-1 text-xs text-primary">{business.name}</button>}
          {item ? <Price value={item.effective_price} size="lg" /> : <p className="text-sm text-muted-foreground">{availabilityText}</p>}
          {item && <AvailabilityBadge available={item.available} disabled={item.disabled} hasInventory={item.has_inventory} />}
          {product.description && <p className="whitespace-pre-line pt-1 text-sm text-muted-foreground">{product.description}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="product-branch">Filial</Label>
        {details.isFetching && !details.currentData ? (
          <p role="status" className="text-sm text-muted-foreground">Filiallar yuklanmoqda…</p>
        ) : branches.length === 0 ? (
          <p className="text-sm text-muted-foreground">Faol filiallar yo'q.</p>
        ) : (
          <Select value={selectedBranchId || ""} onValueChange={onBranchChange}>
            <SelectTrigger id="product-branch" className="h-12 rounded-xl bg-secondary/70"><SelectValue placeholder="Filialni tanlang" /></SelectTrigger>
            <SelectContent>
              {branches.map((b) => (
                <SelectItem key={b.id} value={b.id}>
                  {b.name}{b.city ? " · " + b.city : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        {catalogError ? <ErrorState title={catalogError} onRetry={catalogQuery.refetch} /> : null}
        {selectedBranch && (
          <p className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3" />{[selectedBranch.city, selectedBranch.region].filter(Boolean).join(", ")}{selectedBranch.address ? " · " + selectedBranch.address : ""}
          </p>
        )}
      </div>

      {branches.length > 0 && (
        <PrimaryButton className="h-12 w-full" disabled={!canAdd || adding} onClick={onAdd}>
          {adding ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Qo'shilmoqda...</> : canAdd ? "Savatga qo'shish" : availabilityText}
        </PrimaryButton>
      )}

      <ConfirmDialog
        open={conflictOpen}
        onOpenChange={setConflictOpen}
        title="Savatda boshqa do'kon mahsuloti bor"
        description="Joriy savatni tozalab, bu mahsulotni qo'shishni xohlaysizmi?"
        confirmText="Tozalash va qo'shish"
        destructive
        onConfirm={onConfirmConflict}
      />
      <CartButton />
    </div>
  );
}