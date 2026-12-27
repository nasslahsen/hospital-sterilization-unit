// Models on the market for one kind of machine, and a table to compare two or three of them.
// Values come from the comparison tables of the report and from the manufacturers' published
// data sheets (text only). null means the value is not published. The model of the study keeps
// the values of the study. Values are written once, in English; T.units turns them into French.
import { $, $$, allowed } from "./shared.js";
import { T } from "./text.js";

const E = T.equip;
// rows: label key in T.equip.rows; models: [brand, model, in the study, values in the order of rows, official page]
export const MARKET = {
  ST: {
    rows: ["capacity", "volume", "chamber", "size", "power", "weight", "standard"],
    models: [
      ["Getinge", "GSS67H-6713", true, ["8 StU", "609 L", "660 × 700 × 1,300", "900 × 1,980 × 1,650", "52.5 kW with its own generator, 3.5 kW on a steam network", "1,050 kg with its generator, 960 kg without", "EN 285, EN ISO 17665-1"], "https://www.getinge.com/int/products/getinge-gss67h/"],
      ["Belimed", "MST-V 6-6-12 VS2", false, ["8 StU", null, "660 × 660 × 1,350", "990 × 1,970 × 1,775", null, null, "EN 285, EN ISO 17665-1"], "https://belimed.com/en/products/sterilizers/mst-v"],
      ["Matachana", "S1000 1008-2", false, ["8 modules", "578 L", "670 × 670 × 1,296", "996 × 1,954 × 1,636", "2.5 kW on a steam network, 51 kW with its own generator", null, "EN 285"]],
      ["Matachana", "S2000", false, null],
      ["Steelco", "VS 8/2", false, ["8 StU", "614 L", "670 × 700 × 1,310", "1,100 × 1,900 × 1,592", null, null, "EN 285"], "https://www.steelcobelimed.com/product/vs-series/"],
    ],
  },
  WD: {
    rows: ["capacity", "chamber", "size", "cycle", "electricity", "noise"],
    models: [
      ["Getinge", "S-8668", true, ["18 DIN trays", "650 × 810 × 667, 351 L", "1,110 × 1,960 × 990", "40 min (assumption)", "400 V, 3 phases, 32.2 A electric, 14 A with steam", "57 to 62 dB"], "https://www.getinge.com/us/products/getinge-86-series/"],
      ["Getinge", "88 Turbo", false, ["15 DIN trays", "665 × 667 × 800, 340 L", "1,270 × 1,870 × 990", null, "400 V, 3 phases, 14 A with steam or 35 A electric", "70 dB(A)"]],
      ["Belimed", "WD 290", false, ["15 DIN trays", "630 × 690 × 800", "900 × 1,840 × 940", "about 32 min", "drying 10.5 kW, pump 2.2 kW", null], "https://www.steelcobelimed.com/product/wd-290/"],
      ["Belimed", "WD 390", false, null],
      ["Miele", "PG 8528", false, ["15 DIN trays", "650 × 675 × 800", "1,150 × 1,660 × 870", null, null, null], "https://www.miele.de/media/ex/hk/Professional/www.miele.com.hk_media_haushalt_VGHK_CSSD.pdf"],
      ["Steelco", "DS 610/2 SL", false, ["10 DIN trays", "about 250 L", "685 wide, 1,960 high", "35 min (short cycle)", "400 V, 3 phases, 12.75 kW", "61.6 dB(A)"], "https://www.steelcobelimed.com/product/ds-610-series/"],
      ["Tuttnauer", "TIVA 12", false, ["12 DIN trays", "265 L", null, null, null, null]],
    ],
  },
  LT: {
    rows: ["volume", "cycle", "size", "weight", "electricity"],
    models: [
      ["Getinge", "Poladus 150", true, ["152 L", "29 to 60 min", "785 × 1,790 × 920", "386 kg", "680 to 1,050 Wh per cycle"], "https://www.getinge.com/uk/products/getinge-poladus-150/"],
      ["ASP", "STERRAD 100NX", false, ["82 L usable", "24 to 60 min", "775 × 1,791 × 1,020", "436 kg with two doors", "380 V, 3 phases, 30 A"], "https://www.asp.com/sites/default/files/pdf/facility-planning/AD-54098-01-US_STERRAD-100NX-installation-specifications.pdf"],
      ["Canon", "ES-700", false, ["76 L", "34 to 60 min", "640 × 1,630 × 750", "about 310 kg", "2 kW"], "https://mts.medical.canon/overseas/product/es-700.html"],
      ["Tuttnauer", "PlazMax P160", false, ["162 L", null, "702 × 1,768 × 729", null, "4.3 kW, 18.7 A"], "https://tuttnauer.com/medical-autoclaves/low-temperature-sterilizer"],
    ],
  },
  TW: {
    rows: ["chamber", "size", "cycle", "electricity", "weight"],
    models: [
      ["Getinge", "9120E", true, ["960 × 2,000 × 2,000", "2,500 × 2,580 × 2,540 (assumption)", "up to 10 min in economy mode", null, null]],
      ["KEN", "IQ10e", false, ["970 × 1,875 × 2,200", "2,500 × 2,450 × 2,540", null, "90 kW electric or 20 kW with steam", "1,350 kg"], "https://ken.dk/product/iq10e-cart-washer/"],
      ["Steelco", "LC 80/2", false, ["1,000 × 1,890 × 2,250, up to 28 StU", "2,500 × 2,410 × 2,550", null, "electric, steam or both", null], "https://www.steelcobelimed.com/product/lc-80/"],
    ],
  },
  EW: {
    rows: ["capacity", "cycle", "size", "doors", "standard"],
    models: [
      ["Getinge", "Aquadis 56", true, ["12 DIN trays", null, "650 × 1,950 × 760", "two doors", null], "https://www.getinge.com/us/products/getinge-aquadis-56/"],
      ["Wassenburg", "WD440 PT", false, ["2 endoscopes, two separate bays", null, null, "pass-through, two doors", "EN ISO 15883-1, -4"], "https://www.iheem.org.uk/wp-content/uploads/2020/09/WD440PT-Brochure.pdf"],
      ["Olympus", "ETD Double", false, ["up to 3 endoscopes", null, null, "pass-through, two doors", null], "https://pdf.medicalexpo.com/pdf/olympus-medical-europa/etd-double/69587-87009.html"],
      ["Steelco", "EW 2 3S", false, ["up to 3 endoscopes", "about 25 min", null, "one door or pass-through", "EN ISO 15883-1, -4, -5"], "https://www.steelcobelimed.com/product/ew-2-s/"],
    ],
  },
  EC: {
    rows: ["capacity", "storage", "drying", "size", "standard"],
    models: [
      ["Getinge", "EDS8+", true, ["8 endoscopes", "up to 60 days", null, "702 × 1,830 × 805", "EN 16442"], "https://www.getinge.com/uk/products/getinge-eds8-drying-and-storage-cabinet"],
      ["Wassenburg", "DRY320", false, [null, "up to 30 days", null, "1,300 × 2,074 × 453", "EN 16442"], "https://www.iheem.org.uk/wp-content/uploads/2020/09/DRY320-Bochure.pdf"],
      ["Steelco", "ED 250", false, ["9 endoscopes, 18 in the double cabinet", null, null, "968 × 2,270 × 845", "EN 16442"], "https://www.steelcobelimed.com/product/ed-250-series/"],
      ["Steelco", "ED 100", false, ["8 endoscopes, stored flat", null, null, "712 × 1,905 × 786", "EN 16442"], "https://www.steelcobelimed.com/product/ed-100/"],
      ["STERIS", "ENDODRY", false, [null, null, "channels in 1 h, outside in 3 h", "600 × 1,900 × 540", null], "https://www.steris.com/healthcare/products/endoscope-reprocessing/endoscope-drying-storage-and-transport/endodry-drying-and-storage-system"],
    ],
  },
  BI: {
    rows: ["wells", "readout", "temperature"],
    models: [
      ["Solventum (3M)", "Attest Auto-reader 490", false, ["10 wells", "24 min (steam)", "60 °C"], "https://www.solventum.com/en-us/home/f/b00014261/"],
      ["Terragene", "Bionova IC10/20FRLCD", false, [null, "20 min to 1 h, depending on the indicator", "60 °C and 37 °C"], "https://terragene.com/product/ic10-20frlcd/"],
      ["Getinge", "Assured Express", false, ["8 wells", "20 min", "56 to 60 °C"], "https://www.getinge.com/uk/products/getinge-assured-express-incubator"],
      ["Getinge", "Assured Multi-Incubator", false, ["13 wells", "10 to 48 h, depending on the indicator", "37, 57 or 60 °C"], "https://www.getinge.com/anz/products/getinge-assured-multi-incubator/"],
    ],
  },
  DC: {
    rows: ["capacity", "chamber", "filter"],
    models: [
      ["Belimed", "DC 2200", false, [null, "686 × 1,260 × 710", null], "https://healthcare-nz.ecolab.com/programs-and-solutions/belimed-dc2200-gt"],
      ["Belimed", "Classic series", false, ["up to 1,130 L (40 cu ft), three sizes", null, null], "https://api.belimed.com/assets/33455-Belimed_DryingCabinetsClassic_ProductSpecification_10.2022.pdf"],
      ["Steelco", "ID 300", false, ["16 DIN 1/1 trays, 8 shelves", null, "HEPA H14"], "https://www.steelcobelimed.com/product/id-300/"],
      ["Steelco", "AD 400", false, ["8 DIN 1/1 trays and 36 hose connections", null, null], "https://www.steelcobelimed.com/product/ad-400/"],
      ["Tuttnauer", "Dry-INS", false, ["365 L, 10 shelves for DIN baskets", null, "HEPA H14"], "https://tuttnauer.com/medical/drying-warming-cabinets/dry-ins-drying-cabinet"],
    ],
  },
  PK: {
    rows: ["worktop", "workheight", "load"],
    models: [
      ["Getinge", "1600", true, ["1,600 × 800 (depth assumed)", "795 to 1,295 mm, electric", null], "https://www.getinge.com/anz/products/inspection-packing-tables/"],
      ["Hupfer", "PT-EH 1600/700", false, ["1,600 × 700", "850 to 1,150 mm, hydraulic", "235 kg"], "https://www.hupfer.com/en/medical/furnishings/"],
      ["Belimed", "Prep and Pack", false, ["1,220 to 1,830 × 760 or 910", "adjustable", null], "https://www.belimed.com/en-us/products/workflow-equipment/prep-and-pack"],
      ["Belintra", "CSSD packing table", false, [null, "765 to 1,265 mm", null], "https://pdf.medicalexpo.com/pdf/belintra/cssd-packing-tables/67767-217725.html"],
      ["Intraspace", "CSSD packing station", false, ["1,200 × 900", "800 to 1,100 mm, electric, two columns", null], "https://www.intraspace.com.au/?p=2312"],
    ],
  },
  TT: {
    rows: ["capacity", "size", "load", "build"],
    models: [
      ["Hupfer", "Case cart, 3 StU", false, ["3 StU", "724 × 1,464 × 754", "200 kg", "stainless steel"], "https://www.hupfer.com/en/medical/transport-solutions/"],
      ["Getinge", "Closed case cart", false, [null, null, null, "welded stainless steel, fits Getinge cart washers"], "https://www.getinge.com/us/products/getinge-case-carts/"],
      ["Steelco", "Closed case cart", false, ["six sizes", null, null, "stainless steel"], "https://www.steelcobelimed.com/us/product/case-carts/"],
      ["Belimed", "Case cart", false, [null, null, null, "stainless steel, door gaskets, clean/dirty indicator"], "https://www.belimed.com/en-us/products/workflow-equipment/case-carts"],
    ],
  },
  SH: {
    rows: ["depth", "height", "load", "build"],
    models: [
      ["Getinge", "Stainless steel wire", true, ["455 mm", "1,895 mm, 5 levels", null, "stainless steel wire"]],
      ["Metro", "Super Erecta stainless", false, ["from 455 mm (18 in)", "fixed to the wall above 1,600 mm", "up to 363 kg per shelf, 907 kg per unit", "304 or 316 stainless steel wire"], "https://www.metro.com/shelving"],
      ["Hupfer", "Stainless steel shelving", false, null, "https://www.hupfer.com/en/medical/storage-solutions/"],
    ],
  },
  US: {
    rows: ["volume", "chamber", "frequency", "weight"],
    models: [
      ["Elma", "Elmasonic MED 64 L", true, ["63.7 L", "600 × 500 × 285", "37 kHz", "43.4 kg"], "https://res.cloudinary.com/denta-be/image/upload/v1624976977/Elmasonic-Med-elma-elmasonic-med-eng.pdf"],
      ["Elma", "Elmasonic xtra ST", false, ["30 to 255 L, by model", null, "25 and 45 kHz", null], "https://cdn11.bigcommerce.com/s-ladgb845w3/content/xtra-st/PP_Elmasonic_xtra_ST_EN.pdf"],
      ["Bandelin", "Sonorex Digiplus DL 1028 H", false, ["28 L, 19 L working", "500 × 300 × 200", null, null], "https://www.helago-cz.cz/files/bandelin/dl-1028-h-bandelin.pdf"],
      ["Steelco", "US80", false, null, "https://www.steelcobelimed.com/product/us-80/"],
    ],
  },
  RO: {
    rows: ["output", "quality", "standard"],
    models: [
      ["Whitewater", "ThermoSAN C", true, ["600 L/h", "below 30 µS/cm, endotoxins below 0.25 EU/ml", "HTM 01-01, EN ISO 15883"], "https://www.iheem.org.uk/wp-content/uploads/2020/09/ThermoSAN-C-Duplex-Brochure.pdf"],
      ["Veolia", "Osiris", false, ["up to 2,400 L/h", null, "HTM 01-01, HTM 01-06"], "https://veoliawatertechnologies.co.uk/products/osiris-ro-system"],
      ["AmeriWater", "AWRO", false, ["about 125 to 2,270 L/h, by package", null, "AAMI ST108"], "https://www.ameriwater.com/product-category/central-sterile-water-systems/"],
    ],
  },
  TR: {
    rows: ["load", "fits", "build"],
    models: [
      ["Getinge", "Smart FHT 66/67x13", true, ["225 kg", "GSS67H-13 chamber, docks to the sterilizer", "fixed height"], "https://www.getinge.com/dam/hospital/documents/english/smart_trolley_range_brochure-50993-en.pdf"],
      ["Getinge", "Smart AHT 66/67/69x13", false, ["200 kg", "GSS67H-13 chamber", "adjustable height, optional power drive"], "https://www.getinge.com/dam/hospital/documents/english/smart_trolley_range_brochure-50993-en.pdf"],
      ["STERIS", "AMSCO 600 transfer carriage", false, [null, "AMSCO 600 chambers of 39, 51 or 63 in", "fixed or variable height, 4 non-marking swivel castors"], "https://www.steris.com/healthcare/products/steam-sterilizers/amsco-600-medium-steam-sterilizer"],
      ["Belimed", "MST-V transport cart", false, [null, "MST-V sterilizers; docks to the sterilizer, loading unit or queue line", "large wheels, locking lever"], "https://api.belimed.com/assets/38931"],
    ],
  },
  WL: {
    rows: ["load", "workheight", "size", "fits"],
    models: [
      ["Getinge", "Smart FHT, 86 series", true, [null, "fixed height", "900 × 1,000 × 700", "Getinge 8666, 8668 and 86T washers"], "https://www.getinge.com/dam/hospital/documents/english/smart_trolley_range_brochure-50993-en.pdf"],
      ["Getinge", "Smart AHT, 86 series", false, ["165 kg", "adjustable height", null, "Getinge 8666, 8668 and 86T washers"], "https://www.getinge.com/dam/hospital/documents/english/smart_trolley_range_brochure-50993-en.pdf"],
      ["Miele", "MF 27/28-1", false, [null, "850 mm, −100 to +150 mm", "740 × 1,050 × 930", "PG 8527, PG 8528"], "https://media.miele.com/downloads/n-/ie/FS_12680160_IEE_IE-en-IE.pdf"],
      ["Steelco", "T672", false, [null, "adjustable height", null, null], "https://www.steelcobelimed.com/download_archive/DC-PD-02-Steelco%20CSSD%20Range%20EN%20Rev.03.pdf"],
      ["Steelco", "T371", false, [null, "fixed height", null, null], "https://www.steelcobelimed.com/download_archive/DC-PD-02-Steelco%20CSSD%20Range%20EN%20Rev.03.pdf"],
    ],
  },
  SK: {
    rows: ["worktop", "bowls", "workheight", "load"],
    models: [
      ["Getinge", "V90 BD50", false, ["1,600 to 2,800 × 650", "double, 1,020 × 400 × 200", "900 mm", null], "https://www.getinge.com/uk/products-and-solutions/sterile-reprocessing/pre-cleaning/"],
      ["Hupfer", "ST AH50 2B 2000/700/900", false, ["2,000 × 700", "2", "900 mm", "200 kg"], "https://www.hupfer.com/en/Sink-unit-2000-700-900-mm/7506195"],
      ["Steelco", "Manual cleaning workstation", false, [null, "single or double, AISI 304", null, null], "https://www.steelcobelimed.com/product/furniture-soiled-good-area/"],
    ],
  },
  TB: {
    rows: ["worktop", "workheight", "load", "build"],
    models: [
      ["Getinge", "561945313", false, ["1,800 × 650", "900 mm", null, "stainless steel, on wheels, optional lower shelf"], "https://www.getinge.com/uk/products-and-solutions/sterile-reprocessing/pre-cleaning/"],
      ["Hupfer", "Art. 0163248", false, ["1,800 × 700", "850 to 1,150 mm, hydraulic", "220 kg", "stainless steel, 240 W lift"], "https://www.hupfer.com/en/Work-table-1800-700-850-1150-mm/0163248"],
      ["Steelco", "Worktable", false, [null, null, null, "AISI 304 stainless steel or Corian top, TIG welded"], "https://www.steelcobelimed.com/product/clean-area/"],
    ],
  },
  OP: {
    rows: ["worktop", "workheight", "build"],
    models: [
      ["Getinge", "Prep & Pack, CPU package", false, [null, null, "back frame, power strip, light, screen and computer holders"], "https://www.getinge.com/us/products/prep-pack-workstations/"],
      ["Hupfer", "Art. 7506787", false, ["1,800 × 700", "850 to 1,150 mm, electric", "stainless steel, mobile"], "https://www.hupfer.com/en/Packing-table-1800-700-850-1150-mm-mobile/7506787"],
      ["Steelco", "Packing workstation", false, [null, null, "configured to the tasks"], "https://www.steelcobelimed.com/product/clean-area/"],
    ],
  },
  CR: {
    rows: ["size", "capacity", "load", "build"],
    models: [
      ["Getinge", "SPRI 470467370", false, ["650 × 1,775 × 800", "14 SPRI baskets", null, "open stainless steel rack, 50 × 20 mm guide rails"]],
      ["Hupfer", "Art. 7506478", false, ["605 × 1,620 × 620", null, "240 kg, 30 kg per hook", "stainless steel, 2 castors with brakes"], "https://www.hupfer.com/en/Hook-trolley-set-for-StU-container/7506478"],
      ["Steelco", "Mobile open storage", false, [null, "DIN or ISO baskets, containers, pouches", null, null], "https://www.steelcobelimed.com/product/sterile-area/"],
    ],
  },
  DR: {
    rows: ["media", "build"],
    models: [
      ["Getinge", "Selecta 470259001", false, ["water or compressed air", "8 nozzles and wall rack, heat-insulated grip"], "https://www.getinge.com/int/products/spray-gun-rinser/"],
      ["Famos", "24.902.4", false, ["demineralized water", "stainless steel, silicone grip up to 200 °C, can be sterilized"], "https://www.medicalexpo.com/prod/famos/product-68472-1131906.html"],
      ["Sterifag", "SF-SPRAYGUNRINSER-102", false, ["water or compressed air, 0 to 9.9 bar, 0 to 60 °C", "aluminium, braided hose, several tips"], "https://www.medicalexpo.com/prod/sterifag/product-4611684-2809284.html"],
    ],
  },
  HB: {
    rows: ["size", "doors", "build"],
    models: [
      ["Getinge", "561635670", false, ["650 × 1,500 × 435", "two, sealed; window on the issue side", "stainless steel, 12 low or 6 high SPRI baskets"]],
      ["Famos", "Transfer hatch", false, [null, "1 or 2 electric windows, push button each side", "AISI 304 stainless steel, Lexan window"], "https://www.medicalexpo.com/prod/famos/product-68472-1131914.html"],
      ["Steelco", "Pass-through cabinet", false, [null, "single or double, interlocked", "AISI 304 stainless steel, 1 fixed and 4 adjustable shelves"], "https://www.steelcobelimed.com/product/sterile-area/"],
      ["STERIS", "PTWAMDR-2-100", false, ["about 864 wide, 1,143 high", "automatic, no-touch sensors, open-window alarm", "two 635 mm set-down counters"], "https://www.steris.com/healthcare/products/sterile-processing-department-accessories/amsco-automated-pass-through-window"],
    ],
  },
  WT: {
    rows: ["tank", "build", "standard"],
    models: [
      ["Veolia", "Purite Integra E", false, ["250 L, built in, fully drainable", "stainless steel; ring main with 0.2 µm filter and UV", "HTM 01-06, ISO 15883"], "https://www.iheem.org.uk/wp-content/uploads/2021/04/Purite-Veolia-Healthcare-Brochure-Issue-3-October-2023_Pages-High-3-1.pdf"],
      ["Paul Mueller", "Water-for-injection storage tank", false, ["standard or custom sizes", "316L stainless steel, spray ball, insulated, 304 outer sheath", "ASME pressure vessel code"], "https://en.paulmueller.com/pharmaceutical-manufacturing-equipment/tanks/water-for-injection-storage-tank"],
      ["AmeriWater", "00HC-3020", false, ["storage tank with sealed lid and demand pump", null, "AAMI TIR34"], "https://www.medicalexpo.com/prod/ameriwater/product-78722-1123302.html"],
    ],
  },
  SO: {
    rows: ["output", "resin", "pressure"],
    models: [
      ["BWT", "Rondomat Duo 3/6/10", false, ["3, 6 or 10 m³/h (EN 14743, at 1 bar)", null, "3.6 to 8 bar"], "https://www.byggematerialer.dk/bloedgoeringsanlaeg-til-ejendomme-1295593/fil-files/Rondomat-Duo-3-6.pdf"],
      ["Grünbeck", "GENO-mat duo WE-X", false, ["2.0 to 9.5 m³/h, by size", "67 to 746 m³ × °dH", "2 to 8 bar, PN 10"], "https://www.gruenbeck.de/fileadmin/product_documents/PDB/PDB_100066250000_en_074_GENO-mat_duo_WE-X.pdf"],
      ["SYR", "LEX 1500 (10/20/30)", false, ["4.2, 5.0 or 5.6 m³/h at 1 bar loss", "40, 80 or 120 m³ × °dH", "2 to 8 bar"], "https://www.syr.de/Daten_Produkte/PDF/Datenblatt/Englisch/1500.02.000-2018-09-05.pdf"],
    ],
  },
  CP: {
    rows: ["airflow", "power", "build"],
    models: [
      ["Getinge", "Air compressor 6003000382", false, ["175 L/min at 7 bar", "1.45 kW", "oil-free two-cylinder piston, 24 L tank"], "https://biotechnologia.pl/uploads/biotechnologia/product/leaflet/690310/getinge-system-accessories-2460-en.pdf"],
      ["Atlas Copco", "SF-MED", false, ["3 to 30 l/s, 4 to 10 bar", "2 to 22 kW", "oil-free scroll, ISO 8573-1 class 0, ISO 7396"], "https://www.atlascopco.com/en-au/compressors/products/medical-gas-equipment/sf-med-oil-free-scroll"],
      ["Dürr Technik", "Oil-free compressor", false, ["8 to 248 L/min", "0.19 to 2.2 kW", "oil-free piston, 3 to 90 L tank"], "https://www.directindustry.com/prod/duerr-technik/product-9197-2163803.html"],
    ],
  },
  SB: {
    rows: ["power", "efficiency", "size", "weight"],
    models: [
      ["Legrand", "Keor HPE 160", false, ["160 kVA, 160 kW", "up to 95 %, 98 % in eco mode", "560 × 1,800 × 940", "380 kg without batteries"], "https://assets.legrand.com/pim/NP-FT-GT/UPS_LGR_0175_GB_AA.pdf"],
      ["Schneider Electric", "Galaxy VM 160 kVA", false, ["160 kVA, 144 kW", "up to 99 % in eConversion mode", "1,052 × 1,970 × 854", "699 kg"], "https://www.se.com/uk/en/product/GVMPB160KHS/galaxy-vm-160-kva-ups-parallel-400400-v-with-backfeed-protection-start-up-5x8/"],
      ["Riello", "Master HP MHT 160", false, ["160 kVA, 144 kW", null, "1,000 × 1,900 × 850", "830 kg"], "https://www.riello-ups.com/uploads/file/265/1265/DATMHTF3Y23BREN.pdf"],
    ],
  },
  AHU: {
    rows: ["airflow", "standard", "build"],
    models: [
      ["Carrier", "39CP Airovision", false, ["1,000 to 30,000 m³/h", "EN 13053, EN 1886; VDI 6022-1 hygiene option", "9 sizes"], "https://www.carrier.com/commercial/en/se/products/air-treatment/air-handling-units/modular/39cp/"],
      ["CIAT", "Climaciat Airtech Power / Airclean Power", false, ["25,000 to 66,000 m³/h", "EN 13053", "hygiene grade, for healthcare and operating theatres"], "https://www.ciat.com/en/eu/products-systems/air-treatment-solutions/air-handling-units/climaciat-airtech-airclean/"],
      ["France Air", "Modulys TA Hygis", false, ["1,000 to 100,000 m³/h", "EN 13053, EN 1886", "25 sizes"], "https://www.motralec.com/public/fichiers/docs/France-Air-HYGIS.pdf"],
    ],
  },
  EY: {
    rows: ["output", "pressure", "build", "standard"],
    models: [
      ["Hughes", "STD-85G", false, ["12 L/min", "2 to 6 bar", "open stainless steel bowl, push plate", "EN 15154, ANSI Z358.1-2014"], "https://www.directindustry.com/prod/hughes-safety-showers/product-15889-1255381.html"],
      ["Haws", "7460B AXION", false, ["14 L/min", "2.1 to 6 bar", "stainless steel bowl, 300 × 376 × 358 mm (H × W × D)", "EN 15154-2, ANSI Z358.1"], "https://www.directindustry.com/prod/haws-ag-headquarters-europe-middle-east/product-15556-2484815.html"],
      ["Ecosafe", "LV23", false, ["11 L/min", null, "green ABS bowl, galvanised pipe on feet, 10 kg", "EN 15154-2"], "https://www.medicalexpo.com/prod/ecosafe/product-4579955-1114447.html"],
    ],
  },
  SS: {
    rows: ["output", "pressure", "build", "standard"],
    models: [
      ["Hughes", "LAB-18GS/34G", false, ["76 L/min shower, 12 L/min eyewash", "2 to 6 bar", "powder-coated stainless steel, with eye and face wash", "EN 15154, ANSI Z358.1-2014"], "https://www.directindustry.com/prod/hughes-safety-showers/product-15889-1256205.html"],
      ["Haws", "8320 AXION", false, ["76 L/min shower, 14 L/min eyewash", null, "ABS shower head, stainless steel eyewash bowl", "EN 15154-1, EN 15154-2, ANSI Z358.1"], "https://www.directindustry.com/prod/haws-ag-headquarters-europe-middle-east/product-15556-2484799.html"],
      ["Matcon", "MB 150", false, ["60 or 80 L/min", "2 bar minimum", "stainless steel, pull rod, 230 × 230 mm floor plate", null], "https://www.directindustry.com/prod/matcon-bv/product-60745-1670633.html"],
    ],
  },
  SU: {
    rows: ["size", "build"],
    models: [
      ["DDC", "Slop Hopper HP30", false, ["1,000 × 1,700 × 600", "stainless steel, hopper with drainer"], "https://www.medicalexpo.com/prod/ddc/product-68168-1160887.html"],
      ["Tiscomed", "TINI 4090", false, ["1,400 × 850 × 600", "304 stainless steel, 36 cm hopper, 400 × 400 mm bowl, cabinet"], "https://www.medicalexpo.com/prod/tiscomed/product-294157-1061135.html"],
      ["Delabie", "XL S 182160", false, ["500 × 410 × 410", "304 stainless steel, 1.5 mm, hidden rinse, wall-mounted, 15 kg"], "https://delabie.com/export/productsheet/pdf/52195?inline=1"],
    ],
  },
  HW: {
    rows: ["control", "build"],
    models: [
      ["H2O Equipement", "HAND ONE Inox", false, ["infrared, knee, foot or elbow", "304 stainless steel, wall-mounted monobloc"], "https://www.medicalexpo.com/prod/h2o-equipement/product-4611377-2792596.html"],
      ["Arcania", "LMASBE1", false, ["battery infrared tap, 1.9 L/min", "stainless steel, 305 × 150 mm round bowl, 270 mm splashback"], "https://www.medicalexpo.com/prod/arcania-department-sofinor/product-67631-1036229.html"],
      ["Avior", "1-bay surgical sink", false, ["knee switch or photocell, water and soap", "304 stainless steel, 1, 2 or 4 bays"], "https://www.medicalexpo.com/prod/avior-gmbh/product-4610777-2813646.html"],
    ],
  },
  CL: {
    rows: ["size", "build"],
    models: [
      ["Cleanfix", "H", false, ["1,250 × 1,150 × 700", "plastic, fitted to the user's needs"], "https://www.archiexpo.com/prod/cleanfix-reinigungssysteme-ag/product-4635135-2493521.html"],
      ["Centro Forniture Sanitarie", "CFS 90", false, [null, "bag holder, 22 L drawer, squeeze mechanism"], "https://www.medicalexpo.com/prod/centro-forniture-sanitarie/product-67981-472906.html"],
      ["Conf Industries", "TRH", false, [null, "stainless steel, closed, one lid or two half lids"], "https://www.medicalexpo.com/prod/conf-industries/product-68089-478635.html"],
    ],
  },
  GC: {
    rows: ["size", "build", "weight"],
    models: [
      ["Villard Médical", "Eolis", false, [null, "epoxy-coated steel, ABS roller shutter, ISO 600 × 400 rails, castors", null], "https://www.medicalexpo.com/prod/villard-medical/product-70952-2786992.html"],
      ["Alvi", "1560 CR", false, ["1,230 × 1,245 × 630", "anodised aluminium, two doors, castors", "61.5 kg"], "https://www.medicalexpo.com/prod/alvi/product-67716-474441.html"],
      ["ABG Systems", "White C", false, [null, "automatic scrub dispenser, badge and RFID", null], "https://www.medicalexpo.com/prod/abg-systems-spa/product-4579647-1196674.html"],
    ],
  },
  WA: {
    rows: ["capacity", "size", "build"],
    models: [
      ["Craemer", "MGBneo 240 l UN3291", false, ["240 L, 96 kg load", "580 × 1,100 × 740", "PE, yellow, UN 3291"], "https://www.craemer.com/uk/wheelie-bins/wheelie-bins-for-hazardous-goods/clinical-waste"],
      ["Engels", "MGB ZHA series", false, ["240 to 770 L", null, "plastic, 2 wheels, UN approved for hospital waste"], "https://www.directindustry.com/prod/engels-manutention-et-environnement/product-61848-507147.html"],
      ["Tiscomed", "TTDA 3400", false, [null, "1,200 × 1,250 × 600", "304 stainless steel, double lids, drain valve"], "https://www.medicalexpo.com/prod/tiscomed/product-294157-980184.html"],
    ],
  },
};
// The four hatches compare the same kinds of pass-through units.
MARKET.HC = MARKET.HD = MARKET.HM = MARKET.HB;

