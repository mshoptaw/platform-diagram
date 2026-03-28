/*
 * data.js — Architecture card detail descriptions (legacy fallback)
 *
 * NOTE: In this template, card detail content lives directly in cards.js
 * under each card's `detail` property. This file is kept as a structural
 * placeholder and is loaded by scripts.js but not actively used.
 *
 * If you prefer to manage detail content separately from the card inventory,
 * move detail objects here using the structure below and set detail: null
 * in cards.js.
 *
 * Structure for each entry:
 *   name        — display name in side panel header
 *   phase       — CSS class: 'p0' (green), 'p1' (teal), 'p2' (slate)
 *   phaseLabel  — human-readable phase label
 *   desc        — paragraph description (plain text)
 *   tags        — array of capability/component tags shown at bottom
 *   assumed     — assumption note shown in amber box, or null
 *
 * Keys must match the id field on each card in cards.js.
 *
 * Example:
 *   voice: {
 *     name: '📞 Voice / IVR',
 *     phase: 'p0', phaseLabel: 'Phase 0 — Active Now',
 *     desc: 'Description of the voice channel...',
 *     tags: ['ServiceNow Voice AI', 'CTI'],
 *     assumed: null,
 *   },
 */

const details = {};
