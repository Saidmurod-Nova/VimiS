import { useScreenFields } from '@/lib/store/hooks/useScreenFields';

import { useDraft } from '@/lib/store/hooks/useDraft';
import { useTableRevision } from '@/lib/store/hooks/useTableRevision';
import { useCallback, useEffect, useMemo } from 'react';
import { isSupabaseMode, requireSupabase } from '@/lib/supabase/supabase';
import { useToast } from '@/components/ui/use-toast';

export type DataField = {
  key: string;
  label: string;
  type: string;
  options?: string[];
  reference?: string;
  required?: boolean;
  defaultValue?: string | number | boolean;
};
export type DataTable = {
  key: string;
  entity?: string;
  label: string;
  title: string;
  search: string;
  supabaseOnly?: boolean;
  readOnly?: boolean;
  fields: DataField[];
};
export const field = (key, label, type = 'text', options: Partial<DataField> = {}): DataField => ({
  key,
  label,
  type,
  ...options,
});
export const fk = (key, label, table, options = {}) =>
  field(key, label, 'reference', { reference: table, ...options });
export const enumField = (key, label, options, defaultValue = '') =>
  field(key, label, 'select', { options, defaultValue });
export const TABLES: DataTable[] = [
  {
    key: 'businesses',
    entity: 'Business',
    label: 'Bizneslar',
    title: 'name',
    search: 'name',
    fields: [
      field('name', 'Nomi', 'text', { required: true }),
      field('description', 'Tavsif', 'textarea'),
      field('logo_url', 'Logo URL'),
      fk('category_id', 'Kategoriya', 'categories'),
      field('category_name', 'Kategoriya nomi'),
      field('store_id', 'Do‘kon ID', 'text', { required: true }),
      field('is_active', 'Faol', 'boolean', { defaultValue: true }),
      field('low_stock_threshold', 'Kam qoldiq chegarasi', 'number', { defaultValue: 5 }),
    ],
  },
  {
    key: 'branches',
    entity: 'Branch',
    label: 'Filiallar',
    title: 'name',
    search: 'name',
    fields: [
      fk('business_id', 'Biznes', 'businesses', { required: true }),
      field('name', 'Nomi', 'text', { required: true }),
      field('owner_id', "Mas'ul foydalanuvchi ID"),
      fk('geo_area_id', 'Hudud', 'geo_areas'),
      field('country', 'Mamlakat'),
      field('region', 'Viloyat'),
      field('city', 'Shahar'),
      field('district', 'Tuman'),
      field('address', 'Manzil'),
      field('latitude', 'Kenglik', 'number'),
      field('longitude', 'Uzunlik', 'number'),
      field('phone', 'Telefon'),
      field('working_hours', 'Ish vaqti'),
      field('is_active', 'Faol', 'boolean', { defaultValue: true }),
    ],
  },
  {
    key: 'products',
    entity: 'Product',
    label: 'Mahsulotlar',
    title: 'name',
    search: 'name',
    fields: [
      fk('business_id', 'Biznes', 'businesses', { required: true }),
      fk('category_id', 'Mahsulot kategoriyasi', 'product_categories'),
      field('category_name', 'Kategoriya nomi'),
      field('name', 'Nomi', 'text', { required: true }),
      field('description', 'Tavsif', 'textarea'),
      field('image_url', 'Rasm URL'),
      field('price', 'Narxi', 'number', { required: true }),
      field('is_active', 'Faol', 'boolean', { defaultValue: true }),
    ],
  },
  {
    key: 'categories',
    entity: 'Category',
    label: 'Kategoriyalar',
    title: 'name',
    search: 'name',
    fields: [
      field('name', 'Nomi', 'text', { required: true }),
      field('icon', 'Belgisi'),
      fk('parent_id', 'Ota kategoriya', 'categories'),
      field('sort_order', 'Tartib', 'number', { defaultValue: 0 }),
    ],
  },
  {
    key: 'product_categories',
    entity: 'ProductCategory',
    label: 'Biznes kategoriyalari',
    title: 'name',
    search: 'name',
    fields: [
      fk('business_id', 'Biznes', 'businesses', { required: true }),
      field('name', 'Nomi', 'text', { required: true }),
    ],
  },
  {
    key: 'branch_inventory',
    entity: 'BranchInventory',
    label: 'Ombor qoldiqlari',
    title: 'id',
    search: 'id',
    fields: [
      fk('branch_id', 'Filial', 'branches', { required: true }),
      fk('product_id', 'Mahsulot', 'products', { required: true }),
      fk('business_id', 'Biznes', 'businesses', { required: true }),
      field('owner_id', "Mas'ul foydalanuvchi ID"),
      field('stock', 'Qoldiq', 'number', { required: true, defaultValue: 0 }),
      field('price_override', 'Maxsus narx', 'number'),
      field('is_available', 'Mavjud', 'boolean', { defaultValue: true }),
    ],
  },
  {
    key: 'orders',
    entity: 'Order',
    label: 'Buyurtmalar',
    title: 'order_number',
    search: 'order_number',
    fields: [
      field('order_number', 'Buyurtma raqami', 'text', { required: true }),
      field('user_id', 'Xaridor ID', 'text', { required: true }),
      fk('business_id', 'Biznes', 'businesses', { required: true }),
      fk('branch_id', 'Filial', 'branches', { required: true }),
      field('business_name', 'Biznes nomi'),
      field('branch_name', 'Filial nomi'),
      enumField('status', 'Holati', ['pending', 'accepted', 'preparing', 'completed', 'cancelled'], 'pending'),
      field('delivery_address', 'Yetkazish manzili', 'textarea'),
      field('delivery_latitude', 'Yetkazish kengligi', 'number'),
      field('delivery_longitude', 'Yetkazish uzunligi', 'number'),
      field('buyer_name_snapshot', 'Xaridor ismi'),
      field('buyer_phone_snapshot', 'Xaridor telefoni'),
      field('payment_method', 'To‘lov usuli'),
      field('subtotal', 'Mahsulotlar jami', 'number', { defaultValue: 0 }),
      field('delivery_fee', 'Yetkazish haqi', 'number', { defaultValue: 0 }),
      field('total', 'Jami', 'number', { required: true }),
      field('item_count', 'Mahsulot soni', 'number', { defaultValue: 0 }),
      field('notes', 'Izoh', 'textarea'),
      field('cancellation_reason', 'Bekor qilish sababi', 'textarea'),
      field('accepted_at', 'Qabul qilingan vaqt', 'datetime'),
      field('preparing_at', 'Tayyorlanish vaqti', 'datetime'),
      field('completed_at', 'Yakunlangan vaqt', 'datetime'),
      field('cancelled_at', 'Bekor qilingan vaqt', 'datetime'),
    ],
  },
  {
    key: 'order_items',
    entity: 'OrderItem',
    label: 'Buyurtma tarkibi',
    title: 'product_name',
    search: 'product_name',
    fields: [
      fk('order_id', 'Buyurtma', 'orders', { required: true }),
      fk('product_id', 'Mahsulot', 'products'),
      field('product_name', 'Mahsulot nomi', 'text', { required: true }),
      field('unit_price', 'Birlik narxi', 'number', { required: true }),
      field('quantity', 'Miqdor', 'number', { required: true }),
      field('subtotal', 'Jami', 'number', { required: true }),
      field('image_url', 'Rasm URL'),
    ],
  },
  {
    key: 'geo_areas',
    entity: 'GeoArea',
    label: 'Hududlar',
    title: 'name',
    search: 'name',
    fields: [
      fk('parent_id', 'Ota hudud', 'geo_areas'),
      enumField('type', 'Hudud turi', ['country', 'region', 'district', 'city'], 'country'),
      field('name', 'Nomi', 'text', { required: true }),
      field('code', 'Kodi'),
    ],
  },
  {
    key: 'addresses',
    entity: 'Address',
    label: 'Manzillar',
    title: 'address',
    search: 'address',
    fields: [
      field('user_id', 'Foydalanuvchi ID', 'text', { required: true }),
      field('title', 'Sarlavha'),
      field('address', 'Manzil', 'textarea', { required: true }),
      field('latitude', 'Kenglik', 'number'),
      field('longitude', 'Uzunlik', 'number'),
      field('is_default', 'Asosiy', 'boolean', { defaultValue: false }),
    ],
  },
  {
    key: 'carts',
    entity: 'Cart',
    label: 'Savatlar',
    title: 'id',
    search: 'id',
    fields: [
      field('user_id', 'Foydalanuvchi ID', 'text', { required: true }),
      fk('business_id', 'Biznes', 'businesses', { required: true }),
      fk('branch_id', 'Filial', 'branches', { required: true }),
      enumField('status', 'Holati', ['active', 'checked_out'], 'active'),
    ],
  },
  {
    key: 'cart_items',
    entity: 'CartItem',
    label: 'Savat tarkibi',
    title: 'id',
    search: 'id',
    fields: [
      fk('cart_id', 'Savat', 'carts', { required: true }),
      fk('product_id', 'Mahsulot', 'products', { required: true }),
      field('quantity', 'Miqdor', 'number', { required: true, defaultValue: 1 }),
    ],
  },
  {
    key: 'favorite_stores',
    entity: 'FavoriteStore',
    label: 'Sevimli do‘konlar',
    title: 'id',
    search: 'user_id',
    fields: [
      field('user_id', 'Foydalanuvchi ID', 'text', { required: true }),
      fk('business_id', 'Biznes', 'businesses', { required: true }),
    ],
  },
  {
    key: 'saved_stores',
    entity: 'SavedStore',
    label: 'Saqlangan do‘konlar',
    title: 'id',
    search: 'user_id',
    fields: [
      field('user_id', 'Foydalanuvchi ID', 'text', { required: true }),
      fk('business_id', 'Biznes', 'businesses', { required: true }),
      field('last_visited_at', 'Oxirgi tashrif', 'datetime'),
    ],
  },
  {
    key: 'notifications',
    entity: 'Notification',
    label: 'Bildirishnomalar',
    title: 'title',
    search: 'title',
    fields: [
      field('user_id', 'Foydalanuvchi ID', 'text', { required: true }),
      field('title', 'Sarlavha', 'text', { required: true }),
      field('body', 'Matn', 'textarea'),
      field('type', 'Turi'),
      field('related_id', 'Bog‘liq yozuv ID'),
      field('event_key', 'Hodisa kaliti'),
      field('read', 'O‘qilgan', 'boolean', { defaultValue: false }),
      field('read_at', 'O‘qilgan vaqt', 'datetime'),
    ],
  },
  {
    key: 'business_members',
    label: "Biznes a'zolari",
    title: 'id',
    search: 'user_id',
    supabaseOnly: true,
    fields: [
      fk('business_id', 'Biznes', 'businesses', { required: true }),
      field('user_id', 'Foydalanuvchi ID', 'text', { required: true }),
      enumField('role', 'Roli', ['manager']),
    ],
  },
  {
    key: 'courier_profiles',
    label: 'Kuryer profillari',
    title: 'user_id',
    search: 'user_id',
    supabaseOnly: true,
    fields: [
      field('user_id', 'Foydalanuvchi ID', 'text', { required: true }),
      enumField('status', 'Holati', ['pending', 'approved', 'rejected', 'suspended'], 'pending'),
      field('is_available', 'Mavjud', 'boolean', { defaultValue: false }),
      field('approved_by', 'Tasdiqlagan ID'),
      field('approved_at', 'Tasdiqlangan vaqt', 'datetime'),
    ],
  },
  {
    key: 'courier_deliveries',
    label: 'Kuryer yetkazmalari',
    title: 'order_id',
    search: 'order_id',
    supabaseOnly: true,
    fields: [
      fk('order_id', 'Buyurtma', 'orders', { required: true }),
      field('courier_id', 'Kuryer ID'),
      enumField(
        'status',
        'Holati',
        ['available', 'accepted', 'picked_up', 'on_the_way', 'delivered', 'cancelled'],
        'available',
      ),
      field('accepted_at', 'Qabul qilingan vaqt', 'datetime'),
      field('picked_up_at', 'Olib ketilgan vaqt', 'datetime'),
      field('on_the_way_at', 'Yo‘lda', 'datetime'),
      field('delivered_at', 'Yetkazilgan vaqt', 'datetime'),
      field('cancelled_at', 'Bekor qilingan vaqt', 'datetime'),
    ],
  },
  {
    key: 'courier_delivery_events',
    label: 'Kuryer hodisalari (faqat o‘qish)',
    title: 'id',
    search: 'delivery_id',
    supabaseOnly: true,
    readOnly: true,
    fields: [
      field('delivery_id', 'Yetkazma ID'),
      field('courier_id', 'Kuryer ID'),
      field('changed_by', 'O‘zgartirgan ID'),
      field('previous_status', 'Oldingi holat'),
      field('new_status', 'Yangi holat'),
    ],
  },
  {
    key: 'profiles',
    label: 'Foydalanuvchi profillari (faqat o‘qish)',
    title: 'full_name',
    search: 'full_name',
    supabaseOnly: true,
    readOnly: true,
    fields: [
      field('id', 'ID'),
      field('full_name', 'Ism'),
      field('phone', 'Telefon'),
      field('avatar', 'Avatar'),
      field('role', 'Roli'),
      field('created_at', 'Yaratilgan vaqt'),
    ],
  },
];
export const SYSTEM_FIELDS = new Set(['id', 'created_at', 'updated_at', 'created_by_id']);
export const PAGE_SIZE = 30;
export function rowId(table, row) {
  return row[table.key === 'courier_profiles' || table.key === 'profiles' ? 'user_id' : 'id'] ?? row.id;
}
export const optionLabels: Record<string, string> = {
  pending: 'Kutilmoqda',
  accepted: 'Qabul qilingan',
  preparing: 'Tayyorlanmoqda',
  completed: 'Yakunlangan',
  cancelled: 'Bekor qilingan',
  country: 'Mamlakat',
  region: 'Viloyat',
  district: 'Tuman',
  city: 'Shahar',
  active: 'Faol',
  checked_out: 'Buyurtmaga aylantirilgan',
  manager: 'Boshqaruvchi',
  approved: 'Tasdiqlangan',
  rejected: 'Rad etilgan',
  suspended: 'Vaqtincha to‘xtatilgan',
  available: 'Mavjud',
  picked_up: 'Olib ketilgan',
  on_the_way: 'Yo‘lda',
  delivered: 'Yetkazilgan',
};
export function formatValue(value, type = '') {
  if (type === 'select' && typeof value === 'string') return optionLabels[value] ?? value;
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'Ha' : 'Yo‘q';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}
export function toInputValue(value, type) {
  if (value === null || value === undefined) return '';
  if (type !== 'datetime') return String(value);
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ''
    : new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}
