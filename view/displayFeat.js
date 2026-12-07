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
};
const featCategories = {
    "G":"General Feat",
    "O":"Origin Feat",
    "FS:R":"Fighting Style Replacement (Ranger)",
    "DG":"Dark Gift Feat",
    "EB":"Epic Boon Feat",
    "FS":"Fighting Style Feat",
    "FS:P": "Fighting Style Replacement (Paladin)",
    "D":"Dragonmark Feat",
};
const fullStatName = {
    "str":"Strength",
    "dex":"Dexterity",
    "con":"Constitution",
    "int":"Intelligence",
    "wis":"Wisdom",
    "cha":"Charisma",
};
function parsePrereqs(prereqs, fullVersion=false) {
    const shortFull = +fullVersion;
    if (!prereqs || !prereqs.length) return ["\u2013",""][shortFull];
    const out = [];
    if (prereqs.length == 1) prereqs = [prereqs[0],prereqs[0]];
    for (const prereq of prereqs) {
        let prevN = out.length;
        if (prereq.campaign) {
            out.push([prereq.campaign+"",prereq.campaign + " Campaign"][shortFull]);
        }
        if (prereq.other =="No other dragonmark") {
            out.push(["Only Dragonmark","Can't Have Another Dragonmark Feat"][shortFull]);
        } 
        if (prereq.feature) {
            const featureArr = [];
            for (const i of prereq.feature) {
                featureArr.push(i);
            }
            const featureStr = [featureArr.join("/"),listFormat(featureArr,"or")][shortFull];
            out.push([featureStr,featureStr+(featureArr.length>1?" Features":" Feature")][shortFull]);
        }
        if ((prereq.exclusiveFeatCategory || [])[0] == "D") {
            out.push(["Only Dragonmark","Can't Have Another Dragonmark Feat"][shortFull]);
        }
        if (prereq.level) {
            if (prereq.level.level) {
                out.push([shortenedClassNames[prereq.level.class.name],prereq.level.class.name][shortFull]);
            }
            else 
                for (let i = 0; i < 2; i++)
                    out.push(["Lvl "+prereq.level,"Level "+prereq.level+"+"][shortFull]);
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
        if (prereq.feat) {
            out.push(capitalize((shortFull && prereq.feat[0].split("|")[2]) || prereq.feat[0].split("|")[0]));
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
            if (prereq.proficiency[0].armor == "shield")
                out.push(["Shield Trai.","Shield Training"][shortFull]);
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
        outString += (andConditions.length+orConditions.length > 1) ? "Prerequisites: " : "Prerequisite: ";
        if (andConditions.length) outString += andConditions.join(", ");
        if (andConditions.length && orConditions.length) outString += "; ";
        if (orConditions.length) outString += listFormat(orConditions,"or");
    } else {
        if (orConditions.length > 0) andConditions.push(orConditions.join("/"));
        outString = andConditions.join(", ");
    }
    return outString;
}
function addAbilityScoreImprovement(entries, ability) {
    if (!ability?.length) return;
    let asiString;
    if (ability.length > 1) {
        asiString = "Increase one ability score of your choice by 2, or increase two ability scores of your choice by 1. This feat can't increase an ability score above 20.";
    } else {
        let abilityOptions = ability[0].choose?.from?.map?.(o=>fullStatName[o]);
        if (!abilityOptions) abilityOptions = [fullStatName[Object.keys(ability[0])[0]]];
        asiString = `Increase your ${listFormat(abilityOptions,"or")} by 1, to a maximum of ${ability[0].max||20}.`;
        if (abilityOptions.length == 6) asiString = `Increase one ability score of your choice by 1, to a maximum of ${ability[0].max||20}.`;
    }
    if (ability[0].choose?.entry) asiString = ability[0].choose.entry;
    if (entries.length > 1) {
        if (entries[1].type == "list") {
            if (entries[1].items[0].name) {
                entries[1].items.unshift({
                    type: "item",
                    name: "Ability Score Improvement",
                    entries: [asiString],
                });
            }
            else {
                entries[1].items.unshift(asiString);
            }
        } else if (entries[1].type == "entries") {
            entries.splice(1,0,{
                type: "entries",
                name: "Ability Score Improvement",
                entries: [asiString],
            })
        }
    } else {
        console.error("no place for ASI found in ",entries);
    }
}
function getFeatHTML(feat) {
    let body = "";
    const clonedEntries = structuredClone(feat.entries);
    addAbilityScoreImprovement(clonedEntries,feat.ability);
    for (const entry of clonedEntries) {
        const parsedEntry = parseEntry(entry);
        body += entry?.type == "table" ? parsedEntry : `<p>${parsedEntry}</p>`;
    }
    const categoryString = feat.category?featCategories[feat.category]:"";
    const prereqString = parsePrereqs(feat.prerequisite,true);
    let headerString = categoryString ? categoryString:prereqString;
    if (categoryString && prereqString) {
        headerString += " (" + prereqString + ")"
    }
    return parseStrings(`
    <div class="item-source" title="${DATATYPE.sourceDict[feat.source]}"><h3>${feat.source}</h3></div>
    <h3>${feat.name}</h3>
    ${headerString ? "<p><em>"+headerString+"</em></p>":""}
    <span></span>
    ${body}
    `);
}