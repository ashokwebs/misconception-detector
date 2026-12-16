import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { analyzeAnswer } from '@/lib/api';
import { Submission } from '@/types';

/** One new situation, to see whether the idea itself changed. */
export function CheckQuestion({ first }: { first: Submission }) {
  const [answer, setAnswer] = useState('');
  const question = first.diagnosis.check_question!;

  const check = useMutation({
    mutationFn: () =>
      analyzeAnswer({
        sessionId: first.sessionId,
        topic: first.topic,
        question,
        answer,
        followUpOf: first.id,
      }),
  });
  const result = check.data?.diagnosis;

  return (
    <section className="card p-6 space-y-4" aria-labelledby="check-title">
      <div className="space-y-1">
        <h3 id="check-title" className="font-display text-lg font-semibold text-ink">
          Try the idea somewhere new
        </h3>
        <p className="text-base text-ink leading-snug">{question}</p>
      </div>

      {!result && (
        <>
          <label className="sr-only" htmlFor="check-answer">Your answer and why</label>
          <textarea
            id="check-answer"
            className="textarea h-28"
            placeholder="What happens, and why?"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            disabled={check.isPending}
          />
          <button
            className="btn-primary"
            disabled={answer.trim().length < 10 || check.isPending}
            onClick={() => check.mutate()}
          >
            {check.isPending ? 'Checking…' : 'Check my thinking'}
          </button>
        </>
      )}

      <div aria-live="polite" className="space-y-2">
        {check.isError && (
          <p className="text-sm text-ember font-medium">{(check.error as Error).message}</p>
        )}
        {result && (
          <>
            <p className={result.correct ? 'font-semibold text-moss' : 'font-semibold text-ember'}>
              {result.correct
                ? 'Your idea changed. You used it correctly in a new situation.'
                : `Not there yet: ${result.misconception_name}`}
            </p>
            <p className="text-sm text-ink-light leading-relaxed">{result.explanation}</p>
            {!result.correct && (
              <button className="btn-ghost" onClick={() => check.reset()}>
                Answer again
              </button>
            )}
          </>
        )}
      </div>
    </section>
  );
}
