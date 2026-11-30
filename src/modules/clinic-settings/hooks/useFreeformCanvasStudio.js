import { useState, useCallback, useRef } from 'react';
import { DEFAULT_FREEFORM_LAYOUT } from '../constants/prescriptionConstants';
import { getMergedSplitRefractionItems } from '../../clinical/utils/prescriptionRendererHelpers';

function findNodeInPage(pageLayout, paperSize, nodeId) {
  if (!pageLayout || !nodeId) return null;

  if (pageLayout.vitals_items && nodeId in pageLayout.vitals_items) {
    return pageLayout.vitals_items[nodeId];
  }

  if (String(nodeId).startsWith('refr_')) {
    const splitItems = getMergedSplitRefractionItems(pageLayout, paperSize, DEFAULT_FREEFORM_LAYOUT);
    if (nodeId in splitItems) {
      return splitItems[nodeId];
    }
  }

  return pageLayout[nodeId] || null;
}

function normalizeVitalsBlockPatch(currentNode, patch) {
  if (!patch || !('vitals_direction' in patch)) return patch;
  const nextPatch = { ...patch };
  const currentHeight = Number(currentNode?.height_pct ?? 6.5);
  const currentY = Number(currentNode?.y_pct ?? 9.5);

  if (patch.vitals_direction === 'vertical' && currentHeight < 16) {
    const expandedHeight = 20;
    nextPatch.height_pct = expandedHeight;
    if (currentY + expandedHeight > 98) {
      nextPatch.y_pct = Math.max(2, Number((98 - expandedHeight).toFixed(2)));
    }
  } else if (patch.vitals_direction === 'horizontal' && currentHeight === 20) {
    nextPatch.height_pct = 6.5;
  }

  return nextPatch;
}

function patchNodeInPage(pageLayout, paperSize, nodeId, patch) {
  const basePage = pageLayout || DEFAULT_FREEFORM_LAYOUT[paperSize] || DEFAULT_FREEFORM_LAYOUT.A4;

  if (basePage.vitals_items && nodeId in basePage.vitals_items) {
    return {
      ...basePage,
      vitals_items: {
        ...basePage.vitals_items,
        [nodeId]: { ...basePage.vitals_items[nodeId], ...patch },
      },
    };
  }

  if (String(nodeId).startsWith('refr_')) {
    const mergedSplitItems = getMergedSplitRefractionItems(basePage, paperSize, DEFAULT_FREEFORM_LAYOUT);
    if (nodeId in mergedSplitItems) {
      const currentRefrBlock = basePage.refraction_block || DEFAULT_FREEFORM_LAYOUT[paperSize].refraction_block;
      return {
        ...basePage,
        refraction_block: {
          ...currentRefrBlock,
          split_items: {
            ...mergedSplitItems,
            [nodeId]: { ...mergedSplitItems[nodeId], ...patch },
          },
        },
      };
    }
  }

  const currentNode = basePage[nodeId] || DEFAULT_FREEFORM_LAYOUT[paperSize]?.[nodeId] || {};
  const finalPatch = nodeId === 'vitals_block' ? normalizeVitalsBlockPatch(currentNode, patch) : patch;

  return {
    ...basePage,
    [nodeId]: { ...currentNode, ...finalPatch },
  };
}

