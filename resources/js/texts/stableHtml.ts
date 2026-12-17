/** Elements whose first and last space no browser shows: the edge of a block, a cell or a button's box. */
const BLOCK = '(?:p|div|li|h[1-6]|button|dd|dt|td|th|figcaption|legend|summary|section|article|header|footer|ul|ol|nav|aside|main|form|fieldset|option|caption|blockquote)'
const OPEN_EDGE = new RegExp(`(<${BLOCK}\\b[^>]*>) +`, 'g')
const CLOSE_EDGE = new RegExp(` +(</${BLOCK}>)`, 'g')

/**
 * B4 (D-538): a page's markup for a snapshot that proves it reads as before while nobody has changed a text — with the dates
 * that move with the calendar (a delivery day, a weekday) masked, so the snapshot holds on any day, and the space at the inner
 * edge of a block (never shown) left out. A space inside a line — between words, or at the edge of a link or a `<template>`
 * branch — stays and counts.
 */
export function stableHtml(html: string): string {
    return html
        .replace(OPEN_EDGE, '$1')
        .replace(CLOSE_EDGE, '$1')
        .replace(/\b\d{1,2}\.\s?\d{1,2}\.(?:\d{4})?/g, 'TT.MM.')
        .replace(/\b(?:Mo|Di|Mi|Do|Fr|Sa|So)\.,/g, 'WT.,')
        .replace(/\b(?:Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag)\b/g, 'Wochentag')
}
