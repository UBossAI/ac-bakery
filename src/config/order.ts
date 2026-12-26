/** Order form rules. */
export const minLeadTimeDays = 3; // TODO: confirm lead time with owner

export const photoUpload = {
  maxFiles: 2,
  maxSidePx: 1600,
  quality: 0.82,
  maxBytes: 1.5 * 1024 * 1024,
  accept: 'image/jpeg,image/png,image/webp,image/heic,image/heif',
};

export const maxStrawberryVarieties = 4;

export const maxLength = {
  name: 100,
  email: 254,
  phone: 20,
  address: 200,
  detail: 120,
  notes: 1000,
};

// TODO: owner confirms specialty sizes (hidden until then).
// TODO: owner confirms strawberry box sizes (free text until then).
