import Spinner from '@/components/Spinner';
import {
  useButtonModel,
  useDataManagerModel,
  type DataField,
  type DataTable,
  field,
  SYSTEM_FIELDS,
  rowId,
  optionLabels,
  formatValue,
} from '@/features/screens/admin/DataManager.model';
import React from 'react';
import { Plus, RefreshCw, Search, Trash2, Pencil, X, Filter, Layers3 } from 'lucide-react';
import HoldToDeleteButton from '@/components/vimi/HoldToDeleteButton';

/** @param {string} key @param {string} label @param {string} table @param {Partial<DataField>} [options] @returns {DataField} */

/** @param {string} key @param {string} label @param {string[]} options @param {string} [defaultValue] @returns {DataField} */

/** @type {DataTable[]} */

/**
 * @param {React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "default" | "outline" | "ghost", size?: "default" | "sm" | "icon" }} props
 */
function Button(inputProps: Parameters<typeof useButtonModel>[0]) {
  const model = useButtonModel(inputProps);
  const { children, className, variant, size, props, variants, sizes } = model;
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:h-4 [&_svg]:w-4 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

/** @param {React.InputHTMLAttributes<HTMLInputElement>} props */
function Input({ className = '', ...props }) {
  return (
    <input
      className={`flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...props}
    />
  );
}

export default function DataManager() {
  const model = useDataManagerModel();
  const {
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
  } = model;
  return (
    <section id="data-manager" className="scroll-mt-6 space-y-4 border-t border-border pt-7">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold">Ma’lumotlar bazasi</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Ilova jadvallaridagi yozuvlarni qidiring, filterlang, guruhlang va boshqaring.
          </p>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={loadRows} disabled={loading}>
            <RefreshCw className={loading ? 'animate-spin' : ''} />
            Yangilash
          </Button>
          {!table.readOnly && (
            <Button type="button" onClick={model.onClickOpenForm}>
              <Plus />
              Yangi yozuv
            </Button>
          )}
        </div>
      </header>

      <div className="grid gap-3 rounded-xl border border-border bg-card p-4 md:grid-cols-2">
        <label className="space-y-1.5 text-xs font-medium text-muted-foreground">
          Jadval
          <select
            value={table.key}
            onChange={model.onChangeTableKey}
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
          >
            {availableTables.map((item) => (
              <option key={item.key} value={item.key}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1.5 text-xs font-medium text-muted-foreground">
          Guruhlash
          <select
            value={groupBy}
            onChange={model.onChangeGroupBy}
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
          >
            <option value="">Guruhlanmagan</option>
            {table.fields.map((item) => (
              <option key={item.key} value={item.key}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="relative md:col-span-2">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={model.onChangeSearch}
            placeholder={`${table.label} ichidan qidirish...`}
            className="pl-9"
          />
        </label>
        <div className="space-y-2 md:col-span-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-medium">
              <Filter className="h-4 w-4" />
              Filtrlar
            </span>
            {filters.length < 4 && (
              <Button type="button" variant="ghost" size="sm" onClick={addFilter}>
                Filtr qo‘shish
              </Button>
            )}
          </div>
          {groupBy && (
            <p className="text-xs text-muted-foreground">Guruhlash hozirgi sahifadagi yozuvlarga qo‘llanadi.</p>
          )}
          {filters.map((filter, index) => {
            const filterField = table.fields.find((item) => item.key === filter.field);
            return (
              <div
                key={`${index}-${filter.field}`}
                className="grid gap-2 sm:grid-cols-[minmax(120px,1fr)_minmax(120px,0.8fr)_minmax(120px,1fr)_auto]"
              >
                <select
                  value={filter.field}
                  onChange={model.onChangeFilterField(index)}
                  className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                >
                  {table.fields.map((item) => (
                    <option key={item.key} value={item.key}>
                      {item.label}
                    </option>
                  ))}
                </select>
                <select
                  value={filter.operator}
                  onChange={model.onChangeFilterOperator(index)}
                  className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="eq">Teng</option>
                  {(filterField?.type === 'text' || filterField?.type === 'textarea') && (
                    <option value="contains">Ichida bor</option>
                  )}
                  {filterField?.type === 'number' && (
                    <>
                      <option value="gt">Katta</option>
                      <option value="lt">Kichik</option>
                    </>
                  )}
                  <option value="empty">Bo‘sh</option>
                </select>
                {filter.operator === 'empty' ? (
                  <span className="flex items-center text-xs text-muted-foreground">Qiymat kiritilmaydi</span>
                ) : filterField?.type === 'boolean' ? (
                  <select
                    value={filter.value}
                    onChange={model.onChangeFilterValue(index)}
                    className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                  >
                    <option value="">Tanlang</option>
                    <option value="true">Ha</option>
                    <option value="false">Yo‘q</option>
                  </select>
                ) : filterField?.type === 'select' ? (
                  <select
                    value={filter.value}
                    onChange={model.onChangeFilterValue(index)}
                    className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                  >
                    <option value="">Tanlang</option>
                    {filterField.options.map((option) => (
                      <option key={option} value={option}>
                        {optionLabels[option] ?? option}
                      </option>
                    ))}
                  </select>
                ) : (
                  <Input
                    type={filterField?.type === 'number' ? 'number' : 'text'}
                    value={filter.value}
                    onChange={model.onChangeFilterValue(index)}
                    placeholder="Qiymat"
                  />
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Filtrni o‘chirish"
                  onClick={model.onClickSetFilters(filter, index)}
                >
                  <X />
                </Button>
              </div>
            );
          })}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          {error}
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
        <span>{rowCount.toLocaleString('uz-UZ')} ta yozuv</span>
        <label className="flex items-center gap-2">
          Saralash
          <select
            value={sortBy}
            onChange={model.onChangeSortBy}
            className="h-9 rounded-md border border-input bg-background px-2 text-foreground"
          >
            {['created_at', 'updated_at', 'id', ...table.fields.map((item) => item.key)]
              .filter((value, index, list) => list.indexOf(value) === index)
              .map((value) => (
                <option key={value} value={value}>
                  {table.fields.find((item) => item.key === value)?.label || value}
                </option>
              ))}
          </select>
          <Button type="button" variant="outline" size="sm" onClick={model.onClickSetAscending}>
            {ascending ? 'O‘sish' : 'Kamayish'}
          </Button>
        </label>
      </div>
      {loading ? (
        <div className="rounded-xl border border-border bg-card px-4 py-10 text-center text-sm text-muted-foreground">
          <Spinner />Ma’lumotlar yuklanmoqda...
        </div>
      ) : (
        <div className="space-y-3">
          {groupedRows.map(([group, groupRows]) => (
            <section key={group || 'all'} className="overflow-hidden rounded-xl border border-border bg-card">
              {groupBy && (
                <h3 className="flex items-center gap-2 border-b border-border bg-secondary/40 px-4 py-3 text-sm font-semibold">
                  <Layers3 className="h-4 w-4" />
                  {table.fields.find((item) => item.key === groupBy)?.label}:{' '}
                  {formatValue(group, table.fields.find((item) => item.key === groupBy)?.type)}{' '}
                  <span className="text-muted-foreground">({groupRows.length})</span>
                </h3>
              )}
              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs uppercase text-muted-foreground">
                      {[
                        ...table.fields.slice(0, 5),
                        ...(!table.fields.some((item) => item.key === 'created_at')
                          ? [field('created_at', 'Yaratilgan')]
                          : []),
                      ].map((item) => (
                        <th key={item.key} className="px-4 py-3 font-medium">
                          {item.label}
                        </th>
                      ))}
                      <th className="px-4 py-3 text-right font-medium">Amallar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {groupRows.map((row) => (
                      <tr
                        key={String(rowId(table, row))}
                        className="border-b border-border last:border-b-0 hover:bg-secondary/30"
                      >
                        {[
                          ...table.fields.slice(0, 5),
                          ...(!table.fields.some((item) => item.key === 'created_at')
                            ? [field('created_at', 'Yaratilgan')]
                            : []),
                        ].map((item) => (
                          <td key={item.key} className="max-w-64 truncate px-4 py-3">
                            {formatValue(row[item.key], item.type)}
                          </td>
                        ))}
                        <td className="px-4 py-2 text-right">
                          {!table.readOnly && (
                            <div className="inline-flex gap-1">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label="Tahrirlash"
                                onClick={model.onClickOpenForm2(row)}
                              >
                                <Pencil />
                              </Button>
                              <HoldToDeleteButton
                                onConfirm={model.onConfirmRemoveRow(row)}
                                ariaLabel={`${row[table.title] || rowId(table, row)} yozuvini o‘chirish uchun bosib ushlab turing`}
                                ariaDescription="Bog‘langan yozuvlar ham o‘chishi mumkin. O‘chirish uchun bosib ushlab turing."
                                disabled={deleteId === String(rowId(table, row))}
                                iconOnly
                              >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              </HoldToDeleteButton>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                    {groupRows.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">
                          Yozuvlar topilmadi.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
          {rows.length === 0 && (
            <div className="rounded-xl border border-border bg-card px-4 py-10 text-center text-sm text-muted-foreground">
              Yozuvlar topilmadi.
            </div>
          )}
        </div>
      )}
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">
          {page + 1} / {maxPage + 1}-sahifa
        </span>
        <div className="flex gap-2">
          <Button type="button" variant="outline" disabled={page === 0 || loading} onClick={model.onClickSetPage}>
            Oldingi
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={page >= maxPage || loading}
            onClick={model.onClickSetPage2}
          >
            Keyingi
          </Button>
        </div>
      </div>

      {modal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
          role="presentation"
          onMouseDown={model.onMouseDownModal}
        >
          <form
            onSubmit={submitForm}
            role="dialog"
            aria-modal="true"
            aria-labelledby="data-editor-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-background p-5 shadow-xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 id="data-editor-title" className="font-display text-lg font-bold">
                  {modal === 'edit' ? 'Yozuvni tahrirlash' : 'Yangi yozuv'}
                </h3>
                <p className="text-sm text-muted-foreground">{table.label}</p>
              </div>
              <Button type="button" variant="ghost" size="icon" onClick={model.onClickModal} aria-label="Yopish">
                <X />
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {table.fields
                .filter((item) => !SYSTEM_FIELDS.has(item.key))
                .map((item) => {
                  const refRows = referenceOptions[item.reference] || [];
                  const common = fieldProps(item);
                  return (
                    <label
                      key={item.key}
                      htmlFor={common.id}
                      className={`space-y-1.5 text-xs font-medium text-muted-foreground ${item.type === 'textarea' ? 'sm:col-span-2' : ''}`}
                    >
                      {item.label}
                      {item.required && ' *'}
                      {item.type === 'textarea' ? (
                        <textarea
                          {...common}
                          rows={3}
                          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
                        />
                      ) : item.type === 'boolean' || item.type === 'select' || item.type === 'reference' ? (
                        <select
                          {...common}
                          className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
                        >
                          <option value="">{item.required ? 'Tanlang' : 'Tanlanmagan'}</option>
                          {item.type === 'boolean' ? (
                            <>
                              <option value="true">Ha</option>
                              <option value="false">Yo‘q</option>
                            </>
                          ) : item.type === 'select' ? (
                            item.options.map((option) => (
                              <option key={option} value={option}>
                                {optionLabels[option] ?? option}
                              </option>
                            ))
                          ) : (
                            <>
                              {common.value &&
                                !refRows.some(
                                  (option) => String(option.id ?? option.user_id) === String(common.value),
                                ) && <option value={common.value}>{common.value}</option>}
                              {refRows
                                .filter(
                                  (option) =>
                                    !(
                                      modal === 'edit' &&
                                      table.key === item.reference &&
                                      String(option.id ?? option.user_id) === deleteId
                                    ),
                                )
                                .map((option) => {
                                  const key = option.id ?? option.user_id;
                                  return (
                                    <option key={key} value={key}>
                                      {option.name || option.title || option.order_number || key}
                                    </option>
                                  );
                                })}
                            </>
                          )}
                        </select>
                      ) : (
                        <Input
                          {...common}
                          type={
                            item.type === 'datetime'
                              ? 'datetime-local'
                              : item.type === 'number'
                                ? 'number'
                                : 'text'
                          }
                          step={item.type === 'number' ? 'any' : undefined}
                        />
                      )}
                    </label>
                  );
                })}
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={model.onClickModal}>
                Bekor qilish
              </Button>
              <Button type="submit" disabled={saving || unchanged}>
                {saving ? 'Saqlanmoqda...' : 'Saqlash'}
              </Button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
