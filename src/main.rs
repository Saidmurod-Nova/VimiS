use gloo_net::http::Request;
use leptos::prelude::*;
use serde::Deserialize;
use wasm_bindgen_futures::spawn_local;

const SUPABASE_URL: &str = match option_env!("NEXT_PUBLIC_SUPABASE_URL") {
    Some(value) => value,
    None => "",
};
const SUPABASE_KEY: &str = match option_env!("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY") {
    Some(value) => value,
    None => "",
};
const SESSION_KEY: &str = "vimis_session";

#[derive(Clone, Debug, Deserialize)]
struct Product {
    id: String,
    name: String,
    price: i64,
    #[serde(default)]
    description: Option<String>,
    #[serde(default)]
    image_url: Option<String>,
}

#[derive(Clone, Debug, Deserialize)]
struct Profile {
    id: String,
    #[serde(default)]
    full_name: String,
    #[serde(default = "default_role")]
    role: String,
}

fn default_role() -> String {
    "user".into()
}

#[derive(Clone, Debug, Deserialize)]
struct Business {
    id: String,
    name: String,
    #[serde(default)]
    store_id: String,
}

#[derive(Clone, Debug, Deserialize)]
struct Order {
    id: String,
    order_number: String,
    status: String,
    total: i64,
}

#[derive(Clone, Debug, Deserialize)]
struct Delivery {
    id: String,
    status: String,
    #[serde(default)]
    order_id: String,
}

async fn read_session() -> Option<String> {
    web_sys::window()?
        .local_storage()
        .ok()??
        .get_item(SESSION_KEY)
        .ok()?
}

fn save_session(token: Option<&str>) {
    if let Some(storage) = web_sys::window().and_then(|w| w.local_storage().ok().flatten()) {
        match token {
            Some(value) => {
                let _ = storage.set_item(SESSION_KEY, value);
            }
            None => {
                let _ = storage.remove_item(SESSION_KEY);
            }
        }
    }
}

async fn fetch_json<T: for<'de> Deserialize<'de>>(
    url: String,
    token: Option<String>,
) -> Result<T, String> {
    let mut request = Request::get(&url).header("apikey", SUPABASE_KEY);
    if let Some(value) = token {
        request = request.header("Authorization", &format!("Bearer {value}"));
    } else {
        request = request.header("Authorization", &format!("Bearer {SUPABASE_KEY}"));
    }
    let response = request
        .send()
        .await
        .map_err(|_| "Supabase bilan bog‘lanib bo‘lmadi.".to_string())?;
    if !response.ok() {
        return Err(format!(
            "Supabase so‘rovi bajarilmadi ({}).",
            response.status()
        ));
    }
    response
        .json::<T>()
        .await
        .map_err(|_| "Supabase javobini o‘qib bo‘lmadi.".to_string())
}

async fn load_profile(user_id: &str, token: &str) -> Option<Profile> {
    let url =
        format!("{SUPABASE_URL}/rest/v1/profiles?select=id,full_name,role&id=eq.{user_id}&limit=1");
    fetch_json::<Vec<Profile>>(url, Some(token.to_string()))
        .await
        .ok()?
        .into_iter()
        .next()
}

