const NEPAL_PHONE_REGEX = /^9[678]\d{8}$/;
const PLATE_REGEX = /^[A-Z]{2}\s?\d{2}\s?[A-Z]{2}\s?\d{4}$/i;
const OTP_REGEX = /^\d{6}$/;
const NAME_REGEX = /^[a-zA-Z\u0900-\u097F\s]{2,50}$/;

/**
 * @param {string} phone - 10-digit Nepal mobile number without country code
 * @returns {{valid: boolean, error?: string}}
 */
export function validatePhone(phone) {
  const cleaned = String(phone || '').replace(/\D/g, '');
  if (!cleaned) {
    return { valid: false, error: 'Phone number is required' };
  }
  if (cleaned.length !== 10) {
    return { valid: false, error: 'Phone number must be 10 digits' };
  }
  if (!NEPAL_PHONE_REGEX.test(cleaned)) {
    return { valid: false, error: 'Enter a valid Nepal mobile number' };
  }
  return { valid: true };
}

/**
 * @param {string} plate
 * @returns {{valid: boolean, error?: string}}
 */
export function validatePlateNumber(plate) {
  const trimmed = String(plate || '').trim();
  if (!trimmed) {
    return { valid: false, error: 'Plate number is required' };
  }
  if (!PLATE_REGEX.test(trimmed)) {
    return { valid: false, error: 'Use format: BA 12 PA 1234' };
  }
  return { valid: true };
}

/**
 * @param {string} otp
 * @returns {{valid: boolean, error?: string}}
 */
export function validateOtp(otp) {
  const cleaned = String(otp || '').replace(/\D/g, '');
  if (!OTP_REGEX.test(cleaned)) {
    return { valid: false, error: 'OTP must be 6 digits' };
  }
  return { valid: true };
}

/**
 * @param {string} name
 * @returns {{valid: boolean, error?: string}}
 */
export function validateName(name) {
  const trimmed = String(name || '').trim();
  if (!trimmed) {
    return { valid: false, error: 'Name is required' };
  }
  if (!NAME_REGEX.test(trimmed)) {
    return { valid: false, error: 'Enter a valid name (2-50 characters)' };
  }
  return { valid: true };
}