// Photos of the models, by the manufacturers (credits page). [brand model, file, source]
const ALL_PHOTOS = {
  "Hughes STD-85G": ["hughes-std-85g", "https://www.directindustry.com/prod/hughes-safety-showers/product-15889-1255381.html"],
  "Haws 7460B AXION": ["haws-7460b", "https://www.directindustry.com/prod/haws-ag-headquarters-europe-middle-east/product-15556-2484815.html"],
  "Ecosafe LV23": ["ecosafe-lv23", "https://www.medicalexpo.com/prod/ecosafe/product-4579955-1114447.html"],
  "Hughes LAB-18GS/34G": ["hughes-lab-18gs", "https://www.directindustry.com/prod/hughes-safety-showers/product-15889-1256205.html"],
  "Haws 8320 AXION": ["haws-8320", "https://www.directindustry.com/prod/haws-ag-headquarters-europe-middle-east/product-15556-2484799.html"],
  "Matcon MB 150": ["matcon-mb150", "https://www.directindustry.com/prod/matcon-bv/product-60745-1670633.html"],
  "DDC Slop Hopper HP30": ["ddc-hp30", "https://www.medicalexpo.com/prod/ddc/product-68168-1160887.html"],
  "Delabie XL S 182160": ["delabie-xls182160", "https://delabie.com/export/productsheet/pdf/52195?inline=1"],
  "Grünbeck GENO-mat duo WE-X": ["gruenbeck-genomat-duo-wex", "https://www.gruenbeck.de/produkte-loesungen/gruenbeck-fuer-gewerbe/enthaertungsanlagen/enthaertungsanlagen-geno-mat"],
  "Craemer MGBneo 240 l UN3291": ["craemer-mgbneo-240-un3291", "https://www.craemer.com/de/muellgrossbehaelter/mgbneo/mgbneo-120-360l"],
  "Tiscomed TINI 4090": ["tiscomed-tini4090", "https://www.medicalexpo.com/prod/tiscomed/product-294157-1061135.html"],
  "H2O Equipement HAND ONE Inox": ["h2o-hand-one", "https://www.medicalexpo.com/prod/h2o-equipement/product-4611377-2792596.html"],
  "Arcania LMASBE1": ["arcania-lmasbe1", "https://www.medicalexpo.com/prod/arcania-department-sofinor/product-67631-1036229.html"],
  "Cleanfix H": ["cleanfix-h", "https://www.archiexpo.com/prod/cleanfix-reinigungssysteme-ag/product-4635135-2493521.html"],
  "Centro Forniture Sanitarie CFS 90": ["cfs-90", "https://www.medicalexpo.com/prod/centro-forniture-sanitarie/product-67981-472906.html"],
  "Conf Industries TRH": ["conf-trh", "https://www.medicalexpo.com/prod/conf-industries/product-68089-478635.html"],
  "Villard Médical Eolis": ["villard-eolis", "https://www.medicalexpo.com/prod/villard-medical/product-70952-2786992.html"],
  "Alvi 1560 CR": ["alvi-1560cr", "https://www.medicalexpo.com/prod/alvi/product-67716-474441.html"],
  "ABG Systems White C": ["abg-white-c", "https://www.medicalexpo.com/prod/abg-systems-spa/product-4579647-1196674.html"],
  "Engels MGB ZHA series": ["engels-mgb-zha", "https://www.directindustry.com/prod/engels-manutention-et-environnement/product-61848-507147.html"],
  "Tiscomed TTDA 3400": ["tiscomed-ttda3400", "https://www.medicalexpo.com/prod/tiscomed/product-294157-980184.html"],
  "Paul Mueller Water-for-injection storage tank": ["paulmueller-wfi", "https://en.paulmueller.com/pharmaceutical-manufacturing-equipment/tanks/water-for-injection-storage-tank"],
  "AmeriWater 00HC-3020": ["ameriwater-00hc", "https://www.medicalexpo.com/prod/ameriwater/product-78722-1123302.html"],
  "BWT Rondomat Duo 3/6/10": ["bwt-rondomat", "https://www.byggematerialer.dk/bloedgoeringsanlaeg-til-ejendomme-1295593/fil-files/Rondomat-Duo-3-6.pdf"],
  "SYR LEX 1500 (10/20/30)": ["syr-lex", "https://www.syr.de/Daten_Produkte/PDF/Datenblatt/Englisch/1500.02.000-2018-09-05.pdf"],
  "Dürr Technik Oil-free compressor": ["durr-compressor", "https://www.directindustry.com/prod/duerr-technik/product-9197-2163803.html"],
  "Legrand Keor HPE 160": ["legrand-keor-hpe", "https://assets.legrand.com/pim/NP-FT-GT/UPS_LGR_0175_GB_AA.pdf"],
  "Schneider Electric Galaxy VM 160 kVA": ["schneider-galaxy-vm", "https://www.se.com/uk/en/product/GVMPB160KHS/galaxy-vm-160-kva-ups-parallel-400400-v-with-backfeed-protection-start-up-5x8/"],
  "Carrier 39CP Airovision": ["carrier-39cp", "https://www.carrier.com/commercial/en/se/products/air-treatment/air-handling-units/modular/39cp/"],
  "CIAT Climaciat Airtech Power / Airclean Power": ["ciat-airtech", "https://www.ciat.com/en/eu/products-systems/air-treatment-solutions/air-handling-units/climaciat-airtech-airclean/"],
  "Getinge Smart FHT 66/67x13": ["getinge-smart-fht-st", "https://www.getinge.com/dam/hospital/documents/english/smart_trolley_range_brochure-50993-en.pdf"],
  "Getinge Smart AHT 66/67/69x13": ["getinge-smart-aht-st", "https://www.getinge.com/dam/hospital/documents/english/smart_trolley_range_brochure-50993-en.pdf"],
  "Getinge Smart FHT, 86 series": ["getinge-smart-fht-wd", "https://www.getinge.com/dam/hospital/documents/english/smart_trolley_range_brochure-50993-en.pdf"],
  "Getinge Smart AHT, 86 series": ["getinge-smart-aht-wd", "https://www.getinge.com/dam/hospital/documents/english/smart_trolley_range_brochure-50993-en.pdf"],
  "Miele MF 27/28-1": ["miele-mf27", "https://media.miele.com/downloads/n-/ie/FS_12680160_IEE_IE-en-IE.pdf"],
  "Steelco T672": ["steelco-t672", "https://www.steelcobelimed.com/download_archive/DC-PD-02-Steelco%20CSSD%20Range%20EN%20Rev.03.pdf"],
  "Steelco T371": ["steelco-t371", "https://www.steelcobelimed.com/download_archive/DC-PD-02-Steelco%20CSSD%20Range%20EN%20Rev.03.pdf"],
  "Hupfer ST AH50 2B 2000/700/900": ["hupfer-sink-2b", "https://www.hupfer.com/en/Sink-unit-2000-700-900-mm/7506195"],
  "Getinge Prep & Pack, CPU package": ["getinge-prep-pack-cpu", "https://www.getinge.com/us/products/prep-pack-workstations/"],
  "Hupfer Art. 7506478": ["hupfer-hook-stu", "https://www.hupfer.com/en/Hook-trolley-set-for-StU-container/7506478"],
  "Famos 24.902.4": ["famos-spray-gun", "https://www.medicalexpo.com/prod/famos/product-68472-1131906.html"],
  "Sterifag SF-SPRAYGUNRINSER-102": ["sterifag-gun", "https://www.medicalexpo.com/prod/sterifag/product-4611684-2809284.html"],
  "Famos Transfer hatch": ["famos-hatch", "https://www.medicalexpo.com/prod/famos/product-68472-1131914.html"],
  "Steelco LC 80/2": ["steelco-lc-80", "https://www.steelcobelimed.com/product/lc-80/"],
  "Getinge GSS67H-6713": ["getinge-gss67h", "https://www.getinge.com/int/products/getinge-gss67h/"],
  "Belimed MST-V 6-6-12 VS2": ["belimed-mst-v", "https://belimed.com/en/products/sterilizers/mst-v"],
  "Matachana S1000 1008-2": ["matachana-s1000", "Matachana, S1000 catalogue"],
  "Getinge S-8668": ["getinge-s-8668", "https://www.getinge.com/us/products/getinge-86-series/"],
  "Getinge 88 Turbo": ["getinge-88-turbo", "Getinge, 88-Series product specification"],
  "Belimed WD 290": ["belimed-wd-290", "https://www.steelcobelimed.com/product/wd-290/"],
  "Steelco DS 610/2 SL": ["steelco-ds-610", "https://www.steelcobelimed.com/product/ds-610-series/"],
  "Getinge Poladus 150": ["getinge-poladus-150", "https://www.getinge.com/uk/products/getinge-poladus-150/"],
  "ASP STERRAD 100NX": ["asp-sterrad-100nx", "ASP, STERRAD 100NX documentation"],
  "Canon ES-700": ["canon-es-700", "https://mts.medical.canon/overseas/product/es-700.html"],
  "Getinge 9120E": ["getinge-9120e", "Getinge, 9100 series documentation"],
  "KEN IQ10e": ["ken-iq10e", "https://ken.dk/product/iq10e-cart-washer/"],
  "Elma Elmasonic MED 64 L": ["elma-elmasonic-med", "Elma, Elmasonic Med range"],
  "Matachana S2000": ["matachana-s2000", "https://ken.dk/product/sterilizer-s2000/"],
  "Steelco VS 8/2": ["steelco-vs", "https://www.steelcobelimed.com/product/vs-g2-vs-series/"],
  "Tuttnauer TIVA 12": ["tuttnauer-tiva", "https://tuttnauer.com/medical/washer-disinfectors/tiva-washer-disinfectors/tiva-10v"],
  "Tuttnauer PlazMax P160": ["tuttnauer-plazmax", "https://tuttnauer.com/medical-autoclaves/low-temperature-sterilizer"],
  "Belimed WD 390": ["belimed-wd-390", "https://www.steelcobelimed.com/product/wd-390/"],
  "Steelco US80": ["steelco-us-80", "https://www.steelcobelimed.com/product/us-80/"],
  "AmeriWater AWRO": ["ameriwater-awro", "https://www.ameriwater.com/product-category/central-sterile-water-systems/"],
  "Veolia Osiris": ["veolia-osiris", "https://veoliawatertechnologies.co.uk/products/osiris-ro-system"],
  "Getinge Aquadis 56": ["getinge-aquadis-56", "https://www.getinge.com/us/products/getinge-aquadis-56/"],
  "Steelco EW 2 3S": ["steelco-ew-2", "https://www.steelcobelimed.com/product/ew-2-s/"],
  "Getinge EDS8+": ["getinge-eds8", "https://www.getinge.com/uk/products/getinge-eds8-drying-and-storage-cabinet"],
  "Steelco ED 250": ["steelco-ed-250", "https://www.steelcobelimed.com/product/ed-250-series/"],
  "Steelco ED 100": ["steelco-ed-100", "https://www.steelcobelimed.com/product/ed-100/"],
  "Terragene Bionova IC10/20FRLCD": ["terragene-ic10", "https://terragene.com/product/ic10-20frlcd/"],
  "Getinge Assured Express": ["getinge-assured-express", "https://www.getinge.com/uk/products/getinge-assured-express-incubator"],
  "Getinge Assured Multi-Incubator": ["getinge-assured-multi", "https://www.getinge.com/anz/products/getinge-assured-multi-incubator/"],
  "Steelco ID 300": ["steelco-id-300", "https://www.steelcobelimed.com/product/id-300/"],
  "Steelco AD 400": ["steelco-ad-400", "https://www.steelcobelimed.com/product/ad-400/"],
  "Getinge 1600": ["getinge-packing-1600", "https://www.getinge.com/anz/products/inspection-packing-tables/"],
  "Belimed Prep and Pack": ["belimed-prep-pack", "https://www.belimed.com/en-us/products/workflow-equipment/prep-and-pack"],
  "Intraspace CSSD packing station": ["intraspace-packing", "https://www.intraspace.com.au/?p=2312"],
  "Belimed Case cart": ["belimed-case-cart", "https://www.belimed.com/en-us/products/workflow-equipment/case-carts"],
  "Hupfer Stainless steel shelving": ["hupfer-shelving", "https://www.hupfer.com/en/medical/storage-solutions/"],
  "Whitewater ThermoSAN C": ["whitewater-thermosan-c", "Whitewater, ThermoSAN C Duplex brochure"],
};
export const PHOTOS = Object.fromEntries(Object.entries(ALL_PHOTOS).filter(([, [f]]) => allowed(`img/models/${f}.webp`)));
const photo = (b, n) => PHOTOS[`${b} ${n}`]?.[0];