export function useFreeformCanvasStudio(
  controlledLayout,
  controlledPaperSize = 'A4',
  onChangeLayout = null,
  onPaperSizeChange = null
) {
  const [internalPaperSize, setInternalPaperSize] = useState(controlledPaperSize || 'A4');
  const [internalLayout, setInternalLayout] = useState(controlledLayout || DEFAULT_FREEFORM_LAYOUT);
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [snapGrid, setSnapGrid] = useState('5mm'); // '5mm' | '10mm' | 'off'
  const [showGuideImage, setShowGuideImage] = useState(true);

  const canvasRef = useRef(null);
  const dragStateRef = useRef(null);

  const paperSize = onPaperSizeChange ? controlledPaperSize : internalPaperSize;
  const layout = onChangeLayout ? (controlledLayout || DEFAULT_FREEFORM_LAYOUT) : internalLayout;

  const setPaperSize = useCallback((newSize) => {
    if (onPaperSizeChange) {
      onPaperSizeChange(newSize);
    } else {
      setInternalPaperSize(newSize);
    }
  }, [onPaperSizeChange]);

  const updateLayout = useCallback((updater) => {
    const current = layout || DEFAULT_FREEFORM_LAYOUT;
    const next = typeof updater === 'function' ? updater(current) : updater;
    if (onChangeLayout) {
      onChangeLayout(next);
    } else {
      setInternalLayout(next);
    }
  }, [layout, onChangeLayout]);

  const activePageLayout = layout?.[paperSize] || DEFAULT_FREEFORM_LAYOUT[paperSize] || DEFAULT_FREEFORM_LAYOUT.A4;

  const updateNode = useCallback((nodeId, patch) => {
    updateLayout((prev) => {
      const currentPage = prev?.[paperSize] || DEFAULT_FREEFORM_LAYOUT[paperSize];
      return {
        ...prev,
        [paperSize]: patchNodeInPage(currentPage, paperSize, nodeId, patch),
      };
    });
  }, [paperSize, updateLayout]);

  const updatePageSetting = useCallback((key, value) => {
    updateLayout((prev) => {
      const currentPage = prev?.[paperSize] || DEFAULT_FREEFORM_LAYOUT[paperSize];

      if (key === 'refraction_mode') {
        const currentRefrBlock = currentPage?.refraction_block || DEFAULT_FREEFORM_LAYOUT[paperSize].refraction_block;
        const mergedSplitItems = getMergedSplitRefractionItems(currentPage, paperSize, DEFAULT_FREEFORM_LAYOUT);
        return {
          ...prev,
          [paperSize]: {
            ...currentPage,
            refraction_mode: value,
            refraction_block: {
              ...currentRefrBlock,
              mode: value,
              split_items: mergedSplitItems,
            },
          },
        };
      }

      return {
        ...prev,
        [paperSize]: {
          ...currentPage,
          [key]: value,
        },
      };
    });

    if (key === 'refraction_mode') {
      if (value === 'split' && selectedNodeId === 'refraction_block') {
        setSelectedNodeId(null);
      } else if (value === 'table' && String(selectedNodeId || '').startsWith('refr_')) {
        setSelectedNodeId('refraction_block');
      }
    }
  }, [paperSize, selectedNodeId, updateLayout]);

  const setRefractionMode = useCallback((mode) => {
    updatePageSetting('refraction_mode', mode);
  }, [updatePageSetting]);

  const setVitalsDirection = useCallback((direction) => {
    updateNode('vitals_block', { vitals_direction: direction });
  }, [updateNode]);

  const setAllNodesBackground = useCallback((showBackground) => {
    const flag = Boolean(showBackground);
    updateLayout((prev) => {
      const currentPage = prev?.[paperSize] || DEFAULT_FREEFORM_LAYOUT[paperSize];
      const nextPage = { ...currentPage };

      for (const [key, val] of Object.entries(nextPage)) {
        if (key.endsWith('_mode') || !val || typeof val !== 'object') continue;
        if (key === 'vitals_items') {
          const nextVitals = {};
          for (const [vKey, vNode] of Object.entries(val)) {
            nextVitals[vKey] = { ...vNode, show_background: flag };
          }
          nextPage.vitals_items = nextVitals;
        } else if (key === 'refraction_block') {
          const mergedSplits = getMergedSplitRefractionItems(currentPage, paperSize, DEFAULT_FREEFORM_LAYOUT);
          const nextSplits = {};
          for (const [rKey, rNode] of Object.entries(mergedSplits)) {
            nextSplits[rKey] = { ...rNode, show_background: flag };
          }
          nextPage.refraction_block = {
            ...val,
            show_background: flag,
            split_items: nextSplits,
          };
        } else {
          nextPage[key] = { ...val, show_background: flag };
        }
      }

      return {
        ...prev,
        [paperSize]: nextPage,
      };
    });
  }, [paperSize, updateLayout]);

  const resetToDefault = useCallback(() => {
    updateLayout(DEFAULT_FREEFORM_LAYOUT);
    setSelectedNodeId(null);
  }, [updateLayout]);

  const isSnapEnabled = snapGrid !== 'off';
  const setIsSnapEnabled = useCallback((updater) => {
    setSnapGrid((prev) => {
      const currentBool = prev !== 'off';
      const nextBool = typeof updater === 'function' ? updater(currentBool) : Boolean(updater);
      return nextBool ? '5mm' : 'off';
    });
  }, []);

  const handlePointerDown = useCallback((e, nodeId, action = 'drag') => {
    e.stopPropagation();
    setSelectedNodeId(nodeId);
    if (!canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const currentPage = layout?.[paperSize] || DEFAULT_FREEFORM_LAYOUT[paperSize];
    const node = findNodeInPage(currentPage, paperSize, nodeId);

    if (!node) return;

    dragStateRef.current = {
      nodeId,
      action,
      startX: e.clientX,
      startY: e.clientY,
      initX: node.x_pct,
      initY: node.y_pct,
      initW: node.width_pct,
      initH: node.height_pct,
      rect,
    };

    const handlePointerMove = (ev) => {
      if (!dragStateRef.current) return;
      const { nodeId: targetId, action: act, startX, startY, initX, initY, initW, initH, rect: cRect } = dragStateRef.current;
      const deltaXPct = ((ev.clientX - startX) / cRect.width) * 100;
      const deltaYPct = ((ev.clientY - startY) / cRect.height) * 100;

      const paperW = paperSize === 'A5' ? 148 : 210;
      const paperH = paperSize === 'A5' ? 210 : 297;
      const snapStepMm = snapGrid === '5mm' ? 5 : (snapGrid === '10mm' ? 10 : null);

      if (act === 'drag') {
        let targetX = initX + deltaXPct;
        let targetY = initY + deltaYPct;
        if (snapStepMm) {
          const xMm = (targetX / 100) * paperW;
          const yMm = (targetY / 100) * paperH;
          const snappedXMm = Math.round(xMm / snapStepMm) * snapStepMm;
          const snappedYMm = Math.round(yMm / snapStepMm) * snapStepMm;
          targetX = (snappedXMm / paperW) * 100;
          targetY = (snappedYMm / paperH) * 100;
        } else {
          targetX = Math.round(targetX * 2) / 2;
          targetY = Math.round(targetY * 2) / 2;
        }
        const maxW = initW || 10;
        const maxH = initH || 4;
        targetX = Math.max(0, Math.min(100 - maxW, Number(targetX.toFixed(2))));
        targetY = Math.max(0, Math.min(100 - maxH, Number(targetY.toFixed(2))));
        updateNode(targetId, { x_pct: targetX, y_pct: targetY });
      } else if (act === 'resize') {
        let targetW = initW + deltaXPct;
        let targetH = initH + deltaYPct;
        if (snapStepMm) {
          const wMm = (targetW / 100) * paperW;
          const hMm = (targetH / 100) * paperH;
          const snappedWMm = Math.round(wMm / snapStepMm) * snapStepMm;
          const snappedHMm = Math.round(hMm / snapStepMm) * snapStepMm;
          targetW = (snappedWMm / paperW) * 100;
          targetH = (snappedHMm / paperH) * 100;
        } else {
          targetW = Math.round(targetW * 2) / 2;
          targetH = Math.round(targetH * 2) / 2;
        }
        targetW = Math.max(4, Math.min(100 - initX, Number(targetW.toFixed(2))));
        targetH = Math.max(2, Math.min(100 - initY, Number(targetH.toFixed(2))));
        updateNode(targetId, { width_pct: targetW, height_pct: targetH });
      }
    };

    const handlePointerUp = () => {
      dragStateRef.current = null;
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
  }, [layout, paperSize, snapGrid, updateNode]);

  return {
    canvasRef,
    paperSize,
    setPaperSize,
    layout,
    setLayout: updateLayout,
    activePageLayout,
    selectedNodeId,
    setSelectedNodeId,
    snapGrid,
    setSnapGrid,
    isSnapEnabled,
    setIsSnapEnabled,
    showGuideImage,
    setShowGuideImage,
    updateNode,
    updatePageSetting,
    setRefractionMode,
    setVitalsDirection,
    setAllNodesBackground,
    resetToDefault,
    handlePointerDown,
  };
}

export default useFreeformCanvasStudio;
