import { useScreenFields } from '@/lib/store/hooks/useScreenFields';

export function useTextInputModel({
  icon: Icon = null,
  className = '',
  inputClassName = '',
  type = 'text',
  onEdit = undefined,
  ...props
}) {
  const [{ passwordVisible }, { passwordVisible: setPasswordVisible }] = useScreenFields('TextInput', {
    passwordVisible: false,
  });
  const isPassword = type === 'password';

  return {
    Icon,
    className,
    inputClassName,
    type,
    onEdit,
    props,
    passwordVisible,
    isPassword,
    onClickButton: (event) => {
      const input = event.currentTarget.parentElement?.querySelector('input');
      onEdit();
      requestAnimationFrame(() => input?.focus());
    },
    onClickSetPasswordVisible: () => setPasswordVisible((visible) => !visible),
  };
}
