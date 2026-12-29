// 絞り込みと並び替えの計算。画面には触れない。
import { starterOf } from './notation.js';

export const NO_FILTER = { starter: '', position: '', hit: '', drive: '', sa: '' };

// ゲージは「その本数以内で完走できるか」で判定する。消費量が未記入のコンボは、判定できないので外す。
const withinGauge = (used, limit) => limit === '' || (used !== null && used <= Number(limit));

export function filterCombos(combos, filter) {
  return combos.filter((c) =>
    (!filter.starter || starterOf(c.steps) === filter.starter) &&
    (!filter.position || c.position === filter.position) &&
    (!filter.hit || c.hit === filter.hit) &&
    withinGauge(c.drive, filter.drive) &&
    withinGauge(c.sa, filter.sa));
}

// 大きい順。未記入(null)は最後にし、同じ値なら新しいものを先にする。
const descending = (key) => (a, b) =>
  (b[key] ?? -Infinity) === (a[key] ?? -Infinity)
    ? b.createdAt - a.createdAt
    : (b[key] ?? -Infinity) - (a[key] ?? -Infinity);

const COMPARE = {
  damage: descending('damage'),
  newest: descending('createdAt'),
  mastery: descending('mastery'),
};

// お気に入りは、どの並び順でも先頭に集める
export const sortCombos = (combos, sort) =>
  [...combos].sort((a, b) => Number(b.favorite) - Number(a.favorite) || COMPARE[sort](a, b));
