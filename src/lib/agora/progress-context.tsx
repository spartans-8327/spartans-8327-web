"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { type CourseId, type Rank, getCourseRank as computeCourseRank } from "./catalog";
import { clearCertificates } from "./certificates-storage";
import {
  type AgoraProgress,
  clearProgress,
  createDefaultProgress,
  getCourseCompletedCount,
  getCourseStars,
  getCourseXp,
  getGlobalLevel,
  getTotalStars,
  getTotalXp,
  isCourseComplete as computeIsCourseComplete,
  isLevelUnlocked as computeIsLevelUnlocked,
  loadProgress,
  recordLevelResult as applyLevelResult,
  saveProgress,
} from "./progress-storage";

type AgoraProgressContextValue = {
  progress: AgoraProgress;
  /** false hasta que se terminó de leer localStorage (ver comentario en cart-context.tsx). */
  isHydrated: boolean;
  totalXp: number;
  totalStars: number;
  globalLevel: number;
  getCourseXp: (courseId: CourseId) => number;
  getCourseStars: (courseId: CourseId) => number;
  getCourseRank: (courseId: CourseId) => Rank;
  getCourseCompletedCount: (courseId: CourseId) => number;
  isCourseComplete: (courseId: CourseId) => boolean;
  isLevelUnlocked: (courseId: CourseId, levelIndex: number) => boolean;
  recordLevelResult: (
    courseId: CourseId,
    levelId: string,
    result: { stars: 1 | 2 | 3; hintsUsed: number }
  ) => void;
  /** Borra TODO el progreso guardado. La confirmación es responsabilidad de quien llama (ver Ajustes). */
  resetProgress: () => void;
};

const AgoraProgressContext = createContext<AgoraProgressContextValue | null>(null);

export function AgoraProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<AgoraProgress>(createDefaultProgress);
  const [isHydrated, setIsHydrated] = useState(false);

  // Igual que CartProvider: hidratación en un efecto para no desincronizar
  // con el HTML renderizado en el servidor (que siempre parte de progreso
  // vacío, porque localStorage no existe ahí).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hidratación única desde localStorage
    setProgress(loadProgress());
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    saveProgress(progress);
  }, [progress, isHydrated]);

  const recordLevelResultFn = useCallback<AgoraProgressContextValue["recordLevelResult"]>(
    (courseId, levelId, result) => {
      setProgress((prev) => applyLevelResult(prev, courseId, levelId, result));
    },
    []
  );

  const resetProgress = useCallback(() => {
    clearProgress();
    clearCertificates();
    setProgress(createDefaultProgress());
  }, []);

  const getCourseXpFn = useCallback((courseId: CourseId) => getCourseXp(progress, courseId), [progress]);
  const getCourseRankFn = useCallback(
    (courseId: CourseId) => computeCourseRank(courseId, getCourseXp(progress, courseId)),
    [progress]
  );
  const isLevelUnlockedFn = useCallback(
    (courseId: CourseId, levelIndex: number) => computeIsLevelUnlocked(progress, courseId, levelIndex),
    [progress]
  );
  const getCourseCompletedCountFn = useCallback(
    (courseId: CourseId) => getCourseCompletedCount(progress, courseId),
    [progress]
  );
  const getCourseStarsFn = useCallback((courseId: CourseId) => getCourseStars(progress, courseId), [progress]);
  const isCourseCompleteFn = useCallback(
    (courseId: CourseId) => computeIsCourseComplete(progress, courseId),
    [progress]
  );

  const totalXp = useMemo(() => getTotalXp(progress), [progress]);
  const totalStars = useMemo(() => getTotalStars(progress), [progress]);
  const globalLevel = useMemo(() => getGlobalLevel(progress), [progress]);

  const value: AgoraProgressContextValue = {
    progress,
    isHydrated,
    totalXp,
    totalStars,
    globalLevel,
    getCourseXp: getCourseXpFn,
    getCourseStars: getCourseStarsFn,
    getCourseRank: getCourseRankFn,
    getCourseCompletedCount: getCourseCompletedCountFn,
    isCourseComplete: isCourseCompleteFn,
    isLevelUnlocked: isLevelUnlockedFn,
    recordLevelResult: recordLevelResultFn,
    resetProgress,
  };

  return <AgoraProgressContext.Provider value={value}>{children}</AgoraProgressContext.Provider>;
}

export function useAgoraProgress() {
  const ctx = useContext(AgoraProgressContext);
  if (!ctx) throw new Error("useAgoraProgress debe usarse dentro de <AgoraProgressProvider>");
  return ctx;
}
