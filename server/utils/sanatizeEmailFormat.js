export const sanitizeEmailFormat = (email) => {
  if (!email || typeof email !== 'string') return '';

  const [localPart, domain] = email.toLowerCase().trim().split('@');
  if (!localPart || !domain) return email.toLowerCase().trim();

  // If it's a Google domain, clean out dots and sub-addressing aliases
  if (domain === 'gmail.com') {
    const baseLocal = localPart.split('+')[0]; // Drop anything after '+'
    const cleanLocal = baseLocal.replace(/\./g, ''); // Remove all '.'
    console.log(`${cleanLocal}@gmail.com`)
    return `${cleanLocal}@gmail.com`;
  }

  // Standard cleanup for other domain architectures
  return `${localPart}@${domain}`;
};