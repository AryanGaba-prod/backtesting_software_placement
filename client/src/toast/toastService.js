import { toast as sonnerToast } from 'sonner';

export const customToast = (message, type = 'default') => {
  // Common configurations applied to every single toast triggered
  const options = {
    position: 'top-center', // 👈 Aligns all toasts to the top center
    duration: 3500,         // Closes automatically after 3.5 seconds
  };

  switch (type) {
    case 'success':
      sonnerToast.success(message, options);
      break;
    case 'error':
      sonnerToast.error(message, options);
      break;
    case 'warning':
      sonnerToast.error(message, options);
      break;
    case 'info':
      sonnerToast.info(message, options);
      break;
    case 'error':
      sonnerToast.error(message, options);
      break;
    case 'default':
    default:
      sonnerToast(message, options);
      break;
  }
};