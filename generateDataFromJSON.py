affiliates = {"WoW","TLotRR","ExE'24","ICC","ToB1'23","NWB","NS","FoEQ","CoE"}
import json
with open("data/books.json","r") as fl:
    books = json.load(fl)["book"]
with open("data/adventures.json","r") as fl:
    books.extend(json.load(fl)["adventure"])
books += [
    {
        "name": "Tales from the Yawning Portal",
        "source": "TftYP",
    },
    {
        "name": "The Rise of Tiamat Online Supplement",
        "source": "RoTOS",
    },
    {
        "name": "The Rise of Tiamat Online Supplement",
        "source": "RoTOS",
    },
    {
        "name":"Honor Among Thieves: Legendary Magic Items",
        "source":"HAT-LMI",
    },
    {
        "name":"Monstrous Compendium Volume 2: Dragonlance Creatures",
        "source":"MCV2DC",
    },
    {
        "name":"Monstrous Compendium Volume 3: Minecraft Creatures",
        "source":"MCV3MC",
    },
    {
        "name":"Misplaced Monsters: Volume 2",
        "source":"MisMV2",
    },
    {
        "name":"Misplaced Monsteres: Volume 1",
        "source":"MisMV1",
    },
    {
        "name":"Vecna Dossier",
        "source":"VD",
    },
    {
        "name":"Mordenkainen's Fiendish Folio",
        "source":"MFF",
    },
    {
        "name":"Project_Lamordia",
        "source":"PL",
    },
    {
        "name":"Sapphire Anniversary Dice Set",
        "source":"SADS",
    },
    {
        "name":"Essentials Kit",
        "source":"ESK",
    },
]
from scripts import generateSpellData
from scripts import generateFeatData
from scripts import generateItemData
from scripts import generateMonsterData
generateSpellData.generate(books, affiliates, json)
generateFeatData.generate(books, affiliates, json)
generateItemData.generate(books, affiliates, json)
generateMonsterData.generate(books, affiliates, json)