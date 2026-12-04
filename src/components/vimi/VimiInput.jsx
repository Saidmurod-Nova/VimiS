import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Eye, EyeOff, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export function TextInput({ icon: Icon = null, className = "", inputClassName = "", type = "text", ...props }) {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <div className={cn("relative", className)}>
      {Icon && (
        <Icon className="absolute left-3.5 top-1/2 w-4 h-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
      )}
      <Input
        type={isPassword && passwordVisible ? "text" : type}
        className={cn(
          "h-11 rounded-lg border-input bg-card shadow-sm focus-visible:bg-background",
          Icon && "pl-11",
          isPassword && "pr-11",
          inputClassName
        )}
        {...props}
      />
      {isPassword && (
        <button
          type="button"
          onClick={() => setPasswordVisible((visible) => !visible)}
          aria-label={passwordVisible ? "Parolni yashirish" : "Parolni ko‘rsatish"}
          aria-pressed={passwordVisible}
          className="absolute right-2.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {passwordVisible ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
        </button>
      )}
    </div>
  );
}

export function SearchBar({ className = "", ...props }) {
  return (
    <div className={cn("relative", className)}>
      <Search className="absolute left-3.5 top-1/2 w-4 h-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
      <Input className="h-11 rounded-lg border-input bg-card pl-11 shadow-sm" {...props} />
    </div>
  );
}