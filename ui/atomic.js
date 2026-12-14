(()=>{
if(window.afterdarkAtomic)return;
const items=/*LOCAL_ITEMS*/[],game='Atomic Heart (2023)',by=id=>document.getElementById(id)
const grid=by('grid'),count=by('count'),title=by('title')
if(!grid||!count||!title)return
// Start Live gallery in its built-in per-game A–Z mode.
const sortMenu=by('order')
const alphabetical=sortMenu&&Array.from(sortMenu.options).find(option=>/^A\s*[-–—]\s*Z$/i.test(option.text.trim()))
if(alphabetical)sortMenu.selectedIndex=alphabetical.index
if(typeof data!=='undefined' && Array.isArray(data) && typeof download==='function' && typeof preview==='function' && typeof render==='function'){
 const locations={"1 PATH Plaza":[108,"https://gtwfilesie.grandtheftwiki.com/1PATHPlaza-GTAIV-exterior.png","gta-iv-1-path-plaza"],"1180 Raymond Blvd":[109,"https://gtwfilesie.grandtheftwiki.com/1180RaymondBlvd-GTAIV-aerialview-exterior.png","gta-iv-1180-raymond-blvd"],"Acter":[82,"https://gtwfilesie.grandtheftwiki.com/Acter-GTAIV.png","gta-iv-acter"],"Acter Industrial Park":[9,"https://gtwfilesie.grandtheftwiki.com/ActerIndustrialPark-GTAIV.png","gta-iv-acter-industrial-park"],"Acter Industrial Park Police Station":[110,"https://gtwfilesie.grandtheftwiki.com/ActerIndustrialParkpolicedepartment-GTAIV-exterior.jpg","gta-iv-acter-industrial-park-police-station"],"Acter Police Station":[111,"https://gtwfilesie.grandtheftwiki.com/Acterpolicedepartment-GTAIV-exterior.jpg","gta-iv-acter-police-station"],"Alderney":[83,"https://gtwfilesie.grandtheftwiki.com/BoothTunnel-GTAIV-Alderneyend.jpg","gta-iv-alderney"],"Alderney Casino":[84,"https://gtwfilesie.grandtheftwiki.com/AlderneyCasino-GTAIV-exterior.png","gta-iv-alderney-casino"],"Alderney Safehouse":[112,"https://gtwfilesie.grandtheftwiki.com/Alderneysafehouse-GTA4-exterior.jpg","gta-iv-alderney-safehouse"],"Alderney State Correctional Facility":[85,"https://gtwfilesie.grandtheftwiki.com/AlderneyStateCorrectionalFacility-GTAIV-exterior.png","gta-iv-alderney-state-correctional-facility"],"Algonquin":[27,"https://gtwfilesie.grandtheftwiki.com/Algonquin-GTAIV-panorama-night.png","gta-iv-algonquin"],"Bahama Mamas":[12,"https://gtwfilesie.grandtheftwiki.com/BahamaMamas-GTAIV-exterior.jpg","gta-iv-bahama-mamas"],"Berchem":[86,"https://gtwfilesie.grandtheftwiki.com/Berchem-GTAIV-southwestwards.jpg","gta-iv-berchem"],"Bohan":[71,"https://gtwfilesie.grandtheftwiki.com/Bohan-GTAIV-elevatedtrain.jpg","gta-iv-bohan"],"Boulevard":[72,"https://gtwfilesie.grandtheftwiki.com/Boulevard-GTAIV-southeastwards.jpg","gta-iv-boulevard"],"Broker":[53,"https://gtwfilesie.grandtheftwiki.com/BrokerBridge-GTAIV-streetlevel.jpg","gta-iv-broker"],"Broker Safehouse":[113,"https://gtwfilesie.grandtheftwiki.com/Brokersafehouse-GTAIV-exterior.jpg","gta-iv-broker-safehouse"],"Cerveza Heights":[64,"https://gtwfilesie.grandtheftwiki.com/CervezaHeights-GTAIV-westwards.jpg","gta-iv-cerveza-heights"],"Chase Point":[73,"https://gtwfilesie.grandtheftwiki.com/ChasePoint-GTAIV-southwestwards.jpg","gta-iv-chase-point"],"City Hall":[28,"https://gtwfilesie.grandtheftwiki.com/CityHallreplica-GTAIV-exterior.jpg","gta-iv-city-hall"],"Civic Citadel":[154,"https://gtwfilesie.grandtheftwiki.com/MunicipalBuildingreplica-GTAIV-exterior.jpg","gta-iv-civic-citadel"],"Cleethorpes Tower":[114,"https://gtwfilesie.grandtheftwiki.com/CleethorpesTower-GTAIV-exterior.jpg","gta-iv-cleethorpes-tower"],"Colony Island":[30,"https://gtwfilesie.grandtheftwiki.com/ColonyIsland-GTAIV-northwestwards.jpg","gta-iv-colony-island"],"Dukes":[65,"https://gtwfilesie.grandtheftwiki.com/MeadowsPark-GTAIV-Monoglobe.jpg","gta-iv-dukes"],"Dukes Bay":[115,"https://gtwfilesie.grandtheftwiki.com/DukesBayBridge-GTAIV-northwards.jpg","gta-iv-dukes-bay"],"East Borough Bridge":[117,"https://gtwfilesie.grandtheftwiki.com/EastBoroughBridge-GTAIV-panorama.jpg","gta-iv-east-borough-bridge"],"East Holland":[31,"https://gtwfilesie.grandtheftwiki.com/EastHolland-GTAIV-northeastwards.jpg","gta-iv-east-holland"],"East Holland Police Station":[118,"https://gtwfilesie.grandtheftwiki.com/EastHollandpolicedepartment-GTAIV-exterior.jpg","gta-iv-east-holland-police-station"],"East Hook":[55,"https://gtwfilesie.grandtheftwiki.com/EastHook-GTAIV-southwards.jpg","gta-iv-east-hook"],"East Island City":[66,"https://gtwfilesie.grandtheftwiki.com/EastIslandCity-GTAIV-eastwards.jpg","gta-iv-east-island-city"],"East Island City Police Station":[119,"https://gtwfilesie.grandtheftwiki.com/EastIslandCitypolicedepartment-GTAIV-exterior.jpg","gta-iv-east-island-city-police-station"],"Easton":[32,"https://gtwfilesie.grandtheftwiki.com/Easton-GTAIV-northwards.jpg","gta-iv-easton"],"Exchange Place Center":[120,"https://gtwfilesie.grandtheftwiki.com/Exchange_Place_Center_GTA_2.png","gta-iv-exchange-place-center"],"Fishmarket North":[33,"https://gtwfilesie.grandtheftwiki.com/FishmarketNorth-GTAIV-southwestwards.jpg","gta-iv-fishmarket-north"],"Fortside":[74,"https://gtwfilesie.grandtheftwiki.com/Fortside-GTAIV-eastwards.jpg","gta-iv-fortside"],"Fortside Police Station":[121,"https://gtwfilesie.grandtheftwiki.com/Fortsidepolicedepartment-GTAIV-exterior.jpg","gta-iv-fortside-police-station"],"Francis International Airport Fire Station in GTA IV Era":[122,"https://gtwfilesie.grandtheftwiki.com/FIAfiredepartment-GTAIV-exterior.jpg","gta-iv-francis-international-airport-fire-station-in-gta-iv-era"],"Francis International Airport Police Station":[123,"https://gtwfilesie.grandtheftwiki.com/FIApolicedepartment-GTAIV-exterior.jpg","gta-iv-francis-international-airport-police-station"],"Funland":[124,"https://gtwfilesie.grandtheftwiki.com/FireflyIsland-GTAIV-Funland-east.jpg","gta-iv-funland"],"GetaLife Building":[34,"https://gtwfilesie.grandtheftwiki.com/GetaLifeBuilding-GTAIV-exterior.jpg","gta-iv-getalife-building"],"Golden Pier":[125,"https://gtwfilesie.grandtheftwiki.com/Golden_Pier_%28GTA4%29_%28exterior%2C_southwestwards%29.jpg","gta-iv-golden-pier"],"Grand Easton Terminal":[18,"https://gtwfilesie.grandtheftwiki.com/GrandEastonTerminal-GTAIV-exterior.jpg","gta-iv-grand-easton-terminal"],"Harborside Plaza 10":[126,"https://gtwfilesie.grandtheftwiki.com/HarborsidePlaza10-GTAIV-exterior.png","gta-iv-harborside-plaza-10"],"Hatton Gardens":[35,"https://gtwfilesie.grandtheftwiki.com/HattonGardens-GTAIV-southwestwards.jpg","gta-iv-hatton-gardens"],"Hickey Bridge":[127,"https://gtwfilesie.grandtheftwiki.com/HickeyBridge-GTAIV.jpg","gta-iv-hickey-bridge"],"Hove Beach Police Station":[128,"https://gtwfilesie.grandtheftwiki.com/HoveBeachpolicedepartment-GTAIV-exterior.jpg","gta-iv-hove-beach-police-station"],"Industrial":[75,"https://gtwfilesie.grandtheftwiki.com/Industrial-GTAIV-northeastwards.jpg","gta-iv-industrial"],"International Online Unlimited":[88,"https://gtwfilesie.grandtheftwiki.com/International_Online_Unlimited.png","gta-iv-international-online-unlimited"],"Kakagawa Building":[89,"https://gtwfilesie.grandtheftwiki.com/Kakagawa-GTAIV-AlderneyCity-exterior.png","gta-iv-kakagawa-building"],"Lancaster":[36,"https://gtwfilesie.grandtheftwiki.com/Terroil-GTAIV-Lancasterstation.jpg","gta-iv-lancaster"],"Lancet":[37,"https://gtwfilesie.grandtheftwiki.com/Lancet-GTAIV-southwards.jpg","gta-iv-lancet"],"Leaper's Bridge":[129,"https://gtwfilesie.grandtheftwiki.com/Leaper%27sBridge-GTAIV.jpg","gta-iv-leaper-s-bridge"],"Leftwood":[90,"https://gtwfilesie.grandtheftwiki.com/Leftwood-GTAIV.png","gta-iv-leftwood"],"Leftwood Police Station":[130,"https://gtwfilesie.grandtheftwiki.com/Leftwoodpolicedepartment-GTAIV-exterior.jpg","gta-iv-leftwood-police-station"],"Liberty City":[57,"https://gtwfilesie.grandtheftwiki.com/LibertyCity-GTAIV-skyline-sunset.jpg","gta-iv-liberty-city"],"Liberty State Pavilion Towers":[131,"https://gtwfilesie.grandtheftwiki.com/MeadowsPark-GTAIV-LibertyStatePavillionTowers.jpg","gta-iv-liberty-state-pavilion-towers"],"Little Bay":[76,"https://gtwfilesie.grandtheftwiki.com/LittleBay-GTAIV-southwestwards.jpg","gta-iv-little-bay"],"Lower Easton":[38,"https://gtwfilesie.grandtheftwiki.com/LowerEaston-GTAIV-northeastwards.jpg","gta-iv-lower-easton"],"Lower Easton Police Station":[132,"https://gtwfilesie.grandtheftwiki.com/LowerEastonpolicedepartment-GTAIV-exterior.jpg","gta-iv-lower-easton-police-station"],"Luis' Apartment":[133,"https://gtwfilesie.grandtheftwiki.com/Northwoodapartment-TBOGT-exterior.jpg","gta-iv-luis-apartment"],"Meadow Hills":[67,"https://gtwfilesie.grandtheftwiki.com/MeadowHills-GTAIV-northeastwards.jpg","gta-iv-meadow-hills"],"Meadows Park":[68,"https://gtwfilesie.grandtheftwiki.com/MeadowsPark-GTAIV-northeastwards.jpg","gta-iv-meadows-park"],"Middle Park":[5,"https://gtwfilesie.grandtheftwiki.com/MiddlePark-GTAIV-southwestwards.jpg","gta-iv-middle-park"],"Middle Park East":[39,"https://gtwfilesie.grandtheftwiki.com/MiddleParkEast-GTAIV-eastwards.jpg","gta-iv-middle-park-east"],"Middle Park East Police Station":[134,"https://gtwfilesie.grandtheftwiki.com/MiddleParkEastpolicedepartment-GTAIV-exterior.jpg","gta-iv-middle-park-east-police-station"],"Middle Park East Safehouse":[135,"https://gtwfilesie.grandtheftwiki.com/MiddleParkEastsafehouse-GTAIV-exterior.jpg","gta-iv-middle-park-east-safehouse"],"Middle Park West":[40,"https://gtwfilesie.grandtheftwiki.com/MiddleParkWest-GTAIV-southeastwards.jpg","gta-iv-middle-park-west"],"National Newark Building":[91,"https://gtwfilesie.grandtheftwiki.com/NationalNewarkBuilding-GTAIV-exterior.png","gta-iv-national-newark-building"],"Normandy":[92,"https://gtwfilesie.grandtheftwiki.com/Normandy-GTAIV.png","gta-iv-normandy"],"North Holland":[41,"https://gtwfilesie.grandtheftwiki.com/NorthHolland-GTAIV-westwards.jpg","gta-iv-north-holland"],"Northern Gardens":[77,"https://gtwfilesie.grandtheftwiki.com/NorthernGardens-GTAIV-northwestwards.jpg","gta-iv-northern-gardens"],"Northern Gardens Fire Station":[136,"https://gtwfilesie.grandtheftwiki.com/NorthernGardensfiredepartment-GTAIV-exterior.jpg","gta-iv-northern-gardens-fire-station"],"Northern Gardens Police Station":[137,"https://gtwfilesie.grandtheftwiki.com/NorthernGardenspolicedepartment-GTAIV-exterior.jpg","gta-iv-northern-gardens-police-station"],"Northwood Heights Bridge":[138,"https://gtwfilesie.grandtheftwiki.com/NorthwoodHeightsBridge-GTAIV.jpg","gta-iv-northwood-heights-bridge"],"Platypus":[139,"https://gtwfilesie.grandtheftwiki.com/Liberty_docks.jpg","gta-iv-platypus"],"Playboy X's Penthouse":[140,"https://gtwfilesie.grandtheftwiki.com/PlayboyX%27spenthouse-GTAIV-exterior.jpg","gta-iv-playboy-x-s-penthouse"],"Presidents City":[42,"https://gtwfilesie.grandtheftwiki.com/PresidentsCity-GTAIV-northeastwards.jpg","gta-iv-presidents-city"],"Purgatory":[43,"https://gtwfilesie.grandtheftwiki.com/Purgatory-GTAIV-southeastwards.jpg","gta-iv-purgatory"],"RON Building":[93,"https://gtwfilesie.grandtheftwiki.com/RONBuilding-GTAIV.png","gta-iv-ron-building"],"Rotterdam Hill Fire Station":[141,"https://gtwfilesie.grandtheftwiki.com/RotterdamHillfiredepartment-GTAIV-exterior.jpg","gta-iv-rotterdam-hill-fire-station"],"Rubin Swinger Basketball Courts":[44,"https://gtwfilesie.grandtheftwiki.com/RubinSwingerBasketballCourts-GTAIV.png","gta-iv-rubin-swinger-basketball-courts"],"Schlongberg Sachs":[94,"https://gtwfilesie.grandtheftwiki.com/SchlongbergSachs-GTAIV-AlderneyCity-exterior.png","gta-iv-schlongberg-sachs"],"South Bohan Safehouse":[142,"https://gtwfilesie.grandtheftwiki.com/SouthBohansafehouse-GTAIV-exterior.jpg","gta-iv-south-bohan-safehouse"],"South Slopes Police Station":[143,"https://gtwfilesie.grandtheftwiki.com/SouthSlopespolicedepartment-GTAIV-exterior.jpg","gta-iv-south-slopes-police-station"],"Star Junction Police Station":[144,"https://gtwfilesie.grandtheftwiki.com/StarJunctionpolicedepartment-GTAIV-exterior.jpg","gta-iv-star-junction-police-station"],"Statue of Happiness":[45,"https://gtwfilesie.grandtheftwiki.com/StatueofHappiness-GTAIV-northwestside.jpg","gta-iv-statue-of-happiness"],"Steinway Park":[145,"https://gtwfilesie.grandtheftwiki.com/SteinwayPark-GTAIV-northeastwards.jpg","gta-iv-steinway-park"],"Suffolk":[46,"https://gtwfilesie.grandtheftwiki.com/Suffolk-GTAIV-westwards.jpg","gta-iv-suffolk"],"Suffolk Police Station":[146,"https://gtwfilesie.grandtheftwiki.com/Suffolkpolicedepartment-GTAIV-exterior.jpg","gta-iv-suffolk-police-station"],"The Skyline Condominiums":[148,"https://gtwfilesie.grandtheftwiki.com/Skyline_Condos_2.png","gta-iv-the-skyline-condominiums"],"Triangle Building":[149,"https://gtwfilesie.grandtheftwiki.com/TriangleBuilding-GTAIV-ColumbusAveside.jpg","gta-iv-triangle-building"],"Tudor":[95,"https://gtwfilesie.grandtheftwiki.com/Tudor-GTAIV.png","gta-iv-tudor"],"Varsity Heights":[47,"https://gtwfilesie.grandtheftwiki.com/VarsityHeights-GTAIV-northeastwards.jpg","gta-iv-varsity-heights"],"Varsity Heights Police Station":[150,"https://gtwfilesie.grandtheftwiki.com/VarsityHeightspolicedepartment-GTAIV-exterior.jpg","gta-iv-varsity-heights-police-station"],"Welham Parkway":[151,"https://gtwfilesie.grandtheftwiki.com/WelhamParkway-GTA4-lake.jpg","gta-iv-welham-parkway"],"West River":[152,"https://gtwfilesie.grandtheftwiki.com/HickeyBridge-GTAIV.jpg","gta-iv-west-river"],"Westdyke":[97,"https://gtwfilesie.grandtheftwiki.com/Westdyke-GTAIV.png","gta-iv-westdyke"],"Westminster":[48,"https://gtwfilesie.grandtheftwiki.com/Westminster-GTAIV-northeastwards.jpg","gta-iv-westminster"],"Westminster Police Station":[153,"https://gtwfilesie.grandtheftwiki.com/Westminsterpolicedepartment-GTAIV-exterior.jpg","gta-iv-westminster-police-station"],"Willis":[69,"https://gtwfilesie.grandtheftwiki.com/Willis-GTAIV-northwards.jpg","gta-iv-willis"],"Woodworld Building":[29,"https://gtwfilesie.grandtheftwiki.com/CivicCitadel-GTAIV-exterior.jpg","gta-iv-woodworld-building"],"Zirconium Building":[49,"https://gtwfilesie.grandtheftwiki.com/ZirconiumBuilding-GTAIV-exterior.jpg","gta-iv-zirconium-building"]}
 locations['Dukes Park']=['park','https://wikiassets.net/gta-wiki-aef1ab/images/0cc05cf11345a05afa393acc04b6cff3.webp','gta-iv-dukes-park']
 locations['Tudor Bridge']=['bridge','https://wikiassets.net/gta-wiki-aef1ab/images/f3467350dcd4c2690192c719470810a0.webp','gta-iv-tudor-bridge']
 const sanAndreas={"Los Santos Storm Drain": [null, "https://static.wikia.nocookie.net/gtawiki/images/d/df/JustBusiness-GTASA-SS77.png/revision/latest?cb=20190407092617", "gtasa-los-santos-storm-drain"], "Easter Tunnel": [null, "https://gtwfilesie.grandtheftwiki.com/EasterTunnel-GTASA-mouth.jpg", "gtasa-easter-tunnel"], "El Castillo del Diablo": [null, "https://gtwfilesie.grandtheftwiki.com/ElCastillodelDiablo-GTASA.jpg", "gtasa-el-castillo-del-diablo"], "El Quebrados": [null, "https://gtwfilesie.grandtheftwiki.com/ElQuebrados-GTASA-southwestwards.jpg", "gtasa-el-quebrados"], "Fallen Tree": [null, "https://gtwfilesie.grandtheftwiki.com/FallenTree-GTASA-freightdepot.jpg", "gtasa-fallen-tree"], "Fern Ridge": [null, "https://gtwfilesie.grandtheftwiki.com/FernRidge-GTASA-northwestwards.jpg", "gtasa-fern-ridge"], "Fisher's Lagoon": [null, "https://gtwfilesie.grandtheftwiki.com/Fisher%27sLagoon-GTASA.jpg", "gtasa-fisher-s-lagoon"], "Flint County": [null, "https://gtwfilesie.grandtheftwiki.com/FlintCounty-GTASA.jpg", "gtasa-flint-county"], "Flint Intersection": [null, "https://gtwfilesie.grandtheftwiki.com/FlintIntersection-GTASA.jpg", "gtasa-flint-intersection"], "Flint Range": [null, "https://gtwfilesie.grandtheftwiki.com/FlintRange-GTASA-northwards.jpg", "gtasa-flint-range"], "Flint Water": [null, "https://gtwfilesie.grandtheftwiki.com/FlintWater-GTASA.jpg", "gtasa-flint-water"], "Fort Carson": [null, "https://gtwfilesie.grandtheftwiki.com/FortCarson-GTASA-aerial-southeastwards.jpg", "gtasa-fort-carson"], "Green Palms": [null, "https://gtwfilesie.grandtheftwiki.com/GreenPalms-GTASA.jpg", "gtasa-green-palms"], "Hampton Barns": [null, "https://gtwfilesie.grandtheftwiki.com/HamptonBarns-GTASA.jpg", "gtasa-hampton-barns"], "Hanky Panky Point": [null, "https://gtwfilesie.grandtheftwiki.com/HankypankyPoint-GTASA-westwards.jpg", "gtasa-hanky-panky-point"], "Hilltop Farms": [null, "https://gtwfilesie.grandtheftwiki.com/HilltopFarm-GTASA-northeastwards.jpg", "gtasa-hilltop-farms"], "Hunter Quarry": [null, "https://gtwfilesie.grandtheftwiki.com/HunterQuarry-GTASA.jpg", "gtasa-hunter-quarry"], "Las Barrancas": [null, "https://gtwfilesie.grandtheftwiki.com/LasBarrancas-GTASA.jpg", "gtasa-las-barrancas"], "Las Brujas": [null, "https://gtwfilesie.grandtheftwiki.com/LasBrujas-GTASA-southwestwards.jpg", "gtasa-las-brujas"], "Las Payasadas": [null, "https://gtwfilesie.grandtheftwiki.com/LasPayasadas-GTASA.jpg", "gtasa-las-payasadas"], "Leafy Hollow": [null, "https://gtwfilesie.grandtheftwiki.com/LeafyHollow-GTASA.jpg", "gtasa-leafy-hollow"], "Lil' Probe'Inn": [null, "https://gtwfilesie.grandtheftwiki.com/Lil%27Probe%27Inn-GTASA-exterior.jpg", "gtasa-lil-probe-inn"], "Los Santos Inlet": [null, "https://gtwfilesie.grandtheftwiki.com/LosSantosInlet-GTASA-northwestwards.jpg", "gtasa-los-santos-inlet"], "Montgomery": [null, "https://gtwfilesie.grandtheftwiki.com/Montgomery-GTASA.jpg", "gtasa-montgomery"], "Montgomery Intersection": [null, "https://gtwfilesie.grandtheftwiki.com/MontgomeryIntersection-GTASA.jpg", "gtasa-montgomery-intersection"], "Mount Chiliad": [null, "https://gtwfilesie.grandtheftwiki.com/MountChiliad-GTASA.jpg", "gtasa-mount-chiliad"], "No Fly Zone (Area 69)": [null, "https://gtwfilesie.grandtheftwiki.com/Area69-GTASA.jpg", "gtasa-no-fly-zone-area-69"], "North Rock": [null, "https://gtwfilesie.grandtheftwiki.com/NorthstarRock-GTASA-westwards.jpg", "gtasa-north-rock"], "Octane Springs": [null, "https://gtwfilesie.grandtheftwiki.com/OctaneSprings-GTASA.jpg", "gtasa-octane-springs"], "Palomino Creek": [null, "https://gtwfilesie.grandtheftwiki.com/PalominoCreek-GTASA.jpg", "gtasa-palomino-creek"], "RC Battle Ground": [null, "https://gtwfilesie.grandtheftwiki.com/NewModelArmy-GTASA2.png", "gtasa-rc-battle-ground"], "Red County": [null, "https://gtwfilesie.grandtheftwiki.com/RedCounty-GTASA.jpg", "gtasa-red-county"], "Regular Tom": [null, "https://gtwfilesie.grandtheftwiki.com/RegularTom-GTASA.jpg", "gtasa-regular-tom"], "Robada Intersection": [null, "https://gtwfilesie.grandtheftwiki.com/RobadaIntersection-GTASA.jpg", "gtasa-robada-intersection"], "San Andreas": [null, "https://gtwfilesie.grandtheftwiki.com/LosSantos-GTASA-sunrise.jpg", "gtasa-san-andreas"], "San Andreas Sound": [null, "https://gtwfilesie.grandtheftwiki.com/SanAndreasSound-GTASA-FallowBridge.jpg", "gtasa-san-andreas-sound"], "San Fierro Bay": [null, "https://gtwfilesie.grandtheftwiki.com/SanFierroBay-GTASA.jpg", "gtasa-san-fierro-bay"], "Shady Cabin": [null, "https://gtwfilesie.grandtheftwiki.com/ShadyCabin-GTASA.jpg", "gtasa-shady-cabin"], "Shady Creeks": [null, "https://gtwfilesie.grandtheftwiki.com/ShadyCreeks-GTASA.jpg", "gtasa-shady-creeks"], "Sherman Dam": [null, "https://gtwfilesie.grandtheftwiki.com/ShermanDam-GTASA.jpg", "gtasa-sherman-dam"], "Sherman Reservoir": [null, "https://gtwfilesie.grandtheftwiki.com/ShermanReservoir-GTASA.jpg", "gtasa-sherman-reservoir"], "Snake Farm": [null, "https://gtwfilesie.grandtheftwiki.com/SnakeFarm-GTA-SA.jpg", "gtasa-snake-farm"], "The Big Ear": [null, "https://gtwfilesie.grandtheftwiki.com/TheBigEar-GTASA.jpg", "gtasa-the-big-ear"], "The Farm": [null, "https://gtwfilesie.grandtheftwiki.com/TheFarm-GTASA-farmhouse.jpg", "gtasa-the-farm"], "The Panopticon": [null, "https://gtwfilesie.grandtheftwiki.com/ThePanopticon-GTASA-southwards.jpg", "gtasa-the-panopticon"], "The Sherman Dam": [null, "https://gtwfilesie.grandtheftwiki.com/ShermanDam-GTASA.jpg", "gtasa-the-sherman-dam"], "Tierra Robada": [null, "https://gtwfilesie.grandtheftwiki.com/TierraRobada-GTASA.jpg", "gtasa-tierra-robada"], "Valle Ocultado": [null, "https://gtwfilesie.grandtheftwiki.com/ValleOcultado-GTASA.jpg", "gtasa-valle-ocultado"], "Verdant Meadows": [null, "https://gtwfilesie.grandtheftwiki.com/VerdantMeadows-GTASA-aircraftgarage.jpg", "gtasa-verdant-meadows"], "Verdant Meadows Aircraft Graveyard": [null, "https://gtwfilesie.grandtheftwiki.com/VerdantMeadows-GTASA-westward.jpg", "gtasa-verdant-meadows-aircraft-graveyard"], "Whetstone": [null, "https://gtwfilesie.grandtheftwiki.com/ShadyCreeks-GTASA.jpg", "gtasa-whetstone"], "World's Largest Cock": [null, "https://gtwfilesie.grandtheftwiki.com/Pecker%27sFeed%26Seed-GTASA-chicken.jpg", "gtasa-world-s-largest-cock"]}
 // The hosted gallery resets its page size on navigation, search and sorting.
 // Render the complete filtered list each time, keeping native lazy image loading.
 if(typeof limit==='number'&&by('more')){
   const renderGallery=render
   by('more').style.display='none'
   render=function(...args){
     limit=data.length
     return renderGallery.apply(this,args)
   }
 }
 const priorDownload=download,priorPreview=preview
 const zoneTab='S.T.A.L.K.E.R. 2'
 const zoneGame=zoneTab+': Heart of Chornobyl (2024)'
 // Original Steam screenshots. Negative IDs keep saved items independent of catalogue growth.
 const zoneShots=[
   [-164332000, "Forest Ambush", "6467b08ef0929424e016dc9ac613656f2119f9a0", "83243cb9cb01dc208e1559cfc6e4edbf488034fc4696035f54a9b750e4564220"],
   [-164332001, "Duga at Sunset", "dc84227622e39f7af2595cddcab10f131b3640c3", "f1d5c013fa9f8dfe21766cfe5f4e0be291072b61a55d05249896e257d017764d"],
   [-164332002, "Underground Encounter", "343b6833c0c0e565c92db8d73a4863ceece7d450", "c88e3bd50298b309ce4aea0b08e032ce895ae17a56374a7541ba7851bf2f21e7"],
   [-164332003, "The Monitor Room", "17db0dd4dd94dc4ae9a6cf142f6ec75365ad42d5", "1157f6a55411125876d74203d67325719146f3098f91fa9caff7bdf59040cb5a"],
   [-164332004, "Abandoned Classroom", "f3c2e3184bce5e28d930f4a02df37065c4094d1a", "d540b050dfbdde718ee1f5aecc6a68dfff829244ee72bb1c7608c4e2a9ea04b2"],
   [-164332005, "Rail Yard at Dusk", "6c2eb259419a9c1c07fcfa80fc92b89545d919e8", "126a8c25b2c8ccfcdb343603f70c861ff03ff237f83c065cc75c3fe8386462f5"],
   [-164332006, "Emerald Glow", "c66c2891f7e896b7b3669a97010e78d7efb36ffa", "cede5ef543501dbfb067a4ed98663005f5141ccdb44e487694cc053f7a23a825"],
   [-164332007, "Sunlit Ruins", "6dd918e8d8fd9697b281cffa9ca3d8935f5d870d", "8b03a0a19a8428f0866a97dd9d69628753efe1fccc0704c7aefe3c81715f8b3d"],
   [-164332008, "Campfire in the Zone", "28348ef8b3778e997c3577420063fef4a06c2c6b", "02dfdac9e7fa08c5ab597cca785520dfab72a02aa80d89af2a77279552d4392b"],
   [-164332009, "Gravity Storm", "54b6c2abef1f91cdcfae36dc707da28034ee239d", "5d3ed3e96552b747e4aa2c43767d3419188dfb4b059b794bced197da8f07ff95"]
 ]
 const hopeShots=[
   [-376502009, "Reactor Skyline", "22b35c823c6522c48ca5a8b8ec21c0e340ca16aa", "e6887ef1c7e56d5421ccce0c6f0c19d4db0b16b6d949ae60ac2cb1182eb6069b"],
   [-376502003, "Sunset over the Plant", "7d097799c4ccbfaee5ecee2edbbec0c2f9e8d3e8", "fadeab79db46323e4641bc6cc1a44a445e36a02de73d194360d46ece85edcb61"],
   [-376502010, "Red Flare", "d0d3db76e88b0af4c6d04a770957083b2fec23f1", "1285b141c44d09b18852f81eb26d167f2d93fac42b495f727ca2a46cbcbd1bd9"],
   [-376502012, "Beneath the Dome", "afae29a057fb2e89ae56ae5872e45bc37e19acb6", "4f815addc20789860d3f27a7d22933008d7cad072fea1e5827fccedb2dcb7622"],
   [-376502013, "Frozen Anomaly", "bb1ccd01f96bc9284e43e97f2efbf4acacd0a983", "88a66fe19a89f4b1b8862cd8aa869e81378e5564f09124768d1e7c18b0c2e8df"],
   [-376502002, "Night Watch", "903712b97d2dc8317e22dc935381ab4020b92e21", "30a0a6dfd72ae8671cb8d29ad00ba9ae1fed1329494f83e5180d8a8d2b37c40f"],
   [-376502007, "Yellow Haze", "795118cd58ef8ecc6021baab0ad7f25e90e33262", "c17f7739974ae2c1706b8c3c963d961e0db00bf83635525fb183c6571aadabe7"],
   [-376502011, "Storm over the Towers", "263a0b3480e8cea53121b35109c86913a8cfedf5", "52d9c59bedcb422ef0bf737203019f3fa24d0fe9ae98f8c971e8842c4b00e634"],
   [-376502015, "The Flooded Passage", "3f9e174dd80db71f592245b85916ff4fe77fdc2b", "d61bdc3d0656f8af5ab83d06445c7571f37c57e48a012c280c2b1ba951fa083a"],
   [-376502018, "The Broken Hall", "421515b74d2a9a6f1fa1e1b27761308cfb20af6a", "50868b30692f422582940b1fb8d088cd25d492b2d2e5338c1e53df744197c2fd"]
 ]
 if(typeof groups!=='undefined' && typeof change==='function'){
   // Keep Saved last, as the gallery renders it separately.
   const savedGroup=groups.Saved
   delete groups.Saved
   groups[zoneTab]=x=>x.group===zoneGame
   groups.Saved=savedGroup
   function addShots(shots,app,revision,expansion=''){
     for(const [id,name,key,sha256] of shots){
       const base='https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/'+app+'/'+key+'/ss_'+key
       const x={id,name,group:zoneGame,path:zoneGame+' / STALKER 2 / '+(expansion?expansion+' / ':'')+'3840 × 2160',
         thumb:base+'.600x338.jpg?t='+revision,url:base+'.jpg?t='+revision,
         links:[],pack:'',fresh:true,zoneHash:sha256,expansion}
       data.push(x)
       // Gallery click handlers look up data[id] directly.
       Object.defineProperty(data,id,{value:x})
     }
   }
   addShots(zoneShots,1643320,1793009305)
   addShots(hopeShots,3765020,1790322021,'Cost of Hope')

 }
 // Preserve numeric positions used by downloads and saved favourites.
 const hiddenPlaces=new Set()
 const retired=new Set(['Guernsey City','The Matterhorn'])
 if(typeof groups!=='undefined'){
   for(const [name,match] of Object.entries(groups)){
     groups[name]=x=>(!hiddenPlaces.has(x)||name==='Saved'&&x.otherView)&&!(x.path?.startsWith('GTA IV')&&retired.has(x.name))&&match(x)
   }
 }
 for(const x of data){
   const sa=x.path?.startsWith('GTA San Andreas')
   const entries=sa?sanAndreas:locations
   if((!sa&&!x.path?.startsWith('GTA IV'))||!Object.hasOwn(entries,x.name))continue
   const [id,source,slug]=entries[x.name]
   const base='https://afterdark-wallpaper-downloads.halecloud131.chatgpt.site/collections/'
   x.thumb=base+(sa?'wallpapers/sa-views/'+slug:'liberty/'+id)+'.webp'
   x.url=sa?base+'wallpapers/sa-views/'+slug+'.avif':'https://raw.githubusercontent.com/C13ANK1LL01/wallpaper/16f7c1a158a1a0b28951438ebc26566df7bb4237/liberty/'+id+'.avif'
   if(!sa&&typeof id==='string'){
     const root='https://raw.githubusercontent.com/C13ANK1LL01/wallpaper/5facbc29e3103b7b2d91ed1c033139cda1864b2e/liberty/'+id
     x.url=root+'.avif'
     x.thumb=root+'-thumb.webp'
   }
   x.links=[source,...x.links.filter(u=>u!==source)]
   x.remasterSlug=slug
   x.saView=sa
   x.path+=' / 4K remaster'
   x.original=''
 }
 const gtaV={...{"Murrieta Oil Field": ["murrieta-oil-field", "https://wikiassets.net/gta-wiki-aef1ab/images/1246b04c87d12fc403c727739722b4c6.webp"], "Palomino Highlands": ["palomino-highlands", "https://wikiassets.net/gta-wiki-aef1ab/images/87f65f605298d5df2ea01557de35be04.webp"], "Richman Glen": ["richman-glen", "https://wikiassets.net/gta-wiki-aef1ab/images/88bb1a22f2a11fd29badfbb7b2a4c717.webp"], "RON Alternates Wind Farm": ["ron-alternates-wind-farm", "https://wikiassets.net/gta-wiki-aef1ab/images/f5d0f64843daaf64c7777d2e0fa85fcf.webp"], "San Chianski Mountain Range": ["san-chianski-mountain-range", "https://wikiassets.net/gta-wiki-aef1ab/images/352cbc41b38c311caebb0beb04e714cc.webp"], "South Los Santos": ["south-los-santos", "https://wikiassets.net/gta-wiki-aef1ab/images/61ee7824ab180df85b15475d793e886c.webp"], "West Los Santos": ["west-los-santos", "https://wikiassets.net/gta-wiki-aef1ab/images/278b5b4c1ca5ba2f0f7da8dc714e2761.webp"]},...{"Braddock Pass": ["braddock-pass", "https://wikiassets.net/gta-wiki-aef1ab/images/49593a26c697d074d963e29566db6d5c.webp"], "Cape Catfish": ["cape-catfish", "https://wikiassets.net/gta-wiki-aef1ab/images/f69812b4506e9d93859526b85c00790a.webp"], "Dignity Village": ["dignity-village", "https://wikiassets.net/gta-wiki-aef1ab/images/a986ce00b1a3d542b2bb27cb780d9639.webp"], "Downtown Los Santos": ["downtown-los-santos", "https://wikiassets.net/gta-wiki-aef1ab/images/12283f5db4ff691ee78e21af6b744347.webp"], "East Los Santos": ["east-los-santos", "https://wikiassets.net/gta-wiki-aef1ab/images/00101e3984846a5a8dfcd076f64e879a.webp"], "Galilee": ["galilee", "https://wikiassets.net/gta-wiki-aef1ab/images/9ba3ff910a092ec10504a50643a84a02.webp"], "Great Chaparral": ["great-chaparral", "https://wikiassets.net/gta-wiki-aef1ab/images/c287a2eb1c6c91470d1ab15e32f9839a.webp"], "Lago Zancudo": ["lago-zancudo", "https://wikiassets.net/gta-wiki-aef1ab/images/df01afc2a3f6f332c82e66ae90d70d06.webp"], "Legion Square": ["legion-square", "https://wikiassets.net/gta-wiki-aef1ab/images/71633251383cc787c17a27eae161b25c.webp"], "Ludendorff": ["ludendorff", "https://wikiassets.net/gta-wiki-aef1ab/images/91830fa49819a25c268125176784c51d.webp"]},...{"Los Santos": ["los-santos", "https://wikiassets.net/gta-wiki-aef1ab/images/ddea72947ef28dada3dfbe8ec740da6e.webp"], "Los Santos County": ["los-santos-county", "https://wikiassets.net/gta-wiki-aef1ab/images/c755d3bd2223ddac82c61f7d0c841d8f.webp"], "Mount Chiliad State Wilderness": ["mount-chiliad-state-wilderness", "https://wikiassets.net/gta-wiki-aef1ab/images/b3d1f12b7e94a9d7139624b458a3e0e7.webp"], "North Yankton": ["north-yankton", "https://wikiassets.net/gta-wiki-aef1ab/images/8bc403795d34fffa0caa3897174480e3.webp"], "Pacific Ocean": ["pacific-ocean", "https://wikiassets.net/gta-wiki-aef1ab/images/330313c677f7dacae2ac3e8d6e02417d.webp"], "Paleto Forest": ["paleto-forest", "https://wikiassets.net/gta-wiki-aef1ab/images/0531d8750c9866a94cafdf40aad500cd.webp"], "Raton Canyon": ["raton-canyon", "https://wikiassets.net/gta-wiki-aef1ab/images/20c61ee28e543b09d09c99b784c3574b.webp"], "San Andreas": ["san-andreas", "https://wikiassets.net/gta-wiki-aef1ab/images/0047889eb68ed140b76364976dff566d.webp"], "Tataviam Mountains": ["tataviam-mountains", "https://wikiassets.net/gta-wiki-aef1ab/images/b5e95a1b61df4bcc6e0552fc926a469c.webp"], "Backlot City": ["backlot-city", "https://wikiassets.net/gta-wiki-aef1ab/images/e66f80e5a4d16b03df591e27c1ea3872.webp"]},...{"Weazel Plaza": ["weazel-plaza", "https://wikiassets.net/gta-wiki-aef1ab/images/8d69b4f286d84b0d8533384bf7e8e1d5.webp"], "Aunt Denise's House": ["aunt-denises-house", "https://wikiassets.net/gta-wiki-aef1ab/images/403209b43b702de3f5d87e9ec16088ec.webp"], "Floyd's Apartment": ["floyds-apartment", "https://wikiassets.net/gta-wiki-aef1ab/images/ef132c2a3db70e361f35eda34381a25e.webp"], "Franklin's Vinewood Hills Mansion": ["franklins-vinewood-hills-mansion", "https://wikiassets.net/gta-wiki-aef1ab/images/8e3782832ee5789e692d53c2b9ef30f1.webp"], "Michael's Mansion": ["michaels-mansion", "https://wikiassets.net/gta-wiki-aef1ab/images/77e479785c440f10ed4d94d8a0d7d218.webp"], "Trevor's Strip Club Office": ["trevors-strip-club-office", "https://wikiassets.net/gta-wiki-aef1ab/images/43f8a1ff723c4470a16f1ae64cffc722.webp"], "Trevor's Trailer": ["trevors-trailer", "https://wikiassets.net/gta-wiki-aef1ab/images/2e2fc4f59d96d373c428326e61b92b3d.webp"], "Blaine County": ["blaine-county", "https://wikiassets.net/gta-wiki-aef1ab/images/d40fd7f4722003ac78b55e12e292f921.webp"], "Cassidy Creek": ["cassidy-creek", "https://wikiassets.net/gta-wiki-aef1ab/images/797129fdfe2b587d38fe2de140435df3.webp"], "Grand Senora Desert": ["grand-senora-desert", "https://wikiassets.net/gta-wiki-aef1ab/images/34d2e840b2154b4c32f95d2aa452eab2.webp"]},...{"NOOSE Headquarters": ["noose-headquarters", "https://wikiassets.net/gta-wiki-aef1ab/images/5b8b61e52e8bc6f63175648c427ffc95.webp"], "Oriental Theatre": ["oriental-theatre", "https://wikiassets.net/gta-wiki-aef1ab/images/7e4877e5d5e59057b346a32986e48ef9.webp"], "Pacific Bluffs Country Club": ["pacific-bluffs-country-club", "https://wikiassets.net/gta-wiki-aef1ab/images/e14c833357f3839cae39d335a8741e9b.webp"], "Pacific Standard Bank": ["pacific-standard-bank", "https://wikiassets.net/gta-wiki-aef1ab/images/51d57f05e9f59de59a6fbf18666b5319.webp"], "Paleto Bay Sheriff's Office": ["paleto-bay-sheriffs-office", "https://wikiassets.net/gta-wiki-aef1ab/images/abf6fad947249fda294c09645e66a288.webp"], "Pillbox Hill Medical Center": ["pillbox-hill-medical-center", "https://wikiassets.net/gta-wiki-aef1ab/images/4060d57fa6f29361f1c1865a2a52447c.webp"], "Richards Majestic Studios": ["richards-majestic-studios", "https://wikiassets.net/gta-wiki-aef1ab/images/b0970673d2a6c7a16a20bb8ffad044c9.webp"], "Sandy Shores Medical Center": ["sandy-shores-medical-center", "https://wikiassets.net/gta-wiki-aef1ab/images/76b372d670cd62fea0656fff4b5b6b0e.webp"], "Union Depository": ["union-depository", "https://wikiassets.net/gta-wiki-aef1ab/images/0f4b8e13dd6e951e47cacde04d9d0f99.webp"], "Vespucci Police Station": ["vespucci-police-station", "https://wikiassets.net/gta-wiki-aef1ab/images/8c8363ccecf4534e2b16a8556d75375e.webp"]},...{"Kortz Center": ["kortz-center", "https://wikiassets.net/gta-wiki-aef1ab/images/74f68e3e7c1943113595c0777869074a.webp"], "Lifeinvader HQ": ["lifeinvader-hq", "https://wikiassets.net/gta-wiki-aef1ab/images/dc45c484bc917b3e3a514ed217ee8e11.webp"], "Los Santos City Hall": ["los-santos-city-hall", "https://wikiassets.net/gta-wiki-aef1ab/images/1b3360869fc552bc8e7be7d0b0266b6d.webp"], "Los Santos County Coroner Office": ["los-santos-county-coroner-office", "https://wikiassets.net/gta-wiki-aef1ab/images/f9be8bd5f3602150fcd738643875920f.webp"], "Los Santos Golf Club": ["los-santos-golf-club", "https://wikiassets.net/gta-wiki-aef1ab/images/acedc296bba0c272728a0dbd9b213d08.webp"], "Los Santos International Airport": ["los-santos-international-airport", "https://wikiassets.net/gta-wiki-aef1ab/images/827716b26f9008d1bb07e673c7942f0b.webp"], "Maze Bank Arena": ["maze-bank-arena", "https://wikiassets.net/gta-wiki-aef1ab/images/414bc55532146ce02705ac4ed3737840.webp"], "Maze Bank Tower": ["maze-bank-tower", "https://wikiassets.net/gta-wiki-aef1ab/images/662978b622cfc84bdfd6a15db0e933da.webp"], "Mission Row Police Station": ["mission-row-police-station", "https://wikiassets.net/gta-wiki-aef1ab/images/91a84d951fa712fe3bdde22ededde896.webp"], "Mount Zonah Medical Center": ["mount-zonah-medical-center", "https://wikiassets.net/gta-wiki-aef1ab/images/c996f65adffb389b6504cb3b226ee831.webp"]},...{"Vinewood Sign": ["vinewood-sign-hd-universe", "https://wikiassets.net/gta-wiki-aef1ab/images/7959da415f0ff68598feb25df68b5e3e.webp"], "Yellow Jack Inn": ["yellow-jack-inn", "https://wikiassets.net/gta-wiki-aef1ab/images/19a8242a2ba973b7a9475322d6b82384.webp"], "Zancudo River": ["zancudo-river", "https://wikiassets.net/gta-wiki-aef1ab/images/d076453a7c4082fed8680677d0daa567.webp"], "Bolingbroke Penitentiary": ["bolingbroke-penitentiary", "https://wikiassets.net/gta-wiki-aef1ab/images/2a526edf4b26f31b235b3017627707ff.webp"], "Davis Sheriff's Station": ["davis-sheriffs-station", "https://wikiassets.net/gta-wiki-aef1ab/images/3ce1bcaead2f99ee230144cfa56ac7d3.webp"], "Diamond Casino & Resort": ["vinewood-casino", "https://wikiassets.net/gta-wiki-aef1ab/images/4c871ae9772a7a86cf95ae800f6d8de3.webp"], "Eclipse Towers": ["eclipse-towers", "https://wikiassets.net/gta-wiki-aef1ab/images/99a39fc897fe67af62c0d08967e8315c.webp"], "FIB Headquarters": ["fib-headquarters", "https://wikiassets.net/gta-wiki-aef1ab/images/c03382a3019d10c821559147180b65b0.webp"], "Humane Labs and Research": ["humane-labs-and-research", "https://wikiassets.net/gta-wiki-aef1ab/images/63418fb867b0c6f5363e4bd30032562f.webp"], "IAA Headquarters": ["iaa-headquarters", "https://wikiassets.net/gta-wiki-aef1ab/images/8d03f6e554c2705319e788a67d2038c1.webp"]},...{"Mount Gordo": ["mount-gordo", "https://wikiassets.net/gta-wiki-aef1ab/images/9e03d9f4591895f32f4d3cfe35110bef.webp"], "Mount Josiah": ["mount-josiah", "https://wikiassets.net/gta-wiki-aef1ab/images/4de709e0f5fe8bc3eff4b0919f458f26.webp"], "O'Neil Ranch": ["oneil-ranch", "https://wikiassets.net/gta-wiki-aef1ab/images/832ee3a88fd6bc50bfee742500fa0ca0.webp"], "Paleto Beach": ["paleto-beach", "https://wikiassets.net/gta-wiki-aef1ab/images/22550d4ff238a75e14132f56ebb41c9a.webp"], "Procopio Beach": ["procopio-beach", "https://wikiassets.net/gta-wiki-aef1ab/images/4de2817efb43f2708c83d99686c1a1cd.webp"], "Sandy Shores Airfield": ["sandy-shores-airfield", "https://wikiassets.net/gta-wiki-aef1ab/images/9810caec7f4f2bf4b8ba8cdace100a33.webp"], "Vespucci Beach": ["vespucci-beach", "https://wikiassets.net/gta-wiki-aef1ab/images/7dfa86d86c0b0c33078d1c32106b6ba4.webp"], "Vinewood Boulevard": ["vinewood-boulevard", "https://wikiassets.net/gta-wiki-aef1ab/images/27312f0310bc93adefe372e207627c5a.webp"], "Vinewood Bowl": ["vinewood-bowl", "https://wikiassets.net/gta-wiki-aef1ab/images/f89b09ae69c03a0f617e8ee7b0df8d72.webp"], "Vinewood Cemetery": ["hill-valley-church", "https://wikiassets.net/gta-wiki-aef1ab/images/147ef6442d43b96a640e2d9e35bb05ab.webp"]},...{"Davis Quartz": ["davis-quartz", "https://wikiassets.net/gta-wiki-aef1ab/images/f916984e4a2baf4b3a5a1e582da803ee.webp"], "Del Perro Pier": ["del-perro-pier", "https://wikiassets.net/gta-wiki-aef1ab/images/48bee4f4eb4ca16c85220c681733b239.webp"], "El Gordo Lighthouse": ["el-gordo-lighthouse", "https://wikiassets.net/gta-wiki-aef1ab/images/3c56986018e2a6810994c4d752c11c62.webp"], "Fort Zancudo": ["fort-zancudo", "https://wikiassets.net/gta-wiki-aef1ab/images/c397fe97b6c2507b4902364b5c316f90.webp"], "Galileo Observatory": ["galileo-observatory", "https://wikiassets.net/gta-wiki-aef1ab/images/a7327a716a4a77e9d3a7a7025d16208f.webp"], "Great Ocean Highway": ["great-ocean-highway", "https://wikiassets.net/gta-wiki-aef1ab/images/93e591b329f27a78f6573bbeca431bf0.webp"], "Land Act Dam": ["land-act-dam", "https://wikiassets.net/gta-wiki-aef1ab/images/ac211d212fbc94ceaffed64cd511d9d5.webp"], "Mile High Club Construction Site": ["mile-high-club-construction-site", "https://wikiassets.net/gta-wiki-aef1ab/images/ea1306304ac271ce2805452c61a3c74e.webp"], "Mount Chiliad": ["mount-chiliad", "https://wikiassets.net/gta-wiki-aef1ab/images/a8d1a4834ac2f926e64c826637ee46dd.webp"], "Mount Chiliad Cable Car": ["mount-chiliad-cable-car", "https://wikiassets.net/gta-wiki-aef1ab/images/dc90cdaddf7bdd3a2a677b6456efb954.webp"]},...{"West Vinewood": ["west-vinewood", "https://wikiassets.net/gta-wiki-aef1ab/images/84780e946d6b184ade24018df30d7ab7.webp"], "Grapeseed": ["grapeseed", "https://wikiassets.net/gta-wiki-aef1ab/images/858d5bcef593409d26f9220627b9657a.webp"], "Harmony": ["harmony", "https://wikiassets.net/gta-wiki-aef1ab/images/38c501dc813b6afee1aaa5b0425c0768.webp"], "Paleto Bay": ["paleto-bay", "https://wikiassets.net/gta-wiki-aef1ab/images/1182a2478d434677f813776ebf63183e.webp"], "Sandy Shores": ["sandy-shores", "https://wikiassets.net/gta-wiki-aef1ab/images/eef6475b411436b574a724c269b895c2.webp"], "Stab City": ["stab-city", "https://wikiassets.net/gta-wiki-aef1ab/images/4c6f7e00499e1c9fa5242b1ee899cfee.webp"], "Alamo Sea": ["alamo-sea", "https://wikiassets.net/gta-wiki-aef1ab/images/ee3c06aa8116e3784c79964589849782.webp"], "Altruist Camp": ["altruist-camp", "https://wikiassets.net/gta-wiki-aef1ab/images/75244b28419b678ed83772bf45f421da.webp"], "Calafia Bridge": ["calafia-bridge", "https://wikiassets.net/gta-wiki-aef1ab/images/5178276603d8275350af312fd0264f0a.webp"], "Chumash Beach": ["chumash-beach", "https://wikiassets.net/gta-wiki-aef1ab/images/e7c29006df0dc7313965fd9222520761.webp"]},...{"Richman": ["richman", "https://wikiassets.net/gta-wiki-aef1ab/images/c34f4e16498ad90ba1efcbd79d4c0572.webp"], "Rockford Hills": ["rockford-hills", "https://wikiassets.net/gta-wiki-aef1ab/images/4ad54f2e67a4eeddd5ce45590e2e4e78.webp"], "Strawberry": ["strawberry", "https://wikiassets.net/gta-wiki-aef1ab/images/218d8483e122dd7e8a0e22759cd2d43e.webp"], "Terminal": ["terminal", "https://wikiassets.net/gta-wiki-aef1ab/images/e5eb1c85c52f3ae3a24c22a0e934a084.webp"], "Textile City": ["textile-city", "https://wikiassets.net/gta-wiki-aef1ab/images/d30a2ffb9b04cc334ea5d20bb08b27c0.webp"], "Tongva Hills": ["tongva-hills", "https://wikiassets.net/gta-wiki-aef1ab/images/523bcf8fd4b6a0d7f3bcf98e9fcea8fe.webp"], "Vespucci": ["vespucci", "https://wikiassets.net/gta-wiki-aef1ab/images/930119fffeb093bad1a036de01b97795.webp"], "Vespucci Canals": ["vespucci-canals", "https://wikiassets.net/gta-wiki-aef1ab/images/617b89613ec341b5c2c10ae2f77f40be.webp"], "Vinewood": ["vinewood", "https://wikiassets.net/gta-wiki-aef1ab/images/bdb024a07ace0b206d83e56f349d8e62.webp"], "Vinewood Hills": ["vinewood-hills", "https://wikiassets.net/gta-wiki-aef1ab/images/9c63719cc6c9c5cc7e8f012f2b3730a6.webp"]},...{"Mirror Park": ["mirror-park", "https://wikiassets.net/gta-wiki-aef1ab/images/5efa39e5499722b935211fa969f92890.webp"], "Mission Row": ["mission-row", "https://wikiassets.net/gta-wiki-aef1ab/images/1b196b0148542497a2ead21dc1e4e1cd.webp"], "Morningwood": ["morningwood", "https://wikiassets.net/gta-wiki-aef1ab/images/46b85a0f5b54d6a77d8af13f3fbaf900.webp"], "Murrieta Heights": ["murrieta-heights", "https://wikiassets.net/gta-wiki-aef1ab/images/84a11ee839385a657f73eaadac00dc79.webp"], "North Chumash": ["north-chumash", "https://wikiassets.net/gta-wiki-aef1ab/images/c3d3ebd3463cca848cfcf6ef2253ade8.webp"], "Pacific Bluffs": ["pacific-bluffs", "https://wikiassets.net/gta-wiki-aef1ab/images/2c3859965d0f723d5ef77510528fca81.webp"], "Pillbox Hill": ["pillbox-hill", "https://wikiassets.net/gta-wiki-aef1ab/images/afe8e5e5a0baebe28682d0565ff06351.webp"], "Port of Los Santos": ["port-of-los-santos", "https://wikiassets.net/gta-wiki-aef1ab/images/9b55f3bed561a3948ab1b3b445da14d0.webp"], "Puerto del Sol": ["puerto-del-sol", "https://wikiassets.net/gta-wiki-aef1ab/images/c4b06217c3e521a6c26ece17a89f42dd.webp"], "Rancho": ["rancho", "https://wikiassets.net/gta-wiki-aef1ab/images/155cc114873dd670accf23c6e0fdfda8.webp"]},...{"Downtown Vinewood": ["downtown-vinewood", "https://wikiassets.net/gta-wiki-aef1ab/images/4b7b5693bce52ceeee90cb6874b3bb75.webp"], "East Vinewood": ["east-vinewood", "https://wikiassets.net/gta-wiki-aef1ab/images/0f23b9bcd8baf9363906753b4221a90c.webp"], "El Burro Heights": ["el-burro-heights", "https://wikiassets.net/gta-wiki-aef1ab/images/2e65bfbeffaf36ccdbe10f98c5f247c6.webp"], "Elysian Island": ["elysian-island", "https://wikiassets.net/gta-wiki-aef1ab/images/5238ed8c5bb9ef244b11ab8122c320d4.webp"], "Grove Street": ["grove-street", "https://wikiassets.net/gta-wiki-aef1ab/images/ef7b2498ff9ea3ab0a238b0ca4286d65.webp"], "Hawick": ["hawick", "https://wikiassets.net/gta-wiki-aef1ab/images/55d227a59feb8953930e8ea32804f7f9.webp"], "La Mesa": ["la-mesa", "https://wikiassets.net/gta-wiki-aef1ab/images/200e475c5c486ecb12ccf5be51f1120e.webp"], "La Puerta": ["la-puerta", "https://wikiassets.net/gta-wiki-aef1ab/images/c8ae4833dac5b9443d2621ade6dc211c.webp"], "Little Seoul": ["little-seoul", "https://wikiassets.net/gta-wiki-aef1ab/images/4c9116fbbb4d2dfb635c4108d5636c14.webp"], "Marlowe Vineyards": ["marlowe-vineyards", "https://wikiassets.net/gta-wiki-aef1ab/images/b7c07d60586c8adb2f10c88c28f5df05.webp"]},"Alta": ["alta", "https://wikiassets.net/gta-wiki-aef1ab/images/ec4d7a7c3de211c4465e5be6c353e88f.webp"], "Banham Canyon": ["banham-canyon", "https://wikiassets.net/gta-wiki-aef1ab/images/780a4e4950f9109921d4bf4e85d46533.webp"], "Banning": ["banning", "https://wikiassets.net/gta-wiki-aef1ab/images/8f37abd6ba9c3cd90d4015b95dd5bf56.webp"], "Burton": ["burton", "https://wikiassets.net/gta-wiki-aef1ab/images/c4b64f41ba2f7a75e94345ade5e0e7cc.webp"], "Chamberlain Hills": ["chamberlain-hills", "https://wikiassets.net/gta-wiki-aef1ab/images/e1e17b24cd83c2630c62745201898b65.webp"], "Chumash": ["chumash", "https://wikiassets.net/gta-wiki-aef1ab/images/cd870c14c7947ba7c6214da143860bf0.webp"], "Cypress Flats": ["cypress-flats", "https://wikiassets.net/gta-wiki-aef1ab/images/8aa01612d203b63980e9329cf9931682.webp"], "Davis": ["davis", "https://wikiassets.net/gta-wiki-aef1ab/images/5d33b08e6d849e1d893f435d5659e970.webp"], "Del Perro": ["del-perro", "https://wikiassets.net/gta-wiki-aef1ab/images/388fa953c5f76f7cc3d1eaf19b416861.webp"], "Del Perro Beach": ["del-perro-beach", "https://wikiassets.net/gta-wiki-aef1ab/images/fb54b35cf82416c98c7f85fee7b99151.webp"]}
 for(const x of data){
   if(!x.path?.startsWith('GTA V / ')||!Object.hasOwn(gtaV,x.name))continue
   const [file,source]=gtaV[x.name]
   const base='https://raw.githubusercontent.com/C13ANK1LL01/wallpaper/fea120be5223b139d9326d8dcb5ffd9df6d19fc0/los-santos/'+file
   x.url=base+'.avif'
   x.thumb=base+'-thumb.webp'
   x.links=[source,...x.links.filter(link=>link!==source)]
   x.remasterSlug='gta-v-'+file
   x.original=''
   x.path+=' / 4K remaster'
 }
 const place=(title,name)=>data.find(x=>x.path?.startsWith(title+' / ')&&x.name===name)
 const saPlace=name=>place('GTA San Andreas',name)
 const vPlace=name=>place('GTA V',name)
 for(const [main,alt,label] of [
  [saPlace('No Fly Zone (Area 69)'),saPlace('Area 69'),'Area 69'],
  [saPlace('Sherman Dam'),saPlace('The Sherman Dam'),'Sherman Dam'],
  [saPlace('Verdant Meadows'),saPlace('Verdant Meadows Aircraft Graveyard'),'Verdant Meadows']
 ]){
  if(!main||!alt)continue
  if(main.name!==label)main.path+=' / No Fly Zone'
  if(label==='Verdant Meadows')main.path+=' / Aircraft Graveyard'
  main.name=label
  alt.name=label+' · Alternate view'
  main.otherView=alt.id
  alt.otherView=main.id
  alt.secondaryView=true
  hiddenPlaces.add(alt)
 }
 for(const [canonical,duplicate] of [["Floyd's Apartment","Trevor's Vespucci Beach Apartment"],["Marlowe Vineyards","Marlowe Vineyards Estate"]]){
  const main=vPlace(canonical),extra=vPlace(duplicate)
  if(!main||!extra||extra.url)continue
  main.path+=' / '+duplicate
  hiddenPlaces.add(extra)
 }
 for(const [oldName,label,source] of [
  ['Diamond Casino & Resort','Vinewood Casino (Be Lucky)','https://gta.fandom.com/wiki/Vinewood_Casino'],
  ['Vinewood Cemetery','Hill Valley Church Cemetery (Pacific Bluffs)','https://thegta.wiki/wiki/hill-valley-church/']
 ]){
  const x=vPlace(oldName)
  if(x){x.name=label;x.links=x.remasterSlug?[x.links[0],source]:[source]}
 }
 const assetRoot='https://afterdark-wallpaper-downloads.halecloud131.chatgpt.site/assets/'
 const direct=x=>!x.remasterSlug && /^(GTA III|GTA Vice City|GTA San Andreas) \/ /.test(x.path) &&
   x.url?.startsWith(assetRoot) && /^[a-zA-Z0-9-]+\.(webp|jpg)$/.test(x.url.slice(assetRoot.length))
 // Bind reviews to the exact artwork so a future replacement cannot inherit one.
 const gtaIIIReferences=new Map([
  [
    "Aspatria",
    [
      "f1e0b3f72dd4.webp",
      "https://gtwfilesie.grandtheftwiki.com/Aspatria-GTAIII.jpg"
    ]
  ],
  [
    "Atlantic Quays",
    [
      "b98456dbc476.webp",
      "https://gtwfilesie.grandtheftwiki.com/AtlanticQuays-GTAIII-panorama.jpg"
    ]
  ],
  [
    "Bedford Point",
    [
      "ed0d41818df0.webp",
      "https://gtwfilesie.grandtheftwiki.com/BedfordPoint-GTAIII-TimesSquarespoof.jpg"
    ]
  ],
  [
    "Belleville Park",
    [
      "92b808c2854d.webp",
      "https://gtwfilesie.grandtheftwiki.com/BellevillePark-GTAIII-southwards.jpg"
    ]
  ],
  [
    "Callahan Point",
    [
      "b7b683841aa2.webp",
      "https://gtwfilesie.grandtheftwiki.com/CallahanPoint-GTAIII-eastwards.jpg"
    ]
  ],
  [
    "Cedar Grove",
    [
      "4dd973b99a83.webp",
      "https://gtwfilesie.grandtheftwiki.com/CedarGrove-GTAIII-eastwards.jpg"
    ]
  ],
  [
    "Chinatown",
    [
      "e4bd5f235fc3.webp",
      "https://gtwfilesie.grandtheftwiki.com/Chinatown-GTAIII-westarch.jpg"
    ]
  ],
  [
    "Cochrane Dam",
    [
      "61e2e341f615.webp",
      "https://gtwfilesie.grandtheftwiki.com/CochraneDam-GTAIII-northwards.jpg"
    ]
  ],
  [
    "Fort Staunton",
    [
      "e1388bf1a006.webp",
      "https://gtwfilesie.grandtheftwiki.com/FortStaunton-GTAIII-southwards.jpg"
    ]
  ],
  [
    "Francis International Airport",
    [
      "8fd41136178e.webp",
      "https://gtwfilesie.grandtheftwiki.com/FrancisInternationalAirport-GTAIII-mainterminal.jpg"
    ]
  ],
  [
    "Harwood",
    [
      "b2a87695ff49.webp",
      "https://gtwfilesie.grandtheftwiki.com/Harwood-GTAIII-westwards.jpg"
    ]
  ],
  [
    "Hepburn Heights",
    [
      "fc091b464fe5.webp",
      "https://gtwfilesie.grandtheftwiki.com/HepburnHeights-GTAIII.jpg"
    ]
  ],
  [
    "Liberty Campus",
    [
      "62ec263f3ffd.webp",
      "https://gtwfilesie.grandtheftwiki.com/LibertyCampus-GTAIII-northwestwards.jpg"
    ]
  ],
  [
    "Liberty City",
    [
      "c4f40dc870ba.webp",
      "https://gtwfilesie.grandtheftwiki.com/LibertyCity-GTAIII-montage.png",
      [
        0,
        426,
        290,
        452
      ]
    ]
  ],
  [
    "Newport",
    [
      "0395426fbbc1.webp",
      "https://gtwfilesie.grandtheftwiki.com/Newport-GTAIII-northwestwards.jpg"
    ]
  ],
  [
    "Pike Creek",
    [
      "9f2f1442cc71.webp",
      "https://gtwfilesie.grandtheftwiki.com/PikeCreek-GTAIII-southwestwards.jpg"
    ]
  ],
  [
    "Portland",
    [
      "f8eaca18297f.webp",
      "https://gtwfilesie.grandtheftwiki.com/Portland-GTAIII-montage.png",
      [
        0,
        0,
        775,
        420
      ]
    ]
  ],
  [
    "Portland Beach",
    [
      "a251d4c86650.webp",
      "https://gtwfilesie.grandtheftwiki.com/PortlandBeach-GTAIII-panorama.jpg"
    ]
  ],
  [
    "Portland Harbor",
    [
      "Portland-Harbor-4K.jpg",
      "https://gtwfilesie.grandtheftwiki.com/PortlandHarbor-GTAIII-northeastwards.jpg"
    ]
  ],
  [
    "Portland View",
    [
      "a29ace92e764.webp",
      "https://gtwfilesie.grandtheftwiki.com/PortlandView-GTAIII-northwards.jpg"
    ]
  ],
  [
    "Red Light District",
    [
      "2825c6993816.webp",
      "https://gtwfilesie.grandtheftwiki.com/RedLightDistrict-GTAIII-northwards.jpg"
    ]
  ],
  [
    "Rockford",
    [
      "aab875cdb1af.webp",
      "https://gtwfilesie.grandtheftwiki.com/Rockford-GTAIII-northwestwards.jpg"
    ]
  ],
  [
    "Saint Mark's",
    [
      "27059feb13d4.webp",
      "https://gtwfilesie.grandtheftwiki.com/SaintMark%27s-GTAIII-aerialview.jpg"
    ]
  ],
  [
    "Shoreside Vale",
    [
      "5fd0fc2ad1d2.webp",
      "https://gtwfilesie.grandtheftwiki.com/ShoresideVale-GTAIII-montage.png",
      [
        0,
        0,
        815,
        521
      ]
    ]
  ],
  [
    "Staunton Island",
    [
      "16cdf71786ac.webp",
      "https://gtwfilesie.grandtheftwiki.com/StauntonIsland-GTAIII-montage.png",
      [
        0,
        475,
        218,
        645
      ]
    ]
  ],
  [
    "Torrington",
    [
      "3e1c448465a8.webp",
      "https://gtwfilesie.grandtheftwiki.com/Torrington-GTAIII-southwards.jpg"
    ]
  ],
  [
    "Trenton",
    [
      "0b4a5a5e992f.webp",
      "https://gtwfilesie.grandtheftwiki.com/Trenton-GTAIII-Aerialview.JPEG"
    ]
  ],
  [
    "Wichita Gardens",
    [
      "4eea5bba54f9.webp",
      "https://gtwfilesie.grandtheftwiki.com/WichitaGardens-GTAIII-southwestwards.jpg"
    ]
  ],
  [
    "AmCo Headquarters",
    [
      "7dda393a2f0a.webp",
      "https://gtwfilesie.grandtheftwiki.com/AmCo-GTAIII-HQ.jpg"
    ]
  ],
  [
    "Bedford Point Art Gallery",
    [
      "f20ea69f3f2f.webp",
      "https://gtwfilesie.grandtheftwiki.com/BedfordPointartgallery-GTAIII-exterior.jpg"
    ]
  ],
  [
    "Belleville Park Fire Station",
    [
      "997b2b96770a.webp",
      "https://gtwfilesie.grandtheftwiki.com/BellevilleParkfirestation-GTAIII-exterior.jpg"
    ]
  ],
  [
    "Callahan Bridge",
    [
      "Callahan-Bridge-4K.jpg",
      "https://gtwfilesie.grandtheftwiki.com/CallahanBridge-GTAIII.jpg"
    ]
  ],
  [
    "City Hall (Staunton Island)",
    [
      "a2a0b816559c.webp",
      "https://gtwfilesie.grandtheftwiki.com/CityHall-GTAIII-exterior.jpg"
    ]
  ],
  [
    "Empire State Building",
    [
      "b95226a63697.webp",
      "https://gtwfilesie.grandtheftwiki.com/EmpireStateBuilding-GTAIII-exterior.jpg"
    ]
  ],
  [
    "Francis International Airport Fire Station",
    [
      "226fa74067e6.webp",
      "https://gtwfilesie.grandtheftwiki.com/FIAfirestation-GTAIII-exterior.jpg"
    ]
  ],
  [
    "Harwood Fire Station",
    [
      "1c9d792ce9f5.webp",
      "https://gtwfilesie.grandtheftwiki.com/Harwoodfirestation-GTAIII-exterior.jpg"
    ]
  ],
  [
    "Jefferson St. Credit Union building",
    [
      "a02be81d0cf7.webp",
      "https://gtwfilesie.grandtheftwiki.com/JeffersonSt.Creditbuilding-GTAIII.jpg"
    ]
  ],
  [
    "Les Cargo",
    [
      "d8896e116b53.webp",
      "https://gtwfilesie.grandtheftwiki.com/LesCargo-GTAIII.jpg"
    ]
  ],
  [
    "Liberty City Cathedral",
    [
      "28f6d8fed78b.webp",
      "https://gtwfilesie.grandtheftwiki.com/BedfordPointcathedral-GTAIII-westside.jpg"
    ]
  ],
  [
    "Liberty Tree Building",
    [
      "bfb1db1f8f31.webp",
      "https://gtwfilesie.grandtheftwiki.com/LibertyTreeBuilding-GTAIII-exterior.jpg"
    ]
  ],
  [
    "Newport Multistorey Car Park",
    [
      "f4b067df8fdc.webp",
      "https://gtwfilesie.grandtheftwiki.com/Newportmultistorycarpark-GTAIII-exterior.jpg"
    ]
  ],
  [
    "Old School Hall",
    [
      "b83562b671d5.webp",
      "https://gtwfilesie.grandtheftwiki.com/OldSchoolHall-GTAIII-exterior.jpg"
    ]
  ],
  [
    "Porter Tunnel",
    [
      "66d5eb463aa2.webp",
      "https://gtwfilesie.grandtheftwiki.com/PorterTunnel-GTAIII-tunnel.jpg"
    ]
  ],
  [
    "Portland Hideout",
    [
      "b97e697a8f06.webp",
      "https://gtwfilesie.grandtheftwiki.com/Portlandhideout-GTAIII-exterior.jpg"
    ]
  ],
  [
    "Rise FM Headquarters",
    [
      "444235ba4c7c.webp",
      "https://gtwfilesie.grandtheftwiki.com/RiseFM-GTAIII-Headquarters.jpg"
    ]
  ],
  [
    "Salvatore’s Mansion",
    [
      "000000000051.webp",
      "https://gtwfilesie.grandtheftwiki.com/Salvatore%27sGentlemen%27sClub-GTAIII-exterior.jpg"
    ]
  ],
  [
    "Shoreside Vale Hideout",
    [
      "94eafc804c1e.webp",
      "https://gtwfilesie.grandtheftwiki.com/ShoresideValehideout-GTAIII-exterior.jpg"
    ]
  ],
  [
    "Staunton Island Hideout",
    [
      "c38f09e62d21.webp",
      "https://gtwfilesie.grandtheftwiki.com/StauntonIslandhideout-GTAIII-exterior.jpg"
    ]
  ],
  [
    "The Shopping Mall",
    [
      "5963aa13b55d.webp",
      "https://gtwfilesie.grandtheftwiki.com/ShoppingMall-GTAIII-exterior.jpg"
    ]
  ],
  [
    "Torrington Apartments",
    [
      "342f5292a612.webp",
      "https://gtwfilesie.grandtheftwiki.com/TorringtonSkyscraper-GTAIII-exterior.jpg"
    ]
  ],
  [
    "Town Hall",
    [
      "1cb41580e034.webp",
      "https://gtwfilesie.grandtheftwiki.com/Townhall-GTAIII-exterior.jpg"
    ]
  ]
])
 const viceCityReferences=new Map([
  [
    "Downtown",
    [
      "39308548e80b.webp",
      "https://gtwfilesie.grandtheftwiki.com/Downtown-GTAVC-westwards.jpg"
    ]
  ],
  [
    "Escobar International",
    [
      "46cab1c07d6e.webp",
      "https://gtwfilesie.grandtheftwiki.com/EscobarInternational-GTAVC-southwards.jpg"
    ]
  ],
  [
    "Fort Baxter",
    [
      "92849c0fd1c1.webp",
      "https://gtwfilesie.grandtheftwiki.com/FortBaxter-GTAVC.jpg"
    ]
  ],
  [
    "Leaf Links",
    [
      "47a6f715dd03.webp",
      "https://gtwfilesie.grandtheftwiki.com/LeafLinks-GTAVC-northwestwards.jpg"
    ]
  ],
  [
    "Little Haiti",
    [
      "4c8d9790f55d.webp",
      "https://gtwfilesie.grandtheftwiki.com/LittleHaiti-GTAVC-northeastwards.jpg"
    ]
  ],
  [
    "Little Havana",
    [
      "b8b96db50bad.webp",
      "https://gtwfilesie.grandtheftwiki.com/LittleHavana-GTAVC-southeastwards.jpg"
    ]
  ],
  [
    "Ocean Beach",
    [
      "a7351becc32e.webp",
      "https://gtwfilesie.grandtheftwiki.com/OceanBeach-GTAVC-southwestwards.jpg"
    ]
  ],
  [
    "Prawn Island",
    [
      "85f641d7e5a6.webp",
      "https://gtwfilesie.grandtheftwiki.com/PrawnIsland-GTAVC-aerialview.jpg"
    ]
  ],
  [
    "Starfish Island",
    [
      "c178438dec2b.webp",
      "https://gtwfilesie.grandtheftwiki.com/StarfishIsland-GTAVC.jpg"
    ]
  ],
  [
    "Vice City",
    [
      "e5b5cc3041b1.webp",
      "https://gtwfilesie.grandtheftwiki.com/ViceCity-GTAVC-montage.jpg",
      [
        0,
        364,
        288,
        508
      ]
    ]
  ],
  [
    "Vice City Beach",
    [
      "58c2a42807e6.webp",
      "https://gtwfilesie.grandtheftwiki.com/ViceCityBeach-GTAVC.jpg"
    ]
  ],
  [
    "Vice City Mainland",
    [
      "d5b84d1f74e9.webp",
      "https://gtwfilesie.grandtheftwiki.com/ViceCity-GTAVC-Mainland.jpg"
    ]
  ],
  [
    "Vice Point",
    [
      "3df99dcfdc81.webp",
      "https://gtwfilesie.grandtheftwiki.com/VicePoint-GTAVC-northwards.jpg"
    ]
  ],
  [
    "Viceport",
    [
      "b07eb6e674f2.webp",
      "https://gtwfilesie.grandtheftwiki.com/Viceport-GTAVC-northeastwards.jpg"
    ]
  ],
  [
    "Washington Beach",
    [
      "c7dbea1df154.webp",
      "https://gtwfilesie.grandtheftwiki.com/WashingtonBeach-GTAVC-northwestwards.jpg"
    ]
  ],
  [
    "Avery's Construction Site",
    [
      "b63bfab51051.webp",
      "https://gtwfilesie.grandtheftwiki.com/Avery%27sConstructionSite-GTAVC-eastwards.jpg"
    ]
  ],
  [
    "Bayshore Avenue",
    [
      "73fcf3aa843e.webp",
      "https://gtwfilesie.grandtheftwiki.com/BayshoreAvenue-GTAVC.png"
    ]
  ],
  [
    "City Scrap",
    [
      "224b3e2f7405.webp",
      "https://gtwfilesie.grandtheftwiki.com/JunkYard-GTAVC-aerialview.jpg"
    ]
  ],
  [
    "Downtown Fire Station",
    [
      "2b73947e5072.webp",
      "https://gtwfilesie.grandtheftwiki.com/FDVCstation-GTAVC-Downtown-exterior.jpg"
    ]
  ],
  [
    "Hoarmount Avenue",
    [
      "41368732736b.webp",
      "https://gtwfilesie.grandtheftwiki.com/HoarmountAvenue-GTAVC-southwards.png"
    ]
  ],
  [
    "Hyman Memorial Stadium",
    [
      "a661664e9b48.webp",
      "https://gtwfilesie.grandtheftwiki.com/HymanMemorialStadium-GTAVC-exterior.jpg"
    ]
  ],
  [
    "InterGlobal Films",
    [
      "425886a2f04a.webp",
      "https://gtwfilesie.grandtheftwiki.com/InterglobalStudios-GTAVC-overview.jpg"
    ]
  ],
  [
    "Kaufman Cabs",
    [
      "f5e1cc426fdf.webp",
      "https://gtwfilesie.grandtheftwiki.com/KaufmanCabs-GTAVC-exterior.jpg"
    ]
  ],
  [
    "Malibu Club",
    [
      "c3be0df15e35.webp",
      "https://gtwfilesie.grandtheftwiki.com/MalibuClub-GTAVC-nighttime-exterior.jpg"
    ]
  ],
  [
    "Miamta Cinema",
    [
      "ac017a0ca9b9.webp",
      "https://wikiassets.net/gta-wiki-aef1ab/images/bb3b0df47c3a6722073cc17a3f1533cf.webp"
    ]
  ],
  [
    "North Point Mall",
    [
      "12b65f95bb3c.webp",
      "https://gtwfilesie.grandtheftwiki.com/NorthPointMall-GTAVC-exterior.jpg"
    ]
  ],
  [
    "Northern Terminal Fire Station",
    [
      "b62e94827e1f.webp",
      "https://gtwfilesie.grandtheftwiki.com/FDVCstation-GTAVC-northEIA-exterior.jpg"
    ]
  ],
  [
    "Ocean Bay Marina",
    [
      "a011e0d7a5b3.webp",
      "https://gtwfilesie.grandtheftwiki.com/OceanBayMarina-GTAVC-piers.jpg"
    ]
  ],
  [
    "Ocean Drive",
    [
      "4f3716308826.webp",
      "https://gtwfilesie.grandtheftwiki.com/OceanDrive-GTAVC-northwards.jpg"
    ]
  ],
  [
    "Ocean View Hotel",
    [
      "970f2ac5563f.webp",
      "https://gtwfilesie.grandtheftwiki.com/OceanViewHotel-GTAVC-exterior.jpg"
    ]
  ],
  [
    "Phil's Depot",
    [
      "018be5ca7df5.webp",
      "https://wikiassets.net/gta-wiki-aef1ab/images/39c7a20d51b7c921f950dd4d857fcfe6.webp"
    ]
  ],
  [
    "Southern Terminal Fire Station",
    [
      "94ae6413356a.webp",
      "https://gtwfilesie.grandtheftwiki.com/FDVCstation-GTAVC-southEIA-exterior.jpg"
    ]
  ],
  [
    "Sunshine Autos",
    [
      "49a0438ab8f0.webp",
      "https://gtwfilesie.grandtheftwiki.com/SunshineAutos-GTAVC-exterior.jpg"
    ]
  ],
  [
    "Vercetti Estate",
    [
      "b93d42af7607.webp",
      "https://gtwfilesie.grandtheftwiki.com/VercettiEstate-GTAVC-exterior.jpg"
    ]
  ],
  [
    "Vice City Concert Hall",
    [
      "10ebf3931793.webp",
      "https://gtwfilesie.grandtheftwiki.com/ViceCityConcertHall-GTAVC-interior.jpg"
    ]
  ],
  [
    "Vice Point Sand Track",
    [
      "0e6652c7dce4.webp",
      "https://gtwfilesie.grandtheftwiki.com/VicePointSandTrack-GTAVC.jpg"
    ]
  ],
  [
    "Washington Avenue",
    [
      "17711e94543d.webp",
      "https://gtwfilesie.grandtheftwiki.com/WashingtonAvenue-GTAVC-aerialview.jpg"
    ]
  ],
  [
    "Washington Beach Going Station",
    [
      "f959305f02da.webp",
      "https://gtwfilesie.grandtheftwiki.com/Carwash-GTAVC-OceanBeach.jpg"
    ]
  ],
  [
    "Washington Mall",
    [
      "4b072a9841cb.webp",
      "https://gtwfilesie.grandtheftwiki.com/WashingtonMall-GTAVC-exterior.jpg"
    ]
  ]
])
 for(const x of data){
   const references=x.path?.startsWith('GTA III / ')?gtaIIIReferences:
     x.path?.startsWith('GTA Vice City / ')?viceCityReferences:null
   if(!references||!direct(x))continue
   const ref=references.get(x.name)
   if(!ref||x.url!==assetRoot+ref[0])continue
   if(x.id===44&&x.name==='Rise FM Headquarters'){
     const root='https://raw.githubusercontent.com/C13ANK1LL01/wallpaper/451f66cee73d8c74255fe4ec5be5fd097287db3e/gta-iii/rise-fm'
     x.thumb=root+'-thumb.webp'
     x.url=root+'.webp'
     x.remasterHash='b7685fa851b22a2c6e286cedbf15ef8ce8761dfc04e450427f87348cd7528925'
   }
   if(x.id===67&&x.name==='Bayshore Avenue'&&references===viceCityReferences){
     const root='https://raw.githubusercontent.com/C13ANK1LL01/wallpaper/50c50ad7cca3ae28c510f692ee9ab8edfa2660ea/vice-city/bayshore'
     x.thumb=root+'-thumb.webp'
     x.url=root+'.webp'
     x.remasterHash='2747cc3d1ebcb2d3397beeab37e8e6879d6ce7e3e22aecc36d485528bf5f915d'
   }
   if(x.id===75&&x.name==='Miamta Cinema'&&references===viceCityReferences)
     x.path+=' / Former Miamta Cinema site · Bakery & Cafeteria (1986)'
   x.gameplayReference=ref[1]
   x.referencePanel=ref[2]
   x.links=[ref[1],...x.links.filter(link=>link!==ref[1])]
   x.path+=' / 4K remaster'
 }
 preview=x=>{

   priorPreview(x)
   if(x.zoneHash){
     const detail=by('detail')
     detail.querySelector('img').src=x.url
     detail.querySelector('p').textContent=(x.expansion?zoneTab+': '+x.expansion:zoneGame)+' · Official screenshot · 3840 × 2160'
     detail.querySelector('button[data-dl]').textContent='Download 4K JPG'
     return
   }
   if(x.remasterHash||direct(x)){
     const detail=by('detail')
     detail.querySelector('img').src=x.url
     const button=detail.querySelector('button[data-dl]')
     button.textContent='Download 4K'
     if(x.gameplayReference){
       const gameName=x.path.split(' / ')[0]
       const img=detail.querySelector('img'),compare=detail.querySelector('a')
       const description=detail.querySelector('p')
       const caption=x.path+' · AI remaster from gameplay · '+(x.remasterHash?'Upscaled to ':'')+'3840 × 2160'
       description.textContent=caption
       button.textContent='Download 4K wallpaper'
       const toggle=document.createElement('button')
       compare.replaceWith(toggle)
       // Some source pages combine multiple gameplay views in one image.
       // Display only the panel corresponding to this wallpaper.
       let panel
       if(x.referencePanel){
         panel=document.createElement('canvas')
         const [left,top,width,height]=x.referencePanel
         panel.width=width
         panel.height=height
         panel.style.cssText='display:none;width:100%;max-height:66vh;object-fit:contain;background:black'
         panel.setAttribute('role','img')
         panel.setAttribute('aria-label',x.name+' · '+gameName+' screenshot')
         img.after(panel)
         img.onload=()=>{
           if(!original||img.src!==x.gameplayReference)return
           if(img.naturalWidth<left+width||img.naturalHeight<top+height)return
           panel.getContext('2d').drawImage(img,left,top,width,height,0,0,width,height)
           img.style.display='none'
           panel.style.display='block'
         }
       }
       let original=false
       function showReference(show){
         original=show
         if(panel){
           panel.style.display='none'
           img.style.display=''
         }
         img.src=show?x.gameplayReference:x.url
         img.alt=x.name+(show?' · '+gameName+' screenshot':' · 4K wallpaper')
         toggle.textContent=show?'Show wallpaper':'Original screenshot'
         description.textContent=show?gameName+' · Original gameplay screenshot':caption
       }
       toggle.textContent='Original screenshot'
       toggle.onclick=()=>showReference(!original)
       img.onerror=()=>{
         if(!original)return
         showReference(false)
         description.textContent=caption+' · Screenshot unavailable'
       }
     }
     return
   }
   if(x.otherView!==undefined){
     const other=data[x.otherView]
     const toggle=document.createElement('button')
     toggle.textContent=x.secondaryView?'Main view':'Alternate view'
     toggle.onclick=()=>preview(other)
     by('detail').querySelector('.info').append(toggle)
   }
   if(!x.remasterSlug)return
   const detail=by('detail')
   detail.querySelector('img').src=x.url
   detail.querySelector('button[data-dl]').textContent='Download 4K PNG'
   detail.querySelector('a').textContent='Original screenshot ↗'
   detail.querySelector('p').textContent+=' · AI remaster from gameplay · Upscaled to 3840 × 2160'
 }
 download=async x=>{
   if(x.remasterHash){
     const response=await fetch(x.url,{signal:AbortSignal.timeout(60000),credentials:'omit'})
     if(!response.ok)throw Error('remastered wallpaper unavailable')
     const bytes=await response.arrayBuffer()
     const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
     if(Array.from(digest,b=>b.toString(16).padStart(2,'0')).join('')!==x.remasterHash)
       throw Error('Unexpected remastered wallpaper content')
     return save(new Blob([bytes],{type:'image/webp'}),x.path.split(' / ')[0]+' - '+x.name+' - 4K.webp')
   }
   if(x.zoneHash){
     const response=await fetch(x.url,{signal:AbortSignal.timeout(60000),credentials:'omit'})
     if(!response.ok)throw Error('Screenshot unavailable')
     const bytes=await response.arrayBuffer()
     const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
     if(Array.from(hash,b=>b.toString(16).padStart(2,'0')).join('')!==x.zoneHash)
       throw Error('Unexpected screenshot content')
     return save(new Blob([bytes],{type:'image/jpeg'}),'STALKER 2 - '+x.name+' - 4K.jpg')
   }
   if(direct(x)){
     window.chrome.webview.postMessage('wallpaper:'+x.url.slice(assetRoot.length))
     return
   }
   if(!x.remasterSlug)return priorDownload(x)
   if(x.saView){
     const file=x.remasterSlug+'.avif',url=new URL('download.html#'+file,x.url)
     const blob=await new Promise((resolve,reject)=>{
       const frame=document.createElement('iframe')
       frame.hidden=true
       function finish(value){
         clearTimeout(timer)
         window.removeEventListener('message',receive)
         frame.remove()
         if(value instanceof Blob&&value.type==='image/png')resolve(value)
         else reject(Error('Could not prepare PNG'))
       }
       function receive(e){
         if(e.source===frame.contentWindow&&e.origin===url.origin&&e.data?.file===file)finish(e.data.blob)
       }
       const timer=setTimeout(()=>finish(null),45000)
       window.addEventListener('message',receive)
       frame.src=url.href
       document.body.append(frame)
     })
     return save(blob,x.remasterSlug+'-remastered-4k.png')
   }
   const response=await fetch(x.url,{signal:AbortSignal.timeout(45000)})
   if(!response.ok)throw Error('Download failed')
   const bitmap=await createImageBitmap(new Blob([await response.arrayBuffer()],{type:'image/avif'}))
   const canvas=document.createElement('canvas')
   canvas.width=bitmap.width;canvas.height=bitmap.height
   try{
     if(canvas.width!==3840||canvas.height!==2160)throw Error('Unexpected resolution')
     canvas.getContext('2d').drawImage(bitmap,0,0)
   }finally{bitmap.close()}
   save(await new Promise(resolve=>canvas.toBlob(resolve,'image/png')),x.remasterSlug+'-remastered-4k.png')
 }
 if(typeof change==='function'&&typeof mode!=='undefined'&&mode==='Explore'&&!by('q').value&&!by('sub').value)change(mode)
 else render()
}
const saved=new Set(JSON.parse(localStorage.getItem('afterdark.atomic.saved')||'[]'))
const cards=items.map(([name,src,file,fallback],i)=>{
 const a=document.createElement('article')
 a.dataset.atomic=String(i)
 a.innerHTML='<button class="cover"><img loading="lazy"></button><button class="heart"></button><div class="line"><b></b><a class="download-link" href="#">↓</a></div><div class="meta">Atomic Heart (2023)</div>'
 const img=a.querySelector('img'),heart=a.querySelector('.heart'),link=a.querySelector('a'),b=a.querySelector('b')
 b.title=b.textContent=img.alt=name
 img.onerror=()=>{img.onerror=null;if(fallback)img.src=fallback}
 img.src=src
 function paint(){let on=saved.has(file);heart.textContent=on?'♥':'♡';heart.setAttribute('aria-label','Save '+name);heart.setAttribute('aria-pressed',String(on));heart.style.color=on?'#ff799e':''}
 paint()
 heart.onclick=e=>{e.stopPropagation();saved.has(file)?saved.delete(file):saved.add(file);localStorage.setItem('afterdark.atomic.saved',JSON.stringify([...saved]));paint();sync()}
 link.setAttribute('aria-label','Download '+name)
 link.onclick=e=>{e.preventDefault();e.stopPropagation();window.chrome.webview.postMessage('export:'+i)}
 a.querySelector('.cover').onclick=e=>{
 e.stopPropagation()
 const d=document.createElement('dialog');d.style.cssText='padding:0;background:#101015;color:white;border:none;width:94vw;max-width:94vw'
 const big=new Image();big.style.cssText='width:100%;height:81vh;object-fit:contain'
 big.onerror=()=>{big.onerror=null;big.src=fallback||src}
 big.src='https://pictures.invalid/'+encodeURIComponent(file)
 const close=document.createElement('button');close.textContent='Close ×';close.style.cssText='float:right;color:white;padding:12px'
 big.onclick=close.onclick=()=>d.close();d.onclose=()=>d.remove()
 d.append(big,close,document.createTextNode(name));document.body.append(d);d.showModal()
 }
 return a
})
const filters=document.createElement('div')
filters.style.cssText='display:flex;flex-wrap:wrap;gap:10px;margin-bottom:18px'
for(const [key,label] of [['GTA V / ','GTA V'],['GTA IV','GTA IV'],['GTA San Andreas','San Andreas']]){
 if(typeof data==='undefined'||!Array.isArray(data))break
 const group=data.filter(x=>x.remasterSlug&&!x.secondaryView&&x.path.startsWith(key))
 if(!group.length)continue
 const button=document.createElement('button')
 button.textContent=label+' · '+group.length+' 4K remasters'
 button.onclick=()=>{
   change('Grand Theft Auto')
   by('sub').value=tag(group[0])
   by('q').value='4K remaster'
   by('q').dispatchEvent(new Event('input',{bubbles:true}))
 }
 filters.append(button)
}
grid.before(filters)
const observer=new MutationObserver(sync)
function sync(){
 observer.disconnect()
 try{
 const active=title.textContent.trim(),term=by('q').value.trim().toLowerCase()
 filters.style.display=active==='Grand Theft Auto'?'flex':'none'
 const group=[...grid.querySelectorAll('h3')].find(h=>h.textContent.trim()===game)
 const atomic=active==='Atomic Heart'||active===game||by('sub').value===game
 const fav=/saved/i.test(active)
 const searchAll=active==='All wallpapers'&&!by('sub').value&&term.length>0
 if(!atomic&&!fav&&!group&&!searchAll){cards.forEach(a=>a.remove());return}
 const chosen=cards.filter((a,i)=>(!fav||saved.has(items[i][2]))&&(items[i][0]+' '+game).toLowerCase().includes(term))
 cards.forEach(a=>a.remove())
 grid.querySelectorAll('[data-atomic-heading]').forEach(h=>h.remove())
 let heading=group?.isConnected?group:null
 if(chosen.length&&!heading){
 heading=document.createElement('h3');heading.className='game-heading';heading.dataset.atomicHeading='1';heading.textContent=game;grid.append(heading)
 }
 if(heading){
 let next=heading.nextElementSibling
 while(next&&next.tagName==='ARTICLE')next=next.nextElementSibling
 for(const card of chosen)grid.insertBefore(card,next)
 if(by('order').selectedIndex===1){
 const sorted=[];for(let a=heading.nextElementSibling;a&&a!==next;a=a.nextElementSibling)sorted.push(a)
 sorted.sort((a,b)=>a.querySelector('b').textContent.localeCompare(b.querySelector('b').textContent,undefined,{numeric:true})).forEach(a=>grid.insertBefore(a,next))
 }
 }
 if(atomic&&!fav){
   if(title.textContent!==game)title.textContent=game
   if(heading)heading.style.display='none'
 }else if(heading)heading.style.removeProperty('display')
 if(searchAll&&typeof results!=='undefined')count.textContent=String(results.length+chosen.length)
 if(atomic||fav)count.textContent=String(grid.querySelectorAll('article').length)
 }finally{observer.observe(grid,{childList:true});observer.observe(title,{childList:true,subtree:true})}
}
window.afterdarkAtomic=()=>{const tab=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Atomic Heart');if(tab)tab.click();else if((window.atomicAttempts=(window.atomicAttempts||0)+1)<60)setTimeout(window.afterdarkAtomic,250)}
document.addEventListener('input',()=>requestAnimationFrame(sync));document.addEventListener('change',()=>requestAnimationFrame(sync));sync()
})()
