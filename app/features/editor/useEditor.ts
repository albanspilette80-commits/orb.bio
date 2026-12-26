import React, { useState } from 'react';
import { harmonizeOrbits } from '../../lib/orbits';
import {
  FREE_LINK_LIMIT,
  FREE_PLANET_LIMIT,
  addLink,
  addPlanet,
  addTourDate,
  removeLink,
  removeTourDate,
  updateLink,
  updateTourDate,
} from '../../lib/planetEditing';
import { MAX_PLANET_LINKS, getPlanetLinks } from '../../lib/planets';
import type { OrbitShape, Planet, PlanetTheme, TourDate } from '../../lib/types';
import type { PageDataState } from '../page/usePageData';
import type { ProState } from '../pro/usePro';
import type { PanelsState } from '../shell/usePanels';
import type { ShowToast } from '../shell/useToast';

interface EditorParams {
  triggerToast: ShowToast;
  panels: PanelsState;
  page: PageDataState;
  pro: ProState;
}

export function useEditor({ triggerToast, panels, page, pro }: EditorParams) {
  const { selectedPlanetId, setSelectedPlanetId } = panels;
  const { planets, setPlanets } = page;
  const { hasProAccess, openProUpgrade } = pro;

  const [importBioUrl, setImportBioUrl] = useState('');
  const [importBioLoading, setImportBioLoading] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newTheme, setNewTheme] = useState<PlanetTheme>('amber');
  const [newOrbitChoice, setNewOrbitChoice] = useState<'auto' | OrbitShape>('auto');
  const [expandedPlanetId, setExpandedPlanetId] = useState<string | null>(() => planets[0]?.id ?? null);
  const [expandedLinksId, setExpandedLinksId] = useState<string | null>(null);
  const [expandedDatesId, setExpandedDatesId] = useState<string | null>(null);
  const [isAvatarListOpen, setIsAvatarListOpen] = useState(false);
  const [isAudioListOpen, setIsAudioListOpen] = useState(false);

  const handleAddPlanet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasProAccess && planets.length >= FREE_PLANET_LIMIT) {
      openProUpgrade('La version gratuite est limitée à 4 planètes. Passe à ORB PRO pour des planètes illimitées.');
      return;
    }
    const { planets: nextPlanets, label } = addPlanet(planets, newLabel, newTheme, newOrbitChoice);
    setPlanets(nextPlanets);
    const created = nextPlanets[nextPlanets.length - 1];
    if (created) setExpandedPlanetId(created.id);
    setNewLabel('');
    triggerToast(`Planète "${label}" mise en orbite !`);
  };

  const handleDeletePlanet = (planetId: string, planetLabel: string) => {
    setPlanets((prev) => harmonizeOrbits(prev.filter((item) => item.id !== planetId)));
    if (selectedPlanetId === planetId) {
      setSelectedPlanetId(null);
    }
    if (expandedPlanetId === planetId) {
      setExpandedPlanetId(null);
    }
    if (expandedLinksId === planetId) {
      setExpandedLinksId(null);
    }
    if (expandedDatesId === planetId) {
      setExpandedDatesId(null);
    }
    triggerToast(`Planète "${planetLabel}" supprimée`);
  };

  const editPlanet = (planetId: string, edit: (planet: Planet) => Planet) =>
    setPlanets((prev) => prev.map((planet) => (planet.id === planetId ? edit(planet) : planet)));

  const handleUpdatePlanetLink = (planetId: string, linkId: string, field: 'label' | 'url', value: string) =>
    editPlanet(planetId, (planet) => updateLink(planet, linkId, field, value));

  const handleAddPlanetLink = (planetId: string) => {
    const target = planets.find((p) => p.id === planetId);
    if (!hasProAccess && target && getPlanetLinks(target).length >= FREE_LINK_LIMIT) {
      openProUpgrade('La version gratuite est limitée à 3 liens par planète. Passe à ORB PRO pour aller jusqu’à 6 liens.');
      return;
    }
    editPlanet(planetId, (planet) => addLink(planet, hasProAccess ? MAX_PLANET_LINKS : FREE_LINK_LIMIT));
  };

  const handleRemovePlanetLink = (planetId: string, linkId: string) =>
    editPlanet(planetId, (planet) => removeLink(planet, linkId));

  const handleAddTourDate = (planetId: string) => editPlanet(planetId, addTourDate);

  const handleUpdateTourDate = (planetId: string, dateId: string, patch: Partial<TourDate>) =>
    editPlanet(planetId, (planet) => updateTourDate(planet, dateId, patch));

  const handleRemoveTourDate = (planetId: string, dateId: string) =>
    editPlanet(planetId, (planet) => removeTourDate(planet, dateId));

  return {
    importBioUrl,
    setImportBioUrl,
    importBioLoading,
    setImportBioLoading,
    newLabel,
    setNewLabel,
    newTheme,
    setNewTheme,
    newOrbitChoice,
    setNewOrbitChoice,
    expandedPlanetId,
    setExpandedPlanetId,
    expandedLinksId,
    setExpandedLinksId,
    expandedDatesId,
    setExpandedDatesId,
    isAvatarListOpen,
    setIsAvatarListOpen,
    isAudioListOpen,
    setIsAudioListOpen,
    handleAddPlanet,
    handleDeletePlanet,
    handleUpdatePlanetLink,
    handleAddPlanetLink,
    handleRemovePlanetLink,
    handleAddTourDate,
    handleUpdateTourDate,
    handleRemoveTourDate,
  };
}

export type EditorState = ReturnType<typeof useEditor>;
