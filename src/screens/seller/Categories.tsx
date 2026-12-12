import { useCategoriesModel } from '@/features/screens/seller/Categories.model';
import { Plus, Pencil, Trash2, Tag, Loader2, Check } from 'lucide-react';
import PageHeader from '@/components/vimi/PageHeader';
import { PrimaryButton, IconButton } from '@/components/vimi/VimiButton';
import HoldToDeleteButton from '@/components/vimi/HoldToDeleteButton';
import { TextInput } from '@/components/vimi/VimiInput';
import { LoadingState, EmptyState, ErrorState } from '@/components/vimi/States';

export default function Categories() {
  const model = useCategoriesModel();
  if (model.variant === 0) {
    const { productsPath } = model;
    return (
      <div className="workspace-page space-y-4">
        <PageHeader title="Kategoriyalar" backTo={productsPath} />
        <LoadingState />
      </div>
    );
  }
  if (model.variant === 1) {
    const { productsPath } = model;
    return (
      <div className="workspace-page space-y-4">
        <PageHeader title="Kategoriyalar" backTo={productsPath} />
        <EmptyState title="Avval biznes tanlang" />
      </div>
    );
  }
  const {
    categories,
    creating,
    savingId,
    error,
    newName,
    editingId,
    editName,
    productsPath,
    load,
    countByCategory,
    create,
  } = model;
  return (
    <div className="workspace-page animate-fade-in space-y-5">
      <PageHeader
        title="Kategoriyalar"
        subtitle="Mahsulotlaringizni biznes kategoriyalari bo‘yicha tartiblang."
        backTo={productsPath}
      />
      {error ? <ErrorState title={error} onRetry={load} /> : null}
      <form onSubmit={create} className="surface-card flex items-center gap-2 p-3">
        <TextInput
          value={newName}
          onChange={model.onChangeNewName}
          placeholder="Yangi kategoriya nomi"
          maxLength={60}
          required
        />
        <PrimaryButton
          type="submit"
          aria-label="Kategoriya qo‘shish"
          className="h-12 px-4"
          disabled={creating || !newName.trim()}
        >
          {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
        </PrimaryButton>
      </form>

      {!error && categories.length === 0 ? (
        <EmptyState
          icon={Tag}
          title="Hozircha kategoriyalar yo'q"
          description="Mahsulotlarni guruhlash uchun kategoriya qo'shing."
        />
      ) : (
        <div className="space-y-2">
          {categories.map((c) => {
            const count = countByCategory(c.id);
            const editing = editingId === c.id;
            return (
              <div
                key={c.id}
                className="flex items-center gap-2 border-b border-border bg-card px-4 py-3 last:border-b-0"
              >
                {editing ? (
                  <>
                    <TextInput
                      value={editName}
                      onChange={model.onChangeEditName}
                      placeholder={c.name}
                      className="flex-1"
                      autoFocus
                    />
                    <IconButton
                      icon={Check}
                      label="Saqlash"
                      onClick={model.onClickSaveEdit(c)}
                      disabled={!!savingId || !editName.trim() || editName.trim() === c.name.trim()}
                    />
                  </>
                ) : (
                  <>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{c.name}</p>
                      <p className="text-xs text-muted-foreground">{count} mahsulot</p>
                    </div>
                    <IconButton icon={Pencil} label="Tahrirlash" onClick={model.onClickEditingId(c)} />
                    <HoldToDeleteButton
                      onConfirm={model.onConfirmC(c)}
                      ariaLabel={`${c.name} kategoriyasini o‘chirish uchun bosib ushlab turing`}
                      iconOnly
                    >
                      <Trash2 className="h-5 w-5" aria-hidden="true" />
                    </HoldToDeleteButton>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
