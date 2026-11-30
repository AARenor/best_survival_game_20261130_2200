// The wick-keeper's pockets: counts in, counts out, never below zero.

import { ITEM_ORDER } from './config.js';

export function createInventory() {
  const inv = {};
  for (let i = 0; i < ITEM_ORDER.length; i += 1) inv[ITEM_ORDER[i]] = 0;
  return inv;
}

export function countItem(inv, key) {
  return inv[key] || 0;
}

export function addItem(inv, key, n) {
  inv[key] = (inv[key] || 0) + n;
}

export function canPay(inv, cost) {
  const keys = Object.keys(cost);
  for (let i = 0; i < keys.length; i += 1) {
    if ((inv[keys[i]] || 0) < cost[keys[i]]) return false;
  }
  return true;
}

export function pay(inv, cost) {
  if (!canPay(inv, cost)) return false;
  const keys = Object.keys(cost);
  for (let i = 0; i < keys.length; i += 1) inv[keys[i]] -= cost[keys[i]];
  return true;
}

export function costLine(cost) {
  const keys = Object.keys(cost);
  const parts = [];
  for (let i = 0; i < keys.length; i += 1) parts.push(cost[keys[i]] + ' ' + keys[i]);
  return parts.join(' + ');
}
