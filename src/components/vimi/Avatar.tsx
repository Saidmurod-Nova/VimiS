import { useAvatarModel } from '@/features/components/vimi/Avatar.model';
import { Avatar as UIAvatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

export default function Avatar(inputProps: Parameters<typeof useAvatarModel>[0]) {
  const model = useAvatarModel(inputProps);
  const { src, name, size, className, initials } = model;
  return (
    <UIAvatar className={cn('rounded-full border border-border', className)} style={{ width: size, height: size }}>
      {src ? (
        <AvatarImage src={src} alt={name} />
      ) : (
        <AvatarFallback className="bg-secondary font-medium text-foreground">{initials || 'V'}</AvatarFallback>
      )}
    </UIAvatar>
  );
}
