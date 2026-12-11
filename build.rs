fn main() {
    println!("cargo:rerun-if-changed=.env.local");
    if dotenvy::from_filename(".env.local").is_ok() {
        for key in [
            "NEXT_PUBLIC_SUPABASE_URL",
            "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
        ] {
            if let Ok(value) = std::env::var(key) {
                println!("cargo:rustc-env={key}={value}");
            }
        }
    }
}
