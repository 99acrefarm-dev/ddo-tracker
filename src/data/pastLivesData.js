/**
 * Across-life reference data for DDO Past Lives, Completionist, and Mysterious Remnant Tomes.
 */

export const HEROIC_PAST_LIVES = [
  { name: 'Alchemist', bonus: '+1 Transmutation DC & +20 Spell Points / stack' },
  { name: 'Artificer', bonus: '+1 Int & UMD, +10% Rune Arm dmg / stack' },
  { name: 'Barbarian', bonus: '+10 Hit Points / stack' },
  { name: 'Bard', bonus: '+2 Saves vs Enchantment & Illusions, +1 Bard Song / stack' },
  { name: 'Cleric', bonus: '+1 Conjuration DC, +1 Turn Undead / stack' },
  { name: 'Druid', bonus: '+2 to abilities of summoned creatures, hirelings & pets / stack' },
  { name: 'Favored Soul', bonus: '+1 Spell Penetration, +20 Spell Points / stack' },
  { name: 'Fighter', bonus: '+1 Attack, +1 Tactics DCs / stack' },
  { name: 'Monk', bonus: '+1 Damage / stack' },
  { name: 'Paladin', bonus: '+10% Healing Amplification / stack' },
  { name: 'Ranger', bonus: '+2 Ranged Damage, +2 Elemental Resistance / stack' },
  { name: 'Rogue', bonus: '+2 Saves vs Traps, +1 Sneak Attack Damage / stack' },
  { name: 'Sorcerer', bonus: '+1 Evocation DC, +20 Spell Points / stack' },
  { name: 'Warlock', bonus: '+3 Magical Resistance Rating / stack' },
  { name: 'Wizard', bonus: '+2 Spell Penetration, +2 Wand/Scroll DC / stack' },
];

export const RACIAL_PAST_LIVES = [
  { name: 'Dragonborn', bonus: '+1 Spellcraft, +1 CHA, +1 Racial AP' },
  { name: 'Drow', bonus: '+1 Search, +1 INT, +1 Racial AP' },
  { name: 'Dwarf', bonus: '+1 Balance, +1 CON, +1 Racial AP' },
  { name: 'Elf', bonus: '+1 Spot, +1 DEX, +1 Racial AP' },
  { name: 'Gnome', bonus: '+1 UMD, +1 INT, +1 Racial AP' },
  { name: 'Halfling', bonus: '+1 Hide, +1 DEX, +1 Racial AP' },
  { name: 'Half-Elf', bonus: '+1 Diplomacy, +1 CHA, +1 Racial AP' },
  { name: 'Half-Orc', bonus: '+1 Intimidate, +1 STR, +1 Racial AP' },
  { name: 'Human', bonus: '+1 Heal, +1 WIS, +1 Racial AP' },
  { name: 'Shifter', bonus: '+1 Listen, +1 DEX, +1 Racial AP' },
  { name: 'Tabaxi', bonus: '+1 Jump, +1 DEX, +1 Racial AP' },
  { name: 'Tiefling', bonus: '+1 Spellcraft, +1 CHA, +1 Racial AP' },
  { name: 'Warforged', bonus: '+1 Repair, +1 CON, +1 Racial AP' },
  { name: 'Wood Elf', bonus: '+1 Listen, +1 DEX, +1 Racial AP' },
];

export const ICONIC_PAST_LIVES = [
  { name: 'Aasimar Scourge', bonus: '+2% Strikethrough, +2 Reflex Save / stack' },
  { name: 'Bladeforged', bonus: '+15% Fortification / stack' },
  { name: 'Deep Gnome', bonus: '+3 Magical Resistance Rating / stack' },
  { name: 'Morninglord', bonus: '+3 Positive & Light Spell Power / stack' },
  { name: 'Purple Dragon Knight', bonus: '+3 Physical Resistance Rating / stack' },
  { name: 'Razorclaw Shifter', bonus: '+2% Doublestrike & +2% Offhand / stack' },
  { name: 'Shadar-kai', bonus: '+1% Dodge / stack' },
  { name: 'Tabaxi Trailblazer', bonus: '+2 Jump, +1% Movement Speed / stack' },
  { name: 'Tiefling Scoundrel', bonus: '+1% Movement Speed, +1 Fire Resist / stack' },
  { name: 'Eladrin Chaosmancer', bonus: '+3% Elemental Absorption / stack' },
];

