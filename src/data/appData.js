// Migrated from user's original Gemini Canvas DDO Build & Favor Tracker

export const DIFFICULTY_MULTIPLIERS = {
  "none": 0,
  "casual": 0.5,
  "normal": 1,
  "hard": 2,
  "elite": 3
};

export const FAVOR_MILESTONES = [
  {
    "target": 400,
    "label": "Drow / Favored Soul",
    "reward": "Unlocks Drow Race"
  },
  {
    "target": 1750,
    "label": "+2 Stat Tome",
    "reward": "32-Pt Builds & +2 Tome (Nyxa)"
  },
  {
    "target": 2500,
    "label": "Favored Soul",
    "reward": "Favored Soul Class Unlock"
  },
  {
    "target": 5000,
    "label": "+5 Stat Tome",
    "reward": "+5 Ability Tome of Choice (Nyxa)"
  },
  {
    "target": 7500,
    "label": "+8 Stat Tome",
    "reward": "+8 Ability Tome of Choice (Nyxa)"
  }
];

export const DDO_CLASSES = [
  "Alchemist",
  "Artificer",
  "Barbarian",
  "Bard",
  "Cleric",
  "Druid",
  "Favored Soul",
  "Fighter",
  "Monk",
  "Paladin",
  "Ranger",
  "Rogue",
  "Sorcerer",
  "Warlock",
  "Wizard"
];

export const DDO_RACES = [
  "Human",
  "Elf",
  "Dwarf",
  "Halfling",
  "Warforged",
  "Drow",
  "Half-Elf",
  "Half-Orc",
  "Gnome",
  "Dragonborn",
  "Aasimar",
  "Tiefling",
  "Shifter",
  "Tabaxi",
  "Eladrin",
  "Dhampir",
  "Duergar"
];

export const DDO_ICONICS = [
  "Bladeforged",
  "Morninglord",
  "Purple Dragon Knight",
  "Shadar-kai",
  "Deep Gnome",
  "Scourge Aasimar",
  "Tiefling Scoundrel",
  "Razorclaw Shifter",
  "Tabaxi Trailblazer",
  "Eladrin Chaosmancer",
  "Dhampir Dark Bargainer",
  "Duergar Mindcleaver"
];

export const DARK_GIFTS = [
  "None",
  "Echoing Soul (Spell / Mental)",
  "Gathering Whispers (Stealth / Utility)",
  "Second Skin (Physical / Defense)",
  "Symbiotic Being (Melee / Sustain)",
  "Touch of Death (Negative / Necro)",
  "Watchers (Crit / Precision)"
];

export const EQUIPMENT_SLOTS = [
  "Main Hand",
  "Off Hand",
  "Armor",
  "Helm",
  "Goggles",
  "Necklace",
  "Trinket",
  "Cloak",
  "Belt",
  "Ring 1",
  "Ring 2",
  "Gloves",
  "Boots",
  "Bracers"
];

