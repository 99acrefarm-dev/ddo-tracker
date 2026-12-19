export function parseDDOBuildText(rawText) {
  const text = (rawText || '').trim();
  if (!text) return null;

  const lines = text.split(/\r?\n/).map((l) => l.trim());
  const firstLine = lines.find((l) => l.length > 0) || 'Imported Build';
  const name = firstLine.replace(/^[-=#*\s]+|[-=#*\s]+$/g, '').slice(0, 80);

  let race = 'Human';
  let classSplit = '20 Favored Soul';
  let alignment = 'Lawful Good';

  const classMatch = text.match(/Class(?:es)?\s*[:\-]\s*([^\n]+)/i);
  if (classMatch) classSplit = classMatch[1].trim();
  const raceMatch = text.match(/Race\s*[:\-]\s*([^\n]+)/i);
  if (raceMatch) race = raceMatch[1].trim();
  const alignMatch = text.match(/Alignment\s*[:\-]\s*([^\n]+)/i);
  if (alignMatch) alignment = alignMatch[1].trim();

  const stats = { STR: 10, DEX: 10, CON: 14, INT: 10, WIS: 10, CHA: 10 };
  for (const key of Object.keys(stats)) {
    const m = text.match(new RegExp(`\\b${key}\\s*[:=]?\\s*(\\d{1,2})`, 'i'));
    if (m) stats[key] = Number(m[1]);
  }

  // Parse level-by-level feats/notes (supports "Level 1:", "Lvl 1 -", "1.")
  const levelPlan = [];
  let currentLvl = null;
  for (const line of lines) {
    const lvlMatch = line.match(/^(?:Level|Lvl)\s*(\d{1,2})\s*(?:\([^)]*\))?\s*[:\-]?\s*(.*)$/i);
    if (lvlMatch) {
      const lvlNum = Number(lvlMatch[1]);
      if (lvlNum >= 1 && lvlNum <= 36) {
        currentLvl = { level: lvlNum, classPick: '', feat: lvlMatch[2].trim(), notes: '' };
        levelPlan.push(currentLvl);
        continue;
      }
    }
    if (currentLvl && line && !/^(Stats|Abilities|Enhancements|Destinies|Skills)/i.test(line)) {
      if (!currentLvl.feat) {
        currentLvl.feat = line;
      } else {
        currentLvl.notes = currentLvl.notes ? `${currentLvl.notes} • ${line}` : line;
      }
    }
  }

  const enhMatch = text.match(/Enhancements?\s*[:\-]\s*([^\n]+(?:\n(?!\n|Destin|Skills|Level)[^\n]+)*)/i);
  const destMatch = text.match(/(?:Epic )?Destin(?:y|ies)\s*[:\-]\s*([^\n]+(?:\n(?!\n|Skills|Level)[^\n]+)*)/i);
  const skillMatch = text.match(/Skills?\s*[:\-]\s*([^\n]+)/i);

  return {
    id: `custom-${Date.now()}`,
    name,
    archetype: 'Imported Build',
    race,
    classSplit,
    alignment,
    playstyle: 'Custom / DDOBuilder Import',
    stats,
    enhancements: enhMatch ? enhMatch[1].replace(/\n/g, ' • ').trim() : '',
    destinies: destMatch ? destMatch[1].replace(/\n/g, ' • ').trim() : '',
    skills: skillMatch ? skillMatch[1].trim() : '',
    notes: 'Imported from DDOBuilder / Forum export text.',
    levelPlan: levelPlan.length > 0 ? levelPlan : [],
  };
}
