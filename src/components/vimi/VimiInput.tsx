import { useTextInputModel } from '@/features/components/vimi/VimiInput.model';
import { Input } from '@/components/ui/input';
import { Eye, EyeOff, Search } from 'lucide-react';
import { cn } from '@/lib/utils';

export function TextInput(inputProps: Parameters<typeof useTextInputModel>[0]) {
  const model = useTextInputModel(inputProps);
  const { Icon, className, inputClassName, type, onEdit, props, passwordVisible, isPassword } = model;
  return (
    <div className={cn('relative', className)}>
      {Icon && (
        <Icon
          className="absolute left-3.5 top-1/2 w-4 h-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
      )}
      <Input
        type={isPassword && passwordVisible ? 'text' : type}
        className={cn(
          'h-11 rounded-lg border-input bg-card shadow-sm focus-visible:bg-background',
          Icon && 'pl-11',
          isPassword && 'pr-11',
          inputClassName,
          onEdit && props.readOnly && 'pr-28',
        )}
        {...props}
      />
      {onEdit && props.readOnly && (
        <button
          type="button"
          className="absolute right-1 top-1/2 h-9 -translate-y-1/2 rounded-md px-2 text-sm font-medium text-primary hover:bg-primary/10"
          onClick={model.onClickButton}
        >
          O‘zgartirish
        </button>
      )}
      {isPassword && (
        <button
          type="button"
          onClick={model.onClickSetPasswordVisible}
          aria-label={passwordVisible ? 'Parolni yashirish' : 'Parolni ko‘rsatish'}
          aria-pressed={passwordVisible}
          className="absolute right-2.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {passwordVisible ? (
            <EyeOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      )}
    </div>
  );
}

export function SearchBar({ className = '', ...props }) {
  return (
    <div className={cn('relative', className)}>
      <Search
        className="absolute left-3.5 top-1/2 w-4 h-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <Input className="h-11 rounded-lg border-input bg-card pl-11 shadow-sm" {...props} />
    </div>
  );
}