export const INITIAL_GEAR_SETS = [
  {
    "id": "ml-1-3",
    "label": "ML 1\u20133",
    "title": "Twink Starter (Borderlands / Saltmarsh / Sun-Moon)",
    "minLevel": 1,
    "maxLevel": 4,
    "setNotes": "ML 1 Sun/Moon Augments + Borderlands Ingot Weapons + Saltmarsh 5-pc optional.",
    "slots": {
      "Main Hand": {
        "item": "Borderlands Ethereal / Ingot Weapon",
        "set": "Borderlands",
        "notes": "Ghost Touch / +2",
        "status": "cache"
      },
      "Off Hand": {
        "item": "Borderlands Buckler / Orb",
        "set": "Borderlands",
        "notes": "Spell Lore / Shield",
        "status": "cache"
      },
      "Armor": {
        "item": "Saltmarsh Explorer Armor",
        "set": "Saltmarsh",
        "notes": "Fortification / PRR",
        "status": "cache"
      },
      "Helm": {
        "item": "Crown of Butterflies / Borderlands Helm",
        "set": "Twink",
        "notes": "ML 1 Sun Augment Slot",
        "status": "cache"
      },
      "Boots": {
        "item": "Anger\u2019s Step / Expeditious Boots",
        "set": "Korthos",
        "notes": "Expeditious Retreat Clicky",
        "status": "equipped"
      },
      "Cloak": {
        "item": "Cloak of Feather Fall / Bottle of Mist",
        "set": "Twink",
        "notes": "Feather Fall",
        "status": "equipped"
      },
      "Trinket": {
        "item": "Voice of the Master (at ML 5) / Pale Lavender",
        "set": "XP",
        "notes": "Swap at end of quest",
        "status": "cache"
      }
    }
  },
  {
    "id": "ml-5",
    "label": "ML 5",
    "title": "Feywild 7-Piece Season Set",
    "minLevel": 5,
    "maxLevel": 7,
    "setNotes": "Seasons of the Feywild (Winter/Autumn/Spring/Summer) carries comfortably through Level 9.",
    "slots": {
      "Main Hand": {
        "item": "Feytwisted / Ferrocrystal Weapon",
        "set": "Feywild",
        "notes": "Bypass DR",
        "status": "cache"
      },
      "Armor": {
        "item": "Feywild Robe / Light / Medium Armor",
        "set": "Feywild",
        "notes": "Fort / PRR",
        "status": "cache"
      },
      "Helm": {
        "item": "Crown of Snow",
        "set": "Winter",
        "notes": "Parrying / Spell Focus",
        "status": "cache"
      },
      "Boots": {
        "item": "Deepsnow Boots",
        "set": "Winter",
        "notes": "CON +4 / Insightful CON +2",
        "status": "cache"
      },
      "Cloak": {
        "item": "Cloak of Winter",
        "set": "Winter",
        "notes": "Cold Absorb / Lifesealed",
        "status": "cache"
      },
      "Belt": {
        "item": "Direbear Belt",
        "set": "Winter",
        "notes": "PRR / Natural Armor",
        "status": "cache"
      },
      "Trinket": {
        "item": "Voice of the Master",
        "set": "Delera's",
        "notes": "+5% Quest XP",
        "status": "cache"
      }
    }
  },
  {
    "id": "ml-8",
    "label": "ML 7\u20138",
    "title": "Chill of Ravenloft (Lamordia) + Isle of Dread",
    "minLevel": 7,
    "maxLevel": 9,
    "setNotes": "Viktranium Experiment Crafting (Melancholic/Dolorous/Miserable/Woeful) + Sun/Moon Augments.",
    "slots": {
      "Main Hand": {
        "item": "Calamitous Weapon (Lamordia)",
        "set": "Viktranium",
        "notes": "Custom Bleak Parts Slots",
        "status": "farm"
      },
      "Armor": {
        "item": "Lamordia Named Armor",
        "set": "Chill of Ravenloft",
        "notes": "Sun Augment Slot",
        "status": "farm"
      },
      "Gloves": {
        "item": "Lamordia Experiment Gloves",
        "set": "Chill of Ravenloft",
        "notes": "Moon Augment Slot",
        "status": "farm"
      },
      "Bracers": {
        "item": "Isle of Dread Bracers",
        "set": "Dread",
        "notes": "Custom Dino/Stat",
        "status": "cache"
      },
      "Ring 1": {
        "item": "Ring of the Stormreaver / Lamordia Ring",
        "set": "Flex",
        "notes": "Main Stat +5",
        "status": "cache"
      }
    }
  },
  {
    "id": "ml-10",
    "label": "ML 10",
    "title": "Mists of Ravenloft (Barovia)",
    "minLevel": 10,
    "maxLevel": 12,
    "setNotes": "Adherent of the Mists (5-pc) + Beacon of Magic or Knight of the Shadows (3-pc).",
    "slots": {
      "Main Hand": {
        "item": "Barovian Weapon (Free from Into the Mists)",
        "set": "Ravenloft",
        "notes": "Undead Bane + Silver",
        "status": "cache"
      },
      "Armor": {
        "item": "Coat of the Traveler / Barovian Nobles",
        "set": "Ravenloft",
        "notes": "Core Set Piece",
        "status": "cache"
      },
      "Gloves": {
        "item": "Blurfingered Gloves / Burnscar Sash",
        "set": "Adherent",
        "notes": "Lesser Displacement / Spell Power",
        "status": "cache"
      },
      "Cloak": {
        "item": "Mantle of Fury / Cloak of Mists",
        "set": "Adherent",
        "notes": "CON +6 / Dodge",
        "status": "cache"
      },
      "Boots": {
        "item": "Flightfoot Greaves",
        "set": "Adherent",
        "notes": "Freedom of Movement + Speed",
        "status": "cache"
      },
      "Belt": {
        "item": "Silverthread Belt / Thrummingspark Cord",
        "set": "Adherent",
        "notes": "Enhanced Spell Power",
        "status": "cache"
      }
    }
  },
  {
    "id": "ml-13",
    "label": "ML 13",
    "title": "Magic of Myth Drannor (Sun & Moon)",
    "minLevel": 13,
    "maxLevel": 14,
    "setNotes": "Fallen/Golden Age weapons + Sun Slots (Artifact) & Moon Slots (Profane) \u2014 bridges right into Sharn.",
    "slots": {
      "Main Hand": {
        "item": "Golden Age / Fallen Age Weapon",
        "set": "Myth Drannor",
        "notes": "High Base Dice",
        "status": "farm"
      },
      "Armor": {
        "item": "Myth Drannor Named Armor",
        "set": "Myth Drannor",
        "notes": "Sun Slot (Artifact Bonus)",
        "status": "farm"
      },
      "Goggles": {
        "item": "Myth Drannor Goggles",
        "set": "Myth Drannor",
        "notes": "Sun Slot",
        "status": "farm"
      },
      "Necklace": {
        "item": "Myth Drannor Necklace",
        "set": "Myth Drannor",
        "notes": "Moon Slot (Profane Bonus)",
        "status": "farm"
      },
      "Belt": {
        "item": "Myth Drannor Belt",
        "set": "Myth Drannor",
        "notes": "Moon Slot",
        "status": "farm"
      }
    }
  },
  {
    "id": "ml-15",
    "label": "ML 15",
    "title": "Masterminds of Sharn (Carries to 20!)",
    "minLevel": 15,
    "maxLevel": 19,
    "setNotes": "Part of the Family (Melee), Esoteric Initiate (Caster), or Wallwatch (Ranged) 3-piece core.",
    "slots": {
      "Armor": {
        "item": "Sharn 3-Piece Core Armor",
        "set": "Sharn Set",
        "notes": "Part of Family / Esoteric / Wallwatch",
        "status": "cache"
      },
      "Gloves": {
        "item": "Hammerfist / Aetherband / Wildwood",
        "set": "Sharn Set",
        "notes": "Set Piece #2",
        "status": "cache"
      },
      "Necklace": {
        "item": "Family Recruit Sigil / Sigil of Regalport",
        "set": "Sharn Set",
        "notes": "Set Piece #3",
        "status": "cache"
      },
      "Goggles": {
        "item": "Collective Sight",
        "set": "Sharn Flex",
        "notes": "Almost-There Crafted Stat + Insightful",
        "status": "cache"
      },
      "Ring 1": {
        "item": "Celestial Sapphire / Ruby / Topaz Ring",
        "set": "Sharn Flex",
        "notes": "Stat + Improved Deception / Dodge",
        "status": "cache"
      }
    }
  },
  {
    "id": "ml-20",
    "label": "ML 20\u201321",
    "title": "Epic Starter (Sentient Weapon + Borderlands)",
    "minLevel": 20,
    "maxLevel": 28,
    "setNotes": "Equip your first Sentient Weapon at ML 20! Epic Borderlands fills missing stats cheaply.",
    "slots": {
      "Main Hand": {
        "item": "Epic Borderlands / Eveningstar Sentient Weapon",
        "set": "Sentient",
        "notes": "Slotted Filigree Set",
        "status": "cache"
      },
      "Armor": {
        "item": "Keep Sharn 3-Pc OR Epic Borderlands",
        "set": "Epic Bridge",
        "notes": "Sharn 3-pc often holds to 29",
        "status": "cache"
      },
      "Trinket": {
        "item": "Epic Voice of the Master",
        "set": "XP",
        "notes": "+5% Epic XP + Augment",
        "status": "cache"
      },
      "Boots": {
        "item": "Epic Boots of Speed / Wind",
        "set": "Borderlands",
        "notes": "Speed +30%",
        "status": "cache"
      }
    }
  },
  {
    "id": "ml-29-33",
    "label": "ML 29\u201333",
    "title": "Legendary Cap (Myth Drannor + Lamordia + Vecna)",
    "minLevel": 29,
    "maxLevel": 36,
    "setNotes": "Mix ML 33 Myth Drannor / Chill of Ravenloft Sun & Moon slots with Viktranium crafting & Minor Artifact.",
    "slots": {
      "Main Hand": {
        "item": "Legendary Calamitous / Golden Age / Dino Bone",
        "set": "Endgame",
        "notes": "Full Sentient Filigrees",
        "status": "farm"
      },
      "Armor": {
        "item": "Legendary Myth Drannor / Lamordia Armor",
        "set": "Sun Slot",
        "notes": "Legendary Sun Augment",
        "status": "farm"
      },
      "Helm": {
        "item": "Legendary Myth Drannor Helm",
        "set": "Sun Slot",
        "notes": "Artifact Bonus",
        "status": "farm"
      },
      "Gloves": {
        "item": "Legendary Viktranium Gloves",
        "set": "Moon Slot",
        "notes": "Custom Bleak Parts + Moon",
        "status": "farm"
      },
      "Trinket": {
        "item": "Minor Artifact (Myth Drannor / Lamordia)",
        "set": "Artifact",
        "notes": "3-4 Filigree Slots",
        "status": "farm"
      }
    }
  }
];

