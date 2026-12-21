// Cobra Sport : correspondance « Marque|Modèle » (étiquettes Make_ / Model_ de cobrasport.fr) → page génération ADP + motorisations.
// Valeur : [page, [motorisations]] ou liste de [page, [motorisations]]. « * » = toutes les motorisations de la page.
// Une page « N:… » est à créer (voir PAGES). Une motorisation absente de la page est ajoutée à l'arbre.
// Les noms de motorisation viennent de l'étiquette Cobra ou de l'arbre existant ; aucune puissance n'est inventée.
'use strict';

const PAGES = {
  // page : [url marque, nom marque, modèle, code, début, fin, carrosserie]
  'audi-tts-8s-mk3': ['audi', 'Audi', 'TTS', '8S MK3', 2015, 2023, 'Coupé, Roadster'],
  'jaguar-f-pace': ['jaguar', 'Jaguar', 'F-Pace', 'X761', 2016, 0, 'SUV'],
  'chrysler-300c': ['chrysler', 'Chrysler', '300C', '', 2005, 2010, 'Berline, Break'],
  'mg-zr': ['mg', 'MG', 'ZR', '', 2001, 2005, '3 portes, 5 portes'],
  'opel-speedster': ['opel', 'Opel', 'Speedster', '', 2000, 2005, 'Roadster'],
  'opel-zafira-a-b': ['opel', 'Opel', 'Zafira', 'A / B', 2002, 2010, 'Monospace'],
  'subaru-brz-zd8': ['subaru', 'Subaru', 'BRZ', 'ZD8', 2022, 0, 'Coupé'],
  'toyota-celica-t23': ['toyota', 'Toyota', 'Celica', 'T23', 1999, 2006, 'Coupé'],
  'toyota-mr2-w30': ['toyota', 'Toyota', 'MR2', 'W30', 1999, 2007, 'Roadster'],
};

const A3_TDI = ['audi-a3-8p', ['2.0 TDI 140 ch', '2.0 TDI 170 ch']], A3_TFSI = ['audi-a3-8p', ['2.0 TFSI 200 ch']];
const S3P = ['audi-s3-8p', ['2.0 TFSI 265 ch']], S3V = ['audi-s3-8v', ['2.0 TFSI 300 ch']], S3V2 = ['audi-s3-8v', ['2.0 TFSI 310 ch (8V.2)', '2.0 TFSI 300 ch GPF (8V.2)']];
const S3Y = ['audi-s3-8y', ['2.0 TFSI 310 ch', '2.0 TFSI 333 ch']];
const TT2 = ['audi-tt-8j-mk2', ['1.8 TFSI 160 ch', '2.0 TFSI 200 ch']];
const F40_118 = ['bmw-serie-1-f40', ['118i 1.5 T 136 ch', '118i 1.5 T 140 ch']];
const E9X_D = ['bmw-serie-3-e9x', ['318d / 320d 2.0 (M47N2 / N47)']], E9X_320D = ['bmw-serie-3-e9x', ['318d / 320d 2.0 (M47N2 / N47)', '320d 163 ch', '320d 177 ch']];
const F30_D = ['bmw-serie-3-f30-f31-f34', ['316d / 318d / 320d 2.0 (N47N / B47)', '320d 183 ch']], F30_330D = ['bmw-serie-3-f30-f31-f34', ['330d 3.0 (N57)']];
const F30_335D = ['bmw-serie-3-f30-f31-f34', ['335d 3.0']], F30_325D = ['bmw-serie-3-f30-f31-f34', ['325d 2.0']], F30_320I = ['bmw-serie-3-f30-f31-f34', ['320i / 330i 2.0 (B48)']];
const G20 = n => ['bmw-serie-3-g20-g21', [n]];
const F32_420D = ['bmw-serie-4-f32-f33-f36', ['418d / 420d 2.0 (N47N / B47)']], F32_420I = ['bmw-serie-4-f32-f33-f36', ['420i 2.0 184 ch', '420i / 430i 2.0 (B48)']];
const F32_425D = ['bmw-serie-4-f32-f33-f36', ['425d 2.0']], F32_430D = ['bmw-serie-4-f32-f33-f36', ['430d / 435d 3.0 (N57)']];
const G22 = n => ['bmw-serie-4-g22-g23-g26', [n]];
const P718 = n => ['porsche-boxster-cayman-718-982', [n]];
const FO3_ST = ['ford-focus-3', ['ST 2.0 T 250 ch']], FO3_TD = ['ford-focus-3', ['ST3 2.0 TDCi 185 ch']], FO4_ST = ['ford-focus-4', ['ST 2.3 EcoBoost 280 ch']];
const FI8_ST = ['ford-fiesta-8-mk8', ['ST 1.5 EcoBoost 200 ch']], FI8_10 = ['ford-fiesta-8-mk8', ['1.0 100 ch', '1.0 125 ch']];
const MUS23 = ['ford-mustang-mk6', ['2.3 EcoBoost 317 ch']], MUSGT = ['ford-mustang-mk6', ['GT 5.0 V8 421 ch', 'GT 5.0 V8 422 ch']];
const I30N = ['hyundai-i30-3', ['N 2.0 T-GDi 250 ch', 'N 2.0 275 ch']];
const MX5NC = ['mazda-mx-5-nc', ['1.8 126 ch', '2.0 160 ch']], MX5ND = ['mazda-mx-5-nd', ['1.5 131 ch', '2.0 160 ch']], RX8 = ['mazda-rx-8', ['1.3 Renesis 192 ch', '1.3 Renesis 231 ch']];
const MINI3_S = ['mini-cooper-f55-f56-f57', ['Cooper S 2.0 192 ch']], MINI3_JCW = ['mini-cooper-f55-f56-f57', ['John Cooper Works 2.0 231 ch']];
const MINI2_S = ['mini-cooper-r56-r57-r58-r59', ['Cooper S 1.6 THP 175 ch', 'S 1.6 184 ch', 'S 1.6 Turbo 184 ch']], MINI2_JCW = ['mini-cooper-r56-r57-r58-r59', ['John Cooper Works 1.6 THP 211 ch']];
const C204D = n => ['mercedes-classe-c-w204', [n]];
const CORSA_D_VXR = ['opel-corsa-d', ['OPC 1.6 Turbo 192 ch']], CORSA_D_NUR = ['opel-corsa-d', ['OPC Nurburgring Edition 1.6 T 210 ch']], CORSA_D_SRI = ['opel-corsa-d', ['GSI 1.6 Turbo 150 ch']];
const ZAF = ['N:opel-zafira-a-b', ['OPC 2.0 Turbo']];
const EVOQ = ['land-rover-range-rover-evoque-l538', ['SD4 2.2 190 ch', 'TD4 2.2']], SVR = ['land-rover-range-rover-sport-l494', ['SVR 5.0 V8']];
const IBZ_FR12 = ['seat-ibiza-4', ['1.2 TSI 105 ch', 'FR 1.2 110 ch']];
const L1M_TDI = ['seat-leon-1m', ['1.9 TDI 90 ch', '1.9 TDI 100 ch', '1.9 TDI 110 ch', '1.9 TDI 130 ch', '1.9 TDI 150 ch']];
const L5F_280 = ['seat-leon-5f', ['Cupra 2.0 TSI 280 ch']], L5F_290 = ['seat-leon-5f', ['Cupra 2.0 TSI 290 ch']], L5F_300 = ['seat-leon-5f', ['Cupra 2.0 TSI 300 ch']];
const FAB_RS = ['skoda-fabia-2', ['RS 1.4 TSI 180 ch']];
const IMP2_GL = ['subaru-impreza-2', ['GL / Sport 1.6 / 2.0']], IMP3_STI = ['subaru-impreza-3', ['WRX STI 2.5 T 300 ch']], IMP3_WRX = ['subaru-impreza-3', ['WRX 2.5 230 ch', 'WRX 2.5 265 ch']];
const Z370 = ['nissan-370z-z34', ['3.7 V6 328 ch']], Z370N = ['nissan-370z-z34', ['Nismo 3.7 V6 344 ch']], Z350 = ['nissan-350z-z33', ['3.5 V6 300 ch']];
const JUKE = ['nissan-juke-f15', ['Nismo 1.6', 'Nismo RS 1.6 213 ch', 'Nismo RS 1.6 218 ch']];
const SCI14 = ['volkswagen-scirocco-3', ['1.4 TSI 122 ch', '1.4 TSI 160 ch']];
const POLO_BLUE = ['volkswagen-polo-6r-6c', ['BlueGT 1.4 TSI']], POLO_RL12 = ['volkswagen-polo-6r-6c', ['1.2 TSI']];
const G4_TDI = ['volkswagen-golf-4', ['1.9 TDI 90 ch', '1.9 TDI 101 ch', '1.9 TDI 110 ch', '1.9 TDI 115 ch', '1.9 TDI 130 ch', '1.9 TDI 150 ch']];
const G6_GT = ['volkswagen-golf-6', ['GT 2.0 TDI 140 ch']], G6_R = ['volkswagen-golf-6', ['R 2.0 TSI 270 ch']];
const G7_GTI = ['volkswagen-golf-7-7-5', ['GTI 2.0 TSI 220 ch', 'GTI Performance 2.0 TSI 230 ch']], G75_GTI = ['volkswagen-golf-7-7-5', ['GTI 2.0 TSI 230 ch (7.5)', 'GTI Performance 2.0 TSI 245 ch (7.5)']];
const G7_R = ['volkswagen-golf-7-7-5', ['R 2.0 TSI 300 ch']], G75_R = ['volkswagen-golf-7-7-5', ['R 2.0 TSI 310 ch (7.5)', 'R 2.0 TSI 300 ch GPF (7.5)']];
const ABARTH = ['abarth-500-595-695-312', ['*']];
const EVO789 = ['mitsubishi-lancer-evolution-vii-x', ['EVO 265 ch', 'EVO IX 2.0 280 ch', 'EVO 280 ch']], EVOX = ['mitsubishi-lancer-evolution-vii-x', ['EVO 2.0 Turbo 295 ch']];