export const EPIC_PAST_LIVES = [
  // Arcane
  { name: 'Arcane Alacrity', sphere: 'Arcane', bonus: '+3% Spell Cooldown Reduction / stack (Passive: +1 MRR / stack)' },
  { name: 'Energy Criticals', sphere: 'Arcane', bonus: '+3% Spell Critical Chance / stack (Passive: +1 MRR / stack)' },
  { name: 'Enchant Weapon', sphere: 'Arcane', bonus: '+1 Enhancement Bonus to equipped weapon / stack (Passive: +1 MRR / stack)' },
  { name: 'Eclipse Power', sphere: 'Arcane', bonus: '+30% Universal Spell Power (active) (Passive: +1 MRR / stack)' },
  // Divine
  { name: 'Brace', sphere: 'Divine', bonus: '+1 to all Saving Throws / stack (Passive: +3 PRR / stack)' },
  { name: 'Block Energy', sphere: 'Divine', bonus: '+10% Elemental Absorption while blocking / stack (Passive: +3 PRR / stack)' },
  { name: 'Power Over Life and Death', sphere: 'Divine', bonus: '+10 Positive & Negative Spell Power / stack (Passive: +3 PRR / stack)' },
  { name: 'Blessed Blades', sphere: 'Divine', bonus: 'Weapon bypasses aligned DR (Passive: +3 PRR / stack)' },
  // Martial
  { name: 'Doublestrike', sphere: 'Martial', bonus: '+3% Doublestrike / stack (Passive: +2 AC / stack)' },
  { name: 'Skill Mastery', sphere: 'Martial', bonus: '+1 to all Skills / stack (Passive: +2 AC / stack)' },
  { name: 'Fortification', sphere: 'Martial', bonus: '+10% Fortification / stack (Passive: +2 AC / stack)' },
  { name: 'Shadows', sphere: 'Martial', bonus: 'Sneak Attack & Dodge stance (Passive: +2 AC / stack)' },
  // Primal
  { name: 'Colors of the Queen', sphere: 'Primal', bonus: 'Random elemental/utility procs on hit (Passive: +3 HP / stack)' },
  { name: 'Doubleshot', sphere: 'Primal', bonus: '+3% Doubleshot / stack (Passive: +3 HP / stack)' },
  { name: 'Fast Healing', sphere: 'Primal', bonus: 'Periodic healing ticks (Passive: +3 HP / stack)' },
  { name: 'Ancient Blessings', sphere: 'Primal', bonus: '+10 Healing Amplification (active) (Passive: +3 HP / stack)' },
];

export const REMNANT_TOMES = [
  { key: 'prr', name: 'Physical Resistance Rating (PRR)', max: 6, unit: 'PRR', desc: 'Mysterious Remnant Tome of PRR (+2 to +6)' },
  { key: 'mrr', name: 'Magical Resistance Rating (MRR)', max: 6, unit: 'MRR', desc: 'Mysterious Remnant Tome of MRR (+2 to +6)' },
  { key: 'pos_sp', name: 'Positive Spell Power', max: 20, unit: 'SP', desc: 'Mysterious Remnant Tome of Positive Spell Power' },
  { key: 'hamp', name: 'Healing Amplification', max: 20, unit: 'Hamp', desc: 'Mysterious Remnant Tome of Healing Amp' },
  { key: 'melee_pwr', name: 'Melee Power', max: 10, unit: 'MP', desc: 'Mysterious Remnant Tome of Melee Power' },
  { key: 'ranged_pwr', name: 'Ranged Power', max: 10, unit: 'RP', desc: 'Mysterious Remnant Tome of Ranged Power' },
  { key: 'fort', name: 'Fortification', max: 25, unit: '%', desc: 'Mysterious Remnant Tome of Fortification' },
  { key: 'rep_amp', name: 'Repair Amplification', max: 20, unit: 'Ramp', desc: 'Mysterious Remnant Tome of Repair Amp' },
];