fn app() -> impl IntoView {
    let (products, set_products) = signal(Vec::<Product>::new());
    let (profile, set_profile) = signal(None::<Profile>);
    let (token, set_token) = signal(None::<String>);
    let (orders, set_orders) = signal(Vec::<Order>::new());
    let (businesses, set_businesses) = signal(Vec::<Business>::new());
    let (deliveries, set_deliveries) = signal(Vec::<Delivery>::new());
    let (courier_status, set_courier_status) = signal(None::<String>);
    let (query, set_query) = signal(String::new());
    let (email, set_email) = signal(String::new());
    let (password, set_password) = signal(String::new());
    let (full_name, set_full_name) = signal(String::new());
    let (is_register, set_is_register) = signal(false);
    let (notice, set_notice) = signal(String::new());
    let (busy, set_busy) = signal(false);

    Effect::new(move |_| {
        if SUPABASE_URL.is_empty() || SUPABASE_KEY.is_empty() {
            set_notice.set("Supabase sozlanmagan. .env.local faylini tekshiring.".into());
            return;
        }
        spawn_local(async move {
            if let Some(saved_token) = read_session().await {
                set_token.set(Some(saved_token.clone()));
                let url = format!("{SUPABASE_URL}/auth/v1/user");
                let user = Request::get(&url)
                    .header("apikey", SUPABASE_KEY)
                    .header("Authorization", &format!("Bearer {saved_token}"))
                    .send()
                    .await;
                let user_data = match user {
                    Ok(response) if response.ok() => {
                        response.json::<serde_json::Value>().await.ok()
                    }
                    _ => None,
                };
                if let Some(user) = user_data {
                    if let Some(user_id) = user.get("id").and_then(|v| v.as_str()) {
                        set_profile.set(load_profile(user_id, &saved_token).await);
                    }
                } else {
                    save_session(None);
                    set_token.set(None);
                }
            }
            let catalog_url = format!(
                "{SUPABASE_URL}/rest/v1/products?select=id,name,price,description,image_url&is_active=eq.true&limit=40&order=created_at.desc"
            );
            if let Ok(found) = fetch_json::<Vec<Product>>(catalog_url, None).await {
                set_products.set(found);
            }
        });
    });

    Effect::new(move |_| {
        let Some(current_profile) = profile.get() else {
            return;
        };
        let Some(current_token) = token.get() else {
            return;
        };
        let user_id = current_profile.id.clone();
        let role = current_profile.role.clone();
        spawn_local(async move {
            if role == "user" {
                let url = format!(
                    "{SUPABASE_URL}/rest/v1/orders?select=id,order_number,status,total&user_id=eq.{user_id}&order=created_at.desc&limit=20"
                );
                if let Ok(items) = fetch_json::<Vec<Order>>(url, Some(current_token.clone())).await
                {
                    set_orders.set(items);
                }
                let url = format!(
                    "{SUPABASE_URL}/rest/v1/businesses?select=id,name,store_id&created_by_id=eq.{user_id}&limit=50&order=created_at.desc"
                );
                if let Ok(items) =
                    fetch_json::<Vec<Business>>(url, Some(current_token.clone())).await
                {
                    set_businesses.set(items);
                }
                let url = format!(
                    "{SUPABASE_URL}/rest/v1/courier_profiles?select=status&user_id=eq.{user_id}&limit=1"
                );
                if let Ok(items) =
                    fetch_json::<Vec<serde_json::Value>>(url, Some(current_token.clone())).await
                {
                    set_courier_status.set(
                        items
                            .first()
                            .and_then(|row| row.get("status"))
                            .and_then(|status| status.as_str())
                            .map(str::to_string),
                    );
                }
                let url = format!(
                    "{SUPABASE_URL}/rest/v1/courier_deliveries?select=id,status,order_id&courier_id=eq.{user_id}&order=created_at.desc&limit=30"
                );
                if let Ok(items) = fetch_json::<Vec<Delivery>>(url, Some(current_token)).await {
                    set_deliveries.set(items);
                }
            } else if role == "admin" {
                let url = format!(
                    "{SUPABASE_URL}/rest/v1/businesses?select=id,name,store_id&limit=50&order=created_at.desc"
                );
                if let Ok(items) = fetch_json::<Vec<Business>>(url, Some(current_token)).await {
                    set_businesses.set(items);
                }
            }
        });
    });

    let authenticate = move |ev: web_sys::SubmitEvent| {
        ev.prevent_default();
        set_busy.set(true);
        set_notice.set(String::new());
        let registering = is_register.get();
        let email_value = email.get();
        let password_value = password.get();
        let name_value = full_name.get();
        spawn_local(async move {
            let url = if registering {
                format!("{SUPABASE_URL}/auth/v1/signup")
            } else {
                format!("{SUPABASE_URL}/auth/v1/token?grant_type=password")
            };
            let mut body = serde_json::json!({"email": email_value, "password": password_value});
            if registering {
                body["data"] = serde_json::json!({"full_name": name_value});
            }
            let response = Request::post(&url)
                .header("apikey", SUPABASE_KEY)
                .header("Content-Type", "application/json")
                .body(body.to_string());
            match response {
                Ok(request) => match request.send().await {
                    Ok(response) if response.ok() => {
                        if let Ok(data) = response.json::<serde_json::Value>().await {
                            if let Some(access_token) =
                                data.get("access_token").and_then(|v| v.as_str())
                            {
                                save_session(Some(access_token));
                                set_token.set(Some(access_token.to_string()));
                                if let Some(user_id) =
                                    data.pointer("user.id").and_then(|v| v.as_str())
                                {
                                    let profile = load_profile(user_id, access_token)
                                        .await
                                        .unwrap_or_else(|| Profile {
                                            id: user_id.into(),
                                            full_name: name_value.clone(),
                                            role: "user".into(),
                                        });
                                    set_profile.set(Some(profile));
                                }
                                set_notice.set("Kirish muvaffaqiyatli.".into());
                            } else if registering {
                                set_notice.set(
                                    "Hisob yaratildi. Emailingizni tasdiqlab, keyin kiring.".into(),
                                );
                            } else {
                                set_notice.set("Kirish javobi olinmadi.".into());
                            }
                        }
                    }
                    Ok(response) => {
                        let details = response.text().await.unwrap_or_default();
                        set_notice.set(
                            if details.contains("already registered") {
                                "Bu email bilan hisob mavjud."
                            } else if details.contains("not confirmed") {
                                "Avval email manzilingizni tasdiqlang."
                            } else {
                                "Email yoki parol noto‘g‘ri, yoki so‘rov bajarilmadi."
                            }
                            .into(),
                        );
                    }
                    Err(_) => set_notice.set("Tarmoq bilan bog‘lanib bo‘lmadi.".into()),
                },
                Err(_) => set_notice.set("Auth so‘rovini tayyorlab bo‘lmadi.".into()),
            }
            set_busy.set(false);
        });
    };

    let sign_out = move |_| {
        save_session(None);
        set_token.set(None);
        set_profile.set(None);
        set_orders.set(Vec::new());
        set_businesses.set(Vec::new());
        set_deliveries.set(Vec::new());
        set_notice.set("Hisobdan chiqdingiz.".into());
    };

    view! {
        <main class="shell">
            <header class="topbar">
                <a class="brand" href="#top">"VimiS"</a>
                <nav class="nav"><a href="#catalog">"Katalog"</a><a href="#workspace">"Kabinet"</a><a href="#account">"Hisob"</a></nav>
            </header>
            <section class="hero" id="top">
                <div><span class="pill">"Yaqin do‘konlar — bir joyda"</span><h1>"Kerakli mahsulot, yaqin atrofda."</h1><p>"Hududingizdagi do‘konlarni ko‘ring, mahsulotlarni toping va buyurtmangizni qulay boshqaring."</p>
                    <form class="search" on:submit=move |ev| ev.prevent_default()><input class="input" placeholder="Mahsulot nomini yozing" aria-label="Mahsulotni qidiring" prop:value=query on:input=move |ev| set_query.set(event_target_value(&ev))/><a class="button" href="#catalog">"Qidirish"</a></form>
                </div><div class="hero-art" aria-hidden="true">"🛍️"</div>
            </section>
            <section id="catalog"><div class="section-head"><div><h2>"Mahsulotlar katalogi"</h2><span class="muted">"Supabase’dagi faol mahsulotlar"</span></div></div>
                <div class="grid">
                    <For each=move || { products.get().into_iter().filter(|p| p.name.to_lowercase().contains(&query.get().to_lowercase())).collect::<Vec<_>>() } key=|p| p.id.clone() let:item>
                        <article class="card"><div class="product-image">{item.image_url.as_ref().map(|url| view!{<img src={url.clone()} alt={item.name.clone()} style="max-width:100%;max-height:100%;object-fit:contain"/>}.into_any()).unwrap_or(view!{<span>"📦"</span>}.into_any())}</div><h3>{item.name.clone()}</h3><p class="muted">{item.description.clone().unwrap_or_default()}</p><div class="price">{format!("{} so‘m", item.price)}</div></article>
                    </For>
                </div>
                <Show when=move || products.get().is_empty()><p class="muted">"Mahsulotlar hozircha topilmadi. Supabase sozlamalari va RLS siyosatlarini tekshiring."</p></Show>
            </section>
            <section class="columns" id="workspace">
                <Show when=move || profile.get().is_some() fallback=|| view! { <article class="panel"><span class="pill">"Biznes uchun"</span><h2>"Barcha ish joylari bitta hisobda"</h2><p class="muted">"Kirgandan so‘ng xaridor buyurtmalari, sotuvchi bizneslari yoki kuryer topshiriqlari shu bo‘limda ko‘rinadi."</p><a class="button" href="#account">"Hisobga kirish"</a></article> }>
                    <article class="panel"><div class="section-head"><div><span class="pill">{move || profile.get().map(|p| p.role).unwrap_or_default()}</span><h2>{move || profile.get().map(|p| if p.full_name.is_empty() {"Shaxsiy kabinet".to_string()} else {p.full_name}).unwrap_or_default()}</h2></div><button class="button" on:click=sign_out>"Chiqish"</button></div>
                        <Show when=move || profile.get().is_some_and(|p| p.role == "user")><h3>"So‘nggi buyurtmalar"</h3><Show when=move || orders.get().is_empty()><p class="muted">"Hali buyurtmalar yo‘q."</p></Show><For each=move || orders.get() key=|o| o.id.clone() let:item><div class="list-row"><b>{item.order_number}</b><span>{item.status}</span><strong>{format!("{} so‘m", item.total)}</strong></div></For></Show>
                        <Show when=move || profile.get().is_some_and(|p| p.role == "admin") || !businesses.get().is_empty()><h3>{move || if profile.get().is_some_and(|p| p.role == "admin") {"Bizneslar"} else {"Mening bizneslarim"}}</h3><Show when=move || businesses.get().is_empty()><p class="muted">"Ko‘rsatish uchun biznes topilmadi yoki ruxsat yo‘q."</p></Show><For each=move || businesses.get() key=|b| b.id.clone() let:item><div class="list-row"><b>{item.name}</b><span>{item.store_id}</span></div></For></Show>
                        <Show when=move || courier_status.get().is_some()><h3>{move || format!("Kuryer kabineti · {}", courier_status.get().unwrap_or_default())}</h3><Show when=move || deliveries.get().is_empty()><p class="muted">"Faol topshiriqlar topilmadi."</p></Show><For each=move || deliveries.get() key=|d| d.id.clone() let:item><div class="list-row"><b>{item.order_id}</b><span>{item.status}</span></div></For></Show>
                    </article>
                </Show>
                <article class="panel" id="account"><Show when=move || token.get().is_none() fallback=|| view! { <><h2>"Hisob faol"</h2><p class="muted">"Kabinetga kirish uchun yuqoridagi rol bo‘limidan foydalaning."</p></> }>
                    <h2>{move || if is_register.get() {"Ro‘yxatdan o‘tish"} else {"Hisobga kirish"}}</h2><form class="form" on:submit=authenticate>
                        <Show when=move || is_register.get()><input class="input" type="text" placeholder="Ism familiya" prop:value=full_name on:input=move |ev| set_full_name.set(event_target_value(&ev)) required/></Show>
                        <input class="input" type="email" placeholder="Email" prop:value=email on:input=move |ev| set_email.set(event_target_value(&ev)) required/>
                        <input class="input" type="password" placeholder="Parol" prop:value=password on:input=move |ev| set_password.set(event_target_value(&ev)) required/>
                        <button class="button" disabled=busy>{move || if busy.get() {"Kutilmoqda…"} else if is_register.get() {"Hisob yaratish"} else {"Kirish"}}</button>
                    </form><button class="text-button" on:click=move |_| set_is_register.update(|v| *v = !*v)>{move || if is_register.get() {"Hisobingiz bormi? Kirish"} else {"Yangi hisob yaratish"}}</button>
                    </Show><p class="message">{notice}</p>
                </article>
            </section>
            <footer class="footer">"© VimiS · Supabase backend · Rust va Leptos frontend"</footer>
        </main>
    }
}

fn main() {
    mount_to_body(app);
}
