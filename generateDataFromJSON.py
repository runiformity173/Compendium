import json
final = ""
affiliates = {"WoW"}

with open("data/books.json","r") as fl:
    books = json.load(fl)["book"]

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
    spell["classes"] = list(srcs)
    src = spell["source"]
    if src in foundSources: foundSources[src] += 1
    else: foundSources[src] = 1
    

final += "const spells = " + json.dumps(spells) + ";\n"

with open("data/feats.json","r") as fl:
    feats = json.load(fl)["feat"]
feats = [i for i in feats if i["source"] not in affiliates]
foundFeatSources = {}
for feat in feats:
    src = feat["source"]
    if src in foundFeatSources: foundFeatSources[src] += 1
    else: foundFeatSources[src] = 1
featSourceDict = {}
for book in books:
    if book["source"] not in foundFeatSources: continue
    featSourceDict[book["source"]] = book["name"]

featSourceDict = dict(sorted(featSourceDict.items(),key=lambda x:(-foundFeatSources[x[0]],x[0])))
with open("data/feats.js","w") as fl:
    fl.write("const feats = " + json.dumps(feats) + ";\n" + 
             "const featSources = " + json.dumps(featSourceDict) + ";\n")

sourceDict = {}

for book in books:
    if book["source"] not in foundSources: continue
    sourceDict[book["source"]] = book["name"]
sourceDict["IDRotF"] = "Icewind Dale: Rime of the Frostmaiden"
sourceDict["LLK"] = "Lost Laboratory of Kwalish"
sourceDict["AitFR-AVT"] = "Adventures in the Forgotten Realms: A Verdant Tomb"

sourceDict = dict(sorted(sourceDict.items(),key=lambda x:(-foundSources[x[0]],x[0])))

final += "const sourceSpellDict = " + json.dumps(sourceDict) + ";\n"

with open("data/spells.js","w") as fl:
    fl.write(final)