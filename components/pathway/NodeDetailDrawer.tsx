type NodeDetail = { node_id?: string; display_label: string; plain_language_explanation?: string; guardrail_note?: string; disclosure_level?: string };
type ViewMode = "operator" | "technical_reviewer";

type Detail = { operator: string; direction: string; technical: string; fragility: string; sensitivity: string; scenario: string; excluded: string };

const detailCopy: Record<string, Detail> = {
  gross_preventable_opportunity: {
    operator: "This is the size of the upstream opportunity before anything has to be acted on, attributed, or retained under a contract.",
    direction: "Increasing eligible population, coverage (% of a risk tier receiving the specified intervention or intervention set), baseline cost, preventable cost fraction, or uplift from the specified intervention(s) can increase this stage. Downstream filters can still reduce retained value.",
    technical: "This is gross preventable opportunity (ΔCₜ): the gross preventable opportunity before action emergence (qₜ), attribution-visible effect (Aₜ), and retained / realized economics (ρₜ). It must remain upstream of action emergence and contract realization.",
    fragility: "Fragility here means the result depends heavily on whether the preventable opportunity is plausibly large enough.",
    sensitivity: "Sensitivity means the output moves materially when population size, risk-tier coverage, baseline cost, preventable cost fraction, or intervention uplift changes.",
    scenario: "Coverage and uplift changes usually move this stage first.",
    excluded: "Protected cost-basis factors, equations, priors, and source lineage are not shown."
  },
  care_action_emergence: {
    operator: "This stage asks how much of the opportunity actually becomes actionable in the modeled scenario.",
    direction: "Higher action emergence increases what can move forward. Weak reach, weak uptake, or poor deployment lowers the amount available for attribution.",
    technical: "This is action emergence (qₜ). It is pre-attribution and must not include attribution visibility or contract mechanics.",
    fragility: "Fragility here means retained value depends heavily on whether the intervention reaches and changes the relevant pathway.",
    sensitivity: "Sensitivity means output changes materially when the action-emergence assumption changes.",
    scenario: "Changing action emergence affects the action stage and downstream attribution/retained outputs, but does not rewrite attribution or realization mechanics.",
    excluded: "No action-emergence factor detail, posterior source, or compression rule is disclosed."
  },
  attribution_visible_effect: {
    operator: "This stage asks how much of the modeled effect remains visible enough to count under attribution rules.",
    direction: "Higher attribution visibility increases the amount that can reach contract realization. Weak visibility can make retained economics fragile even when upstream action is strong.",
    technical: "This is attribution-visible effect (Aₜ), downstream of action emergence (qₜ) and upstream of retained / realized economics (ρₜ). It must remain separate from both.",
    fragility: "Fragility here means retained economics depends heavily on whether effects remain visible to attribution.",
    sensitivity: "Sensitivity means the output moves materially when attribution visibility changes.",
    scenario: "Changing attribution visibility changes what portion of action emergence remains visible downstream before contract realization.",
    excluded: "No attribution method, traceability rule, protected source lineage, or posterior reference is exposed."
  },
  contract_realized_economics: {
    operator: "This stage asks how much attribution-visible value survives the contract frame and becomes retained economics.",
    direction: "Higher realization increases retained value. Contract drag, thresholds, timing, or leakage can reduce value after attribution is already visible. This sandbox uses a simplified shared-savings-like contract frame; real contract realization varies by the at-risk entity, benchmark, attribution rules, thresholds, and sharing terms.",
    technical: "This is retained / realized economics (ρₜ): the realization and contract-translation object. Contract effects belong here, not upstream in action emergence or attribution-visible effect.",
    fragility: "Fragility here means retained value depends heavily on contract realization assumptions.",
    sensitivity: "Sensitivity means the output moves materially when realization assumptions, contract terms, timing, thresholds, or leakage change.",
    scenario: "Changing retained / realized economics affects retained value without changing action emergence or attribution visibility.",
    excluded: "No exact contract equation, realization weight, production payload, or protected controller logic is exposed."
  },
  retained_value_roi: {
    operator: "This is the final economic interpretation after the pathway has narrowed gross opportunity into retained value.",
    direction: "Retained value rises when upstream opportunity, action emergence, attribution visibility, and realization improve, or when intervention cost, risk-tier coverage, discounting, or timing makes ROI more favorable.",
    technical: "ROI sits downstream of retained / realized economics (ρₜ). It is an output interpretation, not a substitute for the staged economic pathway.",
    fragility: "Fragility here means the final retained signal depends heavily on one or more uncertain upstream stages.",
    sensitivity: "Sensitivity means the final result moves materially when a change occurs, such as intervention cost, risk-tier coverage, attribution visibility, realization assumptions, or discounting.",
    scenario: "Comparison order moves when scenario assumptions change, but remains demo-only and non-recommendation-oriented.",
    excluded: "No production controller payload, ranking weight, recommendation rule, or protected formula is exposed."
  }
};

export function NodeDetailDrawer({ node, viewMode }: { node: NodeDetail; viewMode: ViewMode }) {
  const copy = detailCopy[node.node_id ?? ""] ?? { operator: node.plain_language_explanation ?? "Stage explanation.", direction: "This stage changes interpretation without disclosing protected mechanics.", technical: "Technical structure is intentionally summarized.", fragility: "Fragility is shown qualitatively only.", sensitivity: "Sensitivity is shown qualitatively only.", scenario: "Scenario movement is explained without protected mechanics.", excluded: node.guardrail_note ?? "Only safe explanation is shown." };
  return (
    <aside className="py-6">
      <p className="readable-label">Selected stage · {viewMode === "operator" ? "operator explanation" : "technical review"}</p>
      <h3 className="mt-3 text-2xl font-semibold text-sy-text">{node.display_label}</h3>
      <p className="mt-3 text-base leading-7 text-sy-muted">{viewMode === "operator" ? copy.operator : copy.technical}</p>
      <div className="mt-6 space-y-5">
        <section><p className="text-sm font-semibold text-sy-text">Directional interpretation</p><p className="mt-2 text-sm leading-6 text-sy-muted">{copy.direction}</p></section>
        <details className="pt-2 text-sm text-sy-muted" open={viewMode === "technical_reviewer"}>
          <summary className="academic-summary">Show uncertainty and scenario sensitivity</summary>
          <p className="mt-3 leading-6"><span className="font-medium text-sy-text">Fragility:</span> {copy.fragility}</p>
          <p className="mt-3 leading-6"><span className="font-medium text-sy-text">Sensitivity:</span> {copy.sensitivity}</p>
          <p className="mt-3 leading-6"><span className="font-medium text-sy-text">Scenario movement:</span> {copy.scenario}</p>
        </details>
        <details className="pt-2 text-sm text-sy-muted">
          <summary className="academic-summary">Show exclusions</summary>
          <p className="mt-3 leading-6">{copy.excluded}</p>
        </details>
      </div>
    </aside>
  );
}
