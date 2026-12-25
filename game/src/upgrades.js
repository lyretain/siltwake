// Glass-seed dockyard upgrades for the Kestrel and the surveyor kit.

export const UPGRADES = [
  { id: 'sail', name: 'Trimmed Reed-Sail', cost: 3, blurb: 'Holds a cleaner wind and raises cruise speed.' },
  { id: 'boost', name: 'Silt-Boost Condenser', cost: 4, blurb: 'Stores a longer glowing boost from rings and squalls.' },
  { id: 'compass', name: 'Resonance Compass', cost: 3, blurb: 'Marks hidden pylons and sunken relics on the chart.' },
];

export function createUpgrades() {
  const owned = { sail: false, boost: false, compass: false };

  function buy(id, seeds) {
    const item = UPGRADES.find((u) => u.id === id);
    if (!item || owned[id] || seeds < item.cost) return { ok: false, seeds };
    owned[id] = true;
    return { ok: true, seeds: seeds - item.cost, item };
  }

  function cruiseBonus() {
    return owned.sail ? 6 : 0;
  }

  function boostCap() {
    return owned.boost ? 1.45 : 1;
  }

  return { owned, buy, cruiseBonus, boostCap };
}
