import { useLayoutEffect, useRef, useState } from 'react';
import rewardStar from '../assets/game/reward-star.webp';
import comingDesserts from '../assets/game/clear-desserts.webp';
import { StageDifficultyRibbon } from '../components/StageDifficultyRibbon';
import { Icon } from '../components/Icon';
import { practiceStage, STAGE_COUNT, stageDifficulty } from '../game/stages';
import { unlockedThrough } from '../game/session';
import { useMessages } from '../i18n/language';
import { SettingsButton, type SettingsProps } from '../components/SettingsButton';
import { HeartCounter } from '../components/HeartCounter';
import { PassButton } from '../components/PassButton';
import { BONUS_AT_STAGE_00_FOR_TESTING, FEATURE_PREVIEW_FOR_TESTING, FEATURE_PREVIEW_STAGES, isFeaturePreviewStage } from '../game/constants';
import type { Hearts } from '../game/hearts';

const columns = 3;
const rowHeight = 146;
const overscan = 2;
// Locked stages listed past the last open one, as a short preview of what comes next.
// The preview grows by up to two so the last row of stages is always full.
const LOCKED_PREVIEW = 12;
// The jump buttons move between stages 1, 501, 1001, … so long lists stay quick to cross.
const JUMP_SIZE = 500;
const blockStart = (block: number) => block * JUMP_SIZE + 1;
const optionId = (index: number) => index === 0 ? practiceStage.id : index;
// Taps carried over from the screen before (say, repeated taps on a result popup's OK)
// would land on whichever stage opens under the finger, so the list ignores them briefly.
const ARRIVAL_GUARD_MS = 400;
// Where the list was last scrolled, so coming back to it (from a game or the home screen) lands there again.
let savedScrollTop: number | undefined;

