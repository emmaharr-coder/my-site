import { ComingSoon } from "@/components/ComingSoon";
import { HistoryChart } from "@/components/capstone/HistoryChart";
import { OutcomeChart } from "@/components/capstone/OutcomeChart";
import { RecipeDag } from "@/components/capstone/RecipeDag";
import { loadLatest } from "@/lib/capstone-store";
import { simulateAll } from "@/lib/capstone-simulate";

export const metadata = { title: "Capstone" };

// Freshness contract: re-render on every request so the chart matches the
// answer the API just saved.
export const dynamic = "force-dynamic";

export default async function CapstonePage() {
  const latest = await loadLatest();

  if (!latest) {
    return (
      <ComingSoon
        lane={5}
        title="Capstone: Live Decision Service"
        description="A full advocacy report on a decision domain I choose (staffing, inventory, pricing, or channels). Built after Lane 5."
      />
    );
  }

  const { probe, answer } = latest;
  const results = simulateAll(probe);
  const chosen = answer.outcomes[String(answer.action)];
  if (!results || !chosen) {
    return (
      <ComingSoon
        lane={5}
        title="Capstone: Live Decision Service"
        description="A full advocacy report on a decision domain I choose (staffing, inventory, pricing, or channels). Built after Lane 5."
      />
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-14">
      <h1 className="text-4xl font-bold">Capstone</h1>
      <p data-capstone="recommendation" className="mt-4 max-w-prose text-lg">
        Work at Shop 2. A typical quarter there fixes 3,850 cars, and the two shops fall short of 3,630 in 4 quarters out of 100.
      </p>
      <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-sm text-muted">
        <div>
          <dt className="text-xs font-semibold uppercase tracking-[0.14em]">Option</dt>
          <dd data-capstone="action" className="mt-1 font-medium text-ink">
            {answer.action}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-[0.14em]">Typical result</dt>
          <dd data-capstone="typical-result" className="mt-1 tabular-nums font-medium text-ink">
            {Math.round(chosen.typical).toLocaleString("en-US")}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-[0.14em]">Chance of falling short</dt>
          <dd data-capstone="chance-short" className="mt-1 tabular-nums font-medium text-ink">
            {Math.round(chosen.chanceShort * 100)} in 100
          </dd>
        </div>
      </dl>
      <p className="mt-4 max-w-prose">
        Shop 1&apos;s typical quarter is higher, 3,916 cars, so working at Shop 2 gives those extra cars up. What you avoid is how often Shop 1 misses: it falls short in 21 quarters out of 100, and you can accept only 10 out of 100.
      </p>
      {/* TODO(yours): one sentence on how to read the two rows. */}
      <section className="mt-10">
        <OutcomeChart
          candidates={probe.candidates}
          results={results}
          atLeast={probe.limit.atLeast}
          unit={String(probe.scenario.params.unit ?? "")}
          action={String(answer.action)}
        />
      </section>
      <p data-capstone="uncertainty" className="mt-6 max-w-prose">
        Shop 2&apos;s 90% interval runs from 3,644 to 4,056 cars fixed. Shop 1&apos;s runs from 3,328 to 4,503 cars fixed. In the same quarter, Shop 2 comes out ahead 43 times in 100. Shop 1&apos;s number rests on 2 days with you there. Another month of days at Shop 1 would tell us much more.
      </p>
      <p className="mt-4 max-w-prose">
        A limit lower than 3,630 cars could make Shop 1 the one to pick, because its typical quarter is higher. More days at Shop 1 could change the call too, if they showed that average is steadier than it looks now.
      </p>
      <section className="mt-10">
        <h2 className="text-2xl font-bold">The past days</h2>
        <HistoryChart history={probe.history ?? []} />
      </section>
      <section className="mt-10">
        <h2 className="text-2xl font-bold">The recipe</h2>
        <RecipeDag nodes={probe.dag.nodes} edges={probe.dag.edges ?? []} action={String(answer.action)} />
      </section>
    </main>
  );
}
