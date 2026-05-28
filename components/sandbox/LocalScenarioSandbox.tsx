"use client";

import { useState, type ReactNode } from "react";
import { MetricPanel } from "@/components/layout/MetricPanel";
import { YieldCurve } from "@/components/economics/YieldCurve";
import { useScenarioSandbox } from "@/components/sandbox/ScenarioSandboxProvider";
import { formatCompactCurrency, formatCurrency, formatPercent, formatRatio } from "@/lib/sandbox/outputFormatters";
import syntheticProbabilisticSummaries from "@/data/sandbox/syntheticProbabilisticSummaries.json";
import { buildProbabilisticAdapterOutput } from "@/lib/sandbox/probabilisticAdapter";
import type { CurveMetric, SyntheticProbabilisticSummariesFile } from "@/lib/sandbox/schemaTypes";
import { ScenarioControlPanel } from "./ScenarioControlPanel";
import { ScenarioInputEditor } from "./ScenarioInputEditor";
import { ProbabilisticOverlayPanel } from "./ProbabilisticOverlayPanel";
import { DynamicScenarioComparisonTable } from "./DynamicScenarioComparisonTable";
import { DynamicInfluenceMapPanel } from "./DynamicInfluenceMapPanel";
import { ValidationDisclosureStatusPanel } from "./ValidationDisclosureStatusPanel";
import { StateContextStrip } from "./StateContextStrip";
import { buildDynamicScenarioComparisonResult } from "@/lib/sandbox/dynamicComparison";
import { buildInfluenceMapState } from "@/lib/sandbox/influenceMapState";
import { buildCentralSandboxValidationSummary, shouldDisableDynamicDisplays } from "@/lib/sandbox/validationSummary";
import { buildSelectedCurveSeries, CURVE_METRIC_LABELS } from "@/lib/sandbox/curveSeries";
import { buildEngineInputFromEditableInputs } from "@/lib/sandbox/scenarioState";
import { buildProbabilisticUiAdapterOutput } from "@/lib/sandbox/probabilisticUiAdapter";
import { SyntheticProbabilisticRangePanel, StageUncertaintyPropagationPanel, SyntheticUncertaintyPosturePanel } from "./ProbabilisticRuntimePanel";

const curveMetrics: CurveMetric[] = ["annual_rho_t", "annual_roi", "discounted_cumulative_roi", "cumulative_rho_t"];

function DetailsSection({ title, label, children, open = false }: { title: string; label?: string; children: ReactNode; open?: boolean }) {
  return (
    <details className="workbench-accordion" open={open}>
      <summary>
        <span className="workbench-accordion__left"><span className="workbench-accordion__chevron">▸</span><span>{title}</span></span>
        {label ? <span className="workbench-accordion__badge">{label}</span> : null}
      </summary>
      <div className="workbench-accordion__body">{children}</div>
    </details>
  );
}

function uncertaintyHelp(label: string | undefined) {
  if (!label) return "qualitative";
  if (label === "low") return "lower uncertainty";
  if (label === "moderate") return "moderate uncertainty";
  if (label === "elevated") return "elevated uncertainty";
  if (label === "high") return "higher uncertainty";
  return label.replaceAll("_", " ");
}

