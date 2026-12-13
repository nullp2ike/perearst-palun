import { withStartDates } from '../helpers';
import type { DayContent } from '../types';
import { day01 } from './day01';
import { day02 } from './day02';
import { day03 } from './day03';
import { day04 } from './day04';
import { day05 } from './day05';

// Alates päevast 2 on taotlusel alguskuupäev (vt reegel tagantjärele lehtede kohta).
export const DAYS: DayContent[] = [day01, withStartDates(day02), withStartDates(day03), withStartDates(day04), withStartDates(day05)];
