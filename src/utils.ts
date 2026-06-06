/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Resolves a photo string to a high-quality human face image URL.
 * Maps any legacy PRESET seeds (used in dummy data or local storage)
 * to professional, royalty-free profile photos on Unsplash.
 */
export function getPhotoUrl(photo: string): string {
  if (!photo) {
    // Elegant fallback portrait placeholder
    return 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=256&auto=format&fit=crop&q=80';
  }

  if (photo.startsWith('PRESET:')) {
    const seed = photo.replace('PRESET:', '').trim().toLowerCase();
    
    // Deterministic lookup of realistic profile portrait images
    switch (seed) {
      case 'sajid':
        return 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=256&auto=format&fit=crop&q=80';
      case 'zainab':
        return 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=256&auto=format&fit=crop&q=80';
      case 'usman':
        return 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=256&auto=format&fit=crop&q=80';
      case 'ali':
        return 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=256&auto=format&fit=crop&q=80';
      case 'fatima':
        return 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=256&auto=format&fit=crop&q=80';
      default:
        return 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=256&auto=format&fit=crop&q=80';
    }
  }

  return photo;
}

/**
 * Normalizes a phone number by keeping only numeric digits.
 */
export function normalizePhoneNumber(phone: string): string {
  if (!phone) return '';
  return phone.replace(/[^\d]/g, '');
}

/**
 * Compares post phone number against current user's session phone number.
 * Grants super-admin privileges to the special phone number '111'.
 */
export function isPostOwner(postPhone: string, userPhone: string | null): boolean {
  if (!userPhone) return false;
  if (userPhone === '111') return true; // Simple master admin portal bypass
  return normalizePhoneNumber(postPhone) === normalizePhoneNumber(userPhone);
}

