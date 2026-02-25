import { useEffect, useState } from 'react';
import { formatCountdown } from '../utils/time';

export function useCountdown(deadline: string) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return formatCountdown(deadline, now);
}
