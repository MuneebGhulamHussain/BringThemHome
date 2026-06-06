/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type PersonStatus = 'Not Found' | 'Found';

export interface MissingPersonPost {
  id: string;
  fullName: string;
  photo: string; // Base64 or Unsplash URL string
  address: string;
  phoneNumber: string;
  status: PersonStatus;
  createdAt: string;
  x: number; // custom map grid percent x (0-100)
  y: number; // custom map grid percent y (0-100)
}

export interface FoundReport {
  id: string;
  photo: string; // Base64 or Unsplash URL string
  phoneNumber: string;
  address: string;
  notes: string;
  createdAt: string;
}

export interface SightingMarker {
  id: string;
  postId: string; // Linked to a MissingPersonPost
  x: number; // custom map grid percent x
  y: number; // custom map grid percent y
  note: string;
  createdAt: string;
  phoneNumber?: string; // Sighter phone number session
}

export interface AppNotification {
  id: string;
  titleEn: string;
  titleUr: string;
  descrEn: string;
  descrUr: string;
  type: 'post_created' | 'report_created' | 'status_changed';
  createdAt: string;
}
