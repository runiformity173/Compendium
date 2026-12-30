const DATATYPES = {
    SPELL: spellDataType,
    FEAT: featDataType,
    ITEM: itemDataType,
    MONSTER: monsterDataType,
}
let DATATYPE = DATATYPES.SPELL;
function setDatatype() {
    if ((location.href.split("?")[1] || "").split("#")[0] == "feat") DATATYPE = DATATYPES.FEAT;
    else if ((location.href.split("?")[1] || "").split("#")[0] == "item") DATATYPE = DATATYPES.ITEM;
    else if ((location.href.split("?")[1] || "").split("#")[0] == "monster") DATATYPE = DATATYPES.MONSTER;
    if (!location.href.includes("/view")) document.title = DATATYPE.siteTitle + " | Runiformity's Websites";
}
function testAll() {
	for (const item of DATATYPE.allItems) {
		const html = DATATYPE.getHTML(item);
		if (html.includes("ndefined") || html.includes("bject]")) {
            console.log(`http://localhost:5500/view/?${DATATYPE.name}#${DATATYPE.getName(item)}`);
        }
	}
}