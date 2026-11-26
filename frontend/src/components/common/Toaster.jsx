import { useEffect, useState } from 'react';

export default function Toaster() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const handler = (event) => {
      const { message, type } = event.detail || {};
      const id = `${Date.now()}-${Math.random()}`;
      setToasts((current) => [...current, { id, message, type }]);
      setTimeout(() => {
        setToasts((current) => current.filter((toast) => toast.id !== id));
      }, 3200);
    };
    window.addEventListener('nexora:toast', handler);
    return () => window.removeEventListener('nexora:toast', handler);
  }, []);

  return (
    <div className="toast-stack">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast ${toast.type || 'success'}`}>
          {toast.message}
        </div>
      ))}
    </div>
  );
}