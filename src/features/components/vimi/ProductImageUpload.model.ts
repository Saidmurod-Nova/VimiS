import { useDraft } from '@/lib/store/hooks/useDraft';
import { useRef } from 'react';
import { uploadVimiImage } from '@/lib/supabase/supabaseStorage';

export function useProductImageUploadModel({ value, onChange, className = undefined }) {
  const [{ loading }, updateView] = useDraft(
    {
      loading: false,
    },
    'ProductImageUpload',
  );
  const inputRef = useRef(null);

  const handle = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    updateView({ loading: true });
    try {
      const { publicUrl } = await uploadVimiImage(file, 'products');
      onChange(publicUrl);
    } catch (error) {
      console.error('Rasm yuklash xatosi:', error);
      window.alert(error?.message || "Rasmni yuklab bo'lmadi.");
    } finally {
      updateView({ loading: false });
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return {
    value,
    onChange,
    className,
    loading,
    inputRef,
    handle,
    onConfirmHoldToDeleteButton: () => onChange(''),
    onClickButton: () => inputRef.current?.click(),
  };
}
