"use client";
import { useCallback, useEffect, useState } from "react";
import { useStudio } from "@/store/studio";
import { Landing } from "./Landing";
import { Shell } from "./Shell";
import { UploadStep } from "./steps/UploadStep";
import { ExploreStep } from "./steps/ExploreStep";
import { PrepareStep } from "./steps/PrepareStep";
import { ModelsStep } from "./steps/ModelsStep";
import { TrainStep } from "./steps/TrainStep";
import { ResultsStep } from "./steps/ResultsStep";

export function Studio() {
  const step = useStudio((s) => s.step);
  const hasData = useStudio((s) => !!s.dataset);
  const current = !hasData ? 0 : step;
  // The landing hero shows on each fresh visit until the user enters the studio.
  const [entered, setEntered] = useState(false);
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sessionStorage is only readable after hydration
      if (sessionStorage.getItem("provlepsi-entered")) setEntered(true);
    } catch {}
  }, []);
  const enter = useCallback(() => {
    setEntered(true);
    try {
      sessionStorage.setItem("provlepsi-entered", "1");
    } catch {}
    scrollTo(0, 0);
  }, []);
  const home = useCallback(() => {
    setEntered(false);
    scrollTo(0, 0);
  }, []);
  if (!entered) return <Landing onEnter={enter} />;
  return (
    <Shell onHome={home}>
      <div key={current} className="animate-[fadeIn_.25s_ease-out]">
        {current === 0 && <UploadStep />}
        {current === 1 && <ExploreStep />}
        {current === 2 && <PrepareStep />}
        {current === 3 && <ModelsStep />}
        {current === 4 && <TrainStep />}
        {current === 5 && <ResultsStep />}
      </div>
    </Shell>
  );
}
