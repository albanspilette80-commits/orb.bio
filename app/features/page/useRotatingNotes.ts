import { useEffect, useState } from 'react';
import type { PageDataState } from './usePageData';

interface RotatingNotesParams {
  page: PageDataState;
}

export function useRotatingNotes({ page }: RotatingNotesParams) {
  const { creator } = page;

  const [noteIndex, setNoteIndex] = useState<number>(0);
  const [notePhase, setNotePhase] = useState<'visible' | 'leaving'>('visible');

  const notesList =
    creator.rotatingNotes && creator.rotatingNotes.length > 0
      ? creator.rotatingNotes
      : creator.dailyNote
      ? [creator.dailyNote]
      : [];

  useEffect(() => {
    if (notesList.length <= 1) {
      setNotePhase('visible');
      return;
    }
    let swapTimer = 0;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      setNotePhase('leaving');
      swapTimer = window.setTimeout(() => {
        setNoteIndex((prev) => (prev + 1) % notesList.length);
        setNotePhase('visible');
      }, 460);
    }, 5200);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(swapTimer);
    };
  }, [notesList.length]);

  const activeNote = notesList.length > 0 ? notesList[noteIndex % notesList.length] : null;

  return {
    notePhase,
    notesList,
    activeNote,
  };
}

export type RotatingNotesState = ReturnType<typeof useRotatingNotes>;
