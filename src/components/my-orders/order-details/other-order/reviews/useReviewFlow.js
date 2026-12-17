import { useEffect, useState } from "react";

const EMPTY_DRAFT = { rating: 0, comment: "" };

const useReviewFlow = (steps, open) => {
  const flow = steps.filter(({ subjects }) => subjects.length > 0);
  const [stepIndex, setStepIndex] = useState(0);
  const [index, setIndex] = useState(0);
  const [drafts, setDrafts] = useState({});
  const [doneKeys, setDoneKeys] = useState([]);
  const [skippedKeys, setSkippedKeys] = useState([]);

  useEffect(() => {
    if (open) setSkippedKeys([]);
  }, [open]);

  const { variant, subjects = [] } = flow[stepIndex] ?? {};
  const keyOf = (id) => `${variant}:${id}`;
  const pending = subjects.filter(
    ({ id }) => !doneKeys.includes(keyOf(id)) && !skippedKeys.includes(keyOf(id)),
  );
  const current = Math.min(index, pending.length - 1);
  const subject = pending[current];

  const updateDraft = (patch) =>
    setDrafts((prev) => ({
      ...prev,
      [keyOf(subject.id)]: {
        ...(prev[keyOf(subject.id)] ?? EMPTY_DRAFT),
        ...patch,
      },
    }));

  const move = (step) =>
    setIndex((current + step + pending.length) % pending.length);

  const markDone = (id) => setDoneKeys((prev) => [...prev, keyOf(id)]);
  const markSkipped = (id) => setSkippedKeys((prev) => [...prev, keyOf(id)]);

  const nextStep = () => {
    setStepIndex(stepIndex + 1);
    setIndex(0);
  };

  return {
    variant,
    subject,
    position: subjects.length - pending.length + current + 1,
    total: subjects.length,
    pendingCount: pending.length,
    isLastStep: stepIndex >= flow.length - 1,
    draft: drafts[keyOf(subject?.id)] ?? EMPTY_DRAFT,
    updateDraft,
    move,
    markDone,
    markSkipped,
    nextStep,
  };
};

export default useReviewFlow;
