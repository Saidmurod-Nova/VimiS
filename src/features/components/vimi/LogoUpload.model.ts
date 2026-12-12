import { useDraft } from '@/lib/store/hooks/useDraft';
import { useRef } from 'react';
import { uploadVimiImage } from '@/lib/supabase/supabaseStorage';

export function useLogoUploadModel({ value, onChange, className = undefined }) {
  const [{ loading }, updateView] = useDraft(
    {
      loading: false,
    },
    'LogoUpload',
  );
  const inputRef = useRef(null);

  const handle = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    updateView({ loading: true });
    try {
      const { publicUrl } = await uploadVimiImage(file, 'business-logos');
      onChange(publicUrl);
    } catch (error) {
      console.error('Logo yuklash xatosi:', error);
      window.alert(error?.message || "Logoni yuklab bo'lmadi.");
    } finally {
      updateView({ loading: false });
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return { value, onChange, className, loading, inputRef, handle, onClickButton: () => inputRef.current?.click() };
}
