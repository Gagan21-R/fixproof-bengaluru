const path = require('path');
const fs = require('fs');
/*
 * Demo seed data. Run standalone with `npm run seed` (wipes and reseeds MONGO_URI),
 * or automatically on server start when the database is empty.
 *
 * DEMO ACCOUNTS (test-only credentials, also listed in README):
 *   admin@fixproof.in               / Admin@1234     (GBA admin)
 *   officer.<ward-slug>@fixproof.in / Officer@1234   (one officer per ward, e.g. officer.koramangala@fixproof.in)
 *   ananya@demo.in                  / Citizen@1234
 *   rahul@demo.in                   / Citizen@1234
 *   priya@demo.in                   / Citizen@1234
 */
const User = require('./models/User');
const Issue = require('./models/Issue');
const Media = require('./models/Media');
const { Counter } = require('./models/Counter');
const { WARDS, SLA_HOURS } = require('./config/constants');

const H = 36e5;
const slug = (s) => s.toLowerCase().replace(/[^a-z]+/g, '');

const OFFICER_NAMES = [
  'R. Manjunath', 'S. Kavitha', 'Imran Pasha', 'Deepa Hegde', 'K. Nagaraj', 'Lakshmi Rao', 'Venkatesh Gowda',
  'Farah Khan', 'Suresh Kumar', 'Meera Shetty', 'Prakash B.', 'Anil R.', 'Shruthi N.', 'Ravi Shankar',
];

