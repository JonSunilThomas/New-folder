/*
================================================================================
File: /frontend/src/utils/date.formatter.js
Description: A utility file containing helper functions for formatting dates
             and times throughout the application.
================================================================================
*/

/**
 * Formats a date string or Date object into a localized time string.
 * @param {string | Date} date - The date to format.
 * @returns {string} - The formatted time string (e.g., "1:30:55 PM").
 */
export const formatTimestamp = (date) => {
  if (!date) return '';
  try {
    return new Date(date).toLocaleTimeString();
  } catch (error) {
    console.error('Failed to format date:', date, error);
    return 'Invalid Date';
  }
};

/**
 * Formats a date string or Date object into a full localized date and time string.
 * @param {string | Date} date - The date to format.
 * @returns {string} - The formatted date and time string (e.g., "8/25/2025, 1:30:55 PM").
 */
export const formatFullDateTime = (date) => {
    if (!date) return '';
    try {
      return new Date(date).toLocaleString();
    } catch (error) {
      console.error('Failed to format date:', date, error);
      return 'Invalid Date';
    }
  };
