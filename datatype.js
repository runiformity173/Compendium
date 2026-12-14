const DATATYPES = {
    SPELL: spellDataType,
    FEAT: featDataType,
    ITEM: itemDataType,
}
let DATATYPE = DATATYPES.SPELL;
function setDatatype() {
    if ((location.href.split("?")[1] || "").split("#")[0] == "feat") DATATYPE = DATATYPES.FEAT;
    else if ((location.href.split("?")[1] || "").split("#")[0] == "item") DATATYPE = DATATYPES.ITEM;
    if (!location.href.includes("/view")) document.title = DATATYPE.siteTitle + " | Runiformity's Websites";
}