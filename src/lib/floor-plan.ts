// Схема размещения лотов на плане этажа: сетка 12 колонок × 5 рядов, ряд 3 — галерея (проход).
// Чтобы добавить/переставить помещение — поправьте координаты здесь.
// Лоты из БД без координат выводятся списком под схемой.

export type Cell = { col: number; row: number; w: number; h: number };
export type Landmark = Cell & { label: string; kind: "entrance" | "escalator" | "wc" | "zone" };

export const GRID = { cols: 12, rows: 5 };

export const UNIT_LAYOUT: Record<string, Cell> = {
  // 1 этаж
  "101": { col: 1, row: 1, w: 4, h: 5 },
  "102": { col: 5, row: 1, w: 2, h: 2 },
  "103": { col: 7, row: 1, w: 3, h: 2 },
  "105": { col: 10, row: 1, w: 3, h: 2 },
  "108": { col: 7, row: 3, w: 2, h: 1 },
  "107": { col: 5, row: 4, w: 1, h: 2 },
  "106": { col: 6, row: 4, w: 3, h: 2 },
  "104": { col: 9, row: 4, w: 2, h: 2 },
  // 2 этаж
  "201": { col: 1, row: 1, w: 4, h: 5 },
  "202": { col: 5, row: 1, w: 2, h: 2 },
  "203": { col: 7, row: 1, w: 2, h: 2 },
  "204": { col: 9, row: 1, w: 1, h: 2 },
  "205": { col: 10, row: 1, w: 3, h: 2 },
  "206": { col: 5, row: 4, w: 2, h: 2 },
  "207": { col: 7, row: 4, w: 1, h: 2 },
  "208": { col: 8, row: 4, w: 3, h: 2 },
};

export const LANDMARKS: Record<number, Landmark[]> = {
  1: [
    { col: 11, row: 4, w: 2, h: 2, label: "Главный вход", kind: "entrance" },
    { col: 11, row: 3, w: 2, h: 1, label: "Эскалатор", kind: "escalator" },
  ],
  2: [
    { col: 5, row: 3, w: 5, h: 1, label: "Зона фудкорта", kind: "zone" },
    { col: 11, row: 3, w: 2, h: 1, label: "Эскалатор", kind: "escalator" },
    { col: 11, row: 4, w: 2, h: 2, label: "WC", kind: "wc" },
  ],
};
