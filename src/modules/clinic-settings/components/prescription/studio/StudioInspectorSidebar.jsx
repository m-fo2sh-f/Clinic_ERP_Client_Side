import React from 'react';
import SelectedNodeInspector from './SelectedNodeInspector';
import StudioModesControl from './StudioModesControl';
import { DEFAULT_FREEFORM_LAYOUT } from '../../../constants/prescriptionConstants';
import {
  isRefractionSplitMode,
  getMergedSplitRefractionItems,
  computeNodesBackgroundState,
} from '../../../../clinical/utils/prescriptionRendererHelpers';

export default function StudioInspectorSidebar({
  pageLayout,
  paperSize = 'A4',
  templateSettings = {},
  selectedNodeId,
  onSelectNode,
  onUpdateNode,
  onUpdatePageSetting,
  onSetRefractionMode,
  onSetVitalsDirection,
  onSetAllNodesBackground,
  snapGrid = '5mm',
  onSnapGridChange,
  showGuideImage,
  onToggleGuideImage,
  hasGuideImage,
  onResetToDefault,
  vitalsConfig = null,
}) {
  const isVitalSplitItem = Boolean(
    pageLayout?.vitals_mode === 'split' &&
    pageLayout?.vitals_items &&
    selectedNodeId in pageLayout.vitals_items
  );

  const mergedSplitRefraction = getMergedSplitRefractionItems(
    pageLayout,
    paperSize,
    DEFAULT_FREEFORM_LAYOUT
  );

  const isRefractionSplitItem = Boolean(
    isRefractionSplitMode(pageLayout) &&
    selectedNodeId &&
    selectedNodeId in mergedSplitRefraction
  );

  const selectedNode = isVitalSplitItem
    ? pageLayout.vitals_items[selectedNodeId]
    : isRefractionSplitItem
      ? mergedSplitRefraction[selectedNodeId]
      : pageLayout?.[selectedNodeId];

  const effectiveVitalsDirection =
    pageLayout?.vitals_block?.vitals_direction ||
    templateSettings?.vitals_direction ||
    'horizontal';

  const nodesBackgroundState = computeNodesBackgroundState(
    pageLayout,
    Boolean(templateSettings?.show_element_backgrounds)
  );

  return (
    <aside className="w-full lg:w-80 shrink-0 bg-white rounded-3xl border border-slate-200/80 shadow-xs p-4 sm:p-5 space-y-4 text-start">
      {/* Selected Node Properties */}
      <SelectedNodeInspector
        selectedNodeId={selectedNodeId}
        selectedNode={selectedNode}
        pageLayout={pageLayout}
        templateSettings={templateSettings}
        onDeselect={() => onSelectNode(null)}
        onUpdateNode={onUpdateNode}
        onSetRefractionMode={onSetRefractionMode}
        onSetVitalsDirection={onSetVitalsDirection}
        vitalsConfig={vitalsConfig}
      />

      {/* Global Studio Partition Modes & Grid */}
      <StudioModesControl
        patientMode={pageLayout?.patient_mode}
        vitalsMode={pageLayout?.vitals_mode}
        vitalsDirection={effectiveVitalsDirection}
        refractionMode={isRefractionSplitMode(pageLayout) ? 'split' : 'table'}
        nodesBackgroundState={nodesBackgroundState}
        templateSettings={templateSettings}
        onUpdatePageSetting={onUpdatePageSetting}
        onSetRefractionMode={onSetRefractionMode}
        onSetVitalsDirection={onSetVitalsDirection}
        onSetAllNodesBackground={onSetAllNodesBackground}
        snapGrid={snapGrid}
        onSnapGridChange={onSnapGridChange}
        showGuideImage={showGuideImage}
        onToggleGuideImage={onToggleGuideImage}
        hasGuideImage={hasGuideImage}
        onResetToDefault={onResetToDefault}
        vitalsConfig={vitalsConfig}
      />
    </aside>
  );
}
