def generate(books, affiliates, json):
    final = ""

    with open("data/spells/index.json","r") as fl:
        index = json.load(fl)
    spells = []
    for key in index:
        with open("data/spells/"+index[key],"r") as fl:
            spells.extend(json.load(fl)["spell"])

    foundSources = {}
    spells = [i for i in spells if i["source"] not in affiliates]
    with open("data/spells/sources.json","r") as fl:
        spellClasses = json.load(fl)
    for spell in spells:
        srcs = set()
        try:
            for cls in spellClasses[spell["source"]][spell["name"]]["classVariant"]:
                srcs.add(cls["name"])
        except:
            pass
        try:
            for cls in spellClasses[spell["source"]][spell["name"]]["class"]:
                srcs.add(cls["name"])
        except:
            pass
        spell["classes"] = list(sorted(srcs))
        src = spell["source"]
        if src in foundSources: foundSources[src] += 1
        else: foundSources[src] = 1
        

    final += "const spells = " + json.dumps(spells) + ";\n"

    sourceDict = {}

    for book in books:
        if book["source"] not in foundSources: continue
        sourceDict[book["source"]] = book["name"]

    sourceDict = dict(sorted(sourceDict.items(),key=lambda x:(-foundSources[x[0]],x[0])))

    final += "const sourceSpellDict = " + json.dumps(sourceDict) + ";\n"

    with open("data/spells.js","w") as fl:
        fl.write(final)