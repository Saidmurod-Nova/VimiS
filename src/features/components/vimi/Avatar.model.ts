export function useAvatarModel({ src, name = '', size = 44, className = undefined }) {
  const initials = name
    .split(' ')
    .map((s) => s[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return { src, name, size, className, initials };
}
