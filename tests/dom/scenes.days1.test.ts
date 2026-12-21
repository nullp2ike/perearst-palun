// @vitest-environment happy-dom
// Päevad 1, 4, 7 … (iga kolmas), et kolm faili jookseksid paralleelselt.
import { DAYS } from '../../src/content/days';
import { describeDays, useStage } from './play';

useStage();
describeDays(DAYS.filter((_, i) => i % 3 === 0));
