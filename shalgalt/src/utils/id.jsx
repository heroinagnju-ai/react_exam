export const sameId = (left, right) => String(left) === String(right);

export const hasId = (items = [], id) => items.some((item) => sameId(item, id));
