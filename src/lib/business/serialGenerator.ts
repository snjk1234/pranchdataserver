/**
 * Generates a unique, standardized serial number for the hardware.
 * Format: SN-[BRAND_CODE]-[8-HEX-DIGITS]
 * Example: SN-GB-A8B9C0E2
 * 
 * @param brandCode e.g., 'GB'
 */
export function generateSerialNumber(brandCode: string): string {
  const normalizedBrand = brandCode.trim().toUpperCase();
  const hexChars = '0123456789ABCDEF';
  let randomHex = '';
  
  // Generate 8 characters of random hex
  for (let i = 0; i < 8; i++) {
    const randomIndex = Math.floor(Math.random() * hexChars.length);
    randomHex += hexChars.charAt(randomIndex);
  }
  
  return `SN-${normalizedBrand}-${randomHex}`;
}