export function StageSelectPage({ onGame, stars, hearts, spareHearts, heartsFastUntil, unlockAllStages, settings, onShowPass }: { onGame: (id: number) => void; onShowPass?: () => void; stars: Record<number, number>; hearts: Hearts; spareHearts: number; heartsFastUntil?: number; unlockAllStages: boolean; settings: SettingsProps }) {
  const relaxed = settings.mode === 'relaxed';
  const t = useMessages();
  const openThrough = unlockedThrough(stars, unlockAllStages);
  const currentStage = unlockedThrough(stars);
  // Practice first, then stage ids up to the preview; tiles need only the id, so no stage data loads here.
  // Playtest stages stay in the list even when they lie beyond the preview.
  const previewEnd = FEATURE_PREVIEW_FOR_TESTING ? Math.max(0, ...FEATURE_PREVIEW_STAGES) : 0;
  const fullRows = Math.ceil((Math.max(openThrough + LOCKED_PREVIEW, previewEnd) + 1) / columns);
  const optionCount = Math.min(STAGE_COUNT + 1, fullRows * columns);
  const stageRows = Math.ceil(optionCount / columns);
  // Past the listed stages a covered display case with a "Coming Soon" sign says more are on the way.
  const comingSoon = optionCount <= STAGE_COUNT;
  const rowCount = stageRows + (comingSoon ? 1 : 0);
  const [comingSoonTaps, setComingSoonTaps] = useState(0);
  const currentRow = Math.floor(currentStage / columns);
  const scrollArea = useRef<HTMLDivElement>(null);
  const [restoreTo] = useState(savedScrollTop);
  const [shownAt] = useState(() => performance.now());
  const [viewport, setViewport] = useState({ top: restoreTo ?? currentRow * rowHeight, height: 0 });
  const firstRow = Math.min(rowCount - 1, Math.max(0, Math.floor(viewport.top / rowHeight) - overscan));
  const lastRow = Math.max(firstRow + 1, Math.min(rowCount, Math.ceil((viewport.top + viewport.height) / rowHeight) + overscan));

  useLayoutEffect(() => {
    const element = scrollArea.current;
    if (!element) return;
    const measure = () => setViewport({
      top: element.scrollTop,
      height: element.clientHeight,
    });
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    measure();
    return () => observer.disconnect();
  }, []);

  const endPadding = Math.max(0, (viewport.height - rowHeight) / 2);
  // Option indexes equal stage ids (practice is 0), so the top row tells which stages are in view.
  const topRow = Math.floor(viewport.top / rowHeight);
  const firstShown = topRow * columns;
  const upTarget = firstShown > 1 ? blockStart(Math.ceil((firstShown - 1) / JUMP_SIZE) - 1) : undefined;
  const downCandidate = blockStart(Math.floor((firstShown + columns - 2) / JUMP_SIZE) + 1);
  const downTarget = downCandidate < optionCount && (rowCount - topRow) * rowHeight > viewport.height ? downCandidate : undefined;
  function jumpTo(stageId: number) {
    if (scrollArea.current) scrollArea.current.scrollTop = Math.floor(stageId / columns) * rowHeight;
  }
  useLayoutEffect(() => {
    if (scrollArea.current) scrollArea.current.scrollTop = restoreTo ?? currentRow * rowHeight - endPadding;
  }, [restoreTo, currentRow, endPadding]);

  return <main className="stage-page">
    <nav className="stage-navigation" aria-label={t.stageMenu}>
      <HeartCounter hearts={hearts} spare={spareHearts} fastUntil={heartsFastUntil} />
      {onShowPass && <PassButton onClick={onShowPass} />}
      <SettingsButton {...settings} />
    </nav>
    <div className="stage-hero" aria-hidden="true" />
    <div className="stage-list-frame" data-scrolled={viewport.top > 0}>
      <div ref={scrollArea} className="stage-scroll" tabIndex={0} aria-label={t.stageList} role="region"
        onScroll={event => {
          savedScrollTop = event.currentTarget.scrollTop;
          setViewport({ top: event.currentTarget.scrollTop, height: event.currentTarget.clientHeight });
        }}>
        <div className="stage-list"
          style={{ gridAutoRows: rowHeight, paddingTop: firstRow * rowHeight, paddingBottom: (rowCount - lastRow) * rowHeight + endPadding }}>
          {Array.from({ length: Math.max(0, Math.min(optionCount, lastRow * columns) - firstRow * columns) }, (_, offset) => {
            const id = optionId(firstRow * columns + offset);
            const stage = { id, difficulty: id === practiceStage.id ? practiceStage.difficulty : stageDifficulty(id) };
            const practice = id === practiceStage.id;
            const unlocked = practice || id <= openThrough || isFeaturePreviewStage(id);
            const score = stars[stage.id] ?? 0;
            const cleared = stars[stage.id] !== undefined;
            const current = stage.id === currentStage;
            // Relaxed mode marks clears with a "Clear" label and leaves other open stages as just the number;
            // timed mode shows the best stars from timed play.
            const plain = relaxed && unlocked && !practice && !cleared;
            const description = !unlocked ? t.locked : relaxed ? (cleared ? t.cleared : t.available) : score ? t.starsCount(score) : t.available;
            return <button type="button" key={stage.id} className={`stage-option${current ? ' stage-option--next' : ''}${plain ? ' stage-option--plain' : ''}`}
              aria-current={current ? 'step' : undefined} aria-label={practice ? (BONUS_AT_STAGE_00_FOR_TESTING ? t.bonusTestLabel : t.practiceLabel) : t.stageLabel(stage.id, stage.difficulty ?? '', description)}
              onClick={event => { if (event.timeStamp - shownAt >= ARRIVAL_GUARD_MS) onGame(stage.id); }} disabled={!unlocked}>
              <span className="stage-index" lang="en">
                <span className="stage-index-label">Stage</span>
                <span className="stage-index-number">{String(stage.id).padStart(2, '0')}</span>
              </span>
              <StageDifficultyRibbon difficulty={stage.difficulty} />
              {practice ? <span className="stage-practice-label">{BONUS_AT_STAGE_00_FOR_TESTING ? t.bonusTest : t.practice}</span>
                : plain ? null
                : unlocked && relaxed ? <span className="stage-clear-label" lang="en" aria-hidden="true">Clear</span>
                : unlocked ? <span className="stage-stars" aria-hidden="true">
                {[0, 1, 2].map(index => <span key={index} className={index < score ? undefined : 'star--unearned'}><img src={rewardStar} alt="" draggable={false} /></span>)}
              </span> : <span className="stage-lock"><Icon name="lock" /></span>}
            </button>;
          })}
          {comingSoon && lastRow === rowCount && <button type="button" data-repeat-tap key={`coming-soon-${comingSoonTaps}`}
            className={`stage-coming-soon${comingSoonTaps ? ' stage-coming-soon--tapped' : ''}`} aria-label={t.comingSoon}
            onClick={() => setComingSoonTaps(count => count + 1)}>
            <img className="stage-coming-soon-desserts" src={comingDesserts} alt="" draggable={false} />
            <span className="stage-coming-soon-cloth" aria-hidden="true" />
            <span className="stage-coming-soon-sign" lang="en" aria-hidden="true">Coming Soon</span>
            <span className="stage-coming-soon-sparkle" aria-hidden="true" />
          </button>}
        </div>
      </div>
      {optionCount > JUMP_SIZE && <div className="stage-jump">
        <button type="button" data-repeat-tap className="stage-jump-button" disabled={upTarget === undefined}
          aria-label={upTarget === undefined ? t.jumpUp : t.jumpToStage(upTarget)} onClick={() => upTarget && jumpTo(upTarget)}>
          <span className="stage-jump-arrow stage-jump-arrow--up" aria-hidden="true" /><span lang="en">{upTarget ?? '—'}</span>
        </button>
        <button type="button" data-repeat-tap className="stage-jump-button" disabled={downTarget === undefined}
          aria-label={downTarget === undefined ? t.jumpDown : t.jumpToStage(downTarget)} onClick={() => downTarget && jumpTo(downTarget)}>
          <span className="stage-jump-arrow stage-jump-arrow--down" aria-hidden="true" /><span lang="en">{downTarget ?? '—'}</span>
        </button>
      </div>}
    </div>
  </main>;
}