export const PRESET_BUILDS = [
  {
    "id": "fvs-silver-flame-hw",
    "buildName": "Silver Flame Ranged Favored Soul (Pure 20 Horizon Walker)",
    "playstyle": "Ranged Longbow \u2022 Pure 20 Horizon Walker / Warsoul",
    "race": "Human",
    "classSplit": "20 Favored Soul",
    "lifeType": "Heroic",
    "alignment": "Lawful Good",
    "darkGift": "None",
    "stats": {
      "STR": 10,
      "DEX": 18,
      "CON": 14,
      "INT": 10,
      "WIS": 14,
      "CHA": 8
    },
    "skills": "Max Concentration, Heal, Jump (leftovers into Spot / Spellcraft / UMD)",
    "enhancements": "Horizon Walker (38\u201341 AP: Mark Target, No Step Missed, Corner the Quarry, T5 Banish the Flawed, Misty Step, Apex Predator, Scattershot) | Warsoul (33\u201335 AP: Divine Will, Smite Foe, Ameliorating Strike, Holy Striker) | Beacon of Hope (6\u20138 AP: Close Wounds SLA, Divine Durability)",
    "destinies": "Primary: Shiradi Champion (Stay Good/Frost, Hunt\u2019s End, Pin) | Secondary: Shadowdancer (Evasion/Sneak/Meld) | Tertiary: Divine Crusader (Law of the Divine)",
    "notes": "32-pt base (push WIS to 16 on 34/36-pt builds; all level-ups into DEX). Dual-trance synergy: No Step Missed (1/2 DEX) + Divine Will (1/2 WIS) stack concurrently. Key Gear: ML 5 7-pc Eminence of Summer + Crown of Butterflies + Ferrocrystal Longbow -> ML 10 3-pc Silent Avenger + Barovian Longbow -> ML 15 3-pc Wallwatch + Collective Sight (+DEX) + Celestial Ruby Ring. Stock House Deneith Sturdy Arrows (75 favor) or Wand of Flame Arrow. Core Spells: Nightshield, Divine Favor, Soundburst, FoM, Death Ward, Divine Power, Heal, Blade Barrier, Death Pact, Implosion, Mass Heal.",
    "levelPlan": [
      {
        "lvl": 1,
        "classTaken": "Favored Soul 1",
        "feat": "Point Blank Shot \u2022 Human Bonus: Rapid Shot \u2022 Deity: Follower of Silver Flame",
        "skillOrNote": "Silver Flame grants Longbow proficiency & Favored Weapon. Start Warsoul (Divine Will) + Horizon Walker (Mark Target).",
        "done": false
      },
      {
        "lvl": 2,
        "classTaken": "Favored Soul 2",
        "feat": "Class Feature: Grace of Battle",
        "skillOrNote": "DEX to Attack & Damage with Longbows! Grab No Step Missed in Horizon Walker for dual-trance.",
        "done": false
      },
      {
        "lvl": 3,
        "classTaken": "Favored Soul 3",
        "feat": "Precise Shot",
        "skillOrNote": "Bypasses friendly fire; prereq for IPS. Dual-trance: Divine Will (1/2 WIS) + No Step Missed (1/2 DEX).",
        "done": false
      },
      {
        "lvl": 4,
        "classTaken": "Favored Soul 4",
        "feat": "+1 Ability Score (Dexterity: 19)",
        "skillOrNote": "First DEX level-up toward Improved Precise Shot & Combat Archery.",
        "done": false
      },
      {
        "lvl": 5,
        "classTaken": "Favored Soul 5",
        "feat": "Energy Resistance: Resist Fire (+10)",
        "skillOrNote": "Equip ML 5 7-pc Eminence of Summer + Crown of Butterflies + Ferrocrystal Longbow.",
        "done": false
      },
      {
        "lvl": 6,
        "classTaken": "Favored Soul 6",
        "feat": "Precision \u2022 Deity: Child of the Silver Flame (+2 Dmg)",
        "skillOrNote": "+5% to-hit & 25% Fortification bypass. Dip Beacon of Hope (6\u20138 AP) for Close Wounds SLA & HP.",
        "done": false
      },
      {
        "lvl": 7,
        "classTaken": "Favored Soul 7",
        "feat": "Class Feature: Stout of Heart (+10 HP/FvS Lvl)",
        "skillOrNote": "Push Horizon Walker to Corner the Quarry & +1 DEX.",
        "done": false
      },
      {
        "lvl": 8,
        "classTaken": "Favored Soul 8",
        "feat": "+1 Ability Score (Dexterity: 20)",
        "skillOrNote": "Stock House Deneith Sturdy Arrows (75 favor) or Wand of Flame Arrow.",
        "done": false
      },
      {
        "lvl": 9,
        "classTaken": "Favored Soul 9",
        "feat": "Improved Critical: Ranged",
        "skillOrNote": "Doubles Longbow crit threat range to 19\u201320.",
        "done": false
      },
      {
        "lvl": 10,
        "classTaken": "Favored Soul 10",
        "feat": "Energy Resistance: Resist Acid (+10)",
        "skillOrNote": "Equip ML 10 3-pc Silent Avenger + free Barovian Longbow (Into the Mists).",
        "done": false
      },
      {
        "lvl": 11,
        "classTaken": "Favored Soul 11",
        "feat": "Level 6 Spells: Heal & Blade Barrier",
        "skillOrNote": "Drop Blade Barrier in hallways while backpedaling & firing arrows.",
        "done": false
      },
      {
        "lvl": 12,
        "classTaken": "Favored Soul 12",
        "feat": "Improved Precise Shot \u2022 Deity: Beloved of Silver Flame \u2022 +1 DEX (21)",
        "skillOrNote": "Take Horizon Walker Tier 5 NOW: Banish the Flawed, Misty Step, Apex Predator, & Scattershot!",
        "done": false
      },
      {
        "lvl": 15,
        "classTaken": "Favored Soul 15",
        "feat": "Manyshot \u2022 Energy Resistance: Resist Lightning (+10)",
        "skillOrNote": "Equip ML 15 Sharn 3-pc Wallwatch + Collective Sight (+DEX) + Celestial Ruby Ring. Push Warsoul (Ameliorating Strike, Holy Striker).",
        "done": false
      },
      {
        "lvl": 16,
        "classTaken": "Favored Soul 16",
        "feat": "+1 Ability Score (Dexterity: 22)",
        "skillOrNote": "Continuous primary bow scaling.",
        "done": false
      },
      {
        "lvl": 17,
        "classTaken": "Favored Soul 17",
        "feat": "Class Feature: Leap of Faith (Wings!)",
        "skillOrNote": "Combine Wings + Misty Step for rapid traversal and kiting.",
        "done": false
      },
      {
        "lvl": 18,
        "classTaken": "Favored Soul 18",
        "feat": "Quicken Spell",
        "skillOrNote": "Uninterruptible emergency Heals. Grab Level 8 spells (Death Pact, Holy Aura).",
        "done": false
      },
      {
        "lvl": 19,
        "classTaken": "Favored Soul 19",
        "feat": "Level 9 Spells: Implosion & Mass Heal",
        "skillOrNote": "Implosion passively deletes clustered trash while firing Longbow.",
        "done": false
      },
      {
        "lvl": 20,
        "classTaken": "Favored Soul 20",
        "feat": "+1 DEX (23) \u2022 Resist Cold (+10) \u2022 DR 10/Cold Iron or Silver",
        "skillOrNote": "Equip ML 20 Sentient Longbow & claim Epic Destinies.",
        "done": false
      },
      {
        "lvl": 21,
        "classTaken": "Epic 21",
        "feat": "Overwhelming Critical",
        "skillOrNote": "Start Phase 2 Epic Sweep (Borderlands / Red Fens / Sentinels).",
        "done": false
      },
      {
        "lvl": 22,
        "classTaken": "Epic 22",
        "feat": "Holy Strike (Destiny Feat)",
        "skillOrNote": "Grants Ghost Touch + Good DR bypass on all arrows.",
        "done": false
      },
      {
        "lvl": 24,
        "classTaken": "Epic 24",
        "feat": "Combat Archery",
        "skillOrNote": "+1[W] bow damage & +2% Doubleshot (21+ DEX prereq already met).",
        "done": false
      },
      {
        "lvl": 25,
        "classTaken": "Epic 25",
        "feat": "Doubleshot (Destiny Feat)",
        "skillOrNote": "+10% Doubleshot for huge sustained ranged DPS.",
        "done": false
      },
      {
        "lvl": 27,
        "classTaken": "Epic 27",
        "feat": "Blinding Speed (or Watchful Eye)",
        "skillOrNote": "Permanent Haste or auto-spot traps while soloing.",
        "done": false
      },
      {
        "lvl": 28,
        "classTaken": "Epic 28",
        "feat": "Elusive Target (Destiny Feat)",
        "skillOrNote": "5% ignore-hit defensive layer for Reaper soloing.",
        "done": false
      },
      {
        "lvl": 30,
        "classTaken": "Legendary 30",
        "feat": "Epic Damage Reduction + Scion of Arborea",
        "skillOrNote": "Equip ML 29\u201333 Legendary Longbow & Myth Drannor / Lamordia Sun-Moon gear.",
        "done": false
      },
      {
        "lvl": 31,
        "classTaken": "Legendary 31",
        "feat": "Legendary Toughness (or Deific Warding)",
        "skillOrNote": "Push through Myth Drannor & Chill of Ravenloft Legendary.",
        "done": false
      },
      {
        "lvl": 33,
        "classTaken": "Legendary 33",
        "feat": "Crush Weakness",
        "skillOrNote": "Big helpless damage boost paired with Pin / Shiradi CC.",
        "done": false
      },
      {
        "lvl": 34,
        "classTaken": "Legendary 34",
        "feat": "Titan's Blood (+10% Legendary HP)",
        "skillOrNote": "Finish Phase 3 Cap Cleanup to 5,000 Favor & claim +5 Tome from Nyxa!",
        "done": false
      }
    ]
  },
  {
    "id": "rogue-inquisitive-20",
    "buildName": "Pure 20 Rogue (Inquisitive INT Crossbow Trapper)",
    "playstyle": "Completionist: Rogue \u2022 Meta Ranged DPS + Full Traps",
    "race": "Human",
    "classSplit": "20 Rogue",
    "lifeType": "Heroic",
    "alignment": "Chaotic Good",
    "darkGift": "Watchers (Crit / Precision)",
    "stats": {
      "STR": 8,
      "DEX": 14,
      "CON": 14,
      "INT": 18,
      "WIS": 8,
      "CHA": 8
    },
    "skills": "Max Search, Disable Device, Spot, Open Lock, UMD, Bluff, Diplomacy, Spellcraft, Balance",
    "enhancements": "Inquisitive (41 AP: Dual Shooter, Law on Your Side, T5 No Holds Barred, Capstone) | Mechanic (18 AP: Wand/Scroll, Trapmaking, +INT/Crossbow) | Assassin (13 AP: Sneak Attack Dice & Venomed Blades) | Harper Agent (8\u201312 AP: Strategic Combat I/II INT to Hit/Dmg + Know the Angles)",
    "destinies": "Primary: Shiradi Champion (Stay Good/Frost, Hunt\u2019s End, Pin) | Secondary: Shadowdancer (Sneak Dice, Shadow Form, Meld) | Tertiary: Legendary Dreadnought (Action Boosts)",
    "notes": "Meta solo TR Rogue that reuses your exact ranged gear sets (Silent Avenger ML 10 & Wallwatch ML 15)! Massive Sneak Attack + Law imbue dice, full trapping XP bonus (+30%), Evasion, and Harper INT-to-Hit/Damage/Trance. All level-ups into INT.",
    "levelPlan": [
      {
        "lvl": 1,
        "classTaken": "Rogue 1",
        "feat": "Point Blank Shot \u2022 Human Bonus: Rapid Reload",
        "skillOrNote": "Max Search/Disable/Spot/UMD. Unlock Inquisitive Dual Shooter ASAP.",
        "done": false
      },
      {
        "lvl": 2,
        "classTaken": "Rogue 2",
        "feat": "Class Feature: Evasion",
        "skillOrNote": "Put 3 AP into Harper Agent for Strategic Combat I (INT to Hit) & Know the Angles.",
        "done": false
      },
      {
        "lvl": 3,
        "classTaken": "Rogue 3",
        "feat": "Rapid Shot",
        "skillOrNote": "Grab Law on Your Side in Inquisitive for bonus imbue dice.",
        "done": false
      },
      {
        "lvl": 4,
        "classTaken": "Rogue 4",
        "feat": "+1 INT \u2022 Uncanny Dodge",
        "skillOrNote": "Push Harper Agent to 12 AP for Strategic Combat II (INT to Damage).",
        "done": false
      },
      {
        "lvl": 6,
        "classTaken": "Rogue 6",
        "feat": "Precision",
        "skillOrNote": "+25% Fortification bypass (huge for Rogue Sneak Attack vs undead/constructs).",
        "done": false
      },
      {
        "lvl": 9,
        "classTaken": "Rogue 9",
        "feat": "Improved Critical: Ranged",
        "skillOrNote": "Huge crit range spike. Prep ML 10 Silent Avenger + Barovian Light Crossbow.",
        "done": false
      },
      {
        "lvl": 10,
        "classTaken": "Rogue 10",
        "feat": "Rogue Special: Improved Evasion",
        "skillOrNote": "Half damage even on failed Reflex saves.",
        "done": false
      },
      {
        "lvl": 12,
        "classTaken": "Rogue 12",
        "feat": "Precise Shot (or Insightful Reflexes)",
        "skillOrNote": "Take Inquisitive Tier 5: No Holds Barred, Jaded, Diplomatic Impunity.",
        "done": false
      },
      {
        "lvl": 13,
        "classTaken": "Rogue 13",
        "feat": "Rogue Special: Opportunist",
        "skillOrNote": "+10% Fortification bypass & +3% Doublestrike/Doubleshot.",
        "done": false
      },
      {
        "lvl": 15,
        "classTaken": "Rogue 15",
        "feat": "Improved Precise Shot (w/ 19 DEX) or Insightful Reflexes",
        "skillOrNote": "Equip ML 15 Sharn 3-pc Wallwatch set! Use Heal scrolls via maxed UMD.",
        "done": false
      },
      {
        "lvl": 16,
        "classTaken": "Rogue 16",
        "feat": "Rogue Special: Crippling Strike (or Defensive Roll)",
        "skillOrNote": "STR drain on sneak attacks softens champions.",
        "done": false
      },
      {
        "lvl": 18,
        "classTaken": "Rogue 18",
        "feat": "Completionist (or Toughness / Nimble Fingers)",
        "skillOrNote": "Smooth cruise to 20 with full trapping & ranged burst.",
        "done": false
      },
      {
        "lvl": 19,
        "classTaken": "Rogue 19",
        "feat": "Rogue Special: Skill Mastery",
        "skillOrNote": "Extra trap & UMD cushion for Legendary.",
        "done": false
      },
      {
        "lvl": 21,
        "classTaken": "Epic 21",
        "feat": "Overwhelming Critical",
        "skillOrNote": "Equip ML 20 Sentient Light Crossbow & start Epic sweep.",
        "done": false
      },
      {
        "lvl": 22,
        "classTaken": "Epic 22",
        "feat": "Holy Strike (Destiny Feat)",
        "skillOrNote": "Ghost Touch + Good DR bypass.",
        "done": false
      },
      {
        "lvl": 24,
        "classTaken": "Epic 24",
        "feat": "Watchful Eye (or Combat Archery w/ 21 DEX)",
        "skillOrNote": "Auto-spots traps while zerging!",
        "done": false
      },
      {
        "lvl": 25,
        "classTaken": "Epic 25",
        "feat": "Doubleshot (Destiny Feat)",
        "skillOrNote": "+10% Doubleshot.",
        "done": false
      },
      {
        "lvl": 27,
        "classTaken": "Epic 27",
        "feat": "Blinding Speed (or Epic Reflexes)",
        "skillOrNote": "Permanent Haste if not geared.",
        "done": false
      },
      {
        "lvl": 30,
        "classTaken": "Legendary 30",
        "feat": "Epic Damage Reduction + Scion of Ethereal Plane",
        "skillOrNote": "Scion of Ethereal Plane adds massive Sneak Attack scaling!",
        "done": false
      },
      {
        "lvl": 33,
        "classTaken": "Legendary 33",
        "feat": "Crush Weakness",
        "skillOrNote": "Melt pinned / helpless mobs.",
        "done": false
      },
      {
        "lvl": 34,
        "classTaken": "Legendary 34",
        "feat": "Titan's Blood (+10% Legendary HP)",
        "skillOrNote": "Finish 5k Favor & claim Rogue Heroic Past Life!",
        "done": false
      }
    ]
  },
  {
    "id": "sorcerer-fire-tiefling-20",
    "buildName": "Pure 20 Tiefling Fire Sorcerer (Meta AoE Nuker)",
    "playstyle": "Completionist: Sorcerer \u2022 #1 Speed-Leveling Blaster",
    "race": "Tiefling",
    "classSplit": "20 Sorcerer",
    "lifeType": "Heroic",
    "alignment": "Chaotic Good",
    "darkGift": "Echoing Soul (Spell / Mental)",
    "stats": {
      "STR": 8,
      "DEX": 10,
      "CON": 16,
      "INT": 12,
      "WIS": 8,
      "CHA": 20
    },
    "skills": "Max Spellcraft, Concentration, UMD, Jump, Intimidate/Balance",
    "enhancements": "Fire Savant (41 AP: Scorching Ray/Fireball SLAs, T5 Awaken Elemental Weakness, Capstone) | Tiefling Racial (16\u201318 AP: Improved Scorch strips Fire Immunity!) | Air Savant or Feydark Illusionist (21\u201323 AP: Electric Loop/Chain Lightning backup & Greater Color Spray)",
    "destinies": "Primary: Draconic Incarnation (Red Dragon Breath, Ruin Intensified, Energy Vortex) | Secondary: Primal Avatar (Ever Green / Carrion Swarm) | Tertiary: Magus of the Eclipse",
    "notes": "Undisputed fastest Heroic TR blaster in DDO. Tiefling Improved Scorch strips Fire Immunity off devils, golems, and undead so Fireball, Delayed Blast Fireball, and Meteor Swarm delete entire rooms on Reaper. All level-ups into CHA. Key Gear: ML 5 Feywild Autumn -> ML 10 Burnscar Sash + Beacon of Magic -> ML 15 Esoteric Initiate 3-pc.",
    "levelPlan": [
      {
        "lvl": 1,
        "classTaken": "Sorcerer 1",
        "feat": "Maximize Spell",
        "skillOrNote": "Turn Maximize ON for Burning Hands SLA (costs 0 extra SP on SLAs!).",
        "done": false
      },
      {
        "lvl": 3,
        "classTaken": "Sorcerer 3",
        "feat": "Empower Spell",
        "skillOrNote": "Stack Maximize + Empower on SLAs for instant room wipes.",
        "done": false
      },
      {
        "lvl": 6,
        "classTaken": "Sorcerer 6",
        "feat": "Quicken Spell",
        "skillOrNote": "Take Fireball at Lvl 6! Grab Tiefling Improved Scorch for fire-immune mobs.",
        "done": false
      },
      {
        "lvl": 9,
        "classTaken": "Sorcerer 9",
        "feat": "Spell Focus: Evocation",
        "skillOrNote": "Raises Fireball, Wall of Fire, & Chain Lightning DCs.",
        "done": false
      },
      {
        "lvl": 12,
        "classTaken": "Sorcerer 12",
        "feat": "Heighten Spell",
        "skillOrNote": "Take Fire Savant Tier 5 (Awaken Elemental Weakness) + Chain Lightning/Otiluke\u2019s.",
        "done": false
      },
      {
        "lvl": 15,
        "classTaken": "Sorcerer 15",
        "feat": "Greater Spell Focus: Evocation",
        "skillOrNote": "Equip ML 15 Sharn Esoteric Initiate 3-pc set. Delayed Blast Fireball online.",
        "done": false
      },
      {
        "lvl": 18,
        "classTaken": "Sorcerer 18",
        "feat": "Spell Penetration (or Completionist / Enlarge)",
        "skillOrNote": "Meteor Swarm at Lvl 18 deletes Heroic & early Epic packs in one cast!",
        "done": false
      },
      {
        "lvl": 21,
        "classTaken": "Epic 21",
        "feat": "Wellspring of Power",
        "skillOrNote": "Huge boss-nuke clicky (+150 Spell Power & +20% Crit Dmg).",
        "done": false
      },
      {
        "lvl": 22,
        "classTaken": "Epic 22",
        "feat": "Epic Spell Power: Fire (Destiny Feat)",
        "skillOrNote": "+20 Fire Spell Power & +5% Crit Damage.",
        "done": false
      },
      {
        "lvl": 24,
        "classTaken": "Epic 24",
        "feat": "Intensify Spell (or Master of Knowledge)",
        "skillOrNote": "Free +75 Spell Power on all SLAs and Epic Strikes.",
        "done": false
      },
      {
        "lvl": 25,
        "classTaken": "Epic 25",
        "feat": "Crush Weakness (or Epic Spell Power: Force/Electric)",
        "skillOrNote": "Boosts Meteor Swarm Bludgeon/Force or backup Electric.",
        "done": false
      },
      {
        "lvl": 27,
        "classTaken": "Epic 27",
        "feat": "Ruin",
        "skillOrNote": "Massive untyped boss nuke.",
        "done": false
      },
      {
        "lvl": 28,
        "classTaken": "Epic 28",
        "feat": "Deific Warding (or Elusive Target)",
        "skillOrNote": "Extra PRR/MRR for Legendary Reaper soloing.",
        "done": false
      },
      {
        "lvl": 30,
        "classTaken": "Legendary 30",
        "feat": "Greater Ruin + Scion of the Plane of Fire",
        "skillOrNote": "Big Fire Spell Power, Crit Damage, & Evocation DC.",
        "done": false
      },
      {
        "lvl": 33,
        "classTaken": "Legendary 33",
        "feat": "Embolden Spell",
        "skillOrNote": "+2 to all Spell DCs.",
        "done": false
      },
      {
        "lvl": 34,
        "classTaken": "Legendary 34",
        "feat": "Titan's Blood (+10% Legendary HP)",
        "skillOrNote": "Finish 5k Favor & claim Sorcerer Heroic Past Life!",
        "done": false
      }
    ]
  },
  {
    "id": "cleric-air-dd-20",
    "buildName": "Pure 20 Cleric (Air Domain Divine Disciple Nuker)",
    "playstyle": "Completionist: Cleric \u2022 Meta Light/Electric AoE Caster",
    "race": "Human",
    "classSplit": "20 Cleric",
    "lifeType": "Heroic",
    "alignment": "Neutral Good",
    "darkGift": "Echoing Soul (Spell / Mental)",
    "stats": {
      "STR": 8,
      "DEX": 10,
      "CON": 16,
      "INT": 10,
      "WIS": 18,
      "CHA": 12
    },
    "skills": "Max Spellcraft, Heal, Concentration, Jump (Spot / UMD with leftovers)",
    "enhancements": "Divine Disciple (41 AP: Light SLAs \u2014 Nimbus, Searing Light, Holy Smite, Flame Strike, Sunburst + Capstone) | Radiant Servant (23\u201327 AP: Positive Energy Burst & Aura for passive solo immortality) | Feydark Illusionist or Human/Warpriest (12\u201316 AP: Greater Color Spray CC / HP / Blur)",
    "destinies": "Primary: Exalted Angel (Holy Fireball, Pillar of Light, Wings!) | Secondary: Draconic Incarnation (Blue Dragon Breath / Electric Synergy) | Tertiary: Primal Avatar",
    "notes": "The top solo TR Cleric meta: Air Domain grants Shocking Grasp, Lightning Bolt, and Chain Lightning SLAs (scaling with Cleric level & WIS) on top of Divine Disciple Light SLAs (Holy Smite, Flame Strike, Sunburst), plus Radiant Servant Aura healing. All level-ups into WIS.",
    "levelPlan": [
      {
        "lvl": 1,
        "classTaken": "Cleric 1",
        "feat": "Maximize Spell \u2022 Human Bonus: Empower Spell",
        "skillOrNote": "Stack Maximize + Empower on Nimbus of Light & Shocking Grasp SLAs right from Lvl 1!",
        "done": false
      },
      {
        "lvl": 2,
        "classTaken": "Cleric 2",
        "feat": "Domain: Air Domain",
        "skillOrNote": "Grants Electric Spell Power scaling + Lightning SLAs as you level.",
        "done": false
      },
      {
        "lvl": 3,
        "classTaken": "Cleric 3",
        "feat": "Quicken Spell",
        "skillOrNote": "Uninterruptible heals & faster SLA rotations.",
        "done": false
      },
      {
        "lvl": 5,
        "classTaken": "Cleric 5",
        "feat": "Air Domain SLA: Lightning Bolt",
        "skillOrNote": "Equip ML 5 Feywild Autumn caster set. Grab Searing Light SLA.",
        "done": false
      },
      {
        "lvl": 6,
        "classTaken": "Cleric 6",
        "feat": "Spell Focus: Evocation",
        "skillOrNote": "Boosts Holy Smite, Lightning Bolt, Blade Barrier, & Chain Lightning DCs.",
        "done": false
      },
      {
        "lvl": 9,
        "classTaken": "Cleric 9",
        "feat": "Heighten Spell",
        "skillOrNote": "Unlock Holy Smite SLA (AoE Light + Blind) & Air Domain Chain Lightning at Lvl 9!",
        "done": false
      },
      {
        "lvl": 12,
        "classTaken": "Cleric 12",
        "feat": "Greater Spell Focus: Evocation",
        "skillOrNote": "Divine Disciple T5 + Radiant Servant Healing Aura + Blade Barrier online.",
        "done": false
      },
      {
        "lvl": 14,
        "classTaken": "Cleric 14",
        "feat": "Air Domain Feature: Evocation +1 DC & Electric Immunity Bypass",
        "skillOrNote": "Your Electric & Light rotation now melts almost everything cleanly.",
        "done": false
      },
      {
        "lvl": 15,
        "classTaken": "Cleric 15",
        "feat": "Spell Penetration (or Enlarge Spell)",
        "skillOrNote": "Equip ML 15 Sharn Esoteric Initiate 3-pc set.",
        "done": false
      },
      {
        "lvl": 18,
        "classTaken": "Cleric 18",
        "feat": "Embolden Spell (or Completionist)",
        "skillOrNote": "Level 9 Spells: Implosion, Mass Heal, Energy Drain.",
        "done": false
      },
      {
        "lvl": 21,
        "classTaken": "Epic 21",
        "feat": "Wellspring of Power",
        "skillOrNote": "Grab Exalted Angel Wings (Angelic Charge) ASAP at 20\u201321!",
        "done": false
      },
      {
        "lvl": 22,
        "classTaken": "Epic 22",
        "feat": "Epic Spell Power: Light (Destiny Feat)",
        "skillOrNote": "+20 Light/Alignment Spell Power & +5% Crit Damage.",
        "done": false
      },
      {
        "lvl": 24,
        "classTaken": "Epic 24",
        "feat": "Intensify Spell",
        "skillOrNote": "+75 Spell Power on all Light & Air Domain SLAs.",
        "done": false
      },
      {
        "lvl": 25,
        "classTaken": "Epic 25",
        "feat": "Epic Spell Power: Electric (Destiny Feat)",
        "skillOrNote": "Supercharges Chain Lightning & Dragon Breath.",
        "done": false
      },
      {
        "lvl": 27,
        "classTaken": "Epic 27",
        "feat": "Ruin",
        "skillOrNote": "Single-target boss nuke.",
        "done": false
      },
      {
        "lvl": 28,
        "classTaken": "Epic 28",
        "feat": "Deific Warding",
        "skillOrNote": "Stacking PRR/MRR defense.",
        "done": false
      },
      {
        "lvl": 30,
        "classTaken": "Legendary 30",
        "feat": "Greater Ruin + Scion of Celestia",
        "skillOrNote": "Massive Light/Positive Spell Power & Crit Damage.",
        "done": false
      },
      {
        "lvl": 33,
        "classTaken": "Legendary 33",
        "feat": "Master of Light (or Crush Weakness)",
        "skillOrNote": "Boosts Light SLA caster level cap.",
        "done": false
      },
      {
        "lvl": 34,
        "classTaken": "Legendary 34",
        "feat": "Titan's Blood (+10% Legendary HP)",
        "skillOrNote": "Finish 5k Favor & claim Cleric Heroic Past Life!",
        "done": false
      }
    ]
  },
  {
    "id": "warlock-fiend-cone-20",
    "buildName": "Pure 20 Fiend Warlock (Cone Blaster \u2022 Soul Eater)",
    "playstyle": "Completionist: Warlock \u2022 Relaxed Solo Reaper Tank-Blaster",
    "race": "Tiefling",
    "classSplit": "20 Warlock",
    "lifeType": "Heroic",
    "alignment": "Chaotic Neutral",
    "darkGift": "Echoing Soul (Spell / Mental)",
    "stats": {
      "STR": 8,
      "DEX": 10,
      "CON": 16,
      "INT": 12,
      "WIS": 8,
      "CHA": 20
    },
    "skills": "Max Spellcraft, UMD, Concentration, Jump, Bluff/Intimidate",
    "enhancements": "Soul Eater (41 AP: Stricken, Consume, T5 Eldritch Wave + Feed on Magic + Steal Life Force, Capstone) | Tainted Scholar (31 AP: Utterdark Blast, Chain Shape early -> Cone Shape at 7+, Feigned Health temp HP, Stanch) | Tiefling or Enlightened Spirit (8 AP: Scorch Fire-Strip or Brilliance Aura)",
    "destinies": "Primary: Exalted Angel or Draconic Incarnation (Wings/Breath/Spell Power) | Secondary: Primal Avatar (Carrion Swarm / Reborn in Fire) | Tertiary: Magus of the Eclipse",
    "notes": "The easiest, most relaxed solo Reaper TR class in DDO. Zero-SP Cone Eldritch Blasts + Utterdark (Alignment/Light scaling) + Fire Pact + massive cycling Temporary HP from Feigned Health & Stanch + Evard\u2019s Black Tentacles CC + Hurl Through Hell instakill. All level-ups into CHA.",
    "levelPlan": [
      {
        "lvl": 1,
        "classTaken": "Warlock 1",
        "feat": "Maximize Spell \u2022 Pact: Fiend",
        "skillOrNote": "Grab Feigned Health in Tainted Scholar for huge constant Temp HP on every False Life/Shield cast.",
        "done": false
      },
      {
        "lvl": 3,
        "classTaken": "Warlock 3",
        "feat": "Empower Spell",
        "skillOrNote": "Take Chain Shape (Tainted Scholar) for easy early AoE clearing, then Utterdark Blast.",
        "done": false
      },
      {
        "lvl": 6,
        "classTaken": "Warlock 6",
        "feat": "Quicken Spell",
        "skillOrNote": "Fast Evard\u2019s Black Tentacles, Stanch, & Consume/Stricken.",
        "done": false
      },
      {
        "lvl": 7,
        "classTaken": "Warlock 7",
        "feat": "Eldritch Shape: Cone (via Soul Eater)",
        "skillOrNote": "Swap Chain -> Cone Shape for huge point-blank AoE cone blasts!",
        "done": false
      },
      {
        "lvl": 9,
        "classTaken": "Warlock 9",
        "feat": "Spell Focus: Evocation (or Conjuration for Evard\u2019s)",
        "skillOrNote": "Evard\u2019s Black Tentacles locks down entire rooms on Reaper.",
        "done": false
      },
      {
        "lvl": 12,
        "classTaken": "Warlock 12",
        "feat": "Spell Focus: Necromancy (or Greater Evocation)",
        "skillOrNote": "Take Soul Eater Tier 5: Eldritch Wave (huge cone burst!), Feed on Magic, & Steal Life Force.",
        "done": false
      },
      {
        "lvl": 15,
        "classTaken": "Warlock 15",
        "feat": "Heighten Spell (or Force of Personality)",
        "skillOrNote": "Equip ML 15 Sharn Esoteric Initiate 3-pc. Fiend Hurl Through Hell instakills reapers/champions!",
        "done": false
      },
      {
        "lvl": 18,
        "classTaken": "Warlock 18",
        "feat": "Embolden Spell (or Completionist)",
        "skillOrNote": "Boosts Evard\u2019s, Hurl Through Hell, & Wave DCs.",
        "done": false
      },
      {
        "lvl": 21,
        "classTaken": "Epic 21",
        "feat": "Wellspring of Power",
        "skillOrNote": "Burst cooldown for red names & bosses.",
        "done": false
      },
      {
        "lvl": 22,
        "classTaken": "Epic 22",
        "feat": "Epic Spell Power: Light (or Fire)",
        "skillOrNote": "Utterdark Blast scales off Light/Alignment Spell Power; Fiend Pact scales off Fire.",
        "done": false
      },
      {
        "lvl": 24,
        "classTaken": "Epic 24",
        "feat": "Intensify Spell (or Master of Knowledge)",
        "skillOrNote": "Boosts Eldritch Wave, Consume, Stricken, & Epic Strikes.",
        "done": false
      },
      {
        "lvl": 25,
        "classTaken": "Epic 25",
        "feat": "Epic Spell Power: Fire (Destiny Feat)",
        "skillOrNote": "Supercharges Fiend Pact damage.",
        "done": false
      },
      {
        "lvl": 27,
        "classTaken": "Epic 27",
        "feat": "Epic Eldritch Blast (or Ruin)",
        "skillOrNote": "+2d6 Eldritch Blast base dice!",
        "done": false
      },
      {
        "lvl": 28,
        "classTaken": "Epic 28",
        "feat": "Deific Warding (or Elusive Target)",
        "skillOrNote": "Extra tankiness for Legendary soloing.",
        "done": false
      },
      {
        "lvl": 30,
        "classTaken": "Legendary 30",
        "feat": "Epic Arcane Eldritch Blast + Scion of Plane of Fire (or Feywild)",
        "skillOrNote": "Another +2d6 Blast dice + strong Pact/DC scaling.",
        "done": false
      },
      {
        "lvl": 33,
        "classTaken": "Legendary 33",
        "feat": "Crush Weakness (or Greater Ruin)",
        "skillOrNote": "Big damage multiplier on held/tentacled mobs.",
        "done": false
      },
      {
        "lvl": 34,
        "classTaken": "Legendary 34",
        "feat": "Titan's Blood (+10% Legendary HP)",
        "skillOrNote": "Finish 5k Favor & claim Warlock Heroic Past Life!",
        "done": false
      }
    ]
  }
];

