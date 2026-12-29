import { EventDto } from '../../api/models';

// Ids of the event types in the backend
const SWISSTOUR = 1;
const JUNIOR_CUP = 2;
const SWISS_CHAMPIONSHIP = 5;
const WOMENS = 6;

export interface EventTheme {
  border: string;
  background: string;
}

/** Colors for events that stand out in the public tiles and list. The first match wins for events with several types. */
export function getEventTheme({ eventTypes }: EventDto): EventTheme | null {
  if (eventTypes.includes(SWISS_CHAMPIONSHIP)) {
    return { border: 'border-red-600', background: 'bg-gradient-to-r from-red-100 to-white' };
  }
  if (eventTypes.includes(WOMENS)) {
    return { border: 'border-pink-400', background: 'bg-gradient-to-r from-pink-100 to-white' };
  }
  if (eventTypes.includes(JUNIOR_CUP)) {
    return { border: 'border-yellow-300', background: 'bg-gradient-to-r from-yellow-100 to-white' };
  }
  if (eventTypes.includes(SWISSTOUR)) {
    return { border: 'border-green-500', background: 'bg-gradient-to-r from-green-100 to-white' };
  }
  return null;
}

/** Swisstour events worth 200 points or more, shown in bold */
export function isHighPointsEvent({ swisstourType }: EventDto): boolean {
  return swisstourType === 'Pro' || swisstourType === 'Championship' || swisstourType === 'Finals';
}
