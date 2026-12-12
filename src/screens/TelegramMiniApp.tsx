'use client';
import {
  useTelegramMiniAppModel,
  statusLabels,
  money,
  availableActions,
} from '@/features/screens/TelegramMiniApp.model';
import { TextInput } from '@/components/vimi/VimiInput';
import CategoryIcon from '@/components/vimi/CategoryIcon';
import HoldToDeleteButton from '@/components/vimi/HoldToDeleteButton';

const tabs = [
  { id: 'catalog', label: 'Katalog' },
  { id: 'cart', label: 'Savat' },
  { id: 'orders', label: 'Buyurtmalar' },
];

/**
 * @typedef {object} TelegramMiniAppBridge
 * @property {string} initData
 * @property {() => void} [ready]
 * @property {() => void} [expand]
 * @property {() => void} [close]
 */

export default function TelegramMiniApp(inputProps: Parameters<typeof useTelegramMiniAppModel>[0]) {
  const model = useTelegramMiniAppModel(inputProps);
  if (model.variant === 0) {
    return (
      <main className="mx-auto min-h-screen max-w-xl space-y-4 bg-background px-4 py-6 text-foreground">
        <div className="h-7 w-40 animate-pulse rounded bg-secondary" />
        <div className="h-32 animate-pulse rounded-2xl bg-secondary" />
        <div className="h-32 animate-pulse rounded-2xl bg-secondary" />
      </main>
    );
  }
  if (model.variant === 1) {
    const { error } = model;
    return (
      <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-4 bg-background px-5 text-foreground">
        <h1 className="text-2xl font-bold">VimiS Telegram</h1>
        <p role="alert" className="rounded-2xl border border-destructive/30 bg-card p-4 text-sm">
          {error || 'Telegram orqali kirish amalga oshmadi.'}
        </p>
        <button
          type="button"
          onClick={model.onClickButton}
          className="h-12 rounded-xl bg-primary px-4 font-semibold text-primary-foreground"
        >
          Telegramga qaytish
        </button>
      </main>
    );
  }
  const {
    botType,
    telegramApp,
    data,
    tab,
    search,
    categoryId,
    selectedBranches,
    selectedAddressId,
    addressTitle,
    addressText,
    editPhone,
    phone,
    notes,
    loading,
    busy,
    error,
    notice,
    products,
    addAddress,
    unavailableInCart,
    placeOrder,
  } = model;
  return (
    <main className="mx-auto min-h-screen max-w-xl bg-background px-4 pb-[max(env(safe-area-inset-bottom),20px)] pt-[max(env(safe-area-inset-top),16px)] text-foreground">
      <header className="flex items-center gap-3 py-3">
        {data.profile?.avatar ? (
          <img src={data.profile.avatar} alt="" className="h-11 w-11 rounded-full object-cover" />
        ) : (
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">
            {(data.profile?.full_name || 'V')[0]}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground">VimiS · {botType === 'buyer' ? 'Xaridor' : 'Sotuvchi'}</p>
          <h1 className="truncate text-lg font-bold">{data.profile?.full_name || 'Telegram foydalanuvchisi'}</h1>
        </div>
        {telegramApp?.close && (
          <button
            type="button"
            onClick={model.onClickButton}
            className="rounded-lg bg-secondary px-3 py-2 text-xs font-semibold"
          >
            Yopish
          </button>
        )}
      </header>

      {error && (
        <p
          role="alert"
          className="my-3 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
        >
          {error}
        </p>
      )}
      {notice && (
        <p
          role="status"
          className="my-3 rounded-xl border border-primary/20 bg-primary/5 p-3 text-sm text-primary"
        >
          {notice}
        </p>
      )}

      {botType === 'buyer' ? (
        <>
          <nav
            aria-label="Bo'limlar"
            className="sticky top-0 z-10 -mx-4 flex gap-2 border-b border-border bg-background/95 px-4 py-3 backdrop-blur"
          >
            {tabs.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={model.onClickSetTab(item)}
                className={`flex-1 rounded-xl px-3 py-2.5 text-sm font-semibold ${tab === item.id ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'}`}
              >
                {item.label}
                {item.id === 'cart' && data.cart?.total_items ? ` (${data.cart.total_items})` : ''}
              </button>
            ))}
          </nav>

          {tab === 'catalog' && (
            <section className="space-y-4 py-4">
              <label className="block">
                <span className="sr-only">Mahsulot qidirish</span>
                <input
                  value={search}
                  onChange={model.onChangeSearch}
                  placeholder="Mahsulot qidirish"
                  className="h-12 w-full rounded-xl border border-border bg-card px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </label>
              {!!data.catalog?.categories?.length && (
                <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                  <button
                    type="button"
                    onClick={model.onClickSetCategoryId}
                    className={`shrink-0 rounded-full px-3 py-2 text-xs font-semibold ${!categoryId ? 'bg-primary text-primary-foreground' : 'bg-secondary'}`}
                  >
                    Barchasi
                  </button>
                  {data.catalog.categories.map((category) => (
                    <button
                      key={category.id}
                      type="button"
                      onClick={model.onClickSetCategoryId2(category)}
                      className={`shrink-0 rounded-full px-3 py-2 text-xs font-semibold ${categoryId === category.id ? 'bg-primary text-primary-foreground' : 'bg-secondary'}`}
                    >
                      <CategoryIcon icon={category.icon} /> {category.name}
                    </button>
                  ))}
                </div>
              )}
              {!products.length ? (
                <p className="rounded-2xl border border-border bg-card p-5 text-center text-sm text-muted-foreground">
                  Mahsulot topilmadi.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {products.map((product) => {
                    const branches = product.branches || [];
                    const branchId = selectedBranches[product.id] || branches[0]?.branch_id || '';
                    const branch = branches.find((item) => item.branch_id === branchId) || branches[0];
                    const unavailable =
                      !branch || branch.available === false || branch.is_available === false || branch.stock <= 0;
                    const price = branch?.price ?? product.price;
                    return (
                      <article
                        key={product.id}
                        className="overflow-hidden rounded-2xl border border-border bg-card"
                      >
                        {product.image_url ? (
                          <img
                            src={product.image_url}
                            alt={product.name}
                            loading="lazy"
                            className="aspect-square w-full object-cover"
                          />
                        ) : (
                          <div
                            className="flex aspect-square items-center justify-center bg-secondary text-4xl"
                            aria-hidden="true"
                          >
                            🛍️
                          </div>
                        )}
                        <div className="space-y-2 p-3">
                          <h2 className="line-clamp-2 min-h-10 text-sm font-semibold">{product.name}</h2>
                          <p className="truncate text-xs text-muted-foreground">{product.business?.name}</p>
                          <p className="font-bold text-primary">{money(price)}</p>
                          {branches.length > 1 && (
                            <select
                              aria-label={`${product.name}: filial`}
                              value={branchId}
                              onChange={model.onChangeBranchId(product)}
                              className="h-9 w-full rounded-lg border border-border bg-background px-2 text-xs"
                            >
                              {branches.map((item) => (
                                <option key={item.branch_id} value={item.branch_id}>
                                  {item.branch_name}
                                  {item.city ? ` · ${item.city}` : ''}
                                </option>
                              ))}
                            </select>
                          )}
                          <button
                            type="button"
                            disabled={unavailable || busy === `add-${product.id}`}
                            onClick={model.onClickBranch(branch, product)}
                            className="h-10 w-full rounded-xl bg-primary px-2 text-xs font-semibold text-primary-foreground disabled:opacity-50"
                          >
                            {unavailable
                              ? 'Mavjud emas'
                              : busy === `add-${product.id}`
                                ? "Qo'shilmoqda..."
                                : "Savatga qo'shish"}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {tab === 'cart' && (
            <section className="space-y-4 py-4">
              {!data.cart?.items?.length ? (
                <p className="rounded-2xl border border-border bg-card p-5 text-center text-sm text-muted-foreground">
                  Savat hozircha bo'sh.
                </p>
              ) : (
                <>
                  <div className="rounded-xl border border-border bg-card p-3 text-sm">
                    <p className="font-semibold">{data.cart.cart.business?.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {data.cart.cart.branch?.name}
                      {data.cart.cart.branch?.city ? ` · ${data.cart.cart.branch.city}` : ''}
                    </p>
                  </div>
                  {data.cart.items.map((item) => (
                    <article
                      key={item.cart_item_id}
                      className="flex gap-3 rounded-2xl border border-border bg-card p-3"
                    >
                      {item.image_url ? (
                        <img src={item.image_url} alt="" className="h-16 w-16 rounded-xl object-cover" />
                      ) : (
                        <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-secondary">
                          🛍️
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{item.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {money(item.unit_price)} · Qoldiq: {item.stock}
                        </p>
                        <div className="mt-2 flex items-center gap-2">
                          <button
                            type="button"
                            aria-label="Miqdorni kamaytirish"
                            disabled={busy === item.cart_item_id || item.quantity <= 1}
                            onClick={model.onClickItem(item)}
                            className="h-8 w-8 rounded-lg bg-secondary font-bold disabled:opacity-40"
                          >
                            −
                          </button>
                          <span className="min-w-5 text-center text-sm">{item.quantity}</span>
                          <button
                            type="button"
                            aria-label="Miqdorni oshirish"
                            disabled={busy === item.cart_item_id || !item.available || item.quantity >= item.stock}
                            onClick={model.onClickItem2(item)}
                            className="h-8 w-8 rounded-lg bg-secondary font-bold disabled:opacity-40"
                          >
                            +
                          </button>
                          <HoldToDeleteButton
                            disabled={busy === item.cart_item_id}
                            ariaLabel={`${item.name} mahsulotini savatdan o‘chirish uchun bosib ushlab turing`}
                            className="ml-auto min-h-8 rounded-lg px-2 text-xs font-semibold"
                            onConfirm={model.onConfirmItem(item)}
                          >
                            O'chirish
                          </HoldToDeleteButton>
                        </div>
                      </div>
                      <p className="shrink-0 text-right text-xs font-bold">{money(item.subtotal)}</p>
                    </article>
                  ))}

                  <div className="space-y-3 rounded-2xl border border-border bg-card p-4">
                    <div className="flex items-center justify-between font-bold">
                      <span>Jami</span>
                      <span>{money(data.cart.subtotal)}</span>
                    </div>
                    <label className="block space-y-1 text-sm font-medium">
                      <span>Telefon raqami</span>

                      <TextInput
                        onEdit={model.onEditPhone}
                        readOnly={!!data.profile?.phone && !editPhone}
                        type="tel"
                        autoComplete="tel"
                        value={phone}
                        onChange={model.onChangePhone}
                        placeholder="+998 90 123 45 67"
                        inputClassName="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm"
                      />
                    </label>
                    <div className="space-y-2">
                      <p className="text-sm font-semibold">Yetkazib berish manzili</p>
                      {data.addresses.map((address) => (
                        <button
                          key={address.id}
                          type="button"
                          onClick={model.onClickSetSelectedAddressId(address)}
                          className={`w-full rounded-xl border p-3 text-left text-sm ${selectedAddressId === address.id ? 'border-primary bg-primary/5' : 'border-border'}`}
                        >
                          <span className="block font-semibold">{address.title || 'Manzil'}</span>
                          <span className="text-xs text-muted-foreground">{address.address}</span>
                        </button>
                      ))}
                      <div className="grid grid-cols-[1fr_2fr] gap-2">
                        <input
                          value={addressTitle}
                          onChange={model.onChangeAddressTitle}
                          aria-label="Manzil nomi"
                          placeholder="Uy"
                          className="h-10 min-w-0 rounded-xl border border-border bg-background px-3 text-sm"
                        />
                        <input
                          value={addressText}
                          onChange={model.onChangeAddressText}
                          aria-label="Yetkazib berish manzili"
                          placeholder="Ko'cha, uy, mo'ljal"
                          className="h-10 min-w-0 rounded-xl border border-border bg-background px-3 text-sm"
                        />
                      </div>
                      <button
                        type="button"
                        disabled={busy === 'address'}
                        onClick={addAddress}
                        className="h-10 w-full rounded-xl border border-border text-sm font-semibold disabled:opacity-50"
                      >
                        {busy === 'address' ? 'Saqlanmoqda...' : 'Manzilni saqlash'}
                      </button>
                    </div>
                    <label className="block space-y-1 text-sm font-medium">
                      <span>Izoh (ixtiyoriy)</span>
                      <textarea
                        value={notes}
                        onChange={model.onChangeNotes}
                        maxLength={500}
                        rows={2}
                        className="w-full rounded-xl border border-border bg-background p-3 text-sm"
                      />
                    </label>
                    <button
                      type="button"
                      disabled={unavailableInCart || busy === 'checkout'}
                      onClick={placeOrder}
                      className="h-12 w-full rounded-xl bg-primary font-bold text-primary-foreground disabled:opacity-50"
                    >
                      {busy === 'checkout' ? 'Buyurtma yuborilmoqda...' : 'Buyurtmani tasdiqlash'}
                    </button>
                  </div>
                </>
              )}
            </section>
          )}

          {tab === 'orders' && (
            <section className="space-y-3 py-4">
              {!data.orders?.length ? (
                <p className="rounded-2xl border border-border bg-card p-5 text-center text-sm text-muted-foreground">
                  Buyurtmalar hali yo'q.
                </p>
              ) : (
                data.orders.map((order) => (
                  <article key={order.id} className="rounded-2xl border border-border bg-card p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="font-bold">#{order.order_number}</h2>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {order.business_name || "Do'kon"} · {order.branch_name || 'Filial'}
                        </p>
                      </div>
                      <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold">
                        {statusLabels[order.status] || order.status}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">{order.item_count} ta mahsulot</span>
                      <span className="font-bold">{money(order.total)}</span>
                    </div>
                    {order.status === 'pending' && (
                      <button
                        type="button"
                        disabled={busy === order.id}
                        onClick={model.onClickOrder(order)}
                        className="mt-3 rounded-lg border border-destructive/30 px-3 py-2 text-xs font-semibold text-destructive disabled:opacity-50"
                      >
                        Buyurtmani bekor qilish
                      </button>
                    )}
                  </article>
                ))
              )}
            </section>
          )}
        </>
      ) : (
        <section className="space-y-4 py-4">
          <h2 className="text-xl font-bold">Biznes buyurtmalari</h2>
          {!data.businesses?.length ? (
            <p className="rounded-2xl border border-border bg-card p-5 text-sm text-muted-foreground">
              Telegram hisobida boshqariladigan biznes topilmadi. Biznes egasi sifatida VimiS akkauntingizni
              Telegram botiga ulang.
            </p>
          ) : (
            <>
              <div className="flex gap-2 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={model.onClickSetCategoryId}
                  className={`shrink-0 rounded-full px-3 py-2 text-xs font-semibold ${!categoryId ? 'bg-primary text-primary-foreground' : 'bg-secondary'}`}
                >
                  Barcha bizneslar
                </button>
                {data.businesses.map((business) => (
                  <button
                    key={business.id}
                    type="button"
                    onClick={model.onClickSetCategoryId3(business)}
                    className={`shrink-0 rounded-full px-3 py-2 text-xs font-semibold ${categoryId === business.id ? 'bg-primary text-primary-foreground' : 'bg-secondary'}`}
                  >
                    {business.name}
                  </button>
                ))}
              </div>
              {!data.orders?.length ? (
                <p className="rounded-2xl border border-border bg-card p-5 text-center text-sm text-muted-foreground">
                  Buyurtmalar hali yo'q.
                </p>
              ) : (
                data.orders
                  .filter((order) => !categoryId || order.business_id === categoryId)
                  .map((order) => (
                    <article key={order.id} className="space-y-3 rounded-2xl border border-border bg-card p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-bold">#{order.order_number}</h3>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {order.business_name} · {order.branch_name}
                          </p>
                        </div>
                        <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold">
                          {statusLabels[order.status] || order.status}
                        </span>
                      </div>
                      <p className="text-sm">
                        {order.buyer_name_snapshot || 'Xaridor'} · {order.item_count} ta mahsulot
                      </p>
                      <p className="text-sm font-bold">{money(order.total)}</p>
                      {availableActions(order.status).length > 0 && (
                        <div className="flex gap-2">
                          {availableActions(order.status).map((action) => (
                            <button
                              key={action.status}
                              type="button"
                              disabled={busy === order.id}
                              onClick={model.onClickAction(action, order)}
                              className={`min-h-10 flex-1 rounded-xl px-2 text-xs font-semibold disabled:opacity-50 ${action.status === 'cancelled' ? 'border border-destructive/30 text-destructive' : 'bg-primary text-primary-foreground'}`}
                            >
                              {action.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </article>
                  ))
              )}
            </>
          )}
        </section>
      )}
    </main>
  );
}