const V = {
  // Abarth
  'Abarth|1.4T 500 (2008>)': ABARTH, 'Abarth|1.4T 595 (2008>)': ABARTH, 'Abarth|1.4T 695 (2008>)': ABARTH,
  // Audi
  'Audi|(8P) 2.0 TDI 140PS 2WD (3 Door) 2004-12': ['audi-a3-8p', ['2.0 TDI 140 ch']],
  'Audi|(8P) 2.0 TDI 170PS 2WD (3 Door) 2008-12': ['audi-a3-8p', ['2.0 TDI 170 ch']],
  'Audi|(8P) 2.0 TDI 2WD (3 Door) 2008-12': A3_TDI, 'Audi|(8P) 2.0 TDI 2WD (5 Door) 2008-12': A3_TDI,
  'Audi|(8P) 2.0 TFSI 2WD (3 Door) 2004-12': A3_TFSI, 'Audi|(8P) 2.0 TFSI 2WD (5 Door) 2004-12': A3_TFSI, 'Audi|(8P) 2.0 TFSI Quattro (3 Door) 2004-12': A3_TFSI,
  'Audi|(8P) 3 Door (2006-12)': S3P, 'Audi|(8P) 5 Door Sportback (2006-12)': S3P,
  'Audi|(8P) 3.2 V6 Quattro 2003-12': ['audi-a3-8p', ['3.2 V6 quattro']],
  'Audi|(8V) 3 Door (2013-18)': S3V, 'Audi|(8V) 5 Door Sportback (2013-18)': S3V, 'Audi|(8V) Saloon (2013-18)': S3V,
  'Audi|(8V) 5 Door Sportback (2019 - 2020)': S3V2, 'Audi|(8V) Saloon (2019 - 2020)': S3V2,
  'Audi|(8V) Sportback (2015-17)': ['audi-rs3-8v', ['2.5 TFSI 367 ch']],
  'Audi|(8Y) 5 Door Sportback (2020>)': S3Y, 'Audi|(8Y) Saloon (2020>)': S3Y,
  'Audi|(8Y) 5 Door Sportback (2021>)': ['audi-rs3-8y', ['2.5 TFSI 400 ch']],
  'Audi|(B8/8.5) 2.0 TDI Coupe (S-Line) 2007-16': ['audi-a5-b8', ['2.0 TDI']],
  'Audi|(GA) 2.0 TFSI (2019>)': ['audi-q2-sq2-ga', ['2.0 TFSI 300 ch']],
  'Audi|1.4 TFSI 150PS (2015-17)': ['audi-a1-8x', ['1.4 TFSI 150 ch']],
  'Audi|1.4 TFSI S Line 122PS (2010-18)': ['audi-a1-8x', ['1.4 Turbo 122 ch']],
  'Audi|1.4 TFSI S Line 125PS (2015-17)': ['audi-a1-8x', ['1.4 125 ch']],
  'Audi|3.0 TFSI (B8/8.5) Cabriolet (2009-16)': ['audi-s5-b8', ['3.0 TFSI V6 333 ch']], 'Audi|3.0 TFSI (B8/8.5) Coupe (2009-16)': ['audi-s5-b8', ['3.0 TFSI V6 333 ch']],
  'Audi|4.2 V8 (Gen1) Pre-Facelift (07-13)': ['audi-r8-type-42-mk1', ['4.2 FSI V8 420 ch']],
  'Audi|5.2 V10 (Gen1) Facelift (13-15)': ['audi-r8-type-42-mk1', ['5.2 FSI V10 525 ch', '5.2 FSI V10 Plus 550 ch']],
  'Audi|S1 2.0 Quattro (2014-18)': ['audi-s1-8x', ['2.0 TFSI 231 ch']],
  'Audi|TT (Mk2) 1.8 & 2.0 TFSI (2WD) 2007-11': TT2, 'Audi|TT (Mk2) 1.8 & 2.0 TFSI (2WD) 2011-14': TT2,
  'Audi|TT (Mk2) 2.0 TFSI (Quattro) 2012-14': ['audi-tt-8j-mk2', ['2.0 TFSI 200 ch']],
  'Audi|TT (Mk2) 3.2 V6 Coupe 2007-11': ['audi-tt-8j-mk2', ['3.2 V6 quattro']],
  'Audi|TT (Mk3) 1.8 TFSI (2WD) (Pre-GPF)': ['audi-tt-8s-mk3', ['1.8 TFSI']],
  'Audi|TT (Mk3) 2.0 TFSI (2WD) (GPF Models) 2019-23': ['audi-tt-8s-mk3', ['45 TFSI 2.0 TFSI']],
  'Audi|TT (Mk3) 2.0 TFSI (2WD) (Pre-GPF) 2015-19': ['audi-tt-8s-mk3', ['2.0 TFSI 230 ch']],
  'Audi|TT RS (Mk3) 2.5 TFSI Quattro': ['audi-tt-rs-8s-mk3', ['2.5 TFSI 400 ch']],
  'Audi|TTS (Mk2) Quattro 2008-14': ['audi-tts-8j-mk2', ['2.0 TFSI 272 ch', 'S 2.0 TFSI 275 ch']],
  'Audi|TTS (Mk3) Quattro 2015>': ['N:audi-tts-8s-mk3', ['2.0 TFSI']],
  // BMW
  'BMW|116i (F40) (2021>)': ['bmw-serie-1-f40', ['116i 1.5 T 109 ch']], 'BMW|118i (F40) (2019>)': F40_118,
  'BMW|128ti (F40) (2020>)': ['bmw-serie-1-f40', ['128ti 2.0 265 ch']],
  'BMW|220d (G42) Coupe (21>)': ['bmw-serie-2-g42', ['220d 2.0']], 'BMW|220i (G42) Coupe (21>)': ['bmw-serie-2-g42', ['220i 2.0 184 ch']],
  'BMW|230i (G42) Coupe (21>)': ['bmw-serie-2-g42', ['230i 2.0']],
  'BMW|316i (E46) 98-06': ['bmw-serie-3-e46', ['316i']], 'BMW|318i (E46) 98-06': ['bmw-serie-3-e46', ['318i']],
  'BMW|320i (E46) 98-06': ['bmw-serie-3-e46', ['320i 150 ch']], 'BMW|323 (E46) 98-06': ['bmw-serie-3-e46', ['323I-CI-XI 170 ch']],
  'BMW|328 (E46) 98-06': ['bmw-serie-3-e46', ['328Ci 193 ch']],
  'BMW|318D (E90) Saloon 05-11': E9X_D, 'BMW|318D (E91) Estate 07-11': E9X_D, 'BMW|318D (E92) Coupe 07-11': E9X_D,
  'BMW|320D (E90) Saloon 05-11': E9X_320D, 'BMW|320D (E91) Estate 07-11': E9X_320D, 'BMW|320D (E92) Coupe 07-11': E9X_320D,
  'BMW|318i (G20) Saloon 19>': G20('318i 2.0 156 ch'), 'BMW|318i (G21) Estate 19>': G20('318i 2.0 156 ch'),
  'BMW|320D (F30 LCI) Saloon 15-19': F30_D, 'BMW|320D (F31 LCI) Estate 15-19': F30_D, 'BMW|320D (F30) Saloon 11-15': F30_D, 'BMW|320D (F31) Estate 11-15': F30_D,
  'BMW|320d (G20) Saloon 19>': G20('320d 2.0'), 'BMW|320d (G21) Estate 19>': G20('320d 2.0'),
  'BMW|320i (F30 LCI) Saloon 15-19': F30_320I, 'BMW|320i (F31 LCI) Estate 15-19': F30_320I,
  'BMW|320i (G20) Saloon 19>': G20('320i 2.0 184 ch'), 'BMW|320i (G21) Estate 19>': G20('320i 2.0 184 ch'),
  'BMW|325D (F30 LCI) Saloon 15-19': F30_325D, 'BMW|325D (F31 LCI) Estate 15-19': F30_325D,
  'BMW|330D (F30) Saloon 13-19': F30_330D, 'BMW|330D (F31) Estate 13-19': F30_330D,
  'BMW|330d (G21) Estate 19>': G20('330d 3.0'),
  'BMW|330e (G20) Saloon 19>': G20('330e 2.0 hybride 292 ch'), 'BMW|330e (G21) Estate 19>': G20('330e 2.0 hybride 292 ch'), 'BMW|330e (G21) Touring 19>': G20('330e 2.0 hybride 292 ch'),
  'BMW|330i (G20) Saloon 19>': G20('330i 2.0 258 ch'), 'BMW|330i (G21) Estate 19>': G20('330i 2.0 258 ch'),
  'BMW|335D (F30) Saloon 13-19': F30_335D, 'BMW|335D (F31) Estate 13-19': F30_335D,
  'BMW|335i (F30/F31/F34) 13-15': ['bmw-serie-3-f30-f31-f34', ['335i 3.0 306 ch (N55)']],
  'BMW|340i (F30 LCI/F31 LCI) 15-19': ['bmw-serie-3-f30-f31-f34', ['340i 3.0 326 ch (B58)']],
  'BMW|420D (F32) 2015-20': F32_420D, 'BMW|420D (F32) 2015>': F32_420D, 'BMW|420D (F32/F33) 2013-15': F32_420D, 'BMW|420D (F33) 2015-20': F32_420D,
  'BMW|420D (F33) 2015>': F32_420D, 'BMW|420D (F36) 2015-20': F32_420D, 'BMW|420D (F36) 2015>': F32_420D,
  'BMW|420d (G22) Coupe 20>': G22('420d 2.0'), 'BMW|420d (G23) Convertible 20>': G22('420d 2.0'),
  'BMW|420i (F32) 13-20': F32_420I, 'BMW|420i (F33) 13-20': F32_420I, 'BMW|420i (F36) 13-20': F32_420I,
  'BMW|420i (G22) Coupe 20>': G22('420i / 430i 2.0 (B48)'), 'BMW|420i (G23) Convertible 20>': G22('420i / 430i 2.0 (B48)'),
  'BMW|425D (F32) 2015-17': F32_425D, 'BMW|425D (F33) 2015-17': F32_425D, 'BMW|425D (F36) 2015-17': F32_425D,
  'BMW|430D (F32/F33/F36) 2013-20': F32_430D, 'BMW|430D (F32/F33/F36) 2013>': F32_430D,
  'BMW|430d (G22) Coupe 20>': G22('430d 3.0'), 'BMW|430d (G23) Convertible': G22('430d 3.0'),
  'BMW|430i (G22) Coupe 20>': G22('420i / 430i 2.0 (B48)'), 'BMW|430i (G23) Covertible 20>': G22('420i / 430i 2.0 (B48)'),
  'BMW|435D (F32/F33/F36) 2013-20': F32_430D, 'BMW|435D (F32/F33/F36) 2013>': F32_430D,
  'BMW|435i (F32/F33/F36) 2013-16': ['bmw-serie-4-f32-f33-f36', ['435i 3.0 306 ch (N55)']],
  'BMW|440i (F32/F33/F36) 2017-21': ['bmw-serie-4-f32-f33-f36', ['440i 3.0 326 ch (B58)']],
  'BMW|540i (G30/G31) 17-20': ['bmw-serie-5-g30-g31', ['540i 3.0 (B58)', '540i 3.0 340 ch']],
  'BMW|BMW M3 (E46) 2001-06': ['bmw-m3-e46', ['3.2 343 ch (S54)']],
  'BMW|BMW M3 (E90 / E92 / E93) 2007-12': ['bmw-m3-e9x', ['4.0 V8 420 ch (S65)']],
  'BMW|BMW M3 (F80) 2014-18': ['bmw-m3-f80-1-1', ['M3 3.0 431 ch (S55)', 'M3 Competition 3.0 450 ch (S55)']],
  'BMW|M135 (F70) (2024>)': ['bmw-serie-1-f70', ['M135 2.0 301 ch']],
  'BMW|M135i (F20 / F21) 3 & 5 Door (2012-2016)': ['bmw-serie-1-f20-f21', ['M135i 3.0 320 ch (N55)']],
  'BMW|M135i (F40) (2019>)': ['bmw-serie-1-f40', ['M135i 2.0 306 ch (B48)']],
  'BMW|M140i (F20 / F21 LCI) 3 & 5 Door (2015-19)': ['bmw-serie-1-f20-f21', ['M140i 3.0 340 ch (B58)']],
  'BMW|M2 (F87) 2014-17': ['bmw-m2-f87', ['M2 3.0 370 ch (N55)']],
  'BMW|M2 (G87) 2023>': ['bmw-m2-g87', ['M2 3.0 460 ch (S58)', '3.0 480 ch']],
  'BMW|M2 Competition 2018-22': ['bmw-m2-f87', ['M2 Competition 3.0 410 ch (S55)']],
  'BMW|M235i (F22) 2014-16': ['bmw-serie-2-f22-f23', ['M235i 3.0 326 ch (N55)']], 'BMW|M235i Cabriolet (F23) 2014-16': ['bmw-serie-2-f22-f23', ['M235i 3.0 326 ch (N55)']],
  'BMW|M235i Gran Coupe (F44) (2020>)': ['bmw-serie-2-f44-gran-coupe', ['M235i 2.0 306 ch (B48)']],
  'BMW|M240i (F22 LCI) 2016>': ['bmw-serie-2-f22-f23', ['M240i 3.0 340 ch (B58)']], 'BMW|M240i Cabriolet (F23 LCI) 2016-2021': ['bmw-serie-2-f22-f23', ['M240i 3.0 340 ch (B58)']],
  'BMW|M240i (G42) (21>)': ['bmw-serie-2-g42', ['M240i 3.0 374 ch (B58)']],
  'BMW|M340i (G20) Saloon 19>': G20('M340i 3.0 374 ch (B58)'),
  'BMW|M4 (F82) Coupe 2014-19': ['bmw-m4-f82-f83', ['M4 3.0 431 ch (S55)', 'M4 Competition 3.0 450 ch (S55)']],
  'BMW|M4 Competition (F82 LCI) GPF 2019-20': ['bmw-m4-f82-f83', ['M4 Competition 3.0 450 ch (S55)']],
  'BMW|M440i (G22) Coupe 22>': G22('M440i 3.0 374 ch (B58)'),
  'BMW|X2 M35i (F39) (2019>)': ['bmw-x2-f39', ['M35i 2.0 306 ch']],
  'BMW|Z3 (M44) 1.9 (1995-00)': ['bmw-z3', ['1.9 140 ch']],
  // Porsche 718 (étiquetée « Porsche » ou « Boxster GTS 2.5 (2017-20) »)
  'Porsche|Boxster 2.0 (2016-24)': P718('718 2.0 turbo 300 ch'), 'Porsche|Cayman 2.0 (2016-24)': P718('718 2.0 turbo 300 ch'),
  'Porsche|Boxster T 2.0 (2018-24)': P718('718 2.0 turbo 300 ch'), 'Porsche|Cayman T 2.0 (2018-24)': P718('718 2.0 turbo 300 ch'),
  'Porsche|Boxster S 2.5 (2016-24)': P718('718 S 2.5 turbo 350 ch'), 'Porsche|Cayman S 2.5 (2016-24)': P718('718 S 2.5 turbo 350 ch'),
  'Porsche|Cayman GTS 2.5 (2017-20)': P718('718 GTS 2.5 turbo 365 ch'),
  // Chrysler, Citroën, Cupra
  'Chrysler|Diesel (2005-10)': ['N:chrysler-300c', ['3.0 CRD Diesel']],
  'Citroen|1.6 THP 155 & Racing (2010-15)': ['citroen-ds3', ['1.6 THP 155 ch', 'Racing 1.6 Turbo THP 207 ch']],
  'Cupra|4 DRIVE 2.0 TFSI 2019>': ['cupra-ateca', ['2.0 TFSI 300 ch']],
  'Cupra|Formentor 2.0 TSI (310PS) (20>)': ['cupra-formentor-km', ['VZ 2.0 TSI 310 ch']],
  'Cupra|Mk4 300 2.0T (KL1) (20>)': ['cupra-leon-kl', ['2.0 TSI 300 ch']],
  // Ford
  'Ford|(Mk2) RS (2008-11)': ['ford-focus-2', ['RS 2.5 T 305 ch', 'RS 2.5 T 350 ch']],
  'Ford|(Mk2) ST 225 (2005-11)': ['ford-focus-2', ['ST 2.5 T 225 ch']],
  'Ford|(Mk3) RS (2015-18)': ['ford-focus-3', ['RS 2.3 EcoBoost 350 ch']],
  'Ford|(Mk3) ST 250 (2012-18)': FO3_ST, 'Ford|(Mk3) ST Estate (2013-18)': FO3_ST,
  'Ford|(Mk3) ST TDCi (2014-18)': FO3_TD, 'Ford|(Mk3) ST TDCi Estate (2014-18)': FO3_TD,
  'Ford|(Mk4) ST (2019>)': FO4_ST, 'Ford|(Mk4) ST Estate (2019>)': FO4_ST,
  'Ford|(Mk4) ST-Line 1.0T EcoBoost 125PS (18>)': ['ford-focus-4', ['ST-Line 1.0 EcoBoost 125 ch']],
  'Ford|(Mk6) ST 150 (2005-07)': ['ford-fiesta-5-mk5', ['ST 2.0 150 ch']],
  'Ford|(Mk6) Zetec S (2002-07)': ['ford-fiesta-5-mk5', ['S 1.6 100 ch']],
  'Ford|(Mk7) 1.0T Zetec (2013-17)': ['ford-fiesta-7-mk7-mk7-5', ['1.0 EcoBoost 100 ch', '1.0 EcoBoost 140 ch']],
  'Ford|(Mk7) 1.0T Zetec S (2013-17)': ['ford-fiesta-7-mk7-mk7-5', ['1.0 EcoBoost 100 ch', '1.0 EcoBoost 140 ch']],
  'Ford|(Mk7) 1.25/1.4/1.6 Zetec/Zetec S/S1600/Metal Edition (2008-14)': ['ford-fiesta-7-mk7-mk7-5', ['1.2 60 ch', '1.2 82 ch', '1.4 96 ch', '1.6 120 ch']],
  'Ford|(Mk7) ST 180 / 200 (2013-17)': ['ford-fiesta-7-mk7-mk7-5', ['ST 1.6 EcoBoost 182 ch', 'ST200 1.6 EcoBoost 200 ch']],
  'Ford|(Mk8.5) ST (2022-23)': FI8_ST, 'Ford|(Mk8) ST (2018-22)': FI8_ST,
  'Ford|(Mk8) 1.0T EcoBoost ST-Line (2017-18)': FI8_10, 'Ford|(Mk8) 1.0T EcoBoost ST-Line GPF Model (2018-23)': FI8_10,
  'Ford|(Mk8) 1.0T EcoBoost Titanium (2017-18)': FI8_10,
  'Ford|(Mk8) 1.0T EcoBoost ST-Line GPF Model (2018>)': FI8_10,
  'Ford|(Mk8) 1.0T EcoBoost ST-Line Hybrid (2021>)': ['ford-fiesta-8-mk8', ['1.0 125 ch', '1.0 EcoBoost Hybrid 155 ch']],
  'Ford|(Mk8) 1.0T EcoBoost ST-Line Hybrid (2021-23)': ['ford-fiesta-8-mk8', ['1.0 125 ch', '1.0 EcoBoost Hybrid 155 ch']],
  'Ford|2.3 EcoBoost (Convertible) Facelift 2018>': MUS23, 'Ford|2.3 EcoBoost (Convertible) Pre-Facelift 2015-18': MUS23,
  'Ford|2.3 EcoBoost (Fastback) Facelift 2018>': MUS23, 'Ford|2.3 EcoBoost (Fastback) Pre-Facelift 2015-18': MUS23,
  'Ford|5.0 V8 GT (Convertible) Pre-Facelift 2015-18': MUSGT, 'Ford|5.0 V8 GT (Fastback) Pre-Facelift 2015-18': MUSGT,
  'Ford|5.0 V8 GT (Fastback) Facelift 2018>': ['ford-mustang-mk6', ['GT 5.0 V8 restylée']],
  'Ford|Puma ST (2020>)': ['ford-puma-2', ['ST 1.5 EcoBoost 200 ch']],
  'Ford|ST TDCI (2.0 / 2.2L) 2004-07': ['ford-mondeo-3', ['ST TDCi 2.0 / 2.2']],
  // Honda, Hyundai, Kia
  'Honda|EP3 (2000-06)': ['honda-civic-ep3', ['Type R 2.0 200 ch']],
  'Honda|FK2 (2015-17)': ['honda-civic-fk2', ['Type R 2.0 VTEC Turbo 310 ch']],
  'Honda|FK7 (2017-22) 1.5L 182PS': ['honda-civic-fc', ['1.5 Turbo 182 ch']],
  'Honda|FK8 (2017-22)': ['honda-civic-fk8', ['Type R 2.0 VTEC Turbo 320 ch']],
  'Honda|FL5 (2023>)': ['honda-civic-fl5', ['Type R 2.0 VTEC Turbo 329 ch']],
  'Honda|FN2 (2007-11)': ['honda-civic-fn2', ['Type R 2.0 i-VTEC 201 ch']],
  'Hyundai|1.6T GDi (2020>)': ['hyundai-i20-3', ['N 1.6 Turbo 204 ch']],
  'Hyundai|2.0T GDi (250/275Ps) (2017-19)': I30N, 'Hyundai|2.0T GDi (250/275Ps) (2019-21)': I30N,
  'Hyundai|2.0T GDi (280Ps) (2021-23)': ['hyundai-kona-os', ['N 2.0 T-GDi 280 ch']],
  'Hyundai|2.0T GDi (280Ps) (2021-24)': ['hyundai-i30-3', ['N 2.0 T-GDi 280 ch']],
  'KIA|GT 1.6T GDi (2018-21)': ['kia-ceed-cd', ['GT 1.6 T-GDi 204 ch']],
  // Jaguar, Lamborghini, Land Rover, Lexus, Lotus, McLaren
  'Jaguar|3.0 V6 (340Ps) (2013-20)': ['jaguar-f-type', ['3.0 V6 340 ch']], 'Jaguar|3.0 V6 (380Ps) (2013-20)': ['jaguar-f-type', ['3.0 V6 380 ch']],
  'Jaguar|3.0 V6 (400Ps) (2017-18)': ['jaguar-f-type', ['3.0 V6 400 ch']], 'Jaguar|5.0 V8 (495Ps) (2014-17)': ['jaguar-f-type', ['5.0 V8 495 ch']],
  'Jaguar|5.0 V8 R (550Ps) (2014-20)': ['jaguar-f-type', ['R 5.0 V8 550 ch']],
  'Jaguar|F-Pace SVR 5.0 V8 (2018-20)': ['N:jaguar-f-pace', ['SVR 5.0 V8']], 'Jaguar|F-Pace SVR 5.0 V8 (2021> Facelift)': ['N:jaguar-f-pace', ['SVR 5.0 V8']],
  'Lamborghini|Aventador LP700-4 Coupe (11-17)': ['lamborghini-aventador-lp-700-720', ['6.5 V12 700 ch']],
  'Lamborghini|Aventador LP700-4 Roadster (11-17)': ['lamborghini-aventador-lp-700-720', ['6.5 V12 700 ch']],
  'Lamborghini|Aventador LP750-4 SV Coupe (15-17)': ['lamborghini-aventador-lp-700-720', ['SV 6.5 V12 750 ch']],
  'Lamborghini|Aventador LP750-4 SV Roadster (15-17)': ['lamborghini-aventador-lp-700-720', ['SV 6.5 V12 750 ch']],
  'Land Rover|Defender 110 5.0 V8 P525 (21>)': ['land-rover-defender-l663', ['110 V8 5.0 525 ch']],
  'Land Rover|Defender 90 5.0 V8 P525 (21>)': ['land-rover-defender-l663', ['90 V8 5.0 525 ch']],
  'Range Rover|SD4 / TD4 (2011-18)': EVOQ, 'Range Rover|SVR 5.0 V8 (575Ps) (2018-22)': SVR, 'Range Rover|SVR 5.0L V8 (2015-22)': SVR,
  'Lexus|(1998-05)': ['lexus-is-xe1', ['2.0 155 ch']],
  'Lotus|2.0T I4 (AMG) (2023>)': ['lotus-emira', ['2.0 T I4']], 'Lotus|3.5 V6 (2022>)': ['lotus-emira', ['3.5 V6 compresseur 405 ch']],
  'McLaren|540C 3.8L V8 (540Ps) (2015-21)': ['mclaren-540c-570s-570gt', ['540C 3.8 V8 540 ch']],
  'McLaren|570GT 3.8L V8 (570Ps) (2015-21)': ['mclaren-540c-570s-570gt', ['570S / 570GT 3.8 V8 570 ch']],
  'McLaren|570S 3.8L V8 (570Ps) (2015-21)': ['mclaren-540c-570s-570gt', ['570S / 570GT 3.8 V8 570 ch']],
  // Mazda
  'Mazda|(Mk3) NC 1.8/2.0L (2005-14)': MX5NC, 'Mazda|(Mk4) ND 1.5/2.0L (2015>)': MX5ND,
  'Mazda|S1 1.3L (2003-08)': RX8, 'Mazda|S2 (R3) 1.3L (2008-12)': RX8, 'Mazda|1.3L (2003-12)': RX8,
  // Mercedes
  'Mercedes|A 35 (2018>)': ['mercedes-classe-a-w177-v177', ['AMG A 35 2.0 306 ch']], 'Mercedes|A 35 Saloon (2019>)': ['mercedes-classe-a-w177-v177', ['AMG A 35 2.0 306 ch']],
  'Mercedes|A 45 (2013-18)': ['mercedes-classe-a-w176', ['AMG A 45 2.0 360 ch', 'AMG A 45 2.0 381 ch']],
  'Mercedes|A 45 S (2019>)': ['mercedes-classe-a-w177-v177', ['AMG A 45 S 2.0 421 ch']],
  'Mercedes|CLA 45 (2013-18)': ['mercedes-cla-c117-x117', ['AMG CLA 45 2.0 360 ch']],
  'Mercedes|CLA 45 S (2019>)': ['mercedes-cla-c118-x118', ['AMG CLA 45 S 2.0 421 ch']],
  'Mercedes|GLA 45 (2013-18)': ['mercedes-gla-x156', ['AMG GLA 45 2.0 381 ch']],
  'Mercedes|GLA 45 S (2020>)': ['mercedes-gla-h247', ['AMG GLA 45 S 2.0 421 ch']],
  'Mercedes|GT R (2020>)': ['mercedes-amg-gt-c190-r190', ['GT R 4.0 V8 585 ch']],
  'Mercedes|W204 (C180) 1.6 Petrol 2007-13': C204D('C 180 1.6'),
  'Mercedes|W204 (C200) Diesel 2007-13': C204D('C 200 CDI'), 'Mercedes|W204 (C220) Diesel 2007-13': C204D('C 220 CDI'), 'Mercedes|W204 (C250) Diesel 2007-13': C204D('C 250 CDI'),
  'Mercedes|W205 (C43 AMG) Petrol PPF model 2018-19': ['mercedes-classe-c-w205-s205-c205', ['AMG C 43 3.0 V6 367 ch']],
  'Mercedes|W205 (C43 AMG) Petrol Pre-PPF 2014-18': ['mercedes-classe-c-w205-s205-c205', ['AMG C 43 3.0 V6 367 ch']],
  // MG, Mini
  'MG|1.4 / 1.8 (105/120/160) 2001-05': ['N:mg-zr', ['1.4 105 ch', '1.8 120 ch', '1.8 160 ch']],
  'Mini|Cooper S (F56 LCI) Facelift 2018-21': MINI3_S, 'Mini|Cooper S (F56 LCI) Facelift 2018>': MINI3_S, 'Mini|Cooper S (F56) 2014-18': MINI3_S,
  'Mini|Cooper S (R56) (2006-13)': MINI2_S, 'Mini|Cooper S (R57) Convertible (2006-13)': MINI2_S, 'Mini|Cooper S (R58) Coupe (2011-15)': MINI2_S, 'Mini|Cooper S (R59) Roadster (2012-15)': MINI2_S,
  'Mini|Cooper S Clubman (F54 LCI) Facelift 2019>': ['mini-clubman-f54', ['Cooper S 2.0 192 ch']], 'Mini|Cooper S Clubman (F54) 2015-18': ['mini-clubman-f54', ['Cooper S 2.0 192 ch']],
  'Mini|Cooper S Countryman SUV (F60) 2017-19': ['mini-countryman-f60', ['Cooper S 2.0 192 ch', 'Cooper S 2.0 178 ch']],
  'Mini|GP2 (R56) (2012-13)': ['mini-cooper-r56-r57-r58-r59', ['John Cooper Works GP']],
  'Mini|GP3 (F56) 2020>': ['mini-cooper-f55-f56-f57', ['John Cooper Works GP3 2.0 306 ch']],
  'Mini|JCW (F56 LCI 2) Facelift 2021>': MINI3_JCW, 'Mini|JCW (F56 LCI) Facelift 2018-21': MINI3_JCW, 'Mini|JCW (F56 LCI) Facelift 2018>': MINI3_JCW, 'Mini|JCW (F56) 2014-18': MINI3_JCW,
  'Mini|JCW (F66) 2024>': ['mini-cooper-f65-f66-f67', ['John Cooper Works 2.0 231 ch']], 'Mini|JCW (F67) 2024>': ['mini-cooper-f65-f66-f67', ['John Cooper Works 2.0 231 ch']],
  'Mini|JCW (R56) (2008-14)': MINI2_JCW, 'Mini|JCW (R57) Convertible (2009-15)': MINI2_JCW, 'Mini|JCW (R58) Coupe (2011-15)': MINI2_JCW, 'Mini|JCW (R59) Roadster (2012-15)': MINI2_JCW,
  // Mitsubishi, Nissan
  'Mitsubishi|4/5/6 (1996-01)': ['mitsubishi-lancer-evolution-iv-vi', ['EVO IV / V / VI 2.0 Turbo']],
  'Mitsubishi|7/8/9 (2002-07)': EVO789, 'Mitsubishi|X (10) (2008-13)': EVOX,
  'Nissan|350Z (2003-07) VQ35 DE': Z350, 'Nissan|350Z (2007-09) VQ35 HR': Z350,
  'Nissan|370Z (2009-19)': Z370, 'Nissan|370Z Nismo V2 (2015-20)': Z370N, 'Toyota|370Z (2009-19)': Z370, 'Toyota|370Z Nismo V2 (2015-20)': Z370N,
  'Nissan|GT-R R35 (2009-16)': ['nissan-gt-r-r35-1', ['3.8 V6 biturbo']],
  'Nissan|NISMO 1.6 (2013-18)': JUKE, 'Nissan|NISMO 1.6 4x4 CVT (2013-18)': ['nissan-juke-f15', ['Nismo 1.6 4x4 CVT']],
  // Opel
  'Opel|D 1.2 & 1.4 (2007-14)': ['opel-corsa-d', ['1.2', '1.4']],
  'Opel|D 1.3 CDTi Limited Edition (2006-14)': ['opel-corsa-d', ['1.3 CDTi']],
  'Opel|D 1.4 Turbo Black Edition (2012-14)': ['opel-corsa-d', ['1.4 Turbo Black Edition']],
  'Opel|D 1.6 SRI (2007-09)': CORSA_D_SRI, 'Opel|D 1.6 SRI (2010-14)': CORSA_D_SRI,
  'Opel|D VXR (2007-09)': CORSA_D_VXR, 'Opel|D VXR (2010-14)': CORSA_D_VXR,
  'Opel|D VXR Nurburgring (2007-09)': CORSA_D_NUR, 'Opel|D VXR Nurburgring (2010-14)': CORSA_D_NUR,
  'Opel|E 1.0 Turbo (2015-19)': ['opel-corsa-e', ['1.0 Turbo']], 'Opel|E 1.2 N/A (2015-19)': ['opel-corsa-e', ['1.2']],
  'Opel|E 1.4 N/A (2015-19)': ['opel-corsa-e', ['1.4']], 'Opel|E 1.4 Turbo (2015-19)': ['opel-corsa-e', ['1.4 Turbo', 'GSI 1.4 Turbo 150 ch']],
  'Opel|E VXR (2015-18)': ['opel-corsa-e', ['OPC 1.6 Turbo 207 ch']],
  'Opel|G Coupe (1998-04)': ['opel-astra-g', ['Coupé']], 'Opel|G GSi (1998-04)': ['opel-astra-g', ['OPC 2.0 160 ch']],
  'Opel|G Turbo Coupe (1998-04)': ['opel-astra-g', ['Coupé 2.0 Turbo']],
  'Opel|GSi (2002-10)': ZAF, 'Opel|VXR (2002-10)': ZAF,
  'Opel|H 1.4/1.6/1.8 (2004-10)': ['opel-astra-h', ['1.4', '1.6 115 ch', '1.8']],
  'Opel|H 1.9 CDTI (2004-10)': ['opel-astra-h', ['1.9 CDTI 120 ch', '1.9 CDTI 150 ch']],
  'Opel|H SRI 2.0T (2004-10)': ['opel-astra-h', ['2.0 Turbo']], 'Opel|H VXR (2005-11)': ['opel-astra-h', ['OPC 2.0 Turbo']],
  'Opel|J GTC 1.6 (2009-15)': ['opel-astra-j', ['S 1.6 Turbo 180 ch']], 'Opel|J VXR (2012-19)': ['opel-astra-j', ['OPC 2.0 Turbo 280 ch']],
  'Opel|Sportster (2000-05)': ['N:opel-speedster', ['2.2', '2.0 Turbo']],
  // Peugeot, Renault
  'Peugeot|GTI 1.6T (2012-15)': ['peugeot-208-i', ['GTi 1.6 THP 200 ch']], 'Peugeot|GTI 30th Anniversary 1.6T (2014 - 15)': ['peugeot-208-i', ['GTi 1.6 THP 200 ch']],
  'Peugeot|GTI by Peugeot Sport 1.6T (2015 - 18)': ['peugeot-208-i', ['GTi 1.6 THP 208 ch']],
  'Renault|GT-Line (2018-19) 0.9 TCe': ['renault-clio-4', ['0.9 TCe 90 ch']],
  'Renault|RS 197 (2006-09) 2.0 16V': ['renault-clio-3', ['RS 2.0 197 ch']],
  'Renault|RS 200 (2009-12) 2.0 16V': ['renault-clio-3', ['RS 2.0 200 ch', 'RS 2.0 203 ch']],
  'Renault|RS 220/230 (2006-09)': ['renault-megane-2', ['RS 2.0 T 230 ch']], 'Renault|RS 225 (2004-09)': ['renault-megane-2', ['RS 2.0 T 225 ch']],
  'Renault|RS 250/265 (2009-17)': ['renault-megane-3', ['RS 2.0 T 250 ch', 'RS 2.0 T 265 ch']],
  'Renault|RS 275 (2014-17)': ['renault-megane-3', ['RS Trophy 2.0 T 275 ch']],
  'Renault|RS 280/300 (2019-22)': ['renault-megane-4', ['RS 1.8 TCe 280 ch', 'RS Trophy 1.8 TCe 300 ch']],
  // Seat
  'Seat|Cupra 1.8 TSI (2016-18)': ['seat-ibiza-4', ['Cupra 1.8 TSI 192 ch']],
  'Seat|Cupra/Bocanegra 1.4 TSI (2010-14)': ['seat-ibiza-4', ['Bocanegra 1.4 TSI 180 ch']],
  'Seat|FR 1.2 TSI (2010-15)': IBZ_FR12, 'Seat|FR 1.2 TSI (2015-17)': IBZ_FR12,
  'Seat|FR 1.4 TSI (2010-14)': ['seat-ibiza-4', ['FR 1.4 TSI']], 'Seat|FR 1.4 TSI ACT (2014-15)': ['seat-ibiza-4', ['FR 1.4 TSI ACT']],
  'Seat|Mk1 1.9 TDI (1M) (99-05)': L1M_TDI,
  'Seat|Mk1 Cupra 1.8T (1M) (99-05)': ['seat-leon-1m', ['Cupra / Cupra R 1.8 T', '1.8 Turbo 180 ch']],
  'Seat|Mk1 Cupra R (1M) (02-05)': ['seat-leon-1m', ['Cupra / Cupra R 1.8 T', 'Cupra 1.8 Turbo 210 ch']],
  'Seat|Mk2 1.9 TDI (1P) (06-12)': ['seat-leon-1p', ['1.9 TDI 90 ch', '1.9 TDI 105 ch']],
  'Seat|Mk2 2.0 TDI CR140 (1P) (04-12)': ['seat-leon-1p', ['2.0 TDI 140 ch']],
  'Seat|Mk2 Cupra 2.0T (1P) (06-12)': ['seat-leon-1p', ['Cupra 2.0 TSI 240 ch']],
  'Seat|Mk2 Cupra R 2.0T (1P) (10-12)': ['seat-leon-1p', ['Cupra R 2.0 TSI 265 ch']],
  'Seat|Mk2 FR 2.0 TDI CR170 (1P) (05-13)': ['seat-leon-1p', ['2.0 TDI 170 ch']],
  'Seat|Mk2 FR 2.0T (1P) (06-13)': ['seat-leon-1p', ['FR 2.0 TFSI 200 ch', 'FR 2.0 TFSI 211 ch']],
  'Seat|Mk3 Cupra 280 2.0T (14-18)': L5F_280, 'Seat|MK3 Cupra 280 2.0T (14-18)': L5F_280,
  'Seat|Mk3 Cupra 280/290 ST Estate 2.0T (14-18)': ['seat-leon-5f', ['Cupra 2.0 TSI 280 ch', 'Cupra 2.0 TSI 290 ch']],
  'Seat|Mk3 Cupra 290 (GPF) 2.0T (18-19)': L5F_290, 'Seat|Mk3 Cupra 290 (pre-GPF) 2.0T (16-19)': L5F_290,
  'Seat|Mk3 Cupra 300 (GPF) 2.0T (19-20)': L5F_300, 'Seat|Mk3 Cupra 300 (pre-GPF) 2.0T (19-20)': L5F_300,
  // Skoda, Subaru, Suzuki
  'Skoda|Octavia vRS 2.0 TSI (5E) (13-18)': ['skoda-octavia-3', ['RS 2.0 TSI 220 ch', 'RS 2.0 TSI 230 ch', 'RS 2.0 TSI 245 ch']],
  'Skoda|VRS 1.4 TSI (2010-14)': FAB_RS, 'Skoda|VRS 1.4 TSI Estate (2010-14)': FAB_RS,
  'Subaru|BRZ (2012-20)': ['subaru-brz-zc6', ['2.0 200 ch']], 'Subaru|BRZ (2022>)': ['N:subaru-brz-zd8', ['2.4']],
  'Subaru|Forester S/TB STI 2.0 Type A (1998-02)': ['subaru-forester', ['STI 2.0 Turbo']],
  'Subaru|Sport/GL 1.6/1.8/2.0 (1993-00)': ['subaru-impreza-1', ['GL / Sport 1.6 / 1.8 / 2.0']],
  'Subaru|Sport/GL 1.6/2.0 (2001-05)': IMP2_GL, 'Subaru|Sport/GL 1.6/2.0 (2006-07)': IMP2_GL,
  'Subaru|STI Turbo Hatch (2008-11)': IMP3_STI, 'Subaru|WRX STI 2.5 Saloon (2010-13)': IMP3_STI,
  'Subaru|WRX / STI Turbo (1993-00)': ['subaru-impreza-1', ['WRX / STI 2.0 Turbo']],
  'Subaru|WRX / STI Turbo (2001-07)': ['subaru-impreza-2', ['WRX 225 ch', 'WRX 2.5 Turbo 230 ch', 'STI 2.0 Turbo 265 ch', 'STI 2.5 Turbo 280 ch']],
  'Subaru|WRX STI 2.5 (2014-19)': ['subaru-wrx-sti-va', ['2.5 300 ch']],
  'Subaru|WRX Turbo Hatch (2008-11)': IMP3_WRX, 'Subaru|WRX-S Turbo Hatch (2008-11)': IMP3_WRX,
  'Suzuki|Swift Sport 1.4T BoosterJet (ZC33S) (18>)': ['suzuki-swift-sport-zc33s', ['1.4 Boosterjet 140 ch', '1.4 Hybrid 129 ch']],
  'Suzuki|Swift Sport 1.6 VVT (ZC32S) (12-16)': ['suzuki-swift-sport-zc32s', ['1.6 VVT 136 ch']],
  // Toyota
  'Toyota|1.8 VVTi (1999-06)': ['N:toyota-celica-t23', ['1.8 VVT-i']],
  'Toyota|T Sport 1.8 VVTi 190 (1999-06)': ['N:toyota-celica-t23', ['T Sport 1.8 VVT-i 190 ch']],
  'Toyota|GR (1.6 Turbo) 2020>': ['toyota-gr-yaris', ['1.6 Turbo 261 ch', '1.6 280 ch']],
  'Toyota|GR Supra 3.0 (2019>)': ['toyota-gr-supra-a90', ['3.0 340 ch (B58)']],
  'Toyota|GR86 (2022>)': ['toyota-gr86', ['GR 2.4 234 ch']], 'Toyota|GT86 (2012-20)': ['toyota-gt86', ['2.0 200 ch']],
  'Toyota|Roadster (1999-07)': ['N:toyota-mr2-w30', ['1.8 VVT-i']],
  // Volkswagen
  'VW|(3H7) R 2.0 TSI (2021>)': ['volkswagen-arteon-3h', ['R 2.0 TSI 320 ch']],
  'VW|(AD/BW) R 2.0 TSI (2021>)': ['volkswagen-tiguan-2', ['R 2.0 TSI 320 ch']],
  'VW|1.4 TSI (2008-13)': SCI14, 'VW|1.4 TSI (2014-18)': SCI14,
  'VW|BlueGT (6C) 1.4 TSI (15-17)': POLO_BLUE, 'VW|BlueGT (6R) 1.4 TSI (12-13)': POLO_BLUE,
  'VW|GT 2.0 TDI (2008-13)': ['volkswagen-scirocco-3', ['2.0 TDI 140 ch', '2.0 TDI 170 ch']],
  'VW|GT 2.0 TSI (2008-13)': ['volkswagen-scirocco-3', ['2.0 TFSI 200 ch']], 'VW|GT 2.0 TSI (2013-17)': ['volkswagen-scirocco-3', ['2.0 TFSI 220 ch']],
  'VW|R 2.0 TSI (2009-18)': ['volkswagen-scirocco-3', ['R 2.0 TFSI 265 ch']],
  'VW|GTI (6C) 1.8 TSI (15-17)': ['volkswagen-polo-6r-6c', ['GTI 1.8 192 ch']], 'VW|GTI (6R) 1.4 TSI (10-14)': ['volkswagen-polo-6r-6c', ['GTI 1.4 TSI 180 ch']],
  'VW|R-Line (6C) 1.0 TSI (15-17)': ['volkswagen-polo-6r-6c', ['R-Line 1.0 TSI']], 'VW|R-Line (6C) 1.2 TSI (15-17)': POLO_RL12, 'VW|R-Line (6R) 1.2 TSI (09-14)': POLO_RL12,
  'VW|GTI (AW) 2.0 TSI (19>)': ['volkswagen-polo-aw', ['GTI 2.0 TSI 200 ch', 'GTI 2.0 207 ch']],
  'VW|GTi 1.0 TSI (2018>)': ['volkswagen-up', ['GTI 1.0 TSI 115 ch']], 'VW|TSi 1.0TSI (2018>)': ['volkswagen-up', ['1.0 TSI 90 ch']],
  'VW|Mk4 1.4 & 1.6 (1J) (98-04)': ['volkswagen-golf-4', ['1.4 75 ch', '1.6 105 ch']],
  'VW|Mk4 1.8 & 2.0 (1J) (98-04)': ['volkswagen-golf-4', ['1.8 125 ch', '2.0 116 ch']],
  'VW|MK4 1.9 TDI (1J) (98-04)': G4_TDI, 'VW|Mk4 GTI 1.8 Turbo (1J) (98-04)': ['volkswagen-golf-4', ['1.8 Turbo 180 ch']],
  'VW|Mk5 1.9 TDI (1K) (04-09)': ['volkswagen-golf-5', ['1.9 TDI 90 ch', '1.9 TDI 105 ch']],
  'VW|Mk5 GT 2.0 TDI 140PS (1K) (04-09)': ['volkswagen-golf-5', ['2.0 TDI 140 ch']],
  'VW|Mk5 GT 2.0 TDI 170PS (1K) (04-09)': ['volkswagen-golf-5', ['GT 2.0 TDI 170 ch']],
  'VW|Mk5 GTI 2.0 T FSI (1K) (04-09)': ['volkswagen-golf-5', ['GTI 2.0 TFSI 200 ch', 'GTI 2.0 TFSI 230 ch']],
  'VW|Mk6 GT 2.0 TDi 140PS (5K) (09-13)': G6_GT, 'VW|MK6 GT 2.0 TDi 140PS (5K) (09-13)': G6_GT,
  'VW|Mk6 GTD 2.0 TDI (5K) (09-13)': ['volkswagen-golf-6', ['2.0 TDI 170 ch']],
  'VW|Mk6 GTI 2.0 TSI (5K) (09-12)': ['volkswagen-golf-6', ['GTI 2.0 TSI 210 ch']],
  'VW|Mk6 R 2.0 TSI (5K) (09-12)': G6_R, 'VW|MK6 R 2.0 TSI (5K) (09-12)': G6_R,
  'VW|Mk7 GTD 2.0 TDI (5G) (14-17)': ['volkswagen-golf-7-7-5', ['GTD 2.0 TDI 184 ch']],
  'VW|Mk7 GTI 2.0 TSI (5G) (12-17)': G7_GTI, 'VW|Mk7.5 GTI 2.0 TSI (5G) (17-20)': G75_GTI, 'VW|Mk7.5 GTI 2.0 TSI (5G) (17>)': G75_GTI,
  'VW|Mk7 R 2.0 TSI (5G) (12-18)': G7_R, 'VW|Mk7 R Estate 2.0 TSI (12-18)': G7_R,
  'VW|Mk7.5 R 2.0 TSI (5G) (18-20)': G75_R, 'VW|Mk7.5 R 2.0 TSI (5G) (18>)': G75_R, 'VW|Mk7.5 R Estate 2.0 TSI (18-20)': G75_R,
  'VW|Mk8 GTI 2.0 TSI (20>)': ['volkswagen-golf-8', ['GTI 2.0 TSI 245 ch', 'GTI 2.0 265 ch']],
  'VW|Mk8 GTI Clubsport 2.0 TSI (20>)': ['volkswagen-golf-8', ['GTI Clubsport 2.0 TSI 300 ch']],
  'VW|Mk8 R 2.0 TSI (21>)': ['volkswagen-golf-8', ['R 2.0 TSI 320 ch', 'R 2.0 333 ch']],
  'VW|Mk8 R-Line 1.5 TSI (20>)': ['volkswagen-golf-8', ['R-Line 1.5 TSI']],
};

// Une étiquette modèle sans marque (ou avec une autre marque) : on cherche la même étiquette sous une autre marque.
function trouver(marques, modele) {
  for (const m of marques) { const k = m + '|' + modele; if (V[k]) return V[k]; }
  const k2 = Object.keys(V).find(k => k.slice(k.indexOf('|') + 1) === modele);
  return k2 ? V[k2] : null;
}
function entrees(v) { return !v ? [] : Array.isArray(v[0]) ? v : [v]; }

if (typeof module !== 'undefined') module.exports = { PAGES, V, trouver, entrees };
else window.__CB_V = { PAGES, V, trouver, entrees };
