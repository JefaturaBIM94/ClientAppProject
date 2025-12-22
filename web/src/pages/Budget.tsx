import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

type Row = {
  label: string;
  value: string;
  negative?: boolean;
  strong?: boolean;
};

type TableRow = {
  no: string;
  building: string;
  desc: string;
  impact: number; // USD
};

function money(n: number) {
  const sign = n < 0 ? "-" : "";
  const abs = Math.abs(n);
  return `${sign}$${abs.toLocaleString("en-US")}`;
}

function cls(...xs: Array<string | false | null | undefined>) {
  return xs.filter(Boolean).join(" ");
}

function TogglePill({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cls(
        "rounded-full px-4 py-2 text-sm font-extrabold transition",
        active
          ? "bg-[#0b2a6f] text-white shadow"
          : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50"
      )}
      type="button"
    >
      {label}
    </button>
  );
}

export default function Budget() {
  const nav = useNavigate();

  // ✅ Switch CEO: Summary / Detail
  const [view, setView] = useState<"summary" | "detail">("summary");

  const summaryTop = useMemo<Row[]>(
    () => [
      {
        label: "11/2024 Budget (Construction Cost Only)",
        value: "US $376 Million",
      },
      {
        label: "Cost Revisions 11/24-02/25",
        value: "US -$8.0 Million",
        negative: true,
      },
      {
        label: "03/25 Budget",
        value: "US $368 Million",
        strong: true,
      },
    ],
    []
  );

  const summaryVe = useMemo<Row[]>(
    () => [
      {
        label: "Approved Additional Scope (15/12/2025)",
        value: "US $2.8 Million",
      },
      {
        label: "Approved Savings (Split pending to be determined)",
        value: "US -$3.2 Million",
        negative: true,
      },
      {
        label: "Change Orders / Savings in Review",
        value: "US $2.0 Million",
      },
    ],
    []
  );

  const approvedAdditionalScope = useMemo<TableRow[]>(
    () => [
      { no: "CHO-006", building: "General", desc: "Outbound Office", impact: 356_469 },
      { no: "CHO-010", building: "Main Offices", desc: "Ceiling Tiles Update", impact: 261_451 },
      { no: "CHO-011", building: "Main Offices", desc: "Main Lobby Wall Finish Update", impact: 63_203 },
      { no: "CHO-013", building: "Media Storage", desc: "Updated Requirements for tanks", impact: 1_848_032 },
      { no: "CHO-017", building: "Paint shop", desc: "Elevator Changes", impact: 94_008 },
      {
        no: "CHO-025",
        building: "Paint shop",
        desc: "Second connection point for IT with Paintshop.",
        impact: 126_122,
      },
      { no: "CHO-031", building: "Main Offices", desc: "Layout Changes", impact: 62_026 },
      { no: "CHO-077", building: "Media Storage", desc: "Pipeline Extension", impact: 81_137 },
    ],
    []
  );

  const savingsSplitPending = useMemo<TableRow[]>(
    () => [
      {
        no: "CHO-001",
        building: "BIW",
        desc: "CMM, Maintenance and welding room",
        impact: -205_109,
      },
      { no: "CHO-007", building: "General", desc: "MV Loops Optimization", impact: -1_497_739 },
      { no: "CHO-009", building: "General", desc: "IT RACI MATRIX-Scope Spit", impact: -1_402_597 },
      { no: "CHO-016", building: "Paint shop", desc: "Change catwalk dimensions", impact: -5_264 },
      { no: "CHO-035", building: "Main Offices", desc: "Change on bathroom partitions", impact: -123_987 },
    ],
    []
  );

  const totalApproved = useMemo(
    () => approvedAdditionalScope.reduce((acc, r) => acc + r.impact, 0),
    [approvedAdditionalScope]
  );

  const totalSavings = useMemo(
    () => savingsSplitPending.reduce((acc, r) => acc + r.impact, 0),
    [savingsSplitPending]
  );

  const inReview = 2_000_000;

  return (
    <div className="min-h-screen bg-white">
      {/* HEADER BAR */}
      <div className="w-full bg-[#062a95]">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-4">
          <div className="w-28" />
          <div className="rounded-full bg-[#0b41c9] px-16 py-3 text-center text-3xl font-extrabold tracking-wider text-white">
            BUDGET
          </div>
          <div className="flex items-center justify-end">
            <div className="text-right">
              <div className="text-4xl font-extrabold text-white leading-none">GP</div>
              <div className="-mt-1 text-[11px] font-semibold text-white/90">construcción</div>
            </div>
          </div>
        </div>
      </div>

      {/* BODY */}
      <div className="mx-auto max-w-[1400px] px-6 py-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          {/* Switch */}
          <div className="flex items-center gap-2">
            <TogglePill active={view === "summary"} label="SUMMARY" onClick={() => setView("summary")} />
            <TogglePill active={view === "detail"} label="DETAIL" onClick={() => setView("detail")} />
            <div className="ml-2 text-xs text-slate-500">
              CEO view: inicia en Summary. Detail muestra tablas.
            </div>
          </div>

          {/* Return */}
          <button
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            onClick={() => nav("/")}
            type="button"
          >
            RETURN
          </button>
        </div>

        <div className="mx-auto max-w-[1050px] space-y-10">
          {/* SECTION 1 */}
          <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="flex justify-center">
              <div className="rounded-full bg-[#8bc34a] px-10 py-3 text-center text-2xl font-light tracking-wide text-white">
                CONSTRUCTION BUDGET UPDATE
              </div>
            </div>

            <div className="mt-8">
              <div className="mx-auto h-[14px] max-w-[820px] rounded bg-[#0a1f91]" />
              <div className="mx-auto max-w-[820px] border border-slate-200">
                {summaryTop.map((r, idx) => (
                  <div
                    key={idx}
                    className={cls(
                      "grid grid-cols-12 items-center gap-0 border-t border-slate-200",
                      idx === 0 && "border-t-0"
                    )}
                  >
                    <div className="col-span-8 px-6 py-5 text-center text-xl text-slate-900">
                      {r.label}
                    </div>
                    <div className="col-span-4 px-6 py-5 text-center text-xl font-semibold text-slate-900">
                      <span
                        className={cls(
                          r.negative && "text-red-600",
                          r.strong && "font-extrabold"
                        )}
                      >
                        {r.value}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* SECTION 2 */}
          <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="flex justify-center">
              <div className="rounded-full bg-[#8bc34a] px-10 py-3 text-center text-2xl font-light tracking-wide text-white">
                VALUE ENGINEERING – ADD. SCOPE
              </div>
            </div>

            <div className="mt-8">
              <div className="mx-auto max-w-[820px] border border-slate-200">
                {summaryVe.map((r, idx) => (
                  <div
                    key={idx}
                    className={cls(
                      "grid grid-cols-12 items-center gap-0 border-t border-slate-200",
                      idx === 0 && "border-t-0"
                    )}
                  >
                    <div className="col-span-8 px-6 py-5 text-center text-xl text-slate-900">
                      {r.label}
                    </div>
                    <div className="col-span-4 px-6 py-5 text-center text-xl font-semibold text-slate-900">
                      <span className={cls(r.negative && "text-red-600")}>{r.value}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* DETAIL ONLY */}
          {view === "detail" && (
            <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
              {/* TABLE 1 */}
              <div className="flex justify-center">
                <div className="rounded-full bg-[#8bc34a] px-10 py-3 text-center text-2xl font-light tracking-wide text-white">
                  APPROVED ADDITIONAL SCOPE
                </div>
              </div>

              <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200">
                <div className="grid grid-cols-12 bg-[#0b6fb7] text-white">
                  <div className="col-span-2 px-4 py-3 text-sm font-extrabold">No.</div>
                  <div className="col-span-3 px-4 py-3 text-sm font-extrabold">BUILDING</div>
                  <div className="col-span-5 px-4 py-3 text-sm font-extrabold">MAIN DESCRIPTION</div>
                  <div className="col-span-2 bg-[#d46acb] px-4 py-3 text-sm font-extrabold text-center">
                    COST IMPACT
                  </div>
                </div>

                {approvedAdditionalScope.map((r) => (
                  <div key={r.no} className="grid grid-cols-12 border-t border-slate-200">
                    <div className="col-span-2 px-4 py-3 text-sm text-slate-900">{r.no}</div>
                    <div className="col-span-3 px-4 py-3 text-sm text-slate-900">{r.building}</div>
                    <div className="col-span-5 px-4 py-3 text-sm text-slate-900">{r.desc}</div>
                    <div className="col-span-2 px-4 py-3 text-sm font-semibold text-slate-900 text-right">
                      {money(r.impact)}
                    </div>
                  </div>
                ))}

                <div className="grid grid-cols-12 border-t border-slate-300 bg-slate-50">
                  <div className="col-span-10 px-4 py-3 text-right text-sm font-extrabold text-slate-900">
                    TOTAL
                  </div>
                  <div className="col-span-2 px-4 py-3 text-right text-sm font-extrabold text-slate-900">
                    {money(totalApproved)}
                  </div>
                </div>
              </div>

              {/* TABLE 2 */}
              <div className="mt-10 flex justify-center">
                <div className="rounded-full bg-[#8bc34a] px-10 py-3 text-center text-2xl font-light tracking-wide text-white">
                  SAVINGS (SPLIT PENDING)
                </div>
              </div>

              <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200">
                <div className="grid grid-cols-12 bg-[#0b6fb7] text-white">
                  <div className="col-span-2 px-4 py-3 text-sm font-extrabold">No.</div>
                  <div className="col-span-3 px-4 py-3 text-sm font-extrabold">BUILDING</div>
                  <div className="col-span-5 px-4 py-3 text-sm font-extrabold">MAIN DESCRIPTION</div>
                  <div className="col-span-2 bg-[#d46acb] px-4 py-3 text-sm font-extrabold text-center">
                    COST IMPACT
                  </div>
                </div>

                {savingsSplitPending.map((r) => (
                  <div key={r.no} className="grid grid-cols-12 border-t border-slate-200">
                    <div className="col-span-2 px-4 py-3 text-sm text-slate-900">{r.no}</div>
                    <div className="col-span-3 px-4 py-3 text-sm text-slate-900">{r.building}</div>
                    <div className="col-span-5 px-4 py-3 text-sm text-slate-900">{r.desc}</div>
                    <div className="col-span-2 px-4 py-3 text-sm font-semibold text-right text-red-600">
                      {money(r.impact)}
                    </div>
                  </div>
                ))}

                <div className="grid grid-cols-12 border-t border-slate-300 bg-slate-50">
                  <div className="col-span-10 px-4 py-3 text-right text-sm font-extrabold text-slate-900">
                    TOTAL
                  </div>
                  <div className="col-span-2 px-4 py-3 text-right text-sm font-extrabold text-red-600">
                    {money(totalSavings)}
                  </div>
                </div>
              </div>

              {/* IN REVIEW */}
              <div className="mt-10 flex justify-center">
                <div className="rounded-full bg-[#8bc34a] px-10 py-3 text-center text-2xl font-light tracking-wide text-white">
                  CHANGE ORDERS / SAVINGS IN REVIEW
                </div>
              </div>

              <div className="mt-6 flex items-center justify-end">
                <div className="text-3xl font-extrabold text-slate-900">{money(inReview)}</div>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