// English values to French: words first, then number formats (1,300 → 1 300 with a narrow no-break space, and 2.5 → 2,5).
const say = (v) => {
  if (!T.units) return v;
  let s = v;
  for (const [en, fr] of T.units) s = s.replaceAll(en, fr);
  // A decimal point becomes a comma, except inside a standard's name (ANSI Z358.1).
  return s.replace(/(\d),(\d{3})/g, "$1\u202f$2").replace(/(?<![A-Za-z]\d*)(\d)\.(\d)/g, "$1,$2");
};

// The model kept in the study for a machine: brand and name, with its photo when the build has one.
export function keptModel(code) {
  const m = MARKET[code]?.models.find((x) => x[2]);
  if (!m) return null;
  const file = photo(m[0], m[1]);
  return { name: `${m[0]} ${E.names?.[m[1]] || m[1]}`, photo: file ? `img/models/${file}.webp` : "" };
}
export const KEPT = Object.keys(MARKET).filter(keptModel);

export function market(code) {
  const m = MARKET[code];
  if (!m) return "";
  const models = [...m.models].sort((a, b) => a[0].localeCompare(b[0]) || a[1].localeCompare(b[1]));
  const picked = new Set(models.filter((x) => x[3]).slice(0, 3).map((x) => x[1]));
  // Each card: photo with the study badge, brand and model, a Compare box, and the maker's page.
  const cards = models.map(([b, n, kept, v, url]) => `<div class="m-model${kept ? " kept" : ""}">
      <span class="ph">${photo(b, n) ? `<img src="img/models/${photo(b, n)}.webp" alt="${b} ${n}" loading="lazy">` : `<img class="r3d" src="img/machines/start/${code}.webp" alt="" loading="lazy">`}</span>${kept ? `<em>${E.kept}</em>` : ""}
      <b>${b}</b><span class="mn">${E.names?.[n] || n}</span>
      <span class="ft">${v ? `<button class="${picked.has(n) ? "on" : ""}" data-pick="${n}" aria-pressed="${picked.has(n)}"><i></i>${E.compare}</button>` : `<small>${E.noData}</small>`}${url ? `<a href="${url}" target="_blank" rel="noopener" title="${E.official}" aria-label="${E.official}, ${b} ${n}">${E.doc}</a>` : ""}</span></div>`).join("");
  const table = m.rows ? `<p class="m-pick">${E.pick}</p><div class="table m-compare"></div>` : "";
  return `<section id="m-market"><h2>${E.market}</h2><div class="m-market">${cards}</div>${table}</section>`;
}

