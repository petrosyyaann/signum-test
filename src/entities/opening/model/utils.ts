import { Opening, OpeningType } from './types';
import { OPENING_DEFAULT_WIDTH } from './constants';
import { Room } from '@entities/room/model/types';
import { getRotatedDimensions } from '@entities/room/model/utils';

export const OPENING_MIN_WIDTH = 40;
export const OPENING_CENTER_SNAP_THRESHOLD = 20;

export function createOpening(room: Room, type: OpeningType): Opening {
  const { width } = getRotatedDimensions(room);
  const openingWidth = OPENING_DEFAULT_WIDTH[type];

  return {
    id: crypto.randomUUID(),
    roomId: room.id,
    type,
    side: 'top',
    offset: Math.max(0, Math.round((width - openingWidth) / 2)),
    width: openingWidth,
  };
}

export function getWallLength(room: Room, side: Opening['side']) {
  const dimensions = getRotatedDimensions(room);
  return side === 'top' || side === 'bottom' ? dimensions.width : dimensions.height;
}

export function normalizeOpening(opening: Opening, room: Room): Opening {
  const wallLength = getWallLength(room, opening.side);
  const nextWidth = Math.max(OPENING_MIN_WIDTH, Math.min(opening.width, wallLength));
  const maxOffset = Math.max(0, wallLength - nextWidth);

  return {
    ...opening,
    width: nextWidth,
    offset: Math.min(Math.max(0, opening.offset), maxOffset),
  };
}

export function getOpeningDisplayName(type: OpeningType) {
  return type === 'door' ? 'Дверь' : 'Окно';
}

export function getWallCenterOffset(room: Room, side: Opening['side'], width: number) {
  return Math.max(0, (getWallLength(room, side) - width) / 2);
}

export function getWallOpenings(
  openings: Opening[],
  roomId: string,
  side: Opening['side'],
  excludedOpeningId?: string,
) {
  return openings
    .filter(
      (opening) =>
        opening.roomId === roomId &&
        opening.side === side &&
        opening.id !== excludedOpeningId,
    )
    .sort((left, right) => left.offset - right.offset);
}

export function getOpeningAllowedRanges(
  opening: Opening,
  room: Room,
  openings: Opening[],
) {
  const wallLength = getWallLength(room, opening.side);
  const siblings = getWallOpenings(openings, room.id, opening.side, opening.id);
  const ranges: Array<{ start: number; end: number }> = [];
  let cursor = 0;

  for (const sibling of siblings) {
    const gapStart = cursor;
    const gapEnd = sibling.offset;
    const rangeEnd = gapEnd - opening.width;

    if (rangeEnd >= gapStart) {
      ranges.push({ start: gapStart, end: rangeEnd });
    }

    cursor = Math.max(cursor, sibling.offset + sibling.width);
  }

  const lastRangeEnd = wallLength - opening.width;
  if (lastRangeEnd >= cursor) {
    ranges.push({ start: cursor, end: lastRangeEnd });
  }

  return ranges;
}

function getLargestGap(room: Room, opening: Opening, openings: Opening[]) {
  const wallLength = getWallLength(room, opening.side);
  const siblings = getWallOpenings(openings, room.id, opening.side, opening.id);

  if (siblings.length === 0) {
    return wallLength;
  }

  let cursor = 0;
  let largestGap = 0;

  for (const sibling of siblings) {
    largestGap = Math.max(largestGap, sibling.offset - cursor);
    cursor = Math.max(cursor, sibling.offset + sibling.width);
  }

  return Math.max(largestGap, wallLength - cursor);
}

function clampToRanges(value: number, ranges: Array<{ start: number; end: number }>) {
  if (ranges.length === 0) {
    return value;
  }

  return ranges
    .flatMap((range) => [range.start, range.end, Math.min(Math.max(value, range.start), range.end)])
    .reduce((best, candidate) =>
      Math.abs(candidate - value) < Math.abs(best - value) ? candidate : best,
    );
}

function maybeSnapOpeningToCenter(
  desiredOffset: number,
  opening: Opening,
  room: Room,
  allowedRanges: Array<{ start: number; end: number }>,
) {
  const centeredOffset = getWallCenterOffset(room, opening.side, opening.width);
  const fitsCenter = allowedRanges.some(
    (range) => centeredOffset >= range.start && centeredOffset <= range.end,
  );

  if (fitsCenter && Math.abs(desiredOffset - centeredOffset) <= OPENING_CENTER_SNAP_THRESHOLD) {
    return centeredOffset;
  }

  return desiredOffset;
}

export function resolveOpeningOffset(
  opening: Opening,
  room: Room,
  openings: Opening[],
  desiredOffset: number,
) {
  const normalized = normalizeOpening(opening, room);
  const ranges = getOpeningAllowedRanges(normalized, room, openings);
  if (ranges.length === 0) {
    return normalized.offset;
  }

  const snapped = maybeSnapOpeningToCenter(desiredOffset, normalized, room, ranges);
  return clampToRanges(snapped, ranges);
}

export function moveOpeningAlongWall(
  opening: Opening,
  room: Room,
  openings: Opening[],
  offset: number,
) {
  return resolveOpeningPlacement({ ...opening, offset }, room, openings);
}

export function resolveOpeningPlacement(opening: Opening, room: Room, openings: Opening[]) {
  const maxGap = getLargestGap(room, opening, openings);
  const normalized = normalizeOpening(
    {
      ...opening,
      width: Math.min(opening.width, Math.max(OPENING_MIN_WIDTH, maxGap)),
    },
    room,
  );

  return {
    ...normalized,
    offset: resolveOpeningOffset(normalized, room, openings, normalized.offset),
  };
}

export function resizeOpeningFromStart(
  opening: Opening,
  room: Room,
  openings: Opening[],
  nextStart: number,
) {
  const currentEnd = opening.offset + opening.width;
  const siblings = getWallOpenings(openings, room.id, opening.side, opening.id);
  const previousSibling = siblings.filter((entry) => entry.offset < opening.offset).at(-1);
  const minStart = previousSibling ? previousSibling.offset + previousSibling.width : 0;
  const maxStart = currentEnd - OPENING_MIN_WIDTH;
  const start = Math.min(Math.max(nextStart, minStart), maxStart);

  return normalizeOpening(
    {
      ...opening,
      offset: start,
      width: currentEnd - start,
    },
    room,
  );
}

export function resizeOpeningFromEnd(
  opening: Opening,
  room: Room,
  openings: Opening[],
  nextEnd: number,
) {
  const siblings = getWallOpenings(openings, room.id, opening.side, opening.id);
  const nextSibling = siblings.find((entry) => entry.offset > opening.offset);
  const wallLength = getWallLength(room, opening.side);
  const minEnd = opening.offset + OPENING_MIN_WIDTH;
  const maxEnd = nextSibling ? nextSibling.offset : wallLength;
  const end = Math.min(Math.max(nextEnd, minEnd), maxEnd);

  return normalizeOpening(
    {
      ...opening,
      width: end - opening.offset,
    },
    room,
  );
}
