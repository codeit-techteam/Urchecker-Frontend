import { useCallback, useEffect, useState } from 'react';
import { APP_CONFIG } from '@/constants/config';

export function useOtpTimer(initial: number = APP_CONFIG.otpResendSeconds) {
  const [seconds, setSeconds] = useState<number>(initial);

  useEffect(() => {
    if (seconds <= 0) return;
    const id = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [seconds]);

  const reset = useCallback(() => setSeconds(initial), [initial]);

  return {
    seconds,
    canResend: seconds <= 0,
    reset,
  };
}
