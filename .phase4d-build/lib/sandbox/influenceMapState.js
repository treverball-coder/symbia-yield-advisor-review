"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getChangedInputKeys = getChangedInputKeys;
exports.mapInputKeyToInfluence = mapInputKeyToInfluence;
exports.buildInfluenceMapState = buildInfluenceMapState;
exports.buildDisabledInfluenceState = buildDisabledInfluenceState;
const scanForbiddenFields_1 = require("../validation/scanForbiddenFields");
const BOUNDARY_NOTICE = "Reviewer-safe influence highlighting only. It shows approved stage effects, not internal model structure, source lineage, transformation rules, audit internals, or decision logic.";
const DOWNSTREAM_CHAIN = {
    q_t_scalar: ["edge_q_to_A", "edge_A_to_rho", "edge_rho_to_roi"],
    A_t_scalar: ["edge_A_to_rho", "edge_rho_to_roi"],
    rho_t_scalar: ["edge_rho_to_roi"]
};
const NODE_DEFINITIONS = [
    {
        node_id: "node_deployment",
        display_label: "Deployment / coverage",
        stage_label: "Scenario deployment",
        short_explanation: "Shows which synthetic risk tiers are included before preventable opportunity is calculated."
    },
    {
        node_id: "node_deltaC",
        display_label: "DeltaC_t",
        stage_label: "Gross preventable opportunity",
        short_explanation: "Reviewer-safe display of the gross preventable opportunity stage before q_t, A_t, and rho_t filters."
    },
    {
        node_id: "node_q_t",
        display_label: "q_t",
        stage_label: "Care/action emergence",
        short_explanation: "Synthetic care/action emergence remains separate from attribution and contract realization."
    },
    {
        node_id: "node_A_t",
        display_label: "A_t",
        stage_label: "Attribution-visible effect",
        short_explanation: "Synthetic attribution visibility remains downstream of q_t and upstream of rho_t."
    },
    {
        node_id: "node_rho_t",
        display_label: "rho_t",
        stage_label: "Contract realization",
        short_explanation: "Synthetic retained realization remains downstream of attribution-visible effect."
    },
    {
        node_id: "node_roi",
        display_label: "ROI / retained economics",
        stage_label: "Retained economics",
        short_explanation: "Displays local deterministic retained economics after staged attenuation."
    }
];
const EDGE_DEFINITIONS = [
    {
        edge_id: "edge_deployment_to_deltaC",
        source_node_id: "node_deployment",
        target_node_id: "node_deltaC",
        safe_edge_label: "coverage shapes opportunity"
    },
    {
        edge_id: "edge_deltaC_to_q",
        source_node_id: "node_deltaC",
        target_node_id: "node_q_t",
        safe_edge_label: "opportunity enters q_t"
    },
    {
        edge_id: "edge_q_to_A",
        source_node_id: "node_q_t",
        target_node_id: "node_A_t",
        safe_edge_label: "q_t filters to A_t"
    },
    {
        edge_id: "edge_A_to_rho",
        source_node_id: "node_A_t",
        target_node_id: "node_rho_t",
        safe_edge_label: "A_t filters to rho_t"
    },
    {
        edge_id: "edge_rho_to_roi",
        source_node_id: "node_rho_t",
        target_node_id: "node_roi",
        safe_edge_label: "rho_t informs retained economics"
    }
];
const OVERLAY_NODE_MAP = {
    node_baseline_reference: "node_deltaC",
    node_preventable_opportunity: "node_deltaC",
    node_deployment_coverage: "node_deployment",
    node_attribution_visibility: "node_A_t",
    node_contract_realization: "node_rho_t",
    node_retained_value: "node_roi",
    node_program_cost: "node_roi",
    node_time_horizon: "node_roi",
    node_q_t: "node_q_t",
    node_A_t: "node_A_t"
};
const OVERLAY_EDGE_MAP = {
    edge_coverage_deltaC: "edge_deployment_to_deltaC",
    edge_deltaC_q: "edge_deltaC_to_q",
    edge_q_A: "edge_q_to_A",
    edge_A_rho: "edge_A_to_rho",
    edge_cost_roi: "edge_rho_to_roi"
};
const STAGE_NODE_MAP = {
    stage_reference: "node_deltaC",
    stage_deltaC: "node_deltaC",
    stage_q_t: "node_q_t",
    stage_A_t: "node_A_t",
    stage_rho_t: "node_rho_t",
    stage_attribution_visibility: "node_A_t",
    stage_program_cost: "node_roi",
    stage_contract_realization: "node_rho_t",
    stage_time: "node_roi"
};
function unique(values) {
    return Array.from(new Set(values.filter(Boolean)));
}
function numberChanged(a, b) {
    return Math.abs(a - b) > 1e-9;
}
function changedCoverageKeys(current, defaults) {
    const keys = [];
    if (numberChanged(current.coverage.Low, defaults.coverage.Low))
        keys.push("coverage.Low");
    if (numberChanged(current.coverage.Rising, defaults.coverage.Rising))
        keys.push("coverage.Rising");
    if (numberChanged(current.coverage.High, defaults.coverage.High))
        keys.push("coverage.High");
    return keys;
}
function getChangedInputKeys(current, defaults) {
    const keys = [];
    if (numberChanged(current.uplift, defaults.uplift))
        keys.push("uplift");
    if (numberChanged(current.program_cost_pmpy, defaults.program_cost_pmpy))
        keys.push("program_cost_pmpy");
    keys.push(...changedCoverageKeys(current, defaults));
    if (numberChanged(current.q_t_scalar, defaults.q_t_scalar))
        keys.push("q_t_scalar");
    if (numberChanged(current.A_t_scalar, defaults.A_t_scalar))
        keys.push("A_t_scalar");
    if (numberChanged(current.rho_t_scalar, defaults.rho_t_scalar))
        keys.push("rho_t_scalar");
    if (numberChanged(current.discount_rate, defaults.discount_rate))
        keys.push("discount_rate");
    return keys;
}
function mapInputKeyToInfluence(inputKey) {
    if (inputKey === "uplift") {
        return {
            nodes: ["node_deltaC", "node_q_t"],
            edges: ["edge_deltaC_to_q"],
            stageIds: ["stage_deltaC", "stage_q_t"],
            stageLabel: "DeltaC_t / q_t emergence",
            explanation: "Changing uplift affects the safe preventable-opportunity display and the downstream q_t emergence stage."
        };
    }
    if (inputKey === "program_cost_pmpy") {
        return {
            nodes: ["node_roi"],
            edges: [],
            stageIds: ["stage_roi"],
            stageLabel: "ROI / retained economics",
            explanation: "Changing program cost affects retained-economics ratios without rewriting DeltaC_t, q_t, A_t, or rho_t."
        };
    }
    if (inputKey.startsWith("coverage.")) {
        return {
            nodes: ["node_deployment", "node_deltaC"],
            edges: ["edge_deployment_to_deltaC", "edge_deltaC_to_q"],
            stageIds: ["stage_deployment", "stage_deltaC"],
            stageLabel: "Deployment / DeltaC_t",
            explanation: "Changing tier coverage affects which synthetic population segment contributes to the preventable-opportunity stage."
        };
    }
    if (inputKey === "q_t_scalar") {
        return {
            nodes: ["node_q_t"],
            edges: [...DOWNSTREAM_CHAIN.q_t_scalar],
            stageIds: ["stage_q_t"],
            stageLabel: "q_t care/action emergence",
            explanation: "Changing q_t affects the care/action emergence stage and downstream safe pathway edges while remaining separate from A_t and rho_t."
        };
    }
    if (inputKey === "A_t_scalar") {
        return {
            nodes: ["node_A_t"],
            edges: [...DOWNSTREAM_CHAIN.A_t_scalar],
            stageIds: ["stage_A_t"],
            stageLabel: "A_t attribution-visible effect",
            explanation: "Changing A_t affects the attribution-visible effect stage. This changes what portion of q_t remains visible downstream before rho_t realization."
        };
    }
    if (inputKey === "rho_t_scalar") {
        return {
            nodes: ["node_rho_t"],
            edges: [...DOWNSTREAM_CHAIN.rho_t_scalar],
            stageIds: ["stage_rho_t"],
            stageLabel: "rho_t contract realization",
            explanation: "Changing rho_t affects the contract-realization stage and retained economics without changing q_t or A_t."
        };
    }
    if (inputKey === "discount_rate") {
        return {
            nodes: ["node_roi"],
            edges: ["edge_rho_to_roi"],
            stageIds: ["stage_roi"],
            stageLabel: "Discounted retained economics / ROI",
            explanation: "Changing the discount rate affects discounted retained economics and ROI display only."
        };
    }
    return {
        nodes: [],
        edges: [],
        stageIds: [],
        stageLabel: "No safe stage mapping",
        explanation: "This input has no reviewer-safe influence mapping in this demo."
    };
}
function overlayHighlights(overlay) {
    return overlay?.influence_map_highlights ?? {
        highlighted_node_ids: [],
        highlighted_edge_ids: [],
        changed_stage_ids: [],
        hotspot_stage_ids: []
    };
}
function mapOverlayNodeIds(ids) {
    return ids.map((id) => OVERLAY_NODE_MAP[id] ?? STAGE_NODE_MAP[id] ?? id).filter((id) => NODE_DEFINITIONS.some((node) => node.node_id === id));
}
function mapOverlayEdgeIds(ids) {
    return ids.map((id) => OVERLAY_EDGE_MAP[id] ?? id).filter((id) => EDGE_DEFINITIONS.some((edge) => edge.edge_id === id));
}
function validateInfluenceStateSafety(state) {
    const issues = (0, scanForbiddenFields_1.scanForbiddenFields)(state).filter((issue) => issue.severity === "error");
    if (issues.length === 0) {
        return [{ check_id: "influence_forbidden_scan", label: "Influence map forbidden-field scan", status: "pass" }];
    }
    return [{ check_id: "influence_forbidden_scan", label: "Influence map forbidden-field scan", status: "fail", message: `${issues.length} forbidden-field issue(s) detected.` }];
}
function buildInfluenceMapState(activeScenario, overlay) {
    if (!activeScenario) {
        return buildDisabledInfluenceState("unknown", "Scenario state is unavailable.");
    }
    const disclosureFailure = overlay ? overlay.validation_status.overall_status === "fail" : false;
    if (activeScenario.validation_status.overall_status === "fail" || disclosureFailure) {
        return buildDisabledInfluenceState(activeScenario.definition.scenario_id, "Influence highlighting disabled because validation or disclosure guardrails failed.");
    }
    const changedInputKeys = getChangedInputKeys(activeScenario.current_inputs, activeScenario.defaults);
    const changedMappings = changedInputKeys.map(mapInputKeyToInfluence);
    const probabilisticHighlights = overlayHighlights(overlay);
    const inputNodes = changedMappings.flatMap((mapping) => mapping.nodes);
    const inputEdges = changedMappings.flatMap((mapping) => mapping.edges);
    const inputStages = changedMappings.flatMap((mapping) => mapping.stageIds);
    const overlayNodes = mapOverlayNodeIds(probabilisticHighlights.highlighted_node_ids);
    const overlayEdges = mapOverlayEdgeIds(probabilisticHighlights.highlighted_edge_ids);
    const overlayChangedNodes = mapOverlayNodeIds(probabilisticHighlights.changed_stage_ids);
    const hotspotNodes = unique([
        ...mapOverlayNodeIds(probabilisticHighlights.hotspot_stage_ids),
        ...mapOverlayNodeIds(probabilisticHighlights.changed_stage_ids).filter((id) => id === "node_A_t" || id === "node_rho_t")
    ]);
    const highlightedNodeIds = unique([...inputNodes, ...overlayNodes, ...overlayChangedNodes, ...hotspotNodes]);
    const highlightedEdgeIds = unique([...inputEdges, ...overlayEdges]);
    const changedStageIds = unique([...inputStages, ...probabilisticHighlights.changed_stage_ids]);
    const hotspotStageIds = unique([...probabilisticHighlights.hotspot_stage_ids]);
    const whyChangedMessages = changedMappings.map((mapping, index) => ({
        input_key: changedInputKeys[index] ?? "unknown",
        affected_stage_id: mapping.stageIds[0] ?? "stage_none",
        affected_stage_label: mapping.stageLabel,
        safe_explanation: mapping.explanation
    }));
    const nodes = NODE_DEFINITIONS.map((node) => {
        const changed = highlightedNodeIds.includes(node.node_id);
        const hotspot = hotspotNodes.includes(node.node_id);
        const status = changed && hotspot ? "changed_hotspot" : hotspot ? "hotspot" : changed ? "changed" : "default";
        return { ...node, status };
    });
    const edges = EDGE_DEFINITIONS.map((edge) => ({
        ...edge,
        highlighted: highlightedEdgeIds.includes(edge.edge_id)
    }));
    const state = {
        nodes,
        edges,
        highlighted_node_ids: highlightedNodeIds,
        highlighted_edge_ids: highlightedEdgeIds,
        changed_stage_ids: changedStageIds,
        hotspot_stage_ids: hotspotStageIds,
        active_scenario_id: activeScenario.definition.scenario_id,
        changed_input_keys: changedInputKeys,
        why_changed_messages: whyChangedMessages,
        disabled: false,
        disclosure_level: "reviewer_safe",
        boundary_notice: BOUNDARY_NOTICE
    };
    const safetyChecks = validateInfluenceStateSafety(state);
    if (safetyChecks.some((check) => check.status === "fail")) {
        return buildDisabledInfluenceState(activeScenario.definition.scenario_id, "Influence highlighting disabled because safe-field validation failed.");
    }
    return state;
}
function buildDisabledInfluenceState(activeScenarioId, reason) {
    return {
        nodes: NODE_DEFINITIONS.map((node) => ({ ...node, status: "disabled" })),
        edges: EDGE_DEFINITIONS.map((edge) => ({ ...edge, highlighted: false })),
        highlighted_node_ids: [],
        highlighted_edge_ids: [],
        changed_stage_ids: [],
        hotspot_stage_ids: [],
        active_scenario_id: activeScenarioId,
        changed_input_keys: [],
        why_changed_messages: [],
        disabled: true,
        disabled_reason: reason,
        disclosure_level: "reviewer_safe",
        boundary_notice: BOUNDARY_NOTICE
    };
}
