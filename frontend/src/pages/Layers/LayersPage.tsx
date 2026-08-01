import { useMemo } from "react";
import { PageContainer } from "@/layout/PageContainer";
import { LayerPanel } from "@/twin/components/LayerPanel";
import { useGisLayers } from "@/twin/hooks/useGisLayers";
import { useTwinStore } from "@/store";

export function LayersPage() {
  const layersQuery = useGisLayers();
  const layers = useMemo(() => layersQuery.data ?? [], [layersQuery.data]);
  const defaultActiveIds = useMemo(() => layers.filter((l) => l.enabledByDefault).map((l) => l.id), [layers]);

  const activeLayerIds = useTwinStore((s) => s.activeLayerIds);
  const toggleLayer = useTwinStore((s) => s.toggleLayer);
  const effectiveActiveLayers = useMemo(
    () => activeLayerIds ?? new Set(defaultActiveIds),
    [activeLayerIds, defaultActiveIds],
  );

  return (
    <PageContainer
      eyebrow="Geospatial Data"
      title="Layers"
      description="Toggle the digital twin's live data layers. The 3D city behind this panel updates instantly — orbit and zoom it directly, or select a marker for details."
    >
      <LayerPanel
        layers={layers}
        activeLayerIds={effectiveActiveLayers}
        onToggle={(id) => toggleLayer(id, defaultActiveIds)}
      />
    </PageContainer>
  );
}
