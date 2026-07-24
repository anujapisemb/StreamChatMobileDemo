/**
 * General-purpose utility helpers.
 */

/** Pause execution for a given number of milliseconds. */
export const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/** Capitalise the first letter of a string. */
export const capitalize = (str: string): string => str.charAt(0).toUpperCase() + str.slice(1);

/** Clamp a number between min and max. */
export const clamp = (value: number, min: number, max: number): number => Math.min(Math.max(value, min), max);

export * from './scaling';