export function fromInputValue(value, type) {
  if (value === '') return null;
  if (type === 'number') return Number(value);
  if (type === 'boolean') return value === 'true';
  if (type === 'datetime') return new Date(value).toISOString();
  return value;
}

export function useButtonModel({ children, className = '', variant = 'default', size = 'default', ...props }) {
  const variants = {
    default: 'bg-primary text-primary-foreground hover:bg-primary/90',
    outline: 'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
    ghost: 'hover:bg-accent hover:text-accent-foreground',
  };
  const sizes = { default: 'h-10 px-4 py-2', sm: 'h-9 rounded-md px-3', icon: 'h-9 w-9' };
  return { children, className, variant, size, props, variants, sizes };
}
export function useDataManagerModel() {
  const { toast } = useToast();
  const availableTables = useMemo(() => TABLES.filter((table) => isSupabaseMode || !table.supabaseOnly), []);
  const [{ tableKey, rowCount, loading, error, search, groupBy, sortBy, modal, saving, deleteId }, updateView] =
    useDraft(
      {
        tableKey: 'businesses',
        rowCount: 0,
        loading: false,
        error: '',
        search: '',
        groupBy: '',
        sortBy: 'created_at',
        modal: null as string | null,
        saving: false,
        deleteId: '',
      },
      'DataManager',
    );
  const revision = useTableRevision('admin:' + tableKey);
  const table = availableTables.find((item) => item.key === tableKey) || availableTables[0];
  const [
    { rows, filters, ascending, page, referenceOptions },
    {
      rows: setRows,
      filters: setFilters,
      ascending: setAscending,
      page: setPage,
      referenceOptions: setReferenceOptions,
    },
  ] = useScreenFields('DataManager', {
    rows: [],
    filters: [],
    ascending: false,
    page: 0,
    referenceOptions: {},
  });
  const [{ original, formValues }, setEditor] = useDraft(
    {
      original: {} as Record<string, unknown>,
      formValues: {} as Record<string, unknown>,
    },
    tableKey,
  );
  const fieldProps = (item: DataField) => ({
    id: 'field-' + item.key,
    required: Boolean(item.required),
    value: String(formValues[item.key] ?? ''),
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setEditor({ formValues: { ...formValues, [item.key]: event.currentTarget.value } }),
  });

  const loadRows = useCallback(async () => {
    if (!table) return;
    updateView({ loading: true });
    updateView({ error: '' });
    try {
      const client = /** @type {any} */ requireSupabase();
      let query = client.from(table.key).select('*', { count: 'exact' });
      if (search.trim() && table.search)
        query = query.ilike(table.search, `%${search.trim().replace(/[%_,]/g, ' ')}%`);
      for (const filter of filters) {
        if (!filter.field || !filter.operator || (filter.value === '' && filter.operator !== 'empty')) continue;
        if (filter.operator === 'contains')
          query = query.ilike(filter.field, `%${filter.value.replace(/[%_,]/g, ' ')}%`);
        else if (filter.operator === 'empty') query = query.is(filter.field, null);
        else if (filter.operator === 'gt') query = query.gt(filter.field, filter.value);
        else if (filter.operator === 'lt') query = query.lt(filter.field, filter.value);
        else if (filter.operator === 'eq') query = query.filter(filter.field, 'eq', filter.value);
      }
      const allowedSort =
        table.fields.some((item) => item.key === sortBy) || ['created_at', 'updated_at', 'id'].includes(sortBy);
      const result = await query
        .order(allowedSort ? sortBy : 'id', { ascending })
        .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);
      if (result.error) throw result.error;
      setRows(result.data || []);
      updateView({ rowCount: result.count || 0 });
    } catch (loadError) {
      updateView({ error: loadError?.message || `${table.label} ma’lumotlarini yuklab bo‘lmadi.` });
      setRows([]);
      updateView({ rowCount: 0 });
    } finally {
      updateView({ loading: false });
    }
  }, [table, search, filters, sortBy, ascending, page]);

  useEffect(() => {
    loadRows();
  }, [loadRows, revision]);

  const openForm = async (row = null) => {
    const editableFields = table.fields.filter((item) => !SYSTEM_FIELDS.has(item.key));
    const initial = Object.fromEntries(
      editableFields.map((item) => [
        item.key,
        toInputValue(row?.[item.key] ?? item.defaultValue ?? (item.type === 'boolean' ? false : ''), item.type),
      ]),
    );
    const references = [...new Set(editableFields.filter((item) => item.reference).map((item) => item.reference))];
    if (references.length) {
      const loaded = {};
      try {
        await Promise.all(
          references.map(async (reference) => {
            const client = /** @type {any} */ requireSupabase();
            const result = await client.from(reference).select('*').limit(300);
            if (result.error) throw result.error;
            loaded[reference] = result.data || [];
          }),
        );
      } catch (referenceError) {
        toast({
          title: referenceError?.message || 'Bog‘langan jadvallarni yuklab bo‘lmadi',
          variant: 'destructive',
        });
        return;
      }
      setReferenceOptions(loaded);
    }
    setEditor({ original: initial, formValues: initial });
    updateView({ modal: row ? 'edit' : 'create' });
    updateView({ deleteId: row ? String(rowId(table, row)) : '' });
  };

  const unchanged =
    modal === 'edit' &&
    !table.fields.some(
      ({ key }) =>
        !SYSTEM_FIELDS.has(key) && String(original[key] ?? '').trim() !== String(formValues[key] ?? '').trim(),
    );
  const submitForm = async (event) => {
    event.preventDefault();
    if (saving || unchanged) return;
    updateView({ saving: true });
    try {
      const payload: Record<string, unknown> = {};
      for (const item of table.fields) {
        if (SYSTEM_FIELDS.has(item.key)) continue;
        const value = formValues[item.key];
        if (value === undefined) continue;
        payload[item.key] = fromInputValue(value, item.type);
      }
      const client = requireSupabase();
      const { data: authData } = await client.auth.getUser();
      if (modal === 'create' && ['businesses', 'products', 'business_members'].includes(table.key)) {
        if (!authData.user) throw new Error('Admin sessiyasi topilmadi. Qayta tizimga kiring.');
        payload.created_by_id = authData.user.id;
      }
      const key = table.key === 'courier_profiles' ? 'user_id' : 'id';
      const result =
        modal === 'edit'
          ? await client.from(table.key).update(payload).eq(key, deleteId).select('*').single()
          : await client.from(table.key).insert(payload).select('*').single();
      if (result.error) throw result.error;
      updateView({ modal: null });
      toast({ title: modal === 'edit' ? 'Yozuv yangilandi' : 'Yozuv yaratildi' });
      await loadRows();
    } catch (saveError) {
      toast({ title: saveError?.message || 'Yozuvni saqlab bo‘lmadi', variant: 'destructive' });
    } finally {
      updateView({ saving: false });
    }
  };

  const removeRow = async (row) => {
    const id = String(rowId(table, row));
    updateView({ deleteId: id });
    try {
      const key = table.key === 'courier_profiles' ? 'user_id' : 'id';
      const client = /** @type {any} */ requireSupabase();
      const { error: deleteError } = await client.from(table.key).delete().eq(key, id);
      if (deleteError) throw deleteError;
      toast({ title: 'Yozuv o‘chirildi' });
      await loadRows();
    } catch (deleteError) {
      toast({ title: deleteError?.message || 'Yozuvni o‘chirib bo‘lmadi', variant: 'destructive' });
    } finally {
      updateView({ deleteId: '' });
    }
  };

  const groupedRows = useMemo(() => {
    if (!groupBy) return [['', rows]];
    const groups = new Map();
    for (const row of rows) {
      const key = formatValue(row[groupBy]);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(row);
    }
    return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }));
  }, [rows, groupBy]);

  const addFilter = () =>
    setFilters((current) => [...current, { field: table.fields[0]?.key || '', operator: 'eq', value: '' }]);
  const updateFilter = (index, key, value) =>
    setFilters((current) => current.map((filter, at) => (at === index ? { ...filter, [key]: value } : filter)));
  const maxPage = Math.max(0, Math.ceil(rowCount / PAGE_SIZE) - 1);

  return {
    availableTables,
    rowCount,
    loading,
    error,
    search,
    groupBy,
    sortBy,
    modal,
    saving,
    deleteId,
    table,
    rows,
    filters,
    ascending,
    page,
    referenceOptions,
    fieldProps,
    loadRows,
    unchanged,
    submitForm,
    groupedRows,
    addFilter,
    maxPage,
    onClickOpenForm: () => openForm(),
    onChangeTableKey: (event) => {
      updateView({ tableKey: event.target.value });
      setPage(0);
      setFilters([]);
      updateView({ search: '' });
      updateView({ groupBy: '' });
    },
    onChangeGroupBy: (event) => updateView({ groupBy: event.target.value }),
    onChangeSearch: (event) => {
      updateView({ search: event.target.value });
      setPage(0);
    },
    onChangeFilterField: (index) => (event) => {
      updateFilter(index, 'field', event.target.value);
      updateFilter(index, 'operator', 'eq');
    },
    onChangeFilterOperator: (index) => (event) => updateFilter(index, 'operator', event.target.value),
    onChangeFilterValue: (index) => (event) => updateFilter(index, 'value', event.target.value),
    onClickSetFilters: (filter, index) => () => setFilters((current) => current.filter((_, at) => at !== index)),
    onChangeSortBy: (event) => {
      updateView({ sortBy: event.target.value });
      setPage(0);
    },
    onClickSetAscending: () => setAscending((value) => !value),
    onClickOpenForm2: (row) => () => openForm(row),
    onConfirmRemoveRow: (row) => () => removeRow(row),
    onClickSetPage: () => setPage((value) => value - 1),
    onClickSetPage2: () => setPage((value) => value + 1),
    onMouseDownModal: (event) => {
      if (event.target === event.currentTarget) updateView({ modal: null });
    },
    onClickModal: () => updateView({ modal: null }),
  };
}