// Draws the table for the models picked on the page; called after the page is drawn.
export function wireMarket(code) {
  const m = MARKET[code], box = $("#machine .m-compare");
  if (!m?.rows || !box) return;
  const draw = () => {
    const chosen = m.models.filter((x) => x[3] && $(`#machine [data-pick="${x[1]}"]`)?.classList.contains("on"));
    box.innerHTML = `<table><thead><tr><th></th>${chosen.map(([b, n, kept]) => `<th class="${kept ? "kept" : ""}">${kept ? `<em>${E.kept}</em>` : ""}<b>${b}</b>${E.names?.[n] || n}</th>`).join("")}</tr></thead>
      <tbody>${m.rows.map((r, i) => chosen.some((x) => x[3][i]) ? `<tr><td>${E.rows[r]}</td>${chosen.map((x) => `<td class="${x[2] ? "kept " : ""}${x[3][i] ? "" : "none"}">${x[3][i] ? say(x[3][i]) : E.notPublished}</td>`).join("")}</tr>` : "").join("")}</tbody></table>`;
  };
  // Past three models, the one picked first gives way.
  const order = $$("#machine [data-pick].on");
  $$("#machine [data-pick]").forEach((b) => b.addEventListener("click", () => {
    if (b.classList.contains("on")) {
      if (order.length === 1) return;
      order.splice(order.indexOf(b), 1);
    } else {
      if (order.length >= 3) order.shift().classList.remove("on");
      order.push(b);
    }
    b.classList.toggle("on");
    $$("#machine [data-pick]").forEach((x) => x.setAttribute("aria-pressed", x.classList.contains("on")));
    draw();
  }));
  draw();
}
