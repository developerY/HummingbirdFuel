import React, { useState, useMemo } from 'react';

interface MicrodoseCalculatorProps {
  onSimulateSpray?: () => void;
}

export const MicrodoseCalculator: React.FC<MicrodoseCalculatorProps> = ({ onSimulateSpray }) => {
  const [sprayCount, setSprayCount] = useState<number>(3);
  const [mode, setMode] = useState<'AM' | 'PM'>('AM');
  const [phenotype, setPhenotype] = useState<'fast' | 'avg' | 'slow'>('avg');
  const [dispensingAnimation, setDispensingAnimation] = useState(false);

  const thalf = phenotype === 'fast' ? 3.0 : phenotype === 'slow' ? 7.5 : 5.0;
  const bedCeiling = phenotype === 'slow' ? 35 : 50;

  // Compute realistic Bateman residual at 23:00 bedtime for 4 front-loaded microdoses (08:00, 09:30, 11:00, 12:30)
  const amTelemetry = useMemo(() => {
    const mgPerDose = sprayCount * 10; // 10 mg per actuation
    const schedule = [8.0, 9.5, 11.0, 12.5];
    const totalDailyMg = mgPerDose * schedule.length;
    const ke = Math.log(2) / thalf;
    const ka = 2.06;

    const calcLoadAt = (t: number) => {
      let total = 0;
      for (const td of schedule) {
        if (t >= td) {
          const dt = t - td;
          const val = 0.99 * mgPerDose * (ka / (ka - ke)) * (Math.exp(-ke * dt) - Math.exp(-ka * dt));
          if (val > 0) total += val;
        }
      }
      return total;
    };

    const bedtimeMg = calcLoadAt(23.0);
    const peakMg = Math.max(...[9.0, 10.5, 12.0, 13.25].map(calcLoadAt));
    const plasmaPeak = peakMg / 46.9;

    return {
      mgPerDose,
      totalDailyMg,
      bedtimeMg,
      peakMg,
      plasmaPeak,
      withinBedCap: bedtimeMg <= bedCeiling,
      withinJitterCap: peakMg <= 180,
      cutoffLabel: phenotype === 'slow' ? '12:30 PM (10.5h Pre-Bed)' : phenotype === 'avg' ? '02:00 PM (9h Pre-Bed)' : '03:30 PM (7.5h Pre-Bed)',
    };
  }, [sprayCount, thalf, bedCeiling, phenotype]);

  const getPmMetrics = (val: number) => {
    switch (val) {
      case 1:
        return {
          label: '1 Spray (Evening Decompression)',
          window: 'Light Wind-Down',
          latency: 'L-Theanine + Magnesium',
          melatonin: '0 mg Synthetic Melatonin',
          note: 'Gentle evening relaxation paired with ≤50 mg active caffeine clearance.',
        };
      case 2:
        return {
          label: '2 Sprays (Standard Sleep Wellness)',
          window: '30 min Pre-Bed',
          latency: 'Alpha-Wave + Vagal Calm',
          melatonin: 'Protects Endogenous Melatonin',
          note: 'Supports smooth transition into slow-wave sleep without morning grogginess.',
        };
      case 3:
        return {
          label: '3 Sprays (Post-Travel Wind-Down)',
          window: '45 min Pre-Bed',
          latency: 'Full Somatic Relaxation',
          melatonin: 'Circadian Phase Support',
          note: 'Ideal following timezone travel or high-output evening recovery days.',
        };
      case 4:
      default:
        return {
          label: '4 Sprays (Deep Recovery Protocol)',
          window: '45–60 min Pre-Bed',
          latency: 'Max Non-Hormonal Calm',
          melatonin: 'Non-Habit-Forming',
          note: 'Maximum non-melatonin botanical & chelated magnesium relaxation serving.',
        };
    }
  };

  const pmMetrics = getPmMetrics(sprayCount);

  const handleDispenseClick = () => {
    setDispensingAnimation(true);
    onSimulateSpray?.();
    setTimeout(() => {
      setDispensingAnimation(false);
    }, 1200);
  };

  return (
    <section className="w-full bg-[#131315] py-12 md:py-16 border-y border-[#282a36]/60">
      <div className="w-full max-w-[1280px] mx-auto px-5 md:px-12">
        <div className="p-6 md:p-10 rounded-2xl bg-[#121318] border border-[#282a36] relative overflow-hidden">
          {/* Header Row */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
            <div>
              <div className="flex flex-wrap items-center gap-3 mb-2">
                <span className="font-['JetBrains_Mono'] text-xs text-[#ffb59e] font-semibold">
                  Bateman PK Dosimeter (10 mg / Spray)
                </span>
                <div className="inline-flex rounded-lg bg-[#201f21] p-0.5 border border-[#282a36]">
                  <button
                    onClick={() => setMode('AM')}
                    className={`px-2.5 py-1 rounded text-xs font-['JetBrains_Mono'] transition-colors cursor-pointer ${
                      mode === 'AM'
                        ? 'bg-[#ff5a1f] text-[#0e0e10] font-bold'
                        : 'text-[#e4beb3]/70 hover:text-[#e5e1e4]'
                    }`}
                  >
                    AM Microdose
                  </button>
                  <button
                    onClick={() => setMode('PM')}
                    className={`px-2.5 py-1 rounded text-xs font-['JetBrains_Mono'] transition-colors cursor-pointer ${
                      mode === 'PM'
                        ? 'bg-[#00f0ff] text-[#0e0e10] font-bold'
                        : 'text-[#e4beb3]/70 hover:text-[#e5e1e4]'
                    }`}
                  >
                    PM Wellness
                  </button>
                </div>
              </div>
              <h2 className="font-['Space_Grotesk'] text-2xl md:text-3xl font-bold text-[#e5e1e4]">
                Interactive Circadian Microdose Calculator
              </h2>
              <p className="font-['Manrope'] text-sm md:text-base text-[#e4beb3]/80 mt-1">
                {mode === 'AM'
                  ? 'Estimate 4 front-loaded microdoses (08:00–12:30) against your selected clearance pace (CYP1A2 phenotype mapping: experimental work in progress), 180 mg comfort ceiling, and 23:00 bedtime cutoff.'
                  : 'Configure your evening non-melatonin L-Theanine and chelated magnesium wellness routine.'}
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {mode === 'AM' && (
                <div className="inline-flex rounded-lg bg-[#1c1b1d] p-0.5 border border-[#282a36] text-[11px] font-['JetBrains_Mono']">
                  {[
                    { id: 'fast', label: 'Faster 3.0h' },
                    { id: 'avg', label: 'Standard 5.0h' },
                    { id: 'slow', label: 'Slower 7.5h' },
                  ].map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setPhenotype(p.id as 'fast' | 'avg' | 'slow')}
                      className={`px-2.5 py-1.5 rounded cursor-pointer transition-colors whitespace-nowrap ${
                        phenotype === p.id
                          ? 'bg-[#2a2a2c] text-[#ffb77f] font-bold'
                          : 'text-[#8d90a5] hover:text-[#e5e1e4]'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              )}

              <button
                onClick={handleDispenseClick}
                className={`hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-['JetBrains_Mono'] font-bold cursor-pointer border transition-all whitespace-nowrap ${
                  dispensingAnimation
                    ? 'bg-[#ff5a1f] text-[#0e0e10] border-transparent scale-95'
                    : 'bg-[#1c1b1d] hover:bg-[#2a2a2c] text-[#ffb59e] border-[#5b4038]/60 hover:border-[#ff5a1f]'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">
                  {dispensingAnimation ? 'waves' : 'water_drop'}
                </span>
                <span>{dispensingAnimation ? 'Dispensing...' : 'Test Mist'}</span>
              </button>
            </div>
          </div>

          {/* Calculator Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            {/* Slider Control */}
            <div className="md:col-span-7 flex flex-col gap-4">
              <div className="flex justify-between items-center font-['JetBrains_Mono'] text-xs">
                <span className="text-[#e4beb3]/80">
                  {mode === 'AM' ? 'SPRAYS PER MICRODOSE SLOT (4 SLOTS):' : 'EVENING SERVING SIZE:'}
                </span>
                <span
                  className={`font-['Space_Grotesk'] text-lg font-bold tabular-nums ${
                    mode === 'AM' ? 'text-[#ff5a1f]' : 'text-[#00f0ff]'
                  }`}
                >
                  {mode === 'AM'
                    ? `${sprayCount} ${sprayCount === 1 ? 'Spray' : 'Sprays'} (${amTelemetry.mgPerDose} mg / slot · ${amTelemetry.totalDailyMg} mg/day)`
                    : pmMetrics.label}
                </span>
              </div>

              <div className="relative py-2">
                <input
                  id="spray-slider"
                  type="range"
                  min="1"
                  max="4"
                  step="1"
                  value={sprayCount}
                  onChange={(e) => setSprayCount(parseInt(e.target.value, 10))}
                  className="w-full h-2.5 bg-[#201f21] rounded-lg appearance-none cursor-pointer accent-[#ff5a1f] focus:outline-none focus:ring-1 focus:ring-[#ff5a1f]"
                />
              </div>

              <div className="grid grid-cols-4 font-['JetBrains_Mono'] text-[11px] text-[#8d90a5] text-center">
                <span className={sprayCount === 1 ? 'text-[#ffb59e] font-bold' : ''}>1 Spray (10 mg)</span>
                <span className={sprayCount === 2 ? 'text-[#ffb59e] font-bold' : ''}>2 Sprays (20 mg)</span>
                <span className={sprayCount === 3 ? 'text-[#ffb59e] font-bold' : ''}>3 Sprays (30 mg)</span>
                <span className={sprayCount === 4 ? 'text-[#ffb59e] font-bold' : ''}>4 Sprays (40 mg)</span>
              </div>

              <div className="p-3 rounded-lg bg-[#1c1b1d] border border-[#282a36] text-xs font-['Manrope'] text-[#e4beb3]/80 flex items-start gap-2">
                <span className="material-symbols-outlined text-[16px] text-[#ffb77f] mt-0.5 shrink-0">tune</span>
                <span>
                  {mode === 'AM' ? (
                    <>
                      Per Antonio et al. (2024 JISSN), skip the viral 90–120 min morning delay after short sleep (&lt;6.5 h) so your last microdose clears by <strong className="text-[#e5e1e4]">{amTelemetry.cutoffLabel}</strong>.
                    </>
                  ) : (
                    pmMetrics.note
                  )}
                </span>
              </div>
            </div>

            {/* Real-Time Metrics Output Panel */}
            <div className="md:col-span-5 p-5 rounded-xl bg-[#1c1b1d] border border-[#282a36] flex flex-col gap-3.5">
              {mode === 'AM' ? (
                <>
                  <div className="flex justify-between items-center text-sm font-['Manrope'] gap-2">
                    <span className="text-[#e4beb3]/80">Peak Estimated Remaining (&le;180 mg):</span>
                    <div className="text-right">
                      <span
                        className={`font-['JetBrains_Mono'] tabular-nums text-sm font-bold block ${
                          amTelemetry.withinJitterCap ? 'text-[#e5e1e4]' : 'text-rose-400'
                        }`}
                      >
                        {amTelemetry.peakMg.toFixed(1)} mg
                      </span>
                      <span className="font-['JetBrains_Mono'] tabular-nums text-[10px] text-fuchsia-300/90 block">
                        ~{amTelemetry.plasmaPeak.toFixed(2)} mg/L · Experimental WIP
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-sm font-['Manrope']">
                    <span className="text-[#e4beb3]/80">Est. Remaining at 23:00 (&le;{bedCeiling} mg):</span>
                    <span
                      className={`font-['JetBrains_Mono'] tabular-nums text-sm font-bold ${
                        amTelemetry.withinBedCap ? 'text-[#00f0ff]' : 'text-[#ffb77f]'
                      }`}
                    >
                      {amTelemetry.bedtimeMg.toFixed(1)} mg · {amTelemetry.withinBedCap ? 'Pass' : 'Near Cap'}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-sm font-['Manrope']">
                    <span className="text-[#e4beb3]/80">Configurable Daily Ceiling:</span>
                    <span className="font-['JetBrains_Mono'] tabular-nums text-sm text-[#ffb95a] font-bold">
                      {amTelemetry.totalDailyMg} / 400 mg
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex justify-between items-center text-sm font-['Manrope']">
                    <span className="text-[#e4beb3]/80">Timing Window:</span>
                    <span className="font-['JetBrains_Mono'] text-sm text-[#e5e1e4] font-bold">
                      {pmMetrics.window}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-sm font-['Manrope']">
                    <span className="text-[#e4beb3]/80">Primary Pathway:</span>
                    <span className="font-['JetBrains_Mono'] text-sm text-[#00f0ff] font-bold">
                      {pmMetrics.latency}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-sm font-['Manrope']">
                    <span className="text-[#e4beb3]/80">Formula Profile:</span>
                    <span className="font-['JetBrains_Mono'] text-sm text-[#ffb95a] font-bold">
                      {pmMetrics.melatonin}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>

          <p className="mt-6 pt-4 border-t border-[#282a36]/70 font-['Manrope'] text-[11px] text-[#8d90a5]">
            Personal wellness estimate only—values reflect an idealized estimated clearance curve and are not medical advice.
          </p>
        </div>
      </div>
    </section>
  );
};
