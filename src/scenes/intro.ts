// Sissejuhatus enne esimest päeva: kuus animeeritud kaadrit koos tekstiga. Viimases kaadris on „Alusta".
import { INTRO_SHOTS } from '../art/intro';
import { t } from '../i18n';
import { runFilm } from './film';

const CAPTIONS = ['intro.1', 'intro.2', 'intro.3', 'intro.4', 'intro.5', 'intro.6'] as const;

export function runIntro(root: HTMLElement): Promise<void> {
  return runFilm(
    root,
    INTRO_SHOTS.map((shot, i) => ({ art: shot(), caption: t(CAPTIONS[i]) })),
    { label: t('intro.replay'), done: t('intro.start') },
  );
}
