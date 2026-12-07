import React, { useState } from "react";
import { Image } from "@/components/ui/image";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2, ShoppingBag, ShoppingCart, Store, Tag } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/AuthContext";
import { useCart } from "@/lib/CartContext";
import { getAuthErrorMessage } from "@/lib/supabase";
import { getPublicProductDetails } from "@/lib/supabaseCatalog";
import { useToast } from "@/components/ui/use-toast";
import ConfirmDialog from "./ConfirmDialog";
import Price from "./Price";

// Product result card for search. Shows base business price; branch-specific
// pricing/availability are resolved on the Product Details screen after the
// buyer selects a branch (multiple branches supported).
export default function SearchProductCard({ product, onView, className = undefined }) {
  const { user, navigateToLogin } = useAuth();
  const { addItem } = useCart();
  const { toast } = useToast();
  const [branches, setBranches] = useState([]);
  const [selectedBranchId, setSelectedBranchId] = useState("");
  const [branchDialogOpen, setBranchDialogOpen] = useState(false);
  const [loadingBranches, setLoadingBranches] = useState(false);
  const [adding, setAdding] = useState(false);
  const [conflictOpen, setConflictOpen] = useState(false);
  const [conflictBranchId, setConflictBranchId] = useState("");

  const addToBranch = async (branchId, forceNew = false) => {
    setAdding(true);
    try {
      const result = await addItem(product.product_id, branchId, 1, { forceNew });
      if (result?.conflict) {
        setConflictBranchId(branchId);
        setConflictOpen(true);
        return;
      }
      setBranchDialogOpen(false);
      toast({ title: "Savatga qo'shildi", description: product.name });
    } catch (error) {
      toast({
        title: getAuthErrorMessage(error, "Mahsulot savatga qo‘shilmadi."),
        variant: "destructive",
      });
    } finally {
      setAdding(false);
    }
  };

  const handleAdd = async () => {
    if (!user) {
      navigateToLogin();
      return;
    }

    setLoadingBranches(true);
    try {
      const { branches: activeBranches } = await getPublicProductDetails(product.product_id);
      if (activeBranches.length === 0) {
        toast({ title: "Faol filial topilmadi", variant: "destructive" });
      } else if (activeBranches.length === 1) {
        await addToBranch(activeBranches[0].id);
      } else {
        setBranches(activeBranches);
        setSelectedBranchId("");
        setBranchDialogOpen(true);
      }
    } catch (error) {
      toast({
        title: getAuthErrorMessage(error, "Filiallar yuklanmadi."),
        variant: "destructive",
      });
    } finally {
      setLoadingBranches(false);
    }
  };

  const confirmCartChange = () => {
    setConflictOpen(false);
    if (conflictBranchId) void addToBranch(conflictBranchId, true);
  };

  return (
    <>
      <article className={cn("group overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition hover:-translate-y-0.5 hover:shadow-md", className)}>
        <button type="button" onClick={onView} className="block w-full text-left">
          <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-secondary to-muted">
            {product.image_url ? <Image src={product.image_url} alt={product.name} fittingType="fill" className="h-full w-full transition duration-300 group-hover:scale-105" /> : <div className="flex h-full w-full items-center justify-center"><ShoppingBag className="h-7 w-7 text-muted-foreground/50" /></div>}
            {product.category_name && <span className="absolute left-2.5 top-2.5 max-w-[calc(100%-1.25rem)] truncate rounded-full border border-white/30 bg-background/90 px-2.5 py-1 text-[10px] font-semibold text-foreground shadow-sm backdrop-blur"><Tag className="mr-1 inline h-3 w-3" />{product.category_name}</span>}
          </div>
          <div className="p-2.5">
            <h3 className="line-clamp-2 text-[13px] leading-4 font-medium text-foreground">{product.name}</h3>
            {product.description && (
              <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-muted-foreground">{product.description}</p>
            )}
            <p className="mt-1.5 inline-flex max-w-full items-center gap-1.5 truncate text-[11px] text-muted-foreground">
              <Store className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /><span className="truncate">{product.business_name || "Do'kon"}</span>
            </p>
            <div className="mt-2 border-t border-border/70 pt-2"><Price value={product.price} size="sm" /></div>
          </div>
        </button>
        <div className="px-2.5 pb-2.5">
          <Button
            type="button"
            className="h-8 w-full rounded-lg px-2 text-xs"
            disabled={loadingBranches || adding}
            onClick={() => void handleAdd()}
          >
            {loadingBranches || adding
              ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              : <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />}
            {loadingBranches ? "Filiallar yuklanmoqda..." : adding ? "Qo‘shilmoqda..." : "Savatga qo‘shish"}
          </Button>
        </div>
      </article>

      <Dialog open={branchDialogOpen} onOpenChange={setBranchDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Filialni tanlang</DialogTitle>
            <DialogDescription>{product.name} qaysi filialdan olinishini tanlang.</DialogDescription>
          </DialogHeader>
          <Select value={selectedBranchId} onValueChange={setSelectedBranchId}>
            <SelectTrigger aria-label="Filialni tanlang">
              <SelectValue placeholder="Filialni tanlang" />
            </SelectTrigger>
            <SelectContent>
              {branches.map((branch) => (
                <SelectItem key={branch.id} value={String(branch.id)}>
                  {branch.name}{branch.city ? ` · ${branch.city}` : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setBranchDialogOpen(false)}>
              Bekor qilish
            </Button>
            <Button
              type="button"
              disabled={!selectedBranchId || adding}
              onClick={() => void addToBranch(selectedBranchId)}
            >
              {adding ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ShoppingCart className="h-4 w-4" aria-hidden="true" />}
              Savatga qo‘shish
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={conflictOpen}
        onOpenChange={setConflictOpen}
        title="Savatda boshqa do‘kon mahsuloti bor"
        description="Joriy savatni almashtirib, bu mahsulotni qo‘shishni xohlaysizmi?"
        confirmText="Savatni almashtirish"
        destructive
        onConfirm={confirmCartChange}
      />
    </>
  );
}
