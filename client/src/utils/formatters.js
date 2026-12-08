export function getInitials(firstName = '', lastName = '') {
  const first = firstName.trim().charAt(0).toUpperCase();
  const last = lastName.trim().charAt(0).toUpperCase();
  return `${first}${last}` || 'ST';
}

export function getStatusTone(status) {
  switch (status) {
    case 'Active':
      return 'badge--active';
    case 'Graduated':
      return 'badge--graduated';
    case 'Inactive':
      return 'badge--inactive';
    case 'Suspended':
      return 'badge--suspended';
    default:
      return 'badge--inactive';
  }
}

export function formatGpa(gpa) {
  if (gpa === null || gpa === undefined || gpa === '') return '—';
  return Number(gpa).toFixed(2);
}

export function getAvatarHue(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const palette = ['indigo', 'emerald', 'amber', 'rose', 'cyan', 'violet'];
  return palette[Math.abs(hash) % palette.length];
}
