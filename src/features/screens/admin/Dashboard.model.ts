import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useAdminChannel } from '@/lib/hooks/useAdminChannel';
import { useTableRevision } from '@/lib/store/hooks/useTableRevision';
import React, { useCallback, useEffect } from 'react';
import {
  createAdminCategory,
  deleteAdminCategory,
  getAdminCourierApplications,
  getAdminOverview,
  setAdminCourierApplicationStatus,
  updateAdminCategory,
} from '@/lib/supabase/supabaseAdmin';
import { listPublicCategories } from '@/lib/supabase/supabaseCatalog';
import { useToast } from '@/components/ui/use-toast';

export const EMPTY_CATEGORY = { name: '', icon: '', parentId: '', sortOrder: 0 };

export function useAdminDashboardModel() {
  const [
    {
      section,
      editingId,
      loading,
      saving,
      error,
      courierApplicationsLoading,
      courierApplicationsError,
      updatingCourierId,
    },
    updateView,
  ] = useDraft(
    {
      section: '#overview',
      editingId: null as string | null,
      loading: true,
      saving: false,
      error: '',
      courierApplicationsLoading: true,
      courierApplicationsError: '',
      updatingCourierId: '',
    },
    'Dashboard',
  );
  useEffect(() => {
    const updateSection = () => updateView({ section: window.location.hash || '#overview' });
    updateSection();
    window.addEventListener('hashchange', updateSection);
    return () => window.removeEventListener('hashchange', updateSection);
  }, []);

  useAdminChannel();
  const revision = useTableRevision(
    'admin:businesses',
    'admin:categories',
    'admin:products',
    'admin:courier_profiles',
  );
  const { toast } = useToast();
  const [
    { overview, categories, draft, courierApplications },
    {
      overview: setOverview,
      categories: setCategories,
      draft: setDraft,
      courierApplications: setCourierApplications,
    },
  ] = useScreenFields('AdminDashboard', {
    overview: { businesses: 0, products: 0, categories: 0 },
    categories: [],
    draft: EMPTY_CATEGORY,
    courierApplications: [],
  });

  const load = useCallback(async () => {
    updateView({ loading: true });
    updateView({ error: '' });
    try {
      const [stats, rows] = await Promise.all([getAdminOverview(), listPublicCategories()]);
      setOverview(stats);
      setCategories(rows);
      updateView({ courierApplicationsLoading: true });
      updateView({ courierApplicationsError: '' });
      try {
        setCourierApplications(await getAdminCourierApplications());
      } catch (/** @type {any} */ courierError) {
        updateView({
          courierApplicationsError: courierError?.message || 'Kuryerlik arizalarini yuklab bo‘lmadi.',
        });
      } finally {
        updateView({ courierApplicationsLoading: false });
      }
    } catch (/** @type {any} */ loadError) {
      updateView({ error: loadError?.message || 'Admin ma’lumotlarini yuklab bo‘lmadi.' });
      updateView({ courierApplicationsLoading: false });
    } finally {
      updateView({ loading: false });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load, revision]);

  /** @param {React.FormEvent<HTMLFormElement>} event */
  const currentCategory = categories.find((c) => c.id === editingId);
  const unchanged =
    !draft.name.trim() ||
    (currentCategory &&
      draft.name.trim() === currentCategory.name.trim() &&
      draft.icon === (currentCategory.icon || '') &&
      draft.parentId === (currentCategory.parent_id || '') &&
      draft.sortOrder === (currentCategory.sort_order || 0));
  const saveCategory = async (event) => {
    event.preventDefault();
    if (unchanged || saving) return;
    const name = draft.name.trim();
    if (!name) return;
    if (
      categories.some(
        (category) =>
          category.id !== editingId && category.name.localeCompare(name, undefined, { sensitivity: 'base' }) === 0,
      )
    ) {
      toast({ title: 'Bu kategoriya mavjud', variant: 'destructive' });
      return;
    }
    updateView({ saving: true });
    try {
      const category = editingId
        ? await updateAdminCategory(editingId, {
            name,
            icon: draft.icon,
            parentId: draft.parentId,
            sortOrder: draft.sortOrder,
          })
        : await createAdminCategory({
            name,
            icon: draft.icon,
            parentId: draft.parentId,
            sortOrder: draft.sortOrder,
          });
      setCategories((current) => {
        const next = editingId
          ? current.map((item) => (item.id === editingId ? category : item))
          : [...current, category];
        return next.sort((a, b) => a.name.localeCompare(b.name));
      });
      setOverview((current) => ({ ...current, categories: current.categories + (editingId ? 0 : 1) }));
      setDraft(EMPTY_CATEGORY);
      updateView({ editingId: null });
      toast({ title: editingId ? 'Kategoriya yangilandi' : 'Kategoriya yaratildi' });
    } catch (/** @type {any} */ saveError) {
      toast({ title: saveError?.message || 'Kategoriya saqlanmadi', variant: 'destructive' });
    } finally {
      updateView({ saving: false });
    }
  };

  /** @param {any} category */
  const removeCategory = async (category) => {
    try {
      await deleteAdminCategory(category.id);
      setCategories((current) => current.filter((item) => item.id !== category.id));
      setOverview((current) => ({ ...current, categories: Math.max(0, current.categories - 1) }));
      toast({ title: 'Kategoriya o‘chirildi' });
    } catch (/** @type {any} */ deleteError) {
      toast({ title: deleteError?.message || 'Kategoriya o‘chirilmadi', variant: 'destructive' });
    }
  };

  /** @param {any} application @param {"approved" | "rejected"} status */
  const updateCourierApplication = async (application, status) => {
    const applicant = application.full_name || application.user_id;
    const action = status === 'approved' ? 'tasdiqlash' : 'rad etish';
    if (!window.confirm(`${applicant} kuryerlik arizasini ${action}ni xohlaysizmi?`)) return;
    updateView({ updatingCourierId: application.user_id });
    try {
      await setAdminCourierApplicationStatus(application.user_id, status);
      setCourierApplications((current) => current.filter((item) => item.user_id !== application.user_id));
      toast({ title: status === 'approved' ? 'Kuryerlik ruxsati berildi' : 'Ariza rad etildi' });
    } catch (/** @type {any} */ updateError) {
      toast({ title: updateError?.message || 'Kuryer arizasini yangilab bo‘lmadi', variant: 'destructive' });
    } finally {
      updateView({ updatingCourierId: '' });
    }
  };

  /** @param {any} category */
  const beginEdit = (category) => {
    updateView({ editingId: category.id });
    setDraft({
      name: category.name,
      icon: category.icon || '',
      parentId: category.parent_id || '',
      sortOrder: category.sort_order || 0,
    });
  };

  const cancelEdit = () => {
    updateView({ editingId: null });
    setDraft(EMPTY_CATEGORY);
  };

  /** @type {(field: "name" | "icon") => (event: React.ChangeEvent<HTMLInputElement>) => void} */
  const updateDraft = (field) => (event) => {
    setDraft((current) => ({ ...current, [field]: event.target.value }));
  };

  return {
    section,
    editingId,
    loading,
    saving,
    error,
    courierApplicationsLoading,
    courierApplicationsError,
    updatingCourierId,
    overview,
    categories,
    draft,
    courierApplications,
    load,
    unchanged,
    saveCategory,
    cancelEdit,
    updateDraft,
    onClickUpdateCourierApplication: (application) => () => updateCourierApplication(application, 'rejected'),
    onClickUpdateCourierApplication2: (application) => () => updateCourierApplication(application, 'approved'),
    onChangeDraftParentId: (event) => setDraft((current) => ({ ...current, parentId: event.target.value })),
    onChangeDraftSortOrder: (event) =>
      setDraft((current) => ({ ...current, sortOrder: Number(event.target.value) || 0 })),
    onClickCategory: (category) => () => beginEdit(category),
    onConfirmRemoveCategory: (category) => () => removeCategory(category),
  };
}