export const INITIAL_BUILD = {
  "charName": "Current Main",
  "lifeNumber": 1,
  "level": 1,
  "favorGoal": 5000,
  "reaperPoints": 0,
  "tomes": {
    "STR": 2,
    "DEX": 2,
    "CON": 2,
    "INT": 2,
    "WIS": 2,
    "CHA": 2
  },
  "activeBuildId": "fvs-silver-flame-hw",
  "buildName": "Silver Flame Ranged Favored Soul (Pure 20 Horizon Walker)",
  "playstyle": "Ranged Longbow \u2022 Pure 20 Horizon Walker / Warsoul",
  "race": "Human",
  "classSplit": "20 Favored Soul",
  "lifeType": "Heroic",
  "alignment": "Lawful Good",
  "darkGift": "None",
  "stats": {
    "STR": 10,
    "DEX": 18,
    "CON": 14,
    "INT": 10,
    "WIS": 14,
    "CHA": 8
  },
  "skills": "Max Concentration, Heal, Jump (leftovers into Spot / Spellcraft / UMD)",
  "enhancements": "Horizon Walker (38\u201341 AP: Mark Target, No Step Missed, Corner the Quarry, T5 Banish the Flawed, Misty Step, Apex Predator, Scattershot) | Warsoul (33\u201335 AP: Divine Will, Smite Foe, Ameliorating Strike, Holy Striker) | Beacon of Hope (6\u20138 AP: Close Wounds SLA, Divine Durability)",
  "destinies": "Primary: Shiradi Champion (Stay Good/Frost, Hunt\u2019s End, Pin) | Secondary: Shadowdancer (Evasion/Sneak/Meld) | Tertiary: Divine Crusader (Law of the Divine)",
  "notes": "32-pt base (push WIS to 16 on 34/36-pt builds; all level-ups into DEX). Dual-trance synergy: No Step Missed (1/2 DEX) + Divine Will (1/2 WIS) stack concurrently. Key Gear: ML 5 7-pc Eminence of Summer + Crown of Butterflies + Ferrocrystal Longbow -> ML 10 3-pc Silent Avenger + Barovian Longbow -> ML 15 3-pc Wallwatch + Collective Sight (+DEX) + Celestial Ruby Ring. Stock House Deneith Sturdy Arrows (75 favor) or Wand of Flame Arrow. Core Spells: Nightshield, Divine Favor, Soundburst, FoM, Death Ward, Divine Power, Heal, Blade Barrier, Death Pact, Implosion, Mass Heal.",
  "levelPlan": [
    {
      "lvl": 1,
      "classTaken": "Favored Soul 1",
      "feat": "Point Blank Shot \u2022 Human Bonus: Rapid Shot \u2022 Deity: Follower of Silver Flame",
      "skillOrNote": "Silver Flame grants Longbow proficiency & Favored Weapon. Start Warsoul (Divine Will) + Horizon Walker (Mark Target).",
      "done": false
    },
    {
      "lvl": 2,
      "classTaken": "Favored Soul 2",
      "feat": "Class Feature: Grace of Battle",
      "skillOrNote": "DEX to Attack & Damage with Longbows! Grab No Step Missed in Horizon Walker for dual-trance.",
      "done": false
    },
    {
      "lvl": 3,
      "classTaken": "Favored Soul 3",
      "feat": "Precise Shot",
      "skillOrNote": "Bypasses friendly fire; prereq for IPS. Dual-trance: Divine Will (1/2 WIS) + No Step Missed (1/2 DEX).",
      "done": false
    },
    {
      "lvl": 4,
      "classTaken": "Favored Soul 4",
      "feat": "+1 Ability Score (Dexterity: 19)",
      "skillOrNote": "First DEX level-up toward Improved Precise Shot & Combat Archery.",
      "done": false
    },
    {
      "lvl": 5,
      "classTaken": "Favored Soul 5",
      "feat": "Energy Resistance: Resist Fire (+10)",
      "skillOrNote": "Equip ML 5 7-pc Eminence of Summer + Crown of Butterflies + Ferrocrystal Longbow.",
      "done": false
    },
    {
      "lvl": 6,
      "classTaken": "Favored Soul 6",
      "feat": "Precision \u2022 Deity: Child of the Silver Flame (+2 Dmg)",
      "skillOrNote": "+5% to-hit & 25% Fortification bypass. Dip Beacon of Hope (6\u20138 AP) for Close Wounds SLA & HP.",
      "done": false
    },
    {
      "lvl": 7,
      "classTaken": "Favored Soul 7",
      "feat": "Class Feature: Stout of Heart (+10 HP/FvS Lvl)",
      "skillOrNote": "Push Horizon Walker to Corner the Quarry & +1 DEX.",
      "done": false
    },
    {
      "lvl": 8,
      "classTaken": "Favored Soul 8",
      "feat": "+1 Ability Score (Dexterity: 20)",
      "skillOrNote": "Stock House Deneith Sturdy Arrows (75 favor) or Wand of Flame Arrow.",
      "done": false
    },
    {
      "lvl": 9,
      "classTaken": "Favored Soul 9",
      "feat": "Improved Critical: Ranged",
      "skillOrNote": "Doubles Longbow crit threat range to 19\u201320.",
      "done": false
    },
    {
      "lvl": 10,
      "classTaken": "Favored Soul 10",
      "feat": "Energy Resistance: Resist Acid (+10)",
      "skillOrNote": "Equip ML 10 3-pc Silent Avenger + free Barovian Longbow (Into the Mists).",
      "done": false
    },
    {
      "lvl": 11,
      "classTaken": "Favored Soul 11",
      "feat": "Level 6 Spells: Heal & Blade Barrier",
      "skillOrNote": "Drop Blade Barrier in hallways while backpedaling & firing arrows.",
      "done": false
    },
    {
      "lvl": 12,
      "classTaken": "Favored Soul 12",
      "feat": "Improved Precise Shot \u2022 Deity: Beloved of Silver Flame \u2022 +1 DEX (21)",
      "skillOrNote": "Take Horizon Walker Tier 5 NOW: Banish the Flawed, Misty Step, Apex Predator, & Scattershot!",
      "done": false
    },
    {
      "lvl": 15,
      "classTaken": "Favored Soul 15",
      "feat": "Manyshot \u2022 Energy Resistance: Resist Lightning (+10)",
      "skillOrNote": "Equip ML 15 Sharn 3-pc Wallwatch + Collective Sight (+DEX) + Celestial Ruby Ring. Push Warsoul (Ameliorating Strike, Holy Striker).",
      "done": false
    },
    {
      "lvl": 16,
      "classTaken": "Favored Soul 16",
      "feat": "+1 Ability Score (Dexterity: 22)",
      "skillOrNote": "Continuous primary bow scaling.",
      "done": false
    },
    {
      "lvl": 17,
      "classTaken": "Favored Soul 17",
      "feat": "Class Feature: Leap of Faith (Wings!)",
      "skillOrNote": "Combine Wings + Misty Step for rapid traversal and kiting.",
      "done": false
    },
    {
      "lvl": 18,
      "classTaken": "Favored Soul 18",
      "feat": "Quicken Spell",
      "skillOrNote": "Uninterruptible emergency Heals. Grab Level 8 spells (Death Pact, Holy Aura).",
      "done": false
    },
    {
      "lvl": 19,
      "classTaken": "Favored Soul 19",
      "feat": "Level 9 Spells: Implosion & Mass Heal",
      "skillOrNote": "Implosion passively deletes clustered trash while firing Longbow.",
      "done": false
    },
    {
      "lvl": 20,
      "classTaken": "Favored Soul 20",
      "feat": "+1 DEX (23) \u2022 Resist Cold (+10) \u2022 DR 10/Cold Iron or Silver",
      "skillOrNote": "Equip ML 20 Sentient Longbow & claim Epic Destinies.",
      "done": false
    },
    {
      "lvl": 21,
      "classTaken": "Epic 21",
      "feat": "Overwhelming Critical",
      "skillOrNote": "Start Phase 2 Epic Sweep (Borderlands / Red Fens / Sentinels).",
      "done": false
    },
    {
      "lvl": 22,
      "classTaken": "Epic 22",
      "feat": "Holy Strike (Destiny Feat)",
      "skillOrNote": "Grants Ghost Touch + Good DR bypass on all arrows.",
      "done": false
    },
    {
      "lvl": 24,
      "classTaken": "Epic 24",
      "feat": "Combat Archery",
      "skillOrNote": "+1[W] bow damage & +2% Doubleshot (21+ DEX prereq already met).",
      "done": false
    },
    {
      "lvl": 25,
      "classTaken": "Epic 25",
      "feat": "Doubleshot (Destiny Feat)",
      "skillOrNote": "+10% Doubleshot for huge sustained ranged DPS.",
      "done": false
    },
    {
      "lvl": 27,
      "classTaken": "Epic 27",
      "feat": "Blinding Speed (or Watchful Eye)",
      "skillOrNote": "Permanent Haste or auto-spot traps while soloing.",
      "done": false
    },
    {
      "lvl": 28,
      "classTaken": "Epic 28",
      "feat": "Elusive Target (Destiny Feat)",
      "skillOrNote": "5% ignore-hit defensive layer for Reaper soloing.",
      "done": false
    },
    {
      "lvl": 30,
      "classTaken": "Legendary 30",
      "feat": "Epic Damage Reduction + Scion of Arborea",
      "skillOrNote": "Equip ML 29\u201333 Legendary Longbow & Myth Drannor / Lamordia Sun-Moon gear.",
      "done": false
    },
    {
      "lvl": 31,
      "classTaken": "Legendary 31",
      "feat": "Legendary Toughness (or Deific Warding)",
      "skillOrNote": "Push through Myth Drannor & Chill of Ravenloft Legendary.",
      "done": false
    },
    {
      "lvl": 33,
      "classTaken": "Legendary 33",
      "feat": "Crush Weakness",
      "skillOrNote": "Big helpless damage boost paired with Pin / Shiradi CC.",
      "done": false
    },
    {
      "lvl": 34,
      "classTaken": "Legendary 34",
      "feat": "Titan's Blood (+10% Legendary HP)",
      "skillOrNote": "Finish Phase 3 Cap Cleanup to 5,000 Favor & claim +5 Tome from Nyxa!",
      "done": false
    }
  ]
};

