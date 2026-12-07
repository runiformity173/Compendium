function parseAbilityShort(ability) {
    if (!(ability?.length)) return "\u2013";
    if (ability.length == 2) return "Any +2 or Any 2 +1";
    if (!ability[0].choose) return capitalize(Object.keys(ability[0])[0])+" +1";
    const max = ability[0].max || 20;
    const choices = ability[0].choose.from;
    if (choices.length == 6) return "Any +1";
    return choices.map(capitalize).join("/") + " +1";
}
const shortenedClassNames = {
    "Artificer":"Artf.",
    "Barbarian":"Barb.",
    "Bard":"Bard",
    "Cleric":"Cler.",
    "Druid":"Druid",
    "Fighter":"Figh.",
    "Monk":"Monk",
    "Paladin":"Pala.",
    "Ranger":"Rang.",
    "Rogue":"Rogue",
    "Sorcerer":"Sorc.",
    "Warlock":"Warl.",
    "Wizard":"Wizr.",
}
function parsePrereqs(prereqs, fullVersion=false) {
    const shortFull = +fullVersion;
    if (!prereqs || !prereqs.length) return ["\u2013",""][shortFull];
    const out = [];
    if (prereqs.length == 1) prereqs = [prereqs[0],prereqs[0]];
    for (const prereq of prereqs) {
        let prevN = out.length;
        if (Object.keys(prereq).length > 2) console.log(prereq);
        if (prereq.campaign) {
            out.push([prereq.campaign+"",prereq.campaign + " Campaign"][shortFull]);
        }
        if (prereq.other =="No other dragonmark") {
            out.push(["Only Dragonmark","Can't Have Another Dragonmark Feat"][shortFull]);
        } 
        if (prereq.feature?.length == 1 && prereq.feature[0] == "Fighting Style") {
            out.push(["Fighting Style","Fighting Style Feature"][shortFull]);
        }
        if (prereq.level) {
            if (prereq.level.level) {
                out.push([shortenedClassNames[prereq.level.class.name],prereq.level.class.name][shortFull]);
            }
            else out.push(["Lvl "+prereq.level,"Level "+prereq.level+"+"][shortFull]);
        } 
        if (prereq.spellcasting) {
            out.push(["Spellcasting", "The ability to cast at least one spell"][shortFull]);
        } 
        if (prereq.spellcasting2020) {
            out.push(["Spellcasting", "Spellcasting or Pact Magic Feature"][shortFull]);
        }
        if (prereq.spellcastingFeature) {
            out.push(["Spellcasting", "Spellcasting Feature"][shortFull]);
        }
        if (prereq.ability) {
            const abilityArr = [];
            for (const i of prereq.ability) {
                const stat = Object.keys(i)[0];
                abilityArr.push(capitalize(stat) + " " + i[stat] + "+");
            }
            out.push([abilityArr.join("/"),listFormat(abilityArr,"or")][shortFull]);
        }
        if (prereq.race) {
            let raceArr = prereq.race.map(o=>{
                if (o.subrace) return capitalize(`${o.name} (${o.subrace})`);
                return capitalize(o.name);
            });
            out.push([raceArr.join("/"),listFormat(raceArr,"or")][shortFull]);
        }
        if (prereq.otherSummary) {
            out.push([prereq.otherSummary.entrySummary,prereq.otherSummary.entry][shortFull]);
        }
        if (prereq.proficiency) {
            if (prereq.proficiency[0].weapon == "martial") 
                out.push(["Prof m. weapon","Proficiency with a martial weapon"][shortFull]);
            if (prereq.proficiency[0].weaponGroup == "martial")
                out.push(["Prof m. weapons","Martial Weapon Proficiency"][shortFull]);
            if (prereq.proficiency[0].armor == "medium")
                out.push(["M. Armor Trai.","Medium Armor Training"][shortFull]);
            if (prereq.proficiency[0].armor == "light")
                out.push(["L. Armor Trai.","Light Armor Training"][shortFull]);
            if (prereq.proficiency[0].armor == "heavy")
                out.push(["H. Armor Trai.","Heavy Armor Training"][shortFull]);
        }
        if (prereq.background) {
            out.push(prereq.background[0].name + (fullVersion?" Background":""));
        }
        if (out.length == prevN) return undefined;
    }
    const outCounts = {};
    for (const i of out) outCounts[i] = 1 + outCounts[i] || 1;
    let outString = "";
    const andConditions = [...new Set(out.filter(o=>outCounts[o]>1))];
    const orConditions = out.filter(o=>outCounts[o]==1);
    if (fullVersion) {
        if (andConditions) outString += listFormat(andConditions) + "; ";
        outString += listFormat(orConditions,"or");
    } else {
        if (orConditions.length > 0) andConditions.push(orConditions.join("/"));
        outString = andConditions.join(", ");
    }
    return outString;
}
function getFeatHTML(feat) {
    let body = "";
    for (const entry of feat.entries) {
        const parsedEntry = parseEntry(entry);
        body += entry?.type == "table" ? parsedEntry : `<p>${parsedEntry}</p>`;
    }
    return parseStrings(`
    <div class="item-source" title="${DATATYPE.sourceDict[feat.source]}"><h3>${feat.source}</h3></div>
    <h3>${feat.name}</h3>
    <p><em>${"unfinished"} (${"unfinished"})</em></p>
    <span></span>
    ${body}
    `);
}