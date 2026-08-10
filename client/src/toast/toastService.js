import { toast as sonnerToast } from 'sonner';

export const customToast = (message, type = 'default') => {
  const options = {
    position: 'top-center', 
    duration: 3500,         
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