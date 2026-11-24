import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle, X } from 'lucide-react';

export function useToast() {
  const [toast, setToast] = useState({ show: false, message: '', type: 'success', key: 0 });
  const timer = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    clearTimeout(timer.current);
    setToast((s) => ({ show: true, message, type, key: s.key + 1 }));
    timer.current = setTimeout(() => setToast((s) => ({ ...s, show: false })), 4000);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);
  return { toast, showToast };
}

export default function Toast({ toast }) {
  return (
    <>
      <div className="sr-only" role="status" aria-live="polite">
        {toast.show ? toast.message : ''}
      </div>
      {toast.show && (
        <div
          key={toast.key}
          aria-hidden="true"
          style={{ '--gl-y': '-50px' }}
          className={`anim-pop fixed left-1/2 top-24 z-[110] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-3 rounded-xl border px-6 py-4 text-stone-900 shadow-2xl ${
            toast.type === 'success' ? 'border-brand bg-white' : 'border-red-600 bg-red-50'
          }`}
        >
          {toast.type === 'success' ? (
            <div className="rounded-full bg-brand/10 p-2">
              <CheckCircle className="h-6 w-6 text-brand" />
            </div>
          ) : (
            <div className="rounded-full bg-red-600/10 p-2">
              <X className="h-6 w-6 text-red-600" />
            </div>
          )}
          <span className="pr-2 text-sm font-semibold sm:text-base">{toast.message}</span>
        </div>
      )}
    </>
  );
}
