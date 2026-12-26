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
    "NXNYN":"any neutral alignment",
}
function parseAlignment(alignment) {
    if (typeof alignment[0] == "string") {
        return alignmentMap[alignment.join("")];
    } else {
        if (alignment[0].special) {return alignment[0].special;}
        let final = [];
        for (let i = 0;i < alignment.length;i++) {
            let temp = `${alignmentMap[alignment[i].alignment.join("")]}`;
            if (alignment[i].chance) temp += ` (${alignment[i].chance}%)`
            final.push(temp);
        }
        return listFormat(final,"or");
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
        header += " " + monster.type.type + ` (${monster.type.tags.map(o=>o.prefix?o.prefix + " " + o.tag:o).join(", ")})`
    } else if (monster.type) {
        header += " " + (monster.type.type || monster.type);
    } else {console.error("Monster without type:",getNameForMonster(monster));}
    if (monster.alignment) {
        header += ", " + parseAlignment(monster.alignment);
    }
    return capitalize(header);
}
function parseAC(monster) {
    let final = "";
    for (const i of monster.ac || "") {
        if (i.ac) {
            if (i.from) {
                final += `${i.ac} (${i.from.join(", ")})`
            } else if (i.condition) {
                let str = `${i.ac} ${i.condition}`;
                if (i.braces) str = " ("+str+")";
                else str = ", " + str;
                final += str;
            } else {
                console.error("Unable to parse AC object:",i);
            }
        } else if (i.special) {
            final += i.special;
        } else {
            final += i;
        }
    }
    return "<b>AC</b> " + (final || "\u2014") + "<br>";
}
function parseHP(monster) {
    let final = "";
    if (monster.hp?.special) {
        final = monster.hp.special;
    } else if (monster.hp?.average) {
        final = monster.hp.average;
        if (monster.hp.formula) {
            final += " (" + monster.hp.formula + ")"; 
        }
    } else if (!monster.hp) {
        final += "\u2014";
    } else {
        console.error("Unable to parse HP:",getNameForMonster(monster));
    }
    return "<b>HP</b> " + (final || "\u2014") + "<br>";
}
function getSpeedArray(monster) {
    
}
function parseSpeed(monster) {
    let final = [];
    for (const [speed, val] of Object.entries(monster.speed || {})) {
        let str = "";
        if (speed == "canHover" || speed == "alternate" || speed == "choose") {
            continue;
        } else if (speed != "walk") {
            str += capitalize(speed) + " ";
        }
        if (val.number) {
            str += val.number + " ft. " + val.condition;
        } else {
            str += val + " ft.";
        }
        final.push(str);
    }
    if (monster.speed?.choose) {
        final.push(capitalize(listFormat(monster.speed.choose.from,"or")) + " " + monster.speed.choose.amount + " ft. (DM's choice)");
    }
    if (monster.speed?.alternate) {
        for (const [speed,val] of Object.entries(monster.speed.alternate)) {
            for (const c of val) {
                if (c.condition) {
                    final.push((speed == "walk" ? "" : capitalize(speed)+" ") + c.number + " ft. " + c.condition);
                } else (console.error("Unable to parse alternate speeds for ",getNameForMonster(monster)));
            }
        }
    }
    return "<b>Speed</b> " + (final.join(", ") || "\u2014") + "<br>";
}
const attackMatches = {
    "{@atk mw}":"<em>Melee Weapon Attack:</em> ",
    "{@atk rw}":"<em>Ranged Weapon Attack:</em> ",
    "{@atk mw,rw}":"<em>Melee or Ranged Weapon Attack:</em> ",
    "{@atk ms}":"<em>Melee Spell Attack:</em> ",
    "{@atk rs}":"<em>Ranged Spell Attack:</em> ",
    "{@atk ms,rs}":"<em>Melee or Ranged Spell Attack:</em> ",
    "{@atk m}":"<em>Melee Attack:</em> ",
    "{@atk m,r}":"<em>Melee or Ranged Attack:</em> ",
    "{@atk r}":"<em>Ranged Attack:</em> ",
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
    "{@recharge 4}":"(Recharge 4–6)",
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
    monster.pb = crToProfBonusMap[monster.cr] || 0;
	let headerString = parseHeader(monster);
	let body = "";
    body += "<p>";
    body += parseAC(monster);
    body += parseHP(monster);
    body += parseSpeed(monster);
    body += "</p>";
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