// [ward, category, severity, hoursAgo, scenario, en:[title, landmark], hi:[title, landmark], kn:[title, landmark]]
const ISSUES = [
  ['Koramangala', 'pothole', 5, 120, 'overdue',
    ['Crater-sized pothole on 80 Feet Road', 'Near Sony World Junction'],
    ['80 फ़ीट रोड पर बड़ा गड्ढा', 'सोनी वर्ल्ड जंक्शन के पास'],
    ['80 ಅಡಿ ರಸ್ತೆಯಲ್ಲಿ ದೊಡ್ಡ ಗುಂಡಿ', 'ಸೋನಿ ವರ್ಲ್ಡ್ ಜಂಕ್ಷನ್ ಬಳಿ']],
  ['Koramangala', 'garbage', 3, 90, 'verified',
    ['Garbage dumped behind 5th Block market', '5th Block, near BDA complex'],
    ['5वें ब्लॉक मार्केट के पीछे कचरे का ढेर', '5वां ब्लॉक, बीडीए कॉम्प्लेक्स के पास'],
    ['5ನೇ ಬ್ಲಾಕ್ ಮಾರುಕಟ್ಟೆ ಹಿಂದೆ ಕಸದ ರಾಶಿ', '5ನೇ ಬ್ಲಾಕ್, ಬಿಡಿಎ ಕಾಂಪ್ಲೆಕ್ಸ್ ಬಳಿ']],
  ['Koramangala', 'streetlight', 2, 30, 'acknowledged',
    ['Row of 6 streetlights dead on 1st Main', '1st Main, 6th Block'],
    ['1st मेन पर 6 स्ट्रीटलाइट बंद', '1st मेन, 6वां ब्लॉक'],
    ['1ನೇ ಮುಖ್ಯ ರಸ್ತೆಯಲ್ಲಿ 6 ಬೀದಿದೀಪಗಳು ಆರಿವೆ', '1ನೇ ಮುಖ್ಯ ರಸ್ತೆ, 6ನೇ ಬ್ಲಾಕ್']],
  ['Koramangala', 'pothole', 4, 6, 'reported',
    ['Deep potholes outside Forum Mall exit', 'Hosur Road service lane'],
    ['फ़ोरम मॉल के निकास के बाहर गहरे गड्ढे', 'होसुर रोड सर्विस लेन'],
    ['ಫೋರಂ ಮಾಲ್ ನಿರ್ಗಮನದ ಹೊರಗೆ ಆಳವಾದ ಗುಂಡಿಗಳು', 'ಹೊಸೂರು ರಸ್ತೆ ಸರ್ವಿಸ್ ಲೇನ್']],
  ['Indiranagar', 'footpath', 3, 200, 'verified',
    ['Broken slabs on 100 Feet Road footpath', 'Opposite Toit'],
    ['100 फ़ीट रोड के फुटपाथ पर टूटी स्लैब', 'टॉइट के सामने'],
    ['100 ಅಡಿ ರಸ್ತೆಯ ಪಾದಚಾರಿ ಮಾರ್ಗದಲ್ಲಿ ಒಡೆದ ಚಪ್ಪಡಿಗಳು', 'ಟಾಯ್ಟ್ ಎದುರು']],
  ['Indiranagar', 'waterlogging', 4, 60, 'in_progress',
    ['Knee-deep water after every rain at CMH Road', 'CMH Road metro pillar 98'],
    ['हर बारिश के बाद CMH रोड पर घुटनों तक पानी', 'CMH रोड मेट्रो पिलर 98'],
    ['ಪ್ರತಿ ಮಳೆಯ ನಂತರ CMH ರಸ್ತೆಯಲ್ಲಿ ಮೊಣಕಾಲುದ್ದ ನೀರು', 'CMH ರಸ್ತೆ ಮೆಟ್ರೋ ಕಂಬ 98']],
  ['Indiranagar', 'pothole', 3, 15, 'reported',
    ['Series of potholes on 12th Main', '12th Main, HAL 2nd Stage'],
    ['12th मेन पर लगातार गड्ढे', '12th मेन, HAL दूसरा स्टेज'],
    ['12ನೇ ಮುಖ್ಯ ರಸ್ತೆಯಲ್ಲಿ ಸಾಲು ಸಾಲು ಗುಂಡಿಗಳು', '12ನೇ ಮುಖ್ಯ ರಸ್ತೆ, HAL 2ನೇ ಹಂತ']],
  ['Whitefield', 'pothole', 5, 160, 'reopened',
    ['ITPL Main Road potholes causing two-wheeler falls', 'Near Hope Farm Junction'],
    ['ITPL मेन रोड के गड्ढों से दोपहिया वाहन गिर रहे हैं', 'होप फ़ार्म जंक्शन के पास'],
    ['ITPL ಮುಖ್ಯ ರಸ್ತೆಯ ಗುಂಡಿಗಳಿಂದ ದ್ವಿಚಕ್ರ ವಾಹನಗಳು ಬೀಳುತ್ತಿವೆ', 'ಹೋಪ್ ಫಾರ್ಮ್ ಜಂಕ್ಷನ್ ಬಳಿ']],
  ['Whitefield', 'water_leak', 4, 80, 'overdue',
    ['BWSSB pipe leaking for a week', 'Varthur Kodi, Siddapura'],
    ['एक हफ़्ते से BWSSB की पाइप लीक', 'वर्तूर कोडी, सिद्दापुरा'],
    ['ಒಂದು ವಾರದಿಂದ BWSSB ಪೈಪ್ ಸೋರುತ್ತಿದೆ', 'ವರ್ತೂರು ಕೋಡಿ, ಸಿದ್ದಾಪುರ']],
  ['Whitefield', 'garbage', 2, 40, 'acknowledged',
    ['Construction debris dumped on lake bund', 'Nallurhalli lake'],
    ['झील के बांध पर निर्माण का मलबा', 'नल्लूरहल्ली झील'],
    ['ಕೆರೆ ಏರಿಯ ಮೇಲೆ ಕಟ್ಟಡ ತ್ಯಾಜ್ಯ', 'ನಲ್ಲೂರಹಳ್ಳಿ ಕೆರೆ']],
  ['HSR Layout', 'pothole', 4, 100, 'verified',
    ['Potholes on 27th Main near BDA Complex', '27th Main, Sector 1'],
    ['BDA कॉम्प्लेक्स के पास 27th मेन पर गड्ढे', '27th मेन, सेक्टर 1'],
    ['ಬಿಡಿಎ ಕಾಂಪ್ಲೆಕ್ಸ್ ಬಳಿ 27ನೇ ಮುಖ್ಯ ರಸ್ತೆಯಲ್ಲಿ ಗುಂಡಿಗಳು', '27ನೇ ಮುಖ್ಯ ರಸ್ತೆ, ಸೆಕ್ಟರ್ 1']],
  ['HSR Layout', 'streetlight', 3, 20, 'in_progress',
    ['Dark stretch along Agara Lake road', 'Agara Lake walking path'],
    ['आगरा झील रोड पर अंधेरा हिस्सा', 'आगरा झील वॉकिंग पाथ'],
    ['ಅಗರ ಕೆರೆ ರಸ್ತೆಯಲ್ಲಿ ಕತ್ತಲೆಯ ದಾರಿ', 'ಅಗರ ಕೆರೆ ನಡಿಗೆ ಮಾರ್ಗ']],
  ['HSR Layout', 'footpath', 2, 10, 'reported',
    ['Footpath encroached by parked cars', '19th Main, Sector 3'],
    ['खड़ी कारों ने फुटपाथ घेर लिया', '19th मेन, सेक्टर 3'],
    ['ನಿಲ್ಲಿಸಿದ ಕಾರುಗಳಿಂದ ಪಾದಚಾರಿ ಮಾರ್ಗ ಒತ್ತುವರಿ', '19ನೇ ಮುಖ್ಯ ರಸ್ತೆ, ಸೆಕ್ಟರ್ 3']],
  ['Jayanagar', 'garbage', 3, 70, 'resolved',
    ['Overflowing bins at 4th Block complex', 'Jayanagar 4th Block bus stand'],
    ['4th ब्लॉक कॉम्प्लेक्स में भरे हुए कूड़ेदान', 'जयनगर 4th ब्लॉक बस स्टैंड'],
    ['4ನೇ ಬ್ಲಾಕ್ ಕಾಂಪ್ಲೆಕ್ಸ್‌ನಲ್ಲಿ ತುಂಬಿ ಹರಿಯುತ್ತಿರುವ ಕಸದ ತೊಟ್ಟಿಗಳು', 'ಜಯನಗರ 4ನೇ ಬ್ಲಾಕ್ ಬಸ್ ನಿಲ್ದಾಣ']],
  ['Jayanagar', 'pothole', 2, 50, 'verified',
    ['Small potholes on 11th Main', '11th Main, 4th T Block'],
    ['11th मेन पर छोटे गड्ढे', '11th मेन, 4th T ब्लॉक'],
    ['11ನೇ ಮುಖ್ಯ ರಸ್ತೆಯಲ್ಲಿ ಸಣ್ಣ ಗುಂಡಿಗಳು', '11ನೇ ಮುಖ್ಯ ರಸ್ತೆ, 4ನೇ T ಬ್ಲಾಕ್']],
  ['Malleshwaram', 'footpath', 3, 75, 'verified',
    ['Uneven footpath at 8th Cross market', '8th Cross, Sampige Road'],
    ['8th क्रॉस मार्केट में ऊबड़-खाबड़ फुटपाथ', '8th क्रॉस, संपिगे रोड'],
    ['8ನೇ ಕ್ರಾಸ್ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಹಳ್ಳ-ದಿಣ್ಣೆಯ ಪಾದಚಾರಿ ಮಾರ್ಗ', '8ನೇ ಕ್ರಾಸ್, ಸಂಪಿಗೆ ರಸ್ತೆ']],
  ['Malleshwaram', 'streetlight', 2, 12, 'reported',
    ['Flickering lights on 15th Cross', '15th Cross'],
    ['15th क्रॉस पर टिमटिमाती लाइटें', '15th क्रॉस'],
    ['15ನೇ ಕ್ರಾಸ್‌ನಲ್ಲಿ ಮಿನುಗುವ ದೀಪಗಳು', '15ನೇ ಕ್ರಾಸ್']],
  ['Hebbal', 'waterlogging', 5, 110, 'overdue',
    ['Hebbal flyover underpass floods every evening', 'Hebbal flyover underpass'],
    ['हेब्बाल फ़्लाईओवर अंडरपास हर शाम डूब जाता है', 'हेब्बाल फ़्लाईओवर अंडरपास'],
    ['ಹೆಬ್ಬಾಳ ಮೇಲ್ಸೇತುವೆ ಕೆಳಸೇತುವೆ ಪ್ರತಿ ಸಂಜೆ ಜಲಾವೃತ', 'ಹೆಬ್ಬಾಳ ಮೇಲ್ಸೇತುವೆ ಕೆಳಸೇತುವೆ']],
  ['Hebbal', 'pothole', 4, 36, 'acknowledged',
    ['Service road potholes near Esteem Mall', 'Bellary Road service lane'],
    ['एस्टीम मॉल के पास सर्विस रोड पर गड्ढे', 'बेल्लारी रोड सर्विस लेन'],
    ['ಎಸ್ಟೀಮ್ ಮಾಲ್ ಬಳಿ ಸರ್ವಿಸ್ ರಸ್ತೆಯಲ್ಲಿ ಗುಂಡಿಗಳು', 'ಬಳ್ಳಾರಿ ರಸ್ತೆ ಸರ್ವಿಸ್ ಲೇನ್']],
  ['Electronic City', 'pothole', 5, 140, 'reopened',
    ['Hosur Road elevated exit ramp broken', 'Phase 1 toll exit'],
    ['होसुर रोड एलिवेटेड एग्ज़िट रैंप टूटा', 'फ़ेज़ 1 टोल निकास'],
    ['ಹೊಸೂರು ರಸ್ತೆ ಎಲಿವೇಟೆಡ್ ನಿರ್ಗಮನ ಇಳಿಜಾರು ಹಾಳಾಗಿದೆ', 'ಹಂತ 1 ಟೋಲ್ ನಿರ್ಗಮನ']],
  ['Electronic City', 'garbage', 4, 55, 'overdue',
    ['Garbage burning near Neeladri Road', 'Neeladri Nagar'],
    ['नीलाद्री रोड के पास कचरा जलाया जा रहा है', 'नीलाद्री नगर'],
    ['ನೀಲಾದ್ರಿ ರಸ್ತೆ ಬಳಿ ಕಸ ಸುಡಲಾಗುತ್ತಿದೆ', 'ನೀಲಾದ್ರಿ ನಗರ']],
  ['Electronic City', 'streetlight', 3, 25, 'reported',
    ['No lights on Doddathogur road', 'Doddathogur Cross'],
    ['दोड्डातोगुर रोड पर कोई लाइट नहीं', 'दोड्डातोगुर क्रॉस'],
    ['ದೊಡ್ಡತೋಗೂರು ರಸ್ತೆಯಲ್ಲಿ ದೀಪಗಳೇ ಇಲ್ಲ', 'ದೊಡ್ಡತೋಗೂರು ಕ್ರಾಸ್']],
  ['Bellandur', 'waterlogging', 5, 96, 'overdue',
    ['ORR service road under water at Bellandur', 'Near Ecospace, ORR'],
    ['बेलंदूर में ORR सर्विस रोड पानी में डूबी', 'इकोस्पेस के पास, ORR'],
    ['ಬೆಳ್ಳಂದೂರಿನಲ್ಲಿ ORR ಸರ್ವಿಸ್ ರಸ್ತೆ ನೀರಿನಲ್ಲಿ ಮುಳುಗಿದೆ', 'ಇಕೋಸ್ಪೇಸ್ ಬಳಿ, ORR']],
  ['Bellandur', 'pothole', 4, 45, 'in_progress',
    ['Sarjapur Road potholes at Kaikondrahalli', 'Kaikondrahalli lake signal'],
    ['कैकोंद्रहल्ली में सरजापुर रोड पर गड्ढे', 'कैकोंद्रहल्ली झील सिग्नल'],
    ['ಕೈಕೊಂಡ್ರಹಳ್ಳಿಯಲ್ಲಿ ಸರ್ಜಾಪುರ ರಸ್ತೆಯ ಗುಂಡಿಗಳು', 'ಕೈಕೊಂಡ್ರಹಳ್ಳಿ ಕೆರೆ ಸಿಗ್ನಲ್']],
  ['Bellandur', 'garbage', 3, 130, 'resolved',
    ['Foam and waste near lake outlet', 'Bellandur lake, Yemalur side'],
    ['झील के निकास के पास झाग और कचरा', 'बेलंदूर झील, येमलूर की ओर'],
    ['ಕೆರೆಯ ಹೊರಹರಿವಿನ ಬಳಿ ನೊರೆ ಮತ್ತು ಕಸ', 'ಬೆಳ್ಳಂದೂರು ಕೆರೆ, ಯಮಲೂರು ಕಡೆ']],
  ['Yelahanka', 'pothole', 3, 40, 'acknowledged',
    ['Potholes on Doddaballapur Road', 'Near Yelahanka New Town bus stop'],
    ['दोड्डाबल्लापुर रोड पर गड्ढे', 'येलहंका न्यू टाउन बस स्टॉप के पास'],
    ['ದೊಡ್ಡಬಳ್ಳಾಪುರ ರಸ್ತೆಯಲ್ಲಿ ಗುಂಡಿಗಳು', 'ಯಲಹಂಕ ನ್ಯೂ ಟೌನ್ ಬಸ್ ನಿಲ್ದಾಣದ ಬಳಿ']],
  ['Yelahanka', 'water_leak', 2, 8, 'reported',
    ['Leaking public tap wasting water', 'Yelahanka Old Town market'],
    ['सार्वजनिक नल से पानी बर्बाद हो रहा है', 'येलहंका ओल्ड टाउन मार्केट'],
    ['ಸಾರ್ವಜನಿಕ ನಲ್ಲಿ ಸೋರಿ ನೀರು ಪೋಲಾಗುತ್ತಿದೆ', 'ಯಲಹಂಕ ಹಳೆ ಪಟ್ಟಣ ಮಾರುಕಟ್ಟೆ']],
  ['Rajajinagar', 'footpath', 3, 85, 'verified',
    ['Open drain without slab on footpath', 'Dr Rajkumar Road, 2nd Block'],
    ['फुटपाथ पर बिना स्लैब की खुली नाली', 'डॉ. राजकुमार रोड, 2nd ब्लॉक'],
    ['ಪಾದಚಾರಿ ಮಾರ್ಗದಲ್ಲಿ ಚಪ್ಪಡಿ ಇಲ್ಲದ ತೆರೆದ ಚರಂಡಿ', 'ಡಾ. ರಾಜ್‌ಕುಮಾರ್ ರಸ್ತೆ, 2ನೇ ಬ್ಲಾಕ್']],
  ['Rajajinagar', 'pothole', 2, 18, 'reported',
    ['Pothole patch failed after one week', 'West of Chord Road'],
    ['गड्ढे की मरम्मत एक हफ़्ते में ही उखड़ गई', 'वेस्ट ऑफ़ कॉर्ड रोड'],
    ['ಗುಂಡಿ ಮುಚ್ಚಿದ ತೇಪೆ ಒಂದೇ ವಾರದಲ್ಲಿ ಕಿತ್ತುಹೋಯಿತು', 'ವೆಸ್ಟ್ ಆಫ್ ಕಾರ್ಡ್ ರಸ್ತೆ']],
  ['BTM Layout', 'garbage', 4, 65, 'overdue',
    ['Black-spot near Udupi Garden signal', 'Udupi Garden junction'],
    ['उडुपी गार्डन सिग्नल के पास कचरा ब्लैक-स्पॉट', 'उडुपी गार्डन जंक्शन'],
    ['ಉಡುಪಿ ಗಾರ್ಡನ್ ಸಿಗ್ನಲ್ ಬಳಿ ಕಸ ಸುರಿಯುವ ತಾಣ', 'ಉಡುಪಿ ಗಾರ್ಡನ್ ಜಂಕ್ಷನ್']],
  ['BTM Layout', 'pothole', 3, 28, 'in_progress',
    ['Potholes on 16th Main', '16th Main, 2nd Stage'],
    ['16th मेन पर गड्ढे', '16th मेन, दूसरा स्टेज'],
    ['16ನೇ ಮುಖ್ಯ ರಸ್ತೆಯಲ್ಲಿ ಗುಂಡಿಗಳು', '16ನೇ ಮುಖ್ಯ ರಸ್ತೆ, 2ನೇ ಹಂತ']],
  ['Marathahalli', 'pothole', 5, 150, 'overdue',
    ['Marathahalli bridge approach full of potholes', 'Marathahalli bridge, ORR'],
    ['मराठाहल्ली पुल की चढ़ाई गड्ढों से भरी', 'मराठाहल्ली पुल, ORR'],
    ['ಮಾರತಹಳ್ಳಿ ಸೇತುವೆಯ ಹಾದಿ ಗುಂಡಿಗಳಿಂದ ತುಂಬಿದೆ', 'ಮಾರತಹಳ್ಳಿ ಸೇತುವೆ, ORR']],
  ['Marathahalli', 'footpath', 3, 70, 'resolved',
    ['No walkable footpath near Innovative Multiplex', 'Innovative Multiplex'],
    ['इनोवेटिव मल्टीप्लेक्स के पास चलने लायक फुटपाथ नहीं', 'इनोवेटिव मल्टीप्लेक्स'],
    ['ಇನ್ನೋವೇಟಿವ್ ಮಲ್ಟಿಪ್ಲೆಕ್ಸ್ ಬಳಿ ನಡೆಯಲು ಯೋಗ್ಯ ಪಾದಚಾರಿ ಮಾರ್ಗವಿಲ್ಲ', 'ಇನ್ನೋವೇಟಿವ್ ಮಲ್ಟಿಪ್ಲೆಕ್ಸ್']],
  ['Marathahalli', 'streetlight', 2, 14, 'reported',
    ['Underpass lights not working', 'Kundalahalli underpass'],
    ['अंडरपास की लाइटें काम नहीं कर रहीं', 'कुंदलहल्ली अंडरपास'],
    ['ಕೆಳಸೇತುವೆಯ ದೀಪಗಳು ಕೆಲಸ ಮಾಡುತ್ತಿಲ್ಲ', 'ಕುಂದಲಹಳ್ಳಿ ಕೆಳಸೇತುವೆ']],
  ['Basavanagudi', 'garbage', 2, 60, 'verified',
    ['Leaf litter and waste piled at Bull Temple Road', 'Bull Temple Road'],
    ['बुल टेम्पल रोड पर पत्तों और कचरे का ढेर', 'बुल टेम्पल रोड'],
    ['ಬುಲ್ ಟೆಂಪಲ್ ರಸ್ತೆಯಲ್ಲಿ ಎಲೆ ಮತ್ತು ಕಸದ ರಾಶಿ', 'ಬುಲ್ ಟೆಂಪಲ್ ರಸ್ತೆ']],
  ['Basavanagudi', 'pothole', 3, 22, 'acknowledged',
    ['Potholes near Gandhi Bazaar main road', 'Gandhi Bazaar'],
    ['गांधी बाज़ार मेन रोड के पास गड्ढे', 'गांधी बाज़ार'],
    ['ಗಾಂಧಿ ಬಜಾರ್ ಮುಖ್ಯ ರಸ್ತೆ ಬಳಿ ಗುಂಡಿಗಳು', 'ಗಾಂಧಿ ಬಜಾರ್']],
];