export const SAMPLE_DDOBUILDER_EXPORT = "[b]Ranged Inquisitive Favored Soul[/b]\nClasses: 18 Favored Soul, 2 Artificer\nRace: Human\nAlignment: Chaotic Good\n\n[b]Abilities (36 pt)[/b]\nStrength       8 (+2 tome)\nDexterity     14 (+2 tome)\nConstitution  16 (+2 tome)\nIntelligence  14 (+2 tome)\nWisdom         8 (+2 tome)\nCharisma      18 (+2 tome)\n\n[b]Level Progression[/b]\nLevel 1 (Artificer)\nFeat: (Selected) Point Blank Shot\nFeat: (Human Bonus) Precision\nLevel 2 (Favored Soul)\nFeat: (Deity) Follower of the Sovereign Host\nLevel 3 (Favored Soul)\nFeat: (Selected) Rapid Shot\nLevel 6 (Favored Soul)\nFeat: (Selected) Quicken Spell\nLevel 9 (Favored Soul)\nFeat: (Selected) Improved Critical: Ranged Weapons\nLevel 12 (Favored Soul)\nFeat: (Selected) Improved Precise Shot\nLevel 13 (Artificer)\nFeat: (Automatic) Rune Arm Use\nLevel 15 (Favored Soul)\nFeat: (Selected) Maximize Spell\nLevel 18 (Favored Soul)\nFeat: (Selected) Empower Healing Spell\nLevel 21 (Epic)\nFeat: (Epic) Overwhelming Critical\nLevel 22 (Epic)\nFeat: (Epic Destiny) Holy Strike\nLevel 24 (Epic)\nFeat: (Epic) Combat Archery\nLevel 25 (Epic)\nFeat: (Epic Destiny) Doubleshot\nLevel 27 (Epic)\nFeat: (Epic) Blinding Speed\nLevel 30 (Legendary)\nFeat: (Legendary) Scion of Arborea\nLevel 34 (Legendary)\nFeat: (Epic Destiny) Titan's Blood\n\n[b]Enhancements (80 AP)[/b]\nInquisitive - Points spent: 41\nBeacon of Hope - Points spent: 23\nWar Soul - Points spent: 11\nBattle Engineer - Points spent: 4\n\n[b]Epic Destinies[/b]\nShiradi Champion - Points spent: 35\nShadowdancer - Points spent: 14\nDivine Crusader - Points spent: 13";
