export const showToast = (message, type = 'success') => {
  window.dispatchEvent(
    new CustomEvent('nexora:toast', { detail: { message, type } })
  );
};