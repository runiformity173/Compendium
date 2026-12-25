const sizeMap = {
    "T":"Tiny",
    "S":"Small",
    "SM":"Small or Medium",
    "M":"Medium",
    "L":"Large",
    "H":"Huge",
    "HG":"Huge or Gargantuan",
    "G":"Gargantuan",
}
const alignmentMap = {
    "LG":"lawful good",
    "NG":"neutral good",
    "CG":"chaotic good",
    "LN":"lawful neutral",
    "N":"neutral",
    "CN":"chaotic neutral",
    "LE":"lawful evil",
    "NE":"neutral evil",
    "CE":"chaotic evil",
    "U":"unaligned",
    "A":"any alignment",
    "LNXCNYE":"any non-good alignment",
    "NXCGNYE":"any non-lawful alignment",
    "CGNYE":"any chaotic alignment",
    "LGNYE":"any lawful alignment",
    "LNXCE":"any evil alignment",
}
function parseAlignment(alignment) {
    if (typeof alignment[0] == "string") {
        return alignmentMap[alignment.join("")];
    } else {
        if (alignment[0].special) {return alignment[0].special;}
        let temp = "";
        for (let i = 0;i < alignment.length;i++) {
            const r = `${alignmentMap[alignment[i].alignment.join("")]} (${alignment[i].chance}%)`;
            if (i === 0) {
                temp += r;
            } else if (i === alignment.length-1) {
                temp += " or "+r;
            } else if (i === 1) {
                temp += ", " + r + ",";
            } else {
                temp += " "+r + ",";
            }
        }
        return temp;
    }
}
function evaluateMonsterCopies(monster) {
    if (monster?._copy) {
        const mod = monster._copy._mod;
        let otherMonster = evaluateMonsterCopies(structuredClone(getMonsterByName(monster._copy.name.replaceAll(" ","-")+"--"+monster._copy.source)));
        monster = {
            ...otherMonster,
            ...monster,
        };
        if (monster.entries && mod?.entries) {
            // removeArray, insertArr, replaceArr (regex...)
			console.error("Unimplemented copy modifier:",mod);
        }
    }
    return monster;
}
function getAbilityScoreModifier(as) {
    const final = Math.floor(as/2)-5;
    return (final<0?"":"+")+final;
}
const crToProfBonusMap = {"0":2,"1":2,"2":2,"3":2,"4":2,"5":3,"6":3,"7":3,"8":3,"9":4,"10":4,"11":4,"12":4,"13":5,"14":5,"15":5,"16":5,"17":6,"18":6,"19":6,"20":6,"21":7,"22":7,"23":7,"24":7,"25":8,"26":8,"27":8,"28":8,"29":9,"30":9,"1/8":2,"1/4":2,"1/2":2};
function parseHeader(monster) {
    let header = listFormat(monster.size.map(o=>sizeMap[o]),"or");
    if (monster.type?.type?.choose) {
        header += " " + listFormat(monster.type.type.choose,"or") + " (Your Choice)";
    } else if (monster.type?.tags) {
        header += " " + monster.type.type + ` (${monster.type.tags.join(", ")})`
    } else if (monster.type) {
        header += " " + monster.type;
    } else {console.log(getNameForMonster(monster));}
    if (monster.alignment) {
        header += ", " + parseAlignment(monster.alignment);
    }
    return capitalize(header);
}
const attackMatches = {
    "{@atk mw}":"<em>Melee Weapon Attack:</em> ",
    "{@atk rw}":"<em>Ranged Weapon Attack:</em> ",
    "{@atk mw,rw}":"<em>Melee or Ranged Weapon Attack:</em> ",
    "{@atk ms}":"<em>Melee Spell Attack:</em> ",
    "{@atk rs}":"<em>Ranged Spell Attack:</em> ",
    "{@atk ms,rs}":"<em>Melee or Ranged Spell Attack:</em> ",
    "{@atkr m}":"<em>Melee Attack Roll:</em> ",
    "{@atkr m,r}":"<em>Melee or Ranged Attack Roll:</em> ",
    "{@atkr r}":"<em>Ranged Attack Roll:</em> ",
    "{@actSave str}":"<em>Strength Saving Throw:</em> ",
    "{@actSave dex}":"<em>Dexterity Saving Throw:</em> ",
    "{@actSave con}":"<em>Constitution Saving Throw:</em> ",
    "{@actSave int}":"<em>Intelligence Saving Throw:</em> ",
    "{@actSave wis}":"<em>Wisdom Saving Throw:</em> ",
    "{@actSave cha}":"<em>Charisma Saving Throw:</em> ",
    "{@h}":"<em>Hit:</em> ",
    "{@m}":"<em>Miss:</em> ",
    "{@hom}":"<em>Hit or Miss:</em> ",
    "{@recharge 5}":"(Recharge 5–6)",
    "{@recharge}":"(Recharge 6)",
    "{@actSaveFail}":"<em>Failure:</em>",
    "{@actSaveSuccess}":"<em>Success:</em>",
    "{@actSaveSuccessOrFail}":"<em>Failure or Success:</em>",
    "{@actTrigger}":"<em>Trigger:</em>",
    "{@actResponse}":"<em>Response:</em>",
    "{@actSaveFail 1}":"<em>First Failure:</em>",
    "{@actSaveFail 2}":"<em>Second Failure:</em>",
    "{@actSaveFail 3}":"<em>Third Failure:</em>",
    "summonSpellLevel":"the spell's level",
	"{@hitYourSpellAttack}":"your spell attack modifier",
	"{@dcYourSpellSave}":"your spell save DC",
}
function parseMonsterStrings(string) {
	for (const [k,v] of Object.entries(attackMatches)) {
		if (string.includes(k)) string = string.replaceAll(k,v);
	}
	return parseStrings(string);
}
function parseSection(section,header) {
	if (!section) return "";
	let body = header || "";
	for (const entry of section) {
		entry.type = "entries";
        const parsedEntry = parseEntry(entry);
        body += entry?.type == "table" ? parsedEntry : `<div><p>${parsedEntry}</p></div>`;
		delete entry["type"];
    }
	return body
}
function getMonsterHTML(tempMonster) {
	const monster = evaluateMonsterCopies(tempMonster);
	let headerString = parseHeader(monster);
	let body = "";
	body += parseSection(monster.trait,"<h4>Traits</h4>");
	body += parseSection(monster.action,"<h4>Actions</h4>");
	body += parseSection(monster.bonus,"<h4>Bonus Actions</h4>");
	body += parseSection(monster.reaction,"<h4>Reactions</h4>");
	if (monster.legendary) {
		let legendaryActionHeader = "<h4>Legendary Actions</h4><p><em>";
		if (monster.legendaryHeader) {
			legendaryActionHeader += parseSection(monster.legendaryHeader,null);
		} else {
			legendaryActionHeader += "Legendary Action Uses: ";
			legendaryActionHeader += monster.legendaryActions || 3;
			if (monster.legendaryActionsLayer)
				legendaryActionHeader += " (" + monster.legendaryActionsLayer + " in lair)";
		}
		body += parseSection(monster.legendary,legendaryActionHeader+"</em></p>");
	}
	return parseMonsterStrings(`
    <div class="item-source" title="${DATATYPE.sourceDict[monster.source]}"><h3>${monster.source}</h3></div>
    <h3>${monster.name}</h3>
    ${headerString ? "<p><em>"+headerString+"</em></p>":""}
    <span></span>
    ${body}
    `);
}