const DESC = {
  en: (t, l) => `${t}. Reported near ${l}. Commuters and residents are affected daily.`,
  hi: (t, l) => `${t}। ${l} के पास रिपोर्ट किया गया। यात्री और निवासी रोज़ परेशान हो रहे हैं।`,
  kn: (t, l) => `${t}. ${l} ಬಳಿ ವರದಿಯಾಗಿದೆ. ಪ್ರಯಾಣಿಕರು ಮತ್ತು ನಿವಾಸಿಗಳು ಪ್ರತಿದಿನ ತೊಂದರೆ ಅನುಭವಿಸುತ್ತಿದ್ದಾರೆ.`,
};
const FIX_NOTE = {
  pothole: { en: 'Patched with hot-mix asphalt and compacted.', hi: 'हॉट-मिक्स डामर से भरकर दबाया गया।', kn: 'ಹಾಟ್-ಮಿಕ್ಸ್ ಡಾಂಬರಿನಿಂದ ತುಂಬಿ ಒತ್ತಲಾಗಿದೆ.' },
  other: { en: 'Work completed by ward crew.', hi: 'वार्ड टीम ने काम पूरा किया।', kn: 'ವಾರ್ಡ್ ತಂಡ ಕೆಲಸ ಪೂರ್ಣಗೊಳಿಸಿದೆ.' },
};
const REOPEN_NOTE = 'Only gravel was thrown in, pothole is back after one rain.';

// Category colours (no red): pothole uses lilac.
const COLORS = { pothole: '#d7c9ff', garbage: '#00a35c', streetlight: '#ffd400', waterlogging: '#2f5bff', footpath: '#ff7ac6', water_leak: '#00b8d9' };

// Text-free illustration so it reads the same in every language.
function svgPhoto(category, label, fixed) {
  const bg = fixed ? '#00c46a' : COLORS[category];
  const pattern = fixed
    ? '<path d="M200 230 l80 80 l170 -180" stroke="#000" stroke-width="38" fill="none" stroke-linecap="square"/>'
    : '<ellipse cx="320" cy="230" rx="150" ry="95" fill="#111"/><ellipse cx="295" cy="215" rx="80" ry="45" fill="#333"/>';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420">
<rect width="640" height="420" fill="${bg}"/>
<g opacity="0.18">${Array.from({ length: 16 }, (_, i) => `<line x1="${i * 45}" y1="0" x2="${i * 45 - 200}" y2="420" stroke="#000" stroke-width="10"/>`).join('')}</g>
${pattern}
<rect x="0" y="360" width="640" height="60" fill="#000"/>
<rect x="24" y="374" width="${fixed ? 130 : 90}" height="32" fill="${bg}"/>
<text x="616" y="401" text-anchor="end" font-family="Courier New, monospace" font-size="26" font-weight="700" fill="#fff">${label}</text>
</svg>`;
  return Buffer.from(svg);
}

// Real, openly licensed photos for each category (credits in server/seed-photos/CREDITS.md).
// Issues of the same category rotate through the photos so neighbouring cards differ.
const PHOTO_DIR = path.join(__dirname, '..', 'seed-photos');
const photoTurn = {};
function realPhoto(category, fixed) {
  const kind = fixed ? 'fixed' : 'before';
  const dir = path.join(PHOTO_DIR, category);
  if (!fs.existsSync(dir)) return null;
  const files = fs.readdirSync(dir).filter((f) => f.startsWith(kind + '-') && f.endsWith('.jpg')).sort();
  if (!files.length) return null;
  const key = `${category}:${kind}`;
  const n = photoTurn[key] || 0;
  photoTurn[key] = n + 1;
  return fs.readFileSync(path.join(dir, files[n % files.length]));
}

function seedPhoto(category, label, fixed) {
  const jpg = realPhoto(category, fixed);
  if (jpg) return { data: jpg, contentType: 'image/jpeg' };
  return { data: svgPhoto(category, label, fixed), contentType: 'image/svg+xml' };
}

async function media(category, label, fixed, uploadedBy) {
  const { data, contentType } = seedPhoto(category, label, fixed);
  const m = await Media.create({ data, contentType, size: data.length, uploadedBy });
  return m._id;
}

// Swaps the old drawn placeholders in an already-seeded database for real photos,
// in place, without touching users, issues or anything people uploaded.
async function upgradeSeedPhotos() {
  const issues = await Issue.find({}, { category: 1, code: 1, photo: 1, resolutionPhoto: 1 }).lean();
  let swapped = 0;
  for (const issue of issues) {
    for (const [field, fixed] of [['photo', false], ['resolutionPhoto', true]]) {
      if (!issue[field]) continue;
      const m = await Media.findById(issue[field], { contentType: 1 }).lean();
      if (!m || m.contentType !== 'image/svg+xml') continue;
      const { data, contentType } = seedPhoto(issue.category, issue.code, fixed);
      if (contentType === 'image/svg+xml') continue;
      await Media.updateOne({ _id: m._id }, { $set: { data, contentType, size: data.length } });
      swapped += 1;
    }
  }
  return swapped;
}

async function seedDatabase({ wipe = false } = {}) {
  if (wipe) {
    await Promise.all([User.deleteMany({}), Issue.deleteMany({}), Media.deleteMany({}), Counter.deleteMany({})]);
  }

  const admin = await User.create({ name: 'GBA Control Room', email: 'admin@fixproof.in', password: 'Admin@1234', role: 'admin' });
  const officers = {};
  for (const [i, w] of WARDS.entries()) {
    officers[w.name] = await User.create({
      name: OFFICER_NAMES[i % OFFICER_NAMES.length],
      email: `officer.${slug(w.name)}@fixproof.in`,
      password: 'Officer@1234',
      role: 'officer',
      ward: w.name,
    });
  }
  const citizens = await User.create([
    { name: 'Ananya Rao', email: 'ananya@demo.in', password: 'Citizen@1234', role: 'citizen' },
    { name: 'Rahul Menon', email: 'rahul@demo.in', password: 'Citizen@1234', role: 'citizen' },
    { name: 'Priya Iyer', email: 'priya@demo.in', password: 'Citizen@1234', role: 'citizen' },
  ]);

  const now = Date.now();
  let seq = 1000;
  for (const [idx, [wardName, category, severity, hoursAgo, scenario, en, hi, kn]] of ISSUES.entries()) {
    seq += 1;
    const code = `FP-${seq}`;
    const [title, landmark] = en;
    const ward = WARDS.find((w) => w.name === wardName);
    const jitter = (n) => ((((idx * 7919 + n * 104729) % 1000) / 1000) - 0.5) * 0.018;
    const lat = ward.lat + jitter(1);
    const lng = ward.lng + jitter(2);
    const reporter = citizens[idx % citizens.length];
    const officer = officers[wardName];
    const created = new Date(now - hoursAgo * H);
    const by = (u) => ({ by: u._id, byName: u.name, byRole: u.role });
    const at = (frac) => new Date(created.getTime() + hoursAgo * H * frac);
    const fix = FIX_NOTE[category === 'pothole' ? 'pothole' : 'other'];

    const timeline = [
      { kind: 'status', status: 'reported', code: 'reported', note: '', ...by(reporter), at: created },
      { kind: 'assign', code: 'auto_routed', params: { ward: wardName, officer: officer.name }, note: '', byName: 'SYSTEM', byRole: 'system', at: created },
    ];
    let status = 'reported';
    let escalated = false;
    let reopenCount = 0;
    let resolvedAt = null;
    let verifiedAt = null;
    let resolutionPhoto = null;
    let resolutionNote = '';
    let slaDueAt = new Date(created.getTime() + SLA_HOURS[severity] * H);

    const ack = () => timeline.push({ kind: 'status', status: 'acknowledged', code: 'acknowledged', note: '', ...by(officer), at: at(0.1) });
    const prog = () => timeline.push({ kind: 'status', status: 'in_progress', code: 'in_progress', note: '', ...by(officer), at: at(0.2) });
    const resolve = async (frac) => {
      resolvedAt = at(frac);
      resolutionNote = fix.en;
      resolutionPhoto = await media(category, code, true, officer._id);
      timeline.push({ kind: 'status', status: 'resolved', code: 'resolved', note: resolutionNote, ...by(officer), at: resolvedAt });
    };

    if (scenario === 'acknowledged') { ack(); status = 'acknowledged'; }
    if (scenario === 'in_progress') { ack(); prog(); status = 'in_progress'; }
    if (scenario === 'overdue') {
      if (idx % 2) ack();
      status = idx % 2 ? 'acknowledged' : 'reported';
    }
    if (scenario === 'resolved') { ack(); prog(); await resolve(0.6); status = 'resolved'; }
    if (scenario === 'verified') {
      ack(); prog(); await resolve(0.5);
      verifiedAt = at(0.7);
      timeline.push({ kind: 'status', status: 'verified', code: 'verified', note: '', ...by(reporter), at: verifiedAt });
      status = 'verified';
    }
    if (scenario === 'reopened') {
      ack(); prog(); await resolve(0.4);
      timeline.push({ kind: 'status', status: 'reopened', code: 'reopened', note: REOPEN_NOTE, ...by(reporter), at: at(0.55) });
      timeline.push({ kind: 'escalation', code: 'esc_disputed', note: '', byName: 'SYSTEM', byRole: 'system', at: at(0.55) });
      status = 'reopened';
      reopenCount = 1;
      escalated = true;
      resolvedAt = null;
      slaDueAt = new Date(now - 6 * H); // reopen SLA also missed
    }

    const upvotes = citizens.filter((c) => String(c._id) !== String(reporter._id)).slice(0, (idx % 3)).map((c) => c._id);

    await Issue.create({
      code, title, category, severity, landmark, ward: wardName,
      description: DESC.en(title, landmark),
      i18n: {
        hi: { title: hi[0], landmark: hi[1], description: DESC.hi(hi[0], hi[1]), resolutionNote: resolutionNote ? fix.hi : undefined },
        kn: { title: kn[0], landmark: kn[1], description: DESC.kn(kn[0], kn[1]), resolutionNote: resolutionNote ? fix.kn : undefined },
      },
      location: { type: 'Point', coordinates: [lng, lat] },
      photo: await media(category, code, false, reporter._id),
      status, reporter: reporter._id, assignedTo: officer._id, upvotes,
      slaDueAt, escalated, reopenCount, resolvedAt, verifiedAt, resolutionPhoto, resolutionNote, timeline,
      createdAt: created, updatedAt: created,
    });
  }

  // extra upvotes make a few issues "hot"
  await Issue.updateMany({ code: { $in: ['FP-1001', 'FP-1008', 'FP-1018', 'FP-1032'] } }, { $addToSet: { upvotes: { $each: citizens.map((c) => c._id) } } });
  await Counter.findByIdAndUpdate('issue', { seq }, { upsert: true });
  await User.updateOne({ _id: citizens[0]._id }, { $set: { points: 140 } });
  await User.updateOne({ _id: citizens[1]._id }, { $set: { points: 95 } });
  await User.updateOne({ _id: citizens[2]._id }, { $set: { points: 120 } });

  console.log(`[seed] ${ISSUES.length} issues, ${WARDS.length} officers, 3 citizens, 1 admin`);
  return { admin, officers, citizens };
}

module.exports = { seedDatabase, upgradeSeedPhotos };

if (require.main === module) {
  require('dotenv').config();
  const { connectDB, disconnectDB } = require('./config/db');
  (async () => {
    if (!process.env.MONGO_URI) {
      console.error('Set MONGO_URI to seed a persistent database. (The server auto-seeds the in-memory DB.)');
      process.exit(1);
    }
    await connectDB();
    await seedDatabase({ wipe: true });
    await disconnectDB();
  })();
}