// What changed / why it changed remains available as a collapsed pathway explanation section.
export function LocalScenarioSandbox() {
  const { state, activeScenario, setActiveScenario, toggleScenarioSelection, updateActiveScenarioInputs, resetActiveScenario, allowedScenarioIds, defaultsFile } = useScenarioSandbox();
  const [curveMetric, setCurveMetric] = useState<CurveMetric>("annual_rho_t");
  const output = activeScenario?.output;
  const probabilisticOverlay = output ? buildProbabilisticAdapterOutput(output, syntheticProbabilisticSummaries as SyntheticProbabilisticSummariesFile, allowedScenarioIds) : undefined;
  const dynamicComparisonResult = buildDynamicScenarioComparisonResult(state, syntheticProbabilisticSummaries as SyntheticProbabilisticSummariesFile, allowedScenarioIds);
  const influenceMapState = buildInfluenceMapState(activeScenario, probabilisticOverlay);
  const centralValidationSummary = buildCentralSandboxValidationSummary(state, syntheticProbabilisticSummaries as SyntheticProbabilisticSummariesFile, allowedScenarioIds, dynamicComparisonResult, influenceMapState);
  const dynamicDisplaysDisabled = shouldDisableDynamicDisplays(centralValidationSummary);
  const curveSeries = buildSelectedCurveSeries(state, curveMetric);

  if (!activeScenario || !output) return null;
  const deterministicInputForProbabilisticUi = buildEngineInputFromEditableInputs(defaultsFile, activeScenario.current_inputs);
  const probabilisticUiOutput = buildProbabilisticUiAdapterOutput(deterministicInputForProbabilisticUi, output);
  const yearOne = output.annual_outputs[0];
  const finalYear = output.annual_outputs[output.annual_outputs.length - 1];
  const roiClearsCost = output.summary.discounted_cumulative_roi_final >= 1;
  const breakevenNotReached = output.summary.breakeven_year_label === "Not reached";
  const breakevenHelper = breakevenNotReached
    ? "Cumulative retained economics do not exceed program cost over the demo horizon."
    : "Cumulative retained economics exceed program cost within the demo horizon.";
  const discountedRoiHelper = roiClearsCost
    ? "At or above 1.0×; retained economics clear program cost under demo assumptions."
    : "Below 1.0×; retained economics do not clear program cost.";
  const kpiInterpretation = !roiClearsCost || breakevenNotReached
    ? "Interpretation: positive retained dollars do not necessarily mean the scenario clears cost or ROI thresholds. Here, retained economics remain positive but do not exceed program cost over the demo horizon."
    : "Interpretation: positive retained dollars still need to be read against cost, ROI, and breakeven thresholds; this scenario clears those demo conditions within the bounded assumption set.";

  return (
    <section className="py-1">
      <div className="space-y-3">
        <StateContextStrip activeScenario={activeScenario.definition.scenario_label} metric={CURVE_METRIC_LABELS[curveMetric]} validation={output.validation_status.overall_status} boundary="Demo only" />
        <div className="grid gap-3 md:grid-cols-4">
          <MetricPanel label="Active scenario" value={activeScenario.definition.scenario_label} helper={`${state.selected_scenario_ids.length}/6 selected`} />
          <MetricPanel label="Final retained" value={formatCompactCurrency(finalYear?.cumulative_rho_t ?? 0)} helper="Positive cumulative retained economics." />
          <MetricPanel label="Discounted ROI" value={`${formatRatio(output.summary.discounted_cumulative_roi_final)}×`} helper={discountedRoiHelper} />
          <MetricPanel label="Breakeven" value={output.summary.breakeven_year_label} helper={breakevenHelper} />
        </div>
        <div className="grid gap-1 text-xs leading-5 text-sy-muted"><p>{kpiInterpretation}</p><p>Demo sandbox only · local calculation · no live customer data · not pilot-calibrated.</p></div>
      </div>

      <div className="mt-5 grid gap-3">
        <DetailsSection title="Select and edit scenarios" label={`${state.selected_scenario_ids.length}/6 selected`}>
          <ScenarioControlPanel state={state} onToggleScenario={toggleScenarioSelection} onSetActive={setActiveScenario} onResetActive={resetActiveScenario} />
        </DetailsSection>

        <DetailsSection title="Input controls" label={activeScenario.edited_from_default ? "edited" : "default"}>
          <ScenarioInputEditor inputs={activeScenario.current_inputs} defaults={activeScenario.defaults} validation={activeScenario.validation_status} editedFromDefault={activeScenario.edited_from_default} onPatch={updateActiveScenarioInputs} onReset={resetActiveScenario} tiersInput={defaultsFile.base_inputs.tiers} />
        </DetailsSection>

        <DetailsSection title="Highlighted outputs" label="local calculation">
          <div className="grid gap-4 md:grid-cols-4">
            <MetricPanel label="Discounted retained" value={formatCompactCurrency(output.summary.discounted_cumulative_rho_t_final)} helper="Discounted cumulative retained economics." />
            <MetricPanel label="Discounted ROI" value={`${formatRatio(output.summary.discounted_cumulative_roi_final)}×`} helper={discountedRoiHelper} />
            <MetricPanel label="Year 10 retained" value={formatCurrency(output.summary.year_10_rho_t)} helper="Annual retained economics in Year 10." />
            <MetricPanel label="Validation" value={output.validation_status.overall_status} helper="Local chain and bounds checks." />
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <MetricPanel label="Year 1 retained" value={formatCompactCurrency(yearOne?.rho_t ?? 0)} helper="Year 1 retained economics." />
            <MetricPanel label="Cumulative retained" value={formatCompactCurrency(finalYear?.cumulative_rho_t ?? 0)} helper="Final-year cumulative retained economics." />
            <MetricPanel label="Current assumptions" value={`uplift ${formatPercent(activeScenario.current_inputs.uplift)}`} helper={`action ${formatPercent(activeScenario.current_inputs.q_t_scalar)} · attribution ${formatPercent(activeScenario.current_inputs.A_t_scalar)} · retained ${formatPercent(activeScenario.current_inputs.rho_t_scalar)}`} />
          </div>
        </DetailsSection>

        <DetailsSection title="Synthetic probabilistic range" label="collapsed">
          <SyntheticProbabilisticRangePanel output={probabilisticUiOutput} />
        </DetailsSection>

        <DetailsSection title="Stage uncertainty propagation" label="collapsed">
          <StageUncertaintyPropagationPanel output={probabilisticUiOutput} />
        </DetailsSection>

        <DetailsSection title="Synthetic uncertainty posture" label="collapsed">
          <SyntheticUncertaintyPosturePanel output={probabilisticUiOutput} />
        </DetailsSection>

        {/* Retained economics over time / Dynamic local comparison retained for QA continuity. */}
        <DetailsSection title="Outcome curves" label="selected scenarios">
          <YieldCurve series={curveSeries} metric={curveMetric} controls={<label className="flex flex-col gap-1 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-sy-muted">Metric<select value={curveMetric} onChange={(event) => setCurveMetric(event.target.value as CurveMetric)} className="mt-1 border border-sy-border bg-white px-3 py-2 text-sm normal-case tracking-normal text-sy-text">{curveMetrics.map((metric) => <option key={metric} value={metric}>{CURVE_METRIC_LABELS[metric]}</option>)}</select></label>} />
          <div className="mt-5 grid min-w-0 gap-5 xl:grid-cols-2">
            {curveMetrics.filter((metric) => metric !== curveMetric).map((metric) => <YieldCurve key={metric} series={buildSelectedCurveSeries(state, metric)} metric={metric} compact />)}
          </div>
        </DetailsSection>

        {dynamicDisplaysDisabled ? <div className="academic-callout"><p className="font-sans font-semibold text-sy-text">Dynamic displays are protected.</p><p className="mt-2">A protective validation or disclosure safeguard is active, so dynamic displays are gated for review.</p></div> : <>
          <DetailsSection title="Dynamic local comparison" label="validation-gated"><DynamicScenarioComparisonTable result={dynamicComparisonResult} /></DetailsSection>
          {probabilisticOverlay && probabilisticOverlay.validation_status.overall_status !== "fail" ? <DetailsSection title="Uncertainty and fragility" label={uncertaintyHelp(probabilisticOverlay.uncertainty.qualitative_label)}><ProbabilisticOverlayPanel overlay={probabilisticOverlay} /></DetailsSection> : null}
          <DetailsSection title="Why output changed" label="pathway view"><DynamicInfluenceMapPanel state={influenceMapState} /></DetailsSection>
        </>}

        <DetailsSection title="Validation and disclosure" label="safeguards"><ValidationDisclosureStatusPanel summary={centralValidationSummary} /></DetailsSection>

        <DetailsSection title="Pathway preserved" label="separation intact">
          <div className="workbench-panel-tight workbench-surface-subtle">
            <p className="font-semibold text-sy-text">Why pathway preservation matters</p>
            <p className="mt-2 text-sm leading-6 text-sy-muted">Gross preventable opportunity → action emergence → attribution-visible effect → retained / realized economics → ROI remains explicit and separated.</p>
            <p className="mt-2 text-sm leading-6 text-sy-muted">Prevention economics is only credible if the pathway remains separated. Gross preventable opportunity is not the same as action emergence, attribution-visible effect, contract-realized economics, or retained ROI. Preserving the pathway shows where value is created, filtered, delayed, or lost before it becomes economically visible.</p>
            <p className="mt-2 text-sm leading-6 text-sy-muted">Current assumptions: uplift {formatPercent(activeScenario.current_inputs.uplift)}, action emergence {formatPercent(activeScenario.current_inputs.q_t_scalar)}, attribution visibility {formatPercent(activeScenario.current_inputs.A_t_scalar)}, retained / realized economics {formatPercent(activeScenario.current_inputs.rho_t_scalar)}.</p>
          </div>
        </DetailsSection>
      </div>
    </section>
  );
}
