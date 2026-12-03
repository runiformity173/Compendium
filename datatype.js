const DATATYPES = {
    SPELL: spellDataType,
    DEFAULT: {
        allItems: [1,2,3],
        compare: (a,b) => (a-b),
        getHTML: (num) => (`<p>${num}</p>`),
        getByName: (name) => name,
        getName: (a, b) => a,
        filterMatch: (num, filter) => (filter.field == "value" && filter.value == num),
        getFirstColumn: (num) => num,
        getSecondColumn: (num) => num,
        getThirdColumn: (num) => num,
        getFourthColumn: (num) => num,
        matchesSearch: (num, search) => String(num).includes(search),
        getHTMLId: (num) => "num "+num,
        
    },
}
let DATATYPE = DATATYPES.SPELL;