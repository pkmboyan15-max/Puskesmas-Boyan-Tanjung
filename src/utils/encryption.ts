/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Encrypts a string using a custom XOR and Base64 symmetric cipher.
 * This simulates secure, field-level encryption for storage.
 */
export function encryptText(text: string, key: string = 'PKM_BOYAN_TANJUNG_SECRET'): string {
  if (!text) return '';
  try {
    const utf8Text = unescape(encodeURIComponent(text));
    let xorText = '';
    for (let i = 0; i < utf8Text.length; i++) {
      const charCode = utf8Text.charCodeAt(i) ^ key.charCodeAt(i % key.length);
      xorText += String.fromCharCode(charCode);
    }
    return 'ENC_' + btoa(xorText);
  } catch (error) {
    console.error('Encryption failing:', error);
    return text;
  }
}

/**
 * Decrypts an encrypted string back to plaintext.
 */
export function decryptText(cipherText: string, key: string = 'PKM_BOYAN_TANJUNG_SECRET'): string {
  if (!cipherText) return '';
  if (!cipherText.startsWith('ENC_')) return cipherText; // Plain text
  
  try {
    const base64Data = cipherText.substring(4);
    const xorText = atob(base64Data);
    let originalText = '';
    for (let i = 0; i < xorText.length; i++) {
      const charCode = xorText.charCodeAt(i) ^ key.charCodeAt(i % key.length);
      originalText += String.fromCharCode(charCode);
    }
    return decodeURIComponent(escape(originalText));
  } catch (error) {
    return '🔒 [Gagal mendekripsi data - Payload rusak atau Kunci salah]';
  }
}
