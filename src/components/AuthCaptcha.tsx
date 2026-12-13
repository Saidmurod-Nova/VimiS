'use client';

import { Turnstile } from '@marsidev/react-turnstile';
import { siteKey, type useCaptcha } from '@/lib/hooks/useCaptcha';
import { useTheme } from '@/lib/providers/ThemeContext';
import Spinner from './Spinner';

export default function AuthCaptcha({ captcha }: { captcha: ReturnType<typeof useCaptcha> }) {
  const { theme } = useTheme();
  if (!siteKey) return null;
  return (
    <div className="my-3 min-w-0">
      {captcha.failed ? (
        <div role="alert" className="text-sm text-destructive">
          Xavfsizlik tekshiruvi yuklanmadi.{' '}
          <button type="button" className="underline" onClick={captcha.reset}>Qayta urinish</button>
        </div>
      ) : (
        <>
          {!captcha.ready && (
            <p role="status" className="mb-2 text-xs text-muted-foreground">
              <Spinner />Xavfsizlik tekshiruvi…
            </p>
          )}
          <Turnstile
            key={captcha.version}
            siteKey={siteKey}
            options={{ theme: theme === 'dark' ? 'dark' : 'light', size: 'flexible' }}
            onSuccess={captcha.success}
            onError={captcha.fail}
            onExpire={captcha.clear}
            onTimeout={captcha.fail}
            scriptOptions={{ onError: captcha.fail }}
          />
        </>
      )}
    </div>
  );
}
