// Interface translations only. Never submit records or inputs for translation.
(() => {
'use strict';
const messages = {
 "Colours": ["रंग","ਰੰਗ"],
 "Custom colours": ["अपने रंग चुनें","ਆਪਣੇ ਰੰਗ ਚੁਣੋ"],
 "My custom colours": ["मेरे रंग","ਮੇਰੇ ਰੰਗ"],
 "Review colours": ["रंगों की जाँच करें","ਰੰਗਾਂ ਦੀ ਜਾਂਚ ਕਰੋ"],
 "Preview only. Sign in to load your saved custom colours.": ["सिर्फ़ पूर्वावलोकन। अपने सहेजे रंग देखने के लिए साइन इन करें।","ਸਿਰਫ਼ ਝਲਕ। ਆਪਣੇ ਸੰਭਾਲੇ ਰੰਗ ਲੋਡ ਕਰਨ ਲਈ ਸਾਈਨ ਇਨ ਕਰੋ।"],
 "Preview only. No custom scheme is saved for this account.": ["सिर्फ़ पूर्वावलोकन। इस खाते में कोई कस्टम रंग योजना नहीं है।","ਸਿਰਫ਼ ਝਲਕ। ਇਸ ਖਾਤੇ ਵਿੱਚ ਕੋਈ ਕਸਟਮ ਰੰਗ ਨਹੀਂ ਸੰਭਾਲੇ ਗਏ।"],
 "Could not load custom colours. Sign in again when online.": ["रंग लोड नहीं हुए। ऑनलाइन होने पर दोबारा साइन इन करें।","ਰੰਗ ਲੋਡ ਨਹੀਂ ਹੋਏ। ਆਨਲਾਈਨ ਹੋਣ 'ਤੇ ਦੁਬਾਰਾ ਸਾਈਨ ਇਨ ਕਰੋ।"],
 "Colour changed for this session only.": ["रंग सिर्फ़ इस सत्र के लिए बदला है।","ਰੰਗ ਸਿਰਫ਼ ਇਸ ਸੈਸ਼ਨ ਲਈ ਬਦਲਿਆ ਹੈ।"],
 "Open local workspace": ["फ़ोन पर काम करें","ਫ਼ੋਨ ਉੱਤੇ ਕੰਮ ਕਰੋ"],
 "Try demo": ["डेमो आज़माएँ","ਡੈਮੋ ਅਜ਼ਮਾਓ"],
 "Works offline. Local records stay on this phone, separate from demo and cloud records.": ["बिना इंटरनेट काम करता है। लोकल रिकॉर्ड इस फ़ोन पर रहते हैं और डेमो व क्लाउड से अलग हैं।","ਇੰਟਰਨੈੱਟ ਤੋਂ ਬਿਨਾਂ ਕੰਮ ਕਰਦਾ ਹੈ। ਸਥਾਨਕ ਰਿਕਾਰਡ ਇਸ ਫ਼ੋਨ ਉੱਤੇ ਡੈਮੋ ਅਤੇ ਕਲਾਊਡ ਤੋਂ ਵੱਖ ਰਹਿੰਦੇ ਹਨ।"],
 "Sign in for your account and fleet records.": ["खाते और फ़्लीट रिकॉर्ड के लिए साइन इन करें।","ਖਾਤੇ ਅਤੇ ਫ਼ਲੀਟ ਦੇ ਰਿਕਾਰਡਾਂ ਲਈ ਸਾਈਨ ਇਨ ਕਰੋ।"],
 "Close workspace": ["वर्कस्पेस बंद करें","ਵਰਕਸਪੇਸ ਬੰਦ ਕਰੋ"],
 "Records stay on this phone. Export a backup before removing the app.": ["रिकॉर्ड इस फ़ोन पर रहते हैं। ऐप हटाने से पहले बैकअप निर्यात करें।","ਰਿਕਾਰਡ ਇਸ ਫ਼ੋਨ ਉੱਤੇ ਰਹਿੰਦੇ ਹਨ। ਐਪ ਹਟਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਬੈਕਅੱਪ ਨਿਰਯਾਤ ਕਰੋ।"],
 "Pause trip": ["यात्रा रोकें","ਯਾਤਰਾ ਰੋਕੋ"],
 "Paused — allow location access, then resume": ["रुका हुआ — लोकेशन की अनुमति दें, फिर जारी रखें","ਰੁਕੀ ਹੋਈ — ਟਿਕਾਣੇ ਦੀ ਇਜਾਜ਼ਤ ਦਿਓ ਅਤੇ ਮੁੜ ਸ਼ੁਰੂ ਕਰੋ"],
 "Paused — check GPS and resume": ["रुका हुआ — GPS जाँचें और जारी रखें","ਰੁਕੀ ਹੋਈ — GPS ਜਾਂਚੋ ਅਤੇ ਮੁੜ ਸ਼ੁਰੂ ਕਰੋ"],
 "＋ Fuel": ["＋ ईंधन","＋ ਬਾਲਣ"],
 "No email? Contact TruckingCostr AU for help": ["ईमेल नहीं मिला? मदद के लिए TruckingCostr AU से संपर्क करें","ਈਮੇਲ ਨਹੀਂ ਮਿਲੀ? ਮਦਦ ਲਈ TruckingCostr AU ਨਾਲ ਸੰਪਰਕ ਕਰੋ"],
 "Email delivery failed. Try again later or contact us below. Never email your password or a sign-in link.": ["ईमेल नहीं भेजा जा सका। बाद में कोशिश करें या नीचे संपर्क करें। पासवर्ड या साइन-इन लिंक ईमेल में न भेजें।","ਈਮੇਲ ਨਹੀਂ ਭੇਜੀ ਜਾ ਸਕੀ। ਬਾਅਦ ਵਿੱਚ ਕੋਸ਼ਿਸ਼ ਕਰੋ ਜਾਂ ਹੇਠਾਂ ਸੰਪਰਕ ਕਰੋ। ਪਾਸਵਰਡ ਜਾਂ ਸਾਈਨ-ਇਨ ਲਿੰਕ ਈਮੇਲ ਰਾਹੀਂ ਨਾ ਭੇਜੋ।"],
 "View plans and pricing": ["प्लान और कीमतें देखें","ਪਲਾਨ ਅਤੇ ਕੀਮਤਾਂ ਵੇਖੋ"],
 "Create or open a fleet, register your trucks and review the monthly total before you pay. Device bundles are quoted separately under a minimum-term agreement.": ["फ़्लीट बनाएँ या खोलें, ट्रक दर्ज करें और भुगतान से पहले मासिक कुल देखें। डिवाइस पैकेज का कोटेशन न्यूनतम अवधि के अनुबंध के तहत अलग से मिलता है।","ਫਲੀਟ ਬਣਾਓ ਜਾਂ ਖੋਲ੍ਹੋ, ਟਰੱਕ ਦਰਜ ਕਰੋ ਅਤੇ ਭੁਗਤਾਨ ਤੋਂ ਪਹਿਲਾਂ ਮਹੀਨਾਵਾਰ ਕੁੱਲ ਵੇਖੋ। ਡਿਵਾਈਸ ਪੈਕੇਜ ਦੀ ਕੀਮਤ ਘੱਟੋ-ਘੱਟ ਮਿਆਦ ਦੇ ਇਕਰਾਰਨਾਮੇ ਤਹਿਤ ਵੱਖਰੀ ਦਿੱਤੀ ਜਾਂਦੀ ਹੈ।"],
 "Renews monthly. Manage or cancel your subscription in the app.": ["हर महीने नवीनीकरण होता है। ऐप में सदस्यता प्रबंधित या रद्द करें।","ਹਰ ਮਹੀਨੇ ਨਵਿਆਇਆ ਜਾਂਦਾ ਹੈ। ਐਪ ਵਿੱਚ ਮੈਂਬਰਸ਼ਿਪ ਦਾ ਪ੍ਰਬੰਧ ਕਰੋ ਜਾਂ ਰੱਦ ਕਰੋ।"],
 "Resend verification email": ["पुष्टि ईमेल फिर भेजें","ਪੁਸ਼ਟੀ ਈਮੇਲ ਮੁੜ ਭੇਜੋ"],
 "Owner-Driver plan": ["मालिक-चालक प्लान","ਮਾਲਕ-ਡਰਾਈਵਰ ਪਲਾਨ"],
 "Sign in or create an account to register your fleet. Review A$15.40 per truck per month including GST before you pay.": ["अपनी फ़्लीट दर्ज करने के लिए साइन इन करें या खाता बनाएँ। भुगतान से पहले प्रति ट्रक प्रति माह GST सहित A$15.40 की दर देखें।","ਆਪਣੀ ਫਲੀਟ ਦਰਜ ਕਰਨ ਲਈ ਸਾਈਨ ਇਨ ਕਰੋ ਜਾਂ ਖਾਤਾ ਬਣਾਓ। ਭੁਗਤਾਨ ਤੋਂ ਪਹਿਲਾਂ ਪ੍ਰਤੀ ਟਰੱਕ ਪ੍ਰਤੀ ਮਹੀਨਾ GST ਸਮੇਤ A$15.40 ਦੀ ਦਰ ਵੇਖੋ।"],
 "Free plan. Subscribe to sync your personal records across devices.": ["मुफ़्त प्लान। अपने निजी रिकॉर्ड सभी डिवाइस पर सिंक करने के लिए सदस्यता लें।","ਮੁਫ਼ਤ ਪਲਾਨ। ਨਿੱਜੀ ਰਿਕਾਰਡ ਸਾਰੇ ਡਿਵਾਈਸਾਂ ਉੱਤੇ ਸਿੰਕ ਕਰਨ ਲਈ ਮੈਂਬਰਸ਼ਿਪ ਲਓ।"],
 "Owner-Driver active. Cloud sync is included.": ["मालिक-चालक प्लान सक्रिय है। क्लाउड सिंक शामिल है।","ਮਾਲਕ-ਡਰਾਈਵਰ ਪਲਾਨ ਚਾਲੂ ਹੈ। ਕਲਾਊਡ ਸਿੰਕ ਸ਼ਾਮਲ ਹੈ।"],
 "Payment has not been confirmed. Check subscription status again before paying. If you were charged, contact support.": ["भुगतान की पुष्टि नहीं हुई है। भुगतान करने से पहले सदस्यता की स्थिति फिर से जाँचें। अगर पैसे कट गए हैं तो सहायता टीम से संपर्क करें।","ਭੁਗਤਾਨ ਦੀ ਪੁਸ਼ਟੀ ਨਹੀਂ ਹੋਈ। ਭੁਗਤਾਨ ਤੋਂ ਪਹਿਲਾਂ ਮੈਂਬਰਸ਼ਿਪ ਦੀ ਸਥਿਤੀ ਮੁੜ ਵੇਖੋ। ਜੇ ਪੈਸੇ ਕੱਟੇ ਗਏ ਹਨ ਤਾਂ ਸਹਾਇਤਾ ਟੀਮ ਨਾਲ ਸੰਪਰਕ ਕਰੋ।"],
 "● DEVICE ONLY": ["● केवल इस डिवाइस पर","● ਸਿਰਫ਼ ਇਸ ਡਿਵਾਈਸ ਉੱਤੇ"],
 "● SIGNED IN": ["● साइन इन हो गया","● ਸਾਈਨ ਇਨ ਹੋ ਗਿਆ"],
 "Skip to content": [
  "मुख्य सामग्री पर जाएँ",
  "ਮੁੱਖ ਸਮੱਗਰੀ ’ਤੇ ਜਾਓ"
 ],
 "Menu": [
  "मेन्यू",
  "ਮੀਨੂ"
 ],
 "Features": [
  "सुविधाएँ",
  "ਸਹੂਲਤਾਂ"
 ],
 "Fleet HQ": [
  "फ़्लीट केंद्र",
  "ਫਲੀਟ ਕੇਂਦਰ"
 ],
 "Pricing": [
  "कीमतें",
  "ਕੀਮਤਾਂ"
 ],
 "How it works": [
  "कैसे काम करता है",
  "ਕਿਵੇਂ ਕੰਮ ਕਰਦਾ ਹੈ"
 ],
 "Release status": [
  "वर्तमान स्थिति",
  "ਮੌਜੂਦਾ ਸਥਿਤੀ"
 ],
 "Open app": [
  "ऐप खोलें",
  "ਐਪ ਖੋਲ੍ਹੋ"
 ],
 "Built for Australian truckies": [
  "ऑस्ट्रेलियाई ट्रक चालकों के लिए",
  "ਆਸਟ੍ਰੇਲੀਆ ਦੇ ਟਰੱਕ ਡਰਾਈਵਰਾਂ ਲਈ"
 ],
 "Know your costs.": [
  "अपनी लागत जानें।",
  "ਆਪਣੇ ਖ਼ਰਚੇ ਜਾਣੋ।"
 ],
 "Own your road.": [
  "अपना रास्ता चुनें।",
  "ਆਪਣਾ ਰਾਹ ਚੁਣੋ।"
 ],
 "Every kilometre has a cost. Every job needs to pay. TruckingCostr AU brings truck running costs, job records and practical business tools together, so you can make decisions with your numbers in front of you.": [
  "हर किलोमीटर की लागत होती है। हर काम में कमाई होनी चाहिए। TruckingCostr AU में ट्रक के खर्च और काम का हिसाब एक जगह देखें और अपने आँकड़ों के आधार पर फ़ैसले लें।",
  "ਹਰ ਕਿਲੋਮੀਟਰ ਦਾ ਖ਼ਰਚਾ ਹੈ। ਹਰ ਕੰਮ ਤੋਂ ਕਮਾਈ ਹੋਣੀ ਚਾਹੀਦੀ ਹੈ। TruckingCostr AU ਵਿੱਚ ਟਰੱਕ ਦੇ ਖ਼ਰਚੇ ਅਤੇ ਕੰਮ ਦਾ ਹਿਸਾਬ ਇੱਕ ਥਾਂ ਵੇਖ ਕੇ ਆਪਣੇ ਅੰਕੜਿਆਂ ਮੁਤਾਬਕ ਫ਼ੈਸਲੇ ਲਓ।"
 ],
 "Try the web app": [
  "वेब ऐप आज़माएँ",
  "ਵੈੱਬ ਐਪ ਅਜ਼ਮਾਓ"
 ],
 "Explore features": [
  "सुविधाएँ देखें",
  "ਸਹੂਲਤਾਂ ਵੇਖੋ"
 ],
 "Colour scheme": [
  "रंगों का मेल",
  "ਰੰਗਾਂ ਦਾ ਮੇਲ"
 ],
 "Dark Blue & Silver": [
  "गहरा नीला और चाँदी",
  "ਗੂੜ੍ਹਾ ਨੀਲਾ ਤੇ ਚਾਂਦੀ"
 ],
 "Black, Gold & Chrome": [
  "काला, सुनहरा और क्रोम",
  "ਕਾਲਾ, ਸੁਨਹਿਰੀ ਤੇ ਕਰੋਮ"
 ],
 "Black, Red & White": [
  "काला, लाल और सफ़ेद",
  "ਕਾਲਾ, ਲਾਲ ਤੇ ਚਿੱਟਾ"
 ],
 "Request custom colour scheme": [
  "अपने रंग चुनें",
  "ਆਪਣੇ ਰੰਗ ਚੁਣੋ"
 ],
 "A$53.90 once including GST": [
  "GST सहित एक बार A$53.90",
  "GST ਸਮੇਤ ਇੱਕ ਵਾਰ A$53.90"
 ],
 "(A$49 + GST) for one custom two-colour scheme. All three standard schemes are free.": [
  "(A$49 + GST) दो पसंदीदा रंगों के एक मेल के लिए। तीनों मानक विकल्प मुफ़्त हैं।",
  "(A$49 + GST) ਦੋ ਮਨਪਸੰਦ ਰੰਗਾਂ ਦੇ ਇੱਕ ਮੇਲ ਲਈ। ਤਿੰਨੇ ਮਿਆਰੀ ਵਿਕਲਪ ਮੁਫ਼ਤ ਹਨ।"
 ],
 "Background": [
  "पृष्ठभूमि",
  "ਪਿਛੋਕੜ"
 ],
 "Accent": [
  "मुख्य रंग",
  "ਮੁੱਖ ਰੰਗ"
 ],
 "Sample button": [
  "नमूना बटन",
  "ਨਮੂਨਾ ਬਟਨ"
 ],
 "Review colours and pay · A$53.90": [
  "रंग देखें और भुगतान करें · A$53.90",
  "ਰੰਗ ਵੇਖੋ ਤੇ ਭੁਗਤਾਨ ਕਰੋ · A$53.90"
 ],
 "Sign in and confirm payment on Stripe. Your colours apply automatically to your web app account after payment. One scheme per account. Subscription sold separately.": [
  "साइन इन करके Stripe पर भुगतान की पुष्टि करें। भुगतान के बाद आपके वेब ऐप खाते में रंग अपने आप लागू होंगे। हर खाते के लिए एक रंग योजना। सदस्यता अलग से खरीदें।",
  "ਸਾਈਨ ਇਨ ਕਰਕੇ Stripe ’ਤੇ ਭੁਗਤਾਨ ਦੀ ਪੁਸ਼ਟੀ ਕਰੋ। ਭੁਗਤਾਨ ਮਗਰੋਂ ਤੁਹਾਡੇ ਵੈੱਬ ਐਪ ਖਾਤੇ ’ਤੇ ਰੰਗ ਆਪਣੇ ਆਪ ਲਾਗੂ ਹੋਣਗੇ। ਪ੍ਰਤੀ ਖਾਤਾ ਇੱਕ ਰੰਗ ਯੋਜਨਾ। ਗਾਹਕੀ ਵੱਖਰੀ ਹੈ।"
 ],
 "Made for Australian transport": [
  "ऑस्ट्रेलियाई परिवहन के लिए",
  "ਆਸਟ੍ਰੇਲੀਆਈ ਆਵਾਜਾਈ ਲਈ"
 ],
 "Practical cost visibility": [
  "खर्च का साफ़ हिसाब",
  "ਖ਼ਰਚੇ ਦਾ ਸਾਫ਼ ਹਿਸਾਬ"
 ],
 "Built around real truck work": [
  "ट्रक चालकों की ज़रूरतों के अनुसार",
  "ਟਰੱਕ ਡਰਾਈਵਰਾਂ ਦੀਆਂ ਲੋੜਾਂ ਮੁਤਾਬਕ"
 ],
 "Tools with a purpose": [
  "काम के साधन",
  "ਕੰਮ ਦੇ ਸੰਦ"
 ],
 "Less guesswork. More control.": [
  "कम अनुमान। ज़्यादा नियंत्रण।",
  "ਘੱਟ ਅੰਦਾਜ਼ੇ। ਵੱਧ ਕਾਬੂ।"
 ],
 "A practical toolkit for the numbers and records behind an Australian trucking business.": [
  "ऑस्ट्रेलिया में ट्रक व्यवसाय के हिसाब और रिकॉर्ड के लिए उपयोगी साधन।",
  "ਆਸਟ੍ਰੇਲੀਆ ਵਿੱਚ ਟਰੱਕ ਕਾਰੋਬਾਰ ਦੇ ਹਿਸਾਬ ਅਤੇ ਰਿਕਾਰਡ ਲਈ ਸੰਦ।"
 ],
 "Truck cost calculator": [
  "ट्रक लागत कैलकुलेटर",
  "ਟਰੱਕ ਖ਼ਰਚਾ ਕੈਲਕੁਲੇਟਰ"
 ],
 "Record truck details and running expenses to build a clearer picture of operating costs.": [
  "कुल लागत समझने के लिए ट्रक का विवरण और खर्च दर्ज करें।",
  "ਕੁੱਲ ਲਾਗਤ ਸਮਝਣ ਲਈ ਟਰੱਕ ਦੇ ਵੇਰਵੇ ਅਤੇ ਖ਼ਰਚੇ ਦਰਜ ਕਰੋ।"
 ],
 "Available in beta": [
  "बीटा में उपलब्ध",
  "ਬੀਟਾ ਵਿੱਚ ਉਪਲਬਧ"
 ],
 "Job records and estimates": [
  "काम का हिसाब और अनुमान",
  "ਕੰਮ ਦਾ ਹਿਸਾਬ ਤੇ ਅੰਦਾਜ਼ੇ"
 ],
 "Capture job revenue and costs and review the figures behind each piece of work.": [
  "हर काम की आमदनी और खर्च दर्ज करें और जाँचें।",
  "ਹਰ ਕੰਮ ਦੀ ਆਮਦਨ ਅਤੇ ਖ਼ਰਚਾ ਦਰਜ ਕਰੋ ਤੇ ਵੇਖੋ।"
 ],
 "Fuel and tyre records": [
  "ईंधन और टायर का हिसाब",
  "ਬਾਲਣ ਤੇ ਟਾਇਰਾਂ ਦਾ ਹਿਸਾਬ"
 ],
 "Track fuel fills and measured full-tank intervals, plus tyre lifecycle information.": [
  "ईंधन भरने, दो बार टंकी पूरी भरने के बीच की दूरी और टायर के इस्तेमाल का हिसाब रखें।",
  "ਬਾਲਣ ਭਰਨ, ਦੋ ਵਾਰ ਟੈਂਕੀ ਪੂਰੀ ਭਰਨ ਵਿਚਕਾਰਲੀ ਦੂਰੀ ਅਤੇ ਟਾਇਰਾਂ ਦੀ ਵਰਤੋਂ ਦਾ ਹਿਸਾਬ ਰੱਖੋ।"
 ],
 "GPS trip recorder": [
  "GPS यात्रा रिकॉर्डर",
  "GPS ਸਫ਼ਰ ਰਿਕਾਰਡਰ"
 ],
 "Record trip distance and location while the app is active.": [
  "ऐप सक्रिय रहते हुए दूरी और स्थान रिकॉर्ड करें।",
  "ਐਪ ਚੱਲਦੀ ਹੋਣ ਵੇਲੇ ਦੂਰੀ ਤੇ ਟਿਕਾਣਾ ਰਿਕਾਰਡ ਕਰੋ।"
 ],
 "App must remain active": [
  "ऐप सक्रिय रखें",
  "ਐਪ ਚਾਲੂ ਰੱਖੋ"
 ],
 "Weighbridge information": [
  "धर्मकाँटे की जानकारी",
  "ਧਰਮ ਕੰਡੇ ਦੀ ਜਾਣਕਾਰੀ"
 ],
 "Browse a public weighbridge directory and a separately identified roadside inspection location starter list. Check details with the site operator.": [
  "सार्वजनिक धर्मकाँटों की सूची और सड़क किनारे जाँच स्थलों की अलग प्रारंभिक सूची देखें। संचालक से जानकारी की पुष्टि करें।",
  "ਜਨਤਕ ਧਰਮ ਕੰਡਿਆਂ ਦੀ ਸੂਚੀ ਅਤੇ ਸੜਕ ਕਿਨਾਰੇ ਜਾਂਚ ਥਾਵਾਂ ਦੀ ਵੱਖਰੀ ਮੁੱਢਲੀ ਸੂਚੀ ਵੇਖੋ। ਸੰਚਾਲਕ ਤੋਂ ਵੇਰਵਿਆਂ ਦੀ ਪੁਸ਼ਟੀ ਕਰੋ।"
 ],
 "Directory in beta": [
  "सूची बीटा में है",
  "ਸੂਚੀ ਬੀਟਾ ਵਿੱਚ ਹੈ"
 ],
 "Maintenance and due-date reminders": [
  "रखरखाव और अंतिम तारीखों की याद",
  "ਰੱਖ-ਰਖਾਅ ਅਤੇ ਆਖ਼ਰੀ ਤਾਰੀਖਾਂ ਦੀ ਯਾਦ"
 ],
 "Keep servicing reminders and private, user-entered ATO/BAS due dates in view.": [
  "सर्विस की याद और अपनी दर्ज की गई निजी ATO/BAS तारीखें देखें।",
  "ਸਰਵਿਸ ਦੀ ਯਾਦ ਅਤੇ ਆਪਣੀਆਂ ਦਰਜ ਕੀਤੀਆਂ ਨਿੱਜੀ ATO/BAS ਤਾਰੀਖਾਂ ਵੇਖੋ।"
 ],
 "Driver community tools": [
  "चालकों के लिए सामुदायिक सुविधाएँ",
  "ਡਰਾਈਵਰ ਭਾਈਚਾਰੇ ਲਈ ਸਹੂਲਤਾਂ"
 ],
 "Private joke board and driver weighbridge status records are available; a shared public live feed is not connected.": [
  "निजी चुटकुले और धर्मकाँटे की स्थिति के रिकॉर्ड उपलब्ध हैं। सार्वजनिक लाइव फ़ीड जुड़ी नहीं है।",
  "ਨਿੱਜੀ ਚੁਟਕਲੇ ਅਤੇ ਧਰਮ ਕੰਡੇ ਦੀ ਸਥਿਤੀ ਦੇ ਰਿਕਾਰਡ ਉਪਲਬਧ ਹਨ। ਜਨਤਕ ਲਾਈਵ ਫੀਡ ਜੁੜੀ ਨਹੀਂ ਹੈ।"
 ],
 "Private beta tools": [
  "निजी बीटा सुविधाएँ",
  "ਨਿੱਜੀ ਬੀਟਾ ਸਹੂਲਤਾਂ"
 ],
 "Future business integrations": [
  "आने वाली व्यावसायिक सुविधाएँ",
  "ਆਉਣ ਵਾਲੀਆਂ ਕਾਰੋਬਾਰੀ ਸਹੂਲਤਾਂ"
 ],
 "The beta includes private reminders. Direct BAS lodgement is still in development.": [
  "बीटा में निजी रिमाइंडर हैं। सीधे BAS जमा करने की सुविधा बन रही है।",
  "ਬੀਟਾ ਵਿੱਚ ਨਿੱਜੀ ਰਿਮਾਈਂਡਰ ਹਨ। ਸਿੱਧਾ BAS ਜਮ੍ਹਾਂ ਕਰਨ ਦੀ ਸਹੂਲਤ ਬਣ ਰਹੀ ਹੈ।"
 ],
 "Not yet live": [
  "अभी उपलब्ध नहीं",
  "ਹਾਲੇ ਉਪਲਬਧ ਨਹੀਂ"
 ],
 "For transport businesses": [
  "परिवहन व्यवसायों के लिए",
  "ਟਰਾਂਸਪੋਰਟ ਕਾਰੋਬਾਰਾਂ ਲਈ"
 ],
 "One fleet. More than trucks.": [
  "एक बेड़ा। ट्रकों से कहीं ज़्यादा।",
  "ਇੱਕ ਫਲੀਟ। ਟਰੱਕਾਂ ਤੋਂ ਵੀ ਵੱਧ।"
 ],
 "Fleet HQ is being expanded from a truck register into a complete fleet and equipment register. The expanded register is in development and is not yet available in the public beta.": [
  "Fleet HQ में सभी वाहनों और उपकरणों का रजिस्टर बनाया जा रहा है। यह अभी सार्वजनिक बीटा में उपलब्ध नहीं है।",
  "Fleet HQ ਵਿੱਚ ਸਾਰੇ ਵਾਹਨਾਂ ਅਤੇ ਸਾਜ਼ੋ-ਸਾਮਾਨ ਦਾ ਰਜਿਸਟਰ ਬਣ ਰਿਹਾ ਹੈ। ਇਹ ਹਾਲੇ ਜਨਤਕ ਬੀਟਾ ਵਿੱਚ ਉਪਲਬਧ ਨਹੀਂ ਹੈ।"
 ],
 "Trucks": [
  "ट्रक",
  "ਟਰੱਕ"
 ],
 "Trailers": [
  "ट्रेलर",
  "ਟ੍ਰੇਲਰ"
 ],
 "Dollies": [
  "डॉली",
  "ਡੌਲੀਆਂ"
 ],
 "Forklifts": [
  "फ़ोर्कलिफ़्ट",
  "ਫੋਰਕਲਿਫਟਾਂ"
 ],
 "Pallet jacks": [
  "पैलेट जैक",
  "ਪੈਲੇਟ ਜੈਕ"
 ],
 "Heavy machinery": [
  "भारी मशीनरी",
  "ਭਾਰੀ ਮਸ਼ੀਨਰੀ"
 ],
 "Other equipment": [
  "अन्य उपकरण",
  "ਹੋਰ ਸਾਜ਼ੋ-ਸਾਮਾਨ"
 ],
 "Planned asset identification, equipment details and status tracking.": [
  "आगे उपकरण की पहचान, विवरण और स्थिति देखने की सुविधा मिलेगी।",
  "ਅੱਗੇ ਸਾਜ਼ੋ-ਸਾਮਾਨ ਦੀ ਪਛਾਣ, ਵੇਰਵੇ ਤੇ ਸਥਿਤੀ ਵੇਖਣ ਦੀ ਸਹੂਲਤ ਮਿਲੇਗੀ।"
 ],
 "See fleet prices": [
  "फ़्लीट की कीमतें देखें",
  "ਫਲੀਟ ਦੀਆਂ ਕੀਮਤਾਂ ਵੇਖੋ"
 ],
 "Monthly pricing": [
  "मासिक कीमतें",
  "ਮਹੀਨਾਵਾਰ ਕੀਮਤਾਂ"
 ],
 "Owner-driver and fleet plans": [
  "मालिक-चालक और फ़्लीट योजनाएँ",
  "ਮਾਲਕ-ਡਰਾਈਵਰ ਅਤੇ ਫਲੀਟ ਪਲਾਨ"
 ],
 "All prices are monthly in Australian dollars. Fleet examples show the total for the number of trucks listed.": [
  "सभी मासिक कीमतें ऑस्ट्रेलियाई डॉलर में हैं। फ़्लीट के उदाहरणों में बताए गए ट्रकों की कुल कीमत है।",
  "ਸਾਰੀਆਂ ਮਹੀਨਾਵਾਰ ਕੀਮਤਾਂ ਆਸਟ੍ਰੇਲੀਆਈ ਡਾਲਰਾਂ ਵਿੱਚ ਹਨ। ਫਲੀਟ ਦੀਆਂ ਮਿਸਾਲਾਂ ਵਿੱਚ ਦੱਸੇ ਟਰੱਕਾਂ ਦੀ ਕੁੱਲ ਕੀਮਤ ਹੈ।"
 ],
 "Owner-Driver": [
  "मालिक-चालक",
  "ਮਾਲਕ-ਡਰਾਈਵਰ"
 ],
 "One driver. One private workspace.": [
  "एक चालक। एक निजी कार्यक्षेत्र।",
  "ਇੱਕ ਡਰਾਈਵਰ। ਇੱਕ ਨਿੱਜੀ ਵਰਕਸਪੇਸ।"
 ],
 "per month + GST": [
  "प्रति माह + GST",
  "ਪ੍ਰਤੀ ਮਹੀਨਾ + GST"
 ],
 "A$16.49 a month including GST": [
  "GST सहित A$16.49 प्रति माह",
  "GST ਸਮੇਤ A$16.49 ਪ੍ਰਤੀ ਮਹੀਨਾ"
 ],
 "Keep truck costs, fuel records and job margins together. The web plan adds cloud sync across your devices.": [
  "ट्रक खर्च, ईंधन और काम के मुनाफ़े का हिसाब एक जगह रखें। वेब योजना में सभी डिवाइस पर क्लाउड सिंक मिलता है।",
  "ਟਰੱਕ ਦੇ ਖ਼ਰਚੇ, ਬਾਲਣ ਅਤੇ ਕੰਮ ਦੇ ਮੁਨਾਫ਼ੇ ਦਾ ਹਿਸਾਬ ਇੱਕ ਥਾਂ ਰੱਖੋ। ਵੈੱਬ ਪਲਾਨ ਨਾਲ ਸਾਰੇ ਡਿਵਾਈਸਾਂ ’ਤੇ ਕਲਾਊਡ ਸਿੰਕ ਮਿਲਦਾ ਹੈ।"
 ],
 "Subscribe now": [
  "अभी सदस्यता लें",
  "ਹੁਣੇ ਗਾਹਕੀ ਲਓ"
 ],
 "Try the free demo": [
  "मुफ़्त डेमो आज़माएँ",
  "ਮੁਫ਼ਤ ਡੈਮੋ ਅਜ਼ਮਾਓ"
 ],
 "Sign in to the app and select More to check your subscription options.": [
  "ऐप में साइन इन करके सदस्यता विकल्पों के लिए ‘और’ चुनें।",
  "ਐਪ ਵਿੱਚ ਸਾਈਨ ਇਨ ਕਰਕੇ ਗਾਹਕੀ ਦੇ ਵਿਕਲਪਾਂ ਲਈ ‘ਹੋਰ’ ਚੁਣੋ।"
 ],
 "Checking checkout availability…": [
  "भुगतान सुविधा की जाँच हो रही है…",
  "ਭੁਗਤਾਨ ਦੀ ਸਹੂਲਤ ਦੀ ਜਾਂਚ ਹੋ ਰਹੀ ਹੈ…"
 ],
 "Sign in or create an account, then confirm your subscription on Stripe.": [
  "साइन इन करें या खाता बनाएँ, फिर Stripe पर सदस्यता की पुष्टि करें।",
  "ਸਾਈਨ ਇਨ ਕਰੋ ਜਾਂ ਖਾਤਾ ਬਣਾਓ, ਫਿਰ Stripe ’ਤੇ ਗਾਹਕੀ ਦੀ ਪੁਸ਼ਟੀ ਕਰੋ।"
 ],
 "Checkout is temporarily unavailable. You can still try the demo without a card.": [
  "भुगतान अभी उपलब्ध नहीं है। बिना कार्ड डेमो आज़माएँ।",
  "ਭੁਗਤਾਨ ਹਾਲੇ ਉਪਲਬਧ ਨਹੀਂ। ਬਿਨਾਂ ਕਾਰਡ ਡੈਮੋ ਅਜ਼ਮਾਓ।"
 ],
 "We couldn’t check availability. Open the app and select More to check your plan.": [
  "जाँच नहीं हो सकी। ऐप में ‘और’ चुनकर अपनी योजना देखें।",
  "ਜਾਂਚ ਨਹੀਂ ਹੋ ਸਕੀ। ਐਪ ਵਿੱਚ ‘ਹੋਰ’ ਚੁਣ ਕੇ ਆਪਣਾ ਪਲਾਨ ਵੇਖੋ।"
 ],
 "Fleet software": [
  "फ़्लीट सॉफ़्टवेयर",
  "ਫਲੀਟ ਸਾਫਟਵੇਅਰ"
 ],
 "A$14 per truck per month + GST": [
  "प्रति ट्रक प्रति माह A$14 + GST",
  "ਪ੍ਰਤੀ ਟਰੱਕ ਪ੍ਰਤੀ ਮਹੀਨਾ A$14 + GST"
 ],
 "A$15.40 including GST. Pay for the trucks you run.": [
  "GST सहित A$15.40। जितने ट्रक चलाएँ, उतने का भुगतान करें।",
  "GST ਸਮੇਤ A$15.40। ਜਿੰਨੇ ਟਰੱਕ ਚਲਾਓ, ਓਨਿਆਂ ਦਾ ਭੁਗਤਾਨ ਕਰੋ।"
 ],
 "Excl. GST": [
  "GST के बिना",
  "GST ਤੋਂ ਬਿਨਾਂ"
 ],
 "Incl. GST": [
  "GST सहित",
  "GST ਸਮੇਤ"
 ],
 "Custom quote": [
  "अलग से कीमत पूछें",
  "ਵੱਖਰੀ ਕੀਮਤ ਪੁੱਛੋ"
 ],
 "Existing fleet owners can review monthly subscriptions in": [
  "मौजूदा फ़्लीट मालिक अपनी मासिक सदस्यता यहाँ देखें",
  "ਮੌਜੂਦਾ ਫਲੀਟ ਮਾਲਕ ਆਪਣੀ ਮਹੀਨਾਵਾਰ ਗਾਹਕੀ ਇੱਥੇ ਵੇਖਣ"
 ],
 "under View trucks and jobs. Device bundles are quoted separately under a minimum-term agreement.": [
  "में ‘ट्रक और काम देखें’ के तहत। उपकरण पैकेज की कीमत न्यूनतम अवधि के अनुबंध के अनुसार अलग से दी जाती है।",
  "ਵਿੱਚ ‘ਟਰੱਕ ਅਤੇ ਕੰਮ ਵੇਖੋ’ ਹੇਠ। ਉਪਕਰਨ ਪੈਕੇਜ ਦੀ ਕੀਮਤ ਘੱਟੋ-ਘੱਟ ਮਿਆਦ ਦੇ ਇਕਰਾਰ ਮੁਤਾਬਕ ਵੱਖਰੀ ਹੈ।"
 ],
 "A simple starting point": [
  "आसान शुरुआत",
  "ਸੌਖੀ ਸ਼ੁਰੂਆਤ"
 ],
 "From the cab to clarity.": [
  "कैब से ही पूरा हिसाब देखें।",
  "ਕੈਬ ਤੋਂ ਹੀ ਪੂਰਾ ਹਿਸਾਬ ਵੇਖੋ।"
 ],
 "Build a better picture of your operation as you enter your own information.": [
  "अपनी जानकारी दर्ज करके कारोबार को बेहतर समझें।",
  "ਆਪਣੀ ਜਾਣਕਾਰੀ ਦਰਜ ਕਰਕੇ ਕਾਰੋਬਾਰ ਨੂੰ ਬਿਹਤਰ ਸਮਝੋ।"
 ],
 "Add your truck details": [
  "ट्रक का विवरण जोड़ें",
  "ਟਰੱਕ ਦੇ ਵੇਰਵੇ ਜੋੜੋ"
 ],
 "Enter the costs and records that keep your truck earning.": [
  "ट्रक चलाने के खर्च और रिकॉर्ड दर्ज करें।",
  "ਟਰੱਕ ਚਲਾਉਣ ਦੇ ਖ਼ਰਚੇ ਤੇ ਰਿਕਾਰਡ ਦਰਜ ਕਰੋ।"
 ],
 "Record the work": [
  "काम दर्ज करें",
  "ਕੰਮ ਦਰਜ ਕਰੋ"
 ],
 "Save job information and review the costs and revenue involved.": [
  "काम का विवरण सहेजें और खर्च व आमदनी देखें।",
  "ਕੰਮ ਦੇ ਵੇਰਵੇ ਸੰਭਾਲੋ ਅਤੇ ਖ਼ਰਚੇ ਤੇ ਆਮਦਨ ਵੇਖੋ।"
 ],
 "Use your numbers": [
  "अपने आँकड़े इस्तेमाल करें",
  "ਆਪਣੇ ਅੰਕੜੇ ਵਰਤੋ"
 ],
 "Review your figures to help make more informed business decisions.": [
  "आँकड़े देखकर बेहतर व्यावसायिक फ़ैसले लें।",
  "ਅੰਕੜੇ ਵੇਖ ਕੇ ਬਿਹਤਰ ਕਾਰੋਬਾਰੀ ਫ਼ੈਸਲੇ ਲਓ।"
 ],
 "A straight-up note:": [
  "ज़रूरी जानकारी",
  "ਜ਼ਰੂਰੀ ਜਾਣਕਾਰੀ"
 ],
 "TruckingCostr AU is in beta. It does not replace required compliance records. GPS may stop when the app is backgrounded or the device is locked. ATO/BAS reminders are private and user-entered; direct ATO lodgement is not available. Shared public driver feeds are unavailable. Calculations are estimates based on information entered by the user.": [
  "TruckingCostr AU बीटा में है। यह अनिवार्य रिकॉर्ड का विकल्प नहीं है। ऐप पृष्ठभूमि में जाने या डिवाइस लॉक होने पर GPS रुक सकता है। ATO/BAS रिमाइंडर निजी हैं और आप दर्ज करते हैं। सीधे ATO में जमा करने और सार्वजनिक ड्राइवर फ़ीड की सुविधा उपलब्ध नहीं है। गणनाएँ आपके आँकड़ों पर आधारित अनुमान हैं।",
  "TruckingCostr AU ਬੀਟਾ ਵਿੱਚ ਹੈ। ਇਹ ਲਾਜ਼ਮੀ ਰਿਕਾਰਡਾਂ ਦੀ ਥਾਂ ਨਹੀਂ ਲੈਂਦਾ। ਐਪ ਪਿਛੋਕੜ ਵਿੱਚ ਜਾਣ ਜਾਂ ਡਿਵਾਈਸ ਲੌਕ ਹੋਣ ’ਤੇ GPS ਰੁਕ ਸਕਦਾ ਹੈ। ATO/BAS ਰਿਮਾਈਂਡਰ ਨਿੱਜੀ ਹਨ ਤੇ ਤੁਸੀਂ ਦਰਜ ਕਰਦੇ ਹੋ। ਸਿੱਧਾ ATO ਕੋਲ ਜਮ੍ਹਾਂ ਕਰਨ ਅਤੇ ਜਨਤਕ ਡਰਾਈਵਰ ਫੀਡ ਦੀ ਸਹੂਲਤ ਨਹੀਂ ਹੈ। ਹਿਸਾਬ ਤੁਹਾਡੇ ਅੰਕੜਿਆਂ ’ਤੇ ਆਧਾਰਿਤ ਅੰਦਾਜ਼ੇ ਹਨ।"
 ],
 "Your business. Your numbers.": [
  "आपका कारोबार। आपके आँकड़े।",
  "ਤੁਹਾਡਾ ਕਾਰੋਬਾਰ। ਤੁਹਾਡੇ ਅੰਕੜੇ।"
 ],
 "Make every kilometre": [
  "हर किलोमीटर का",
  "ਹਰ ਕਿਲੋਮੀਟਰ ਦਾ"
 ],
 "count.": [
  "हिसाब रखें।",
  "ਹਿਸਾਬ ਰੱਖੋ।"
 ],
 "Get a clearer view of what it costs to keep your truck on the road — and what your next job needs to bring in.": [
  "जानें कि ट्रक चलाने में कितना खर्च आता है और अगले काम से कितनी कमाई चाहिए।",
  "ਜਾਣੋ ਕਿ ਟਰੱਕ ਚਲਾਉਣ ’ਤੇ ਕਿੰਨਾ ਖ਼ਰਚਾ ਆਉਂਦਾ ਹੈ ਤੇ ਅਗਲੇ ਕੰਮ ਤੋਂ ਕਿੰਨੀ ਕਮਾਈ ਚਾਹੀਦੀ ਹੈ।"
 ],
 "Open TruckingCostr AU beta": [
  "TruckingCostr AU बीटा खोलें",
  "TruckingCostr AU ਬੀਟਾ ਖੋਲ੍ਹੋ"
 ],
 "Know Your Costs. Own Your Road.": [
  "अपनी लागत जानें। अपना रास्ता चुनें।",
  "ਆਪਣੇ ਖ਼ਰਚੇ ਜਾਣੋ। ਆਪਣਾ ਰਾਹ ਚੁਣੋ।"
 ],
 "Privacy": [
  "गोपनीयता",
  "ਨਿੱਜਤਾ"
 ],
 "Terms": [
  "शर्तें",
  "ਸ਼ਰਤਾਂ"
 ],
 "Account deletion": [
  "खाता हटाना",
  "ਖਾਤਾ ਮਿਟਾਉਣਾ"
 ],
 "Official domain: truckingcostrau.com.au": [
  "आधिकारिक डोमेन truckingcostrau.com.au",
  "ਅਧਿਕਾਰਤ ਡੋਮੇਨ truckingcostrau.com.au"
 ],
 "Driver account": [
  "चालक खाता",
  "ਡਰਾਈਵਰ ਖਾਤਾ"
 ],
 "Email address": [
  "ईमेल पता",
  "ਈਮੇਲ ਪਤਾ"
 ],
 "Password": [
  "पासवर्ड",
  "ਪਾਸਵਰਡ"
 ],
 "At least 8 characters": [
  "कम से कम 8 अक्षर",
  "ਘੱਟੋ-ਘੱਟ 8 ਅੱਖਰ"
 ],
 "Sign in": [
  "साइन इन करें",
  "ਸਾਈਨ ਇਨ ਕਰੋ"
 ],
 "Sign out": [
  "साइन आउट करें",
  "ਸਾਈਨ ਆਉਟ ਕਰੋ"
 ],
 "Create account": [
  "खाता बनाएँ",
  "ਖਾਤਾ ਬਣਾਓ"
 ],
 "Forgot password?": [
  "पासवर्ड भूल गए?",
  "ਪਾਸਵਰਡ ਭੁੱਲ ਗਏ?"
 ],
 "Resume saved workspace": [
  "सहेजा कार्यक्षेत्र खोलें",
  "ਸੰਭਾਲਿਆ ਵਰਕਸਪੇਸ ਖੋਲ੍ਹੋ"
 ],
 "Start fresh demo workspace": [
  "नया डेमो शुरू करें",
  "ਨਵਾਂ ਡੈਮੋ ਸ਼ੁਰੂ ਕਰੋ"
 ],
 "Website home": [
  "मुखपृष्ठ",
  "ਮੁੱਖ ਪੰਨਾ"
 ],
 "Privacy policy": [
  "गोपनीयता नीति",
  "ਨਿੱਜਤਾ ਨੀਤੀ"
 ],
 "Terms of use": [
  "उपयोग की शर्तें",
  "ਵਰਤੋਂ ਦੀਆਂ ਸ਼ਰਤਾਂ"
 ],
 "Report a problem": [
  "समस्या बताएँ",
  "ਸਮੱਸਿਆ ਦੱਸੋ"
 ],
 "Know what your truck really costs.": [
  "ट्रक की असली लागत जानें।",
  "ਟਰੱਕ ਦੀ ਅਸਲ ਲਾਗਤ ਜਾਣੋ।"
 ],
 "Sign in to your private cloud workspace or create an account. For invited lifetime access, use the exact email address the owner invited.": [
  "निजी क्लाउड में साइन इन करें या खाता बनाएँ। आजीवन पहुँच के लिए वही ईमेल इस्तेमाल करें जिस पर निमंत्रण मिला था।",
  "ਨਿੱਜੀ ਕਲਾਊਡ ਵਿੱਚ ਸਾਈਨ ਇਨ ਕਰੋ ਜਾਂ ਖਾਤਾ ਬਣਾਓ। ਉਮਰ ਭਰ ਦੀ ਪਹੁੰਚ ਲਈ ਉਹੀ ਈਮੇਲ ਵਰਤੋ ਜਿਸ ’ਤੇ ਸੱਦਾ ਮਿਲਿਆ ਸੀ।"
 ],
 "Owner-Driver subscription": [
  "मालिक-चालक सदस्यता",
  "ਮਾਲਕ-ਡਰਾਈਵਰ ਗਾਹਕੀ"
 ],
 "Sign in or create an account to review the A$16.49 monthly plan including GST. You’ll confirm payment on Stripe.": [
  "GST सहित A$16.49 मासिक योजना देखने के लिए साइन इन करें या खाता बनाएँ। Stripe पर भुगतान की पुष्टि करें।",
  "GST ਸਮੇਤ A$16.49 ਮਹੀਨਾਵਾਰ ਪਲਾਨ ਵੇਖਣ ਲਈ ਸਾਈਨ ਇਨ ਕਰੋ ਜਾਂ ਖਾਤਾ ਬਣਾਓ। Stripe ’ਤੇ ਭੁਗਤਾਨ ਦੀ ਪੁਸ਼ਟੀ ਕਰੋ।"
 ],
 "Dash": [
  "सारांश",
  "ਸਾਰ"
 ],
 "Jobs": [
  "काम",
  "ਕੰਮ"
 ],
 "Running Costs": [
  "खर्च",
  "ਖ਼ਰਚੇ"
 ],
 "My Trucks": [
  "मेरे ट्रक",
  "ਮੇਰੇ ਟਰੱਕ"
 ],
 "Jokes": [
  "चुटकुले",
  "ਚੁਟਕਲੇ"
 ],
 "More": [
  "और",
  "ਹੋਰ"
 ],
 "G'day, truckie.": [
  "नमस्ते, साथी!",
  "ਸਤ ਸ੍ਰੀ ਅਕਾਲ, ਸਾਥੀ!"
 ],
 "Fleet economics at a glance.": [
  "फ़्लीट का हिसाब एक नज़र में।",
  "ਫਲੀਟ ਦਾ ਹਿਸਾਬ ਇੱਕ ਨਜ਼ਰ ਵਿੱਚ।"
 ],
 "Recorded costs / km": [
  "दर्ज खर्च / किमी",
  "ਦਰਜ ਖ਼ਰਚਾ / ਕਿਮੀ"
 ],
 "Saved job revenue · all records": [
  "सभी कामों की आमदनी",
  "ਸਾਰੇ ਕੰਮਾਂ ਦੀ ਆਮਦਨ"
 ],
 "Recorded costs and fixed cost estimate": [
  "दर्ज खर्च और स्थिर लागत का अनुमान",
  "ਦਰਜ ਖ਼ਰਚੇ ਅਤੇ ਪੱਕੀ ਲਾਗਤ ਦਾ ਅੰਦਾਜ਼ਾ"
 ],
 "Expenses and maintenance · all records": [
  "सभी खर्च और रखरखाव",
  "ਸਾਰੇ ਖ਼ਰਚੇ ਤੇ ਰੱਖ-ਰਖਾਅ"
 ],
 "Recorded costs used in rate": [
  "दर में शामिल दर्ज खर्च",
  "ਦਰ ਵਿੱਚ ਸ਼ਾਮਲ ਦਰਜ ਖ਼ਰਚੇ"
 ],
 "Estimated annual finance, insurance and rego": [
  "अनुमानित वार्षिक वित्त, बीमा और पंजीकरण",
  "ਸਾਲਾਨਾ ਵਿੱਤ, ਬੀਮੇ ਤੇ ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਦਾ ਅੰਦਾਜ਼ਾ"
 ],
 "Quick actions": [
  "त्वरित विकल्प",
  "ਤੁਰੰਤ ਵਿਕਲਪ"
 ],
 "＋ New Job": [
  "＋ नया काम",
  "＋ ਨਵਾਂ ਕੰਮ"
 ],
 "＋ Expense": [
  "＋ खर्च",
  "＋ ਖ਼ਰਚਾ"
 ],
 "⛽ Fuel": [
  "⛽ ईंधन",
  "⛽ ਬਾਲਣ"
 ],
 "🔧 Servicing": [
  "🔧 सर्विस",
  "🔧 ਸਰਵਿਸ"
 ],
 "🚛 Add Truck": [
  "🚛 ट्रक जोड़ें",
  "🚛 ਟਰੱਕ ਜੋੜੋ"
 ],
 "Servicing watch": [
  "सर्विस की निगरानी",
  "ਸਰਵਿਸ ਦੀ ਨਿਗਰਾਨੀ"
 ],
 "Fleet": [
  "फ़्लीट",
  "ਫਲੀਟ"
 ],
 "Add your first truck to begin.": [
  "शुरू करने के लिए अपना पहला ट्रक जोड़ें।",
  "ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਆਪਣਾ ਪਹਿਲਾ ਟਰੱਕ ਜੋੜੋ।"
 ],
 "Add odometer readings and costs to see a rate.": [
  "दर देखने के लिए मीटर रीडिंग और खर्च जोड़ें।",
  "ਦਰ ਵੇਖਣ ਲਈ ਮੀਟਰ ਰੀਡਿੰਗ ਤੇ ਖ਼ਰਚੇ ਜੋੜੋ।"
 ],
 "Profitability": [
  "मुनाफ़ा",
  "ਮੁਨਾਫ਼ਾ"
 ],
 "＋ Calculate new job": [
  "＋ नए काम का हिसाब",
  "＋ ਨਵੇਂ ਕੰਮ ਦਾ ਹਿਸਾਬ"
 ],
 "Saved jobs": [
  "सहेजे काम",
  "ਸੰਭਾਲੇ ਕੰਮ"
 ],
 "No jobs yet.": [
  "अभी कोई काम नहीं।",
  "ਹਾਲੇ ਕੋਈ ਕੰਮ ਨਹੀਂ।"
 ],
 "Costs": [
  "लागत",
  "ਲਾਗਤ"
 ],
 "Running costs": [
  "चलाने का खर्च",
  "ਚਲਾਉਣ ਦਾ ਖ਼ਰਚਾ"
 ],
 "Record every direct operating cost.": [
  "सभी प्रत्यक्ष खर्च दर्ज करें।",
  "ਸਾਰੇ ਸਿੱਧੇ ਖ਼ਰਚੇ ਦਰਜ ਕਰੋ।"
 ],
 "🔧 Maintenance": [
  "🔧 रखरखाव",
  "🔧 ਰੱਖ-ਰਖਾਅ"
 ],
 "📷 Receipt": [
  "📷 रसीद",
  "📷 ਰਸੀਦ"
 ],
 "Breakdown": [
  "विवरण",
  "ਵੇਰਵਾ"
 ],
 "No expenses yet.": [
  "अभी कोई खर्च नहीं।",
  "ਹਾਲੇ ਕੋਈ ਖ਼ਰਚਾ ਨਹੀਂ।"
 ],
 "Recent expenses": [
  "हाल के खर्च",
  "ਹਾਲੀਆ ਖ਼ਰਚੇ"
 ],
 "Your rigs": [
  "आपके ट्रक",
  "ਤੁਹਾਡੇ ਟਰੱਕ"
 ],
 "Vehicle-specific economics and records.": [
  "हर वाहन की लागत और रिकॉर्ड।",
  "ਹਰੇਕ ਵਾਹਨ ਦੀ ਲਾਗਤ ਅਤੇ ਰਿਕਾਰਡ।"
 ],
 "＋ Add vehicle": [
  "＋ वाहन जोड़ें",
  "＋ ਵਾਹਨ ਜੋੜੋ"
 ],
 "＋ Record tyre installation": [
  "＋ टायर लगाना दर्ज करें",
  "＋ ਟਾਇਰ ਲਾਉਣਾ ਦਰਜ ਕਰੋ"
 ],
 "Vehicles": [
  "वाहन",
  "ਵਾਹਨ"
 ],
 "Measured fuel use": [
  "मापी गई ईंधन खपत",
  "ਮਾਪੀ ਹੋਈ ਬਾਲਣ ਖਪਤ"
 ],
 "Edit": [
  "बदलें",
  "ਸੋਧੋ"
 ],
 "Add fuel": [
  "ईंधन जोड़ें",
  "ਬਾਲਣ ਜੋੜੋ"
 ],
 "Tyre lifecycle": [
  "टायर का जीवनकाल",
  "ਟਾਇਰ ਦੀ ਉਮਰ"
 ],
 "Distance run": [
  "तय दूरी",
  "ਤੈਅ ਦੂਰੀ"
 ],
 "Purchase cost": [
  "खरीद मूल्य",
  "ਖ਼ਰੀਦ ਕੀਮਤ"
 ],
 "Record tyre removal": [
  "टायर हटाना दर्ज करें",
  "ਟਾਇਰ ਲਾਹੁਣਾ ਦਰਜ ਕਰੋ"
 ],
 "No vehicles yet.": [
  "अभी कोई वाहन नहीं।",
  "ਹਾਲੇ ਕੋਈ ਵਾਹਨ ਨਹੀਂ।"
 ],
 "Truck": [
  "ट्रक",
  "ਟਰੱਕ"
 ],
 "Truck / rig name": [
  "ट्रक का नाम",
  "ਟਰੱਕ ਦਾ ਨਾਮ"
 ],
 "Rego": [
  "पंजीकरण नंबर",
  "ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਨੰਬਰ"
 ],
 "Make": [
  "निर्माता",
  "ਨਿਰਮਾਤਾ"
 ],
 "Model": [
  "मॉडल",
  "ਮਾਡਲ"
 ],
 "Year": [
  "वर्ष",
  "ਸਾਲ"
 ],
 "Current odometer (km)": [
  "मौजूदा मीटर रीडिंग (किमी)",
  "ਮੌਜੂਦਾ ਮੀਟਰ ਰੀਡਿੰਗ (ਕਿਮੀ)"
 ],
 "Starting odometer (km)": [
  "शुरुआती मीटर रीडिंग (किमी)",
  "ਸ਼ੁਰੂਆਤੀ ਮੀਟਰ ਰੀਡਿੰਗ (ਕਿਮੀ)"
 ],
 "Fuel use (km/L)": [
  "ईंधन खपत (किमी/लीटर)",
  "ਬਾਲਣ ਖਪਤ (ਕਿਮੀ/ਲੀਟਰ)"
 ],
 "Truck finance / month": [
  "ट्रक की मासिक किस्त",
  "ਟਰੱਕ ਦੀ ਮਹੀਨਾਵਾਰ ਕਿਸ਼ਤ"
 ],
 "Insurance / month": [
  "मासिक बीमा",
  "ਮਹੀਨਾਵਾਰ ਬੀਮਾ"
 ],
 "Rego / year": [
  "वार्षिक पंजीकरण",
  "ਸਾਲਾਨਾ ਰਜਿਸਟ੍ਰੇਸ਼ਨ"
 ],
 "Fuel price / L": [
  "प्रति लीटर कीमत",
  "ਪ੍ਰਤੀ ਲੀਟਰ ਕੀਮਤ"
 ],
 "Vehicle": [
  "वाहन",
  "ਵਾਹਨ"
 ],
 "Job name": [
  "काम का नाम",
  "ਕੰਮ ਦਾ ਨਾਮ"
 ],
 "Revenue": [
  "आमदनी",
  "ਆਮਦਨ"
 ],
 "Distance km": [
  "दूरी (किमी)",
  "ਦੂਰੀ (ਕਿਮੀ)"
 ],
 "Tolls": [
  "टोल",
  "ਟੋਲ"
 ],
 "Driver cost": [
  "चालक का खर्च",
  "ਡਰਾਈਵਰ ਦਾ ਖ਼ਰਚਾ"
 ],
 "Other job costs": [
  "काम के अन्य खर्च",
  "ਕੰਮ ਦੇ ਹੋਰ ਖ਼ਰਚੇ"
 ],
 "Target profit margin (%)": [
  "लक्ष्य मुनाफ़ा (%)",
  "ਮੁਨਾਫ਼ੇ ਦਾ ਟੀਚਾ (%)"
 ],
 "Date": [
  "तारीख",
  "ਤਾਰੀਖ"
 ],
 "Amount": [
  "राशि",
  "ਰਕਮ"
 ],
 "Category": [
  "श्रेणी",
  "ਸ਼੍ਰੇਣੀ"
 ],
 "Fuel": [
  "ईंधन",
  "ਬਾਲਣ"
 ],
 "Tyres": [
  "टायर",
  "ਟਾਇਰ"
 ],
 "Repairs": [
  "मरम्मत",
  "ਮੁਰੰਮਤ"
 ],
 "Parts": [
  "पुर्ज़े",
  "ਪੁਰਜ਼ੇ"
 ],
 "Insurance": [
  "बीमा",
  "ਬੀਮਾ"
 ],
 "Registration": [
  "पंजीकरण",
  "ਰਜਿਸਟ੍ਰੇਸ਼ਨ"
 ],
 "Other": [
  "अन्य",
  "ਹੋਰ"
 ],
 "Odometer": [
  "मीटर रीडिंग",
  "ਮੀਟਰ ਰੀਡਿੰਗ"
 ],
 "Description": [
  "विवरण",
  "ਵੇਰਵਾ"
 ],
 "Litres": [
  "लीटर",
  "ਲੀਟਰ"
 ],
 "Price / L": [
  "कीमत / लीटर",
  "ਕੀਮਤ / ਲੀਟਰ"
 ],
 "Odometer (km)": [
  "मीटर रीडिंग (किमी)",
  "ਮੀਟਰ ਰੀਡਿੰਗ (ਕਿਮੀ)"
 ],
 "Station / note": [
  "पंप / टिप्पणी",
  "ਪੰਪ / ਟਿੱਪਣੀ"
 ],
 "Type": [
  "प्रकार",
  "ਕਿਸਮ"
 ],
 "Service": [
  "सर्विस",
  "ਸਰਵਿਸ"
 ],
 "Repair": [
  "मरम्मत",
  "ਮੁਰੰਮਤ"
 ],
 "Electrical": [
  "बिजली",
  "ਬਿਜਲੀ"
 ],
 "Brakes": [
  "ब्रेक",
  "ਬ੍ਰੇਕ"
 ],
 "Cooling": [
  "कूलिंग",
  "ਕੂਲਿੰਗ"
 ],
 "Next due km": [
  "अगली सर्विस (किमी)",
  "ਅਗਲੀ ਸਰਵਿਸ (ਕਿਮੀ)"
 ],
 "All trucks": [
  "सभी ट्रक",
  "ਸਾਰੇ ਟਰੱਕ"
 ],
 "Receipt image": [
  "रसीद की तस्वीर",
  "ਰਸੀਦ ਦੀ ਤਸਵੀਰ"
 ],
 "Supplier": [
  "आपूर्तिकर्ता",
  "ਸਪਲਾਇਰ"
 ],
 "Total amount": [
  "कुल राशि",
  "ਕੁੱਲ ਰਕਮ"
 ],
 "Maintenance": [
  "रखरखाव",
  "ਰੱਖ-ਰਖਾਅ"
 ],
 "Save vehicle": [
  "वाहन सहेजें",
  "ਵਾਹਨ ਸੰਭਾਲੋ"
 ],
 "Save job": [
  "काम सहेजें",
  "ਕੰਮ ਸੰਭਾਲੋ"
 ],
 "Save expense": [
  "खर्च सहेजें",
  "ਖ਼ਰਚਾ ਸੰਭਾਲੋ"
 ],
 "Save fuel": [
  "ईंधन रिकॉर्ड सहेजें",
  "ਬਾਲਣ ਰਿਕਾਰਡ ਸੰਭਾਲੋ"
 ],
 "Save maintenance": [
  "रखरखाव सहेजें",
  "ਰੱਖ-ਰਖਾਅ ਸੰਭਾਲੋ"
 ],
 "Review & save expense": [
  "खर्च जाँचें और सहेजें",
  "ਖ਼ਰਚਾ ਵੇਖੋ ਤੇ ਸੰਭਾਲੋ"
 ],
 "Add": [
  "जोड़ें",
  "ਜੋੜੋ"
 ],
 "Done": [
  "हो गया",
  "ਮੁਕੰਮਲ"
 ],
 "Save tyre details": [
  "टायर का विवरण सहेजें",
  "ਟਾਇਰ ਦੇ ਵੇਰਵੇ ਸੰਭਾਲੋ"
 ],
 "Axle / tyre position": [
  "एक्सल / टायर की स्थिति",
  "ਐਕਸਲ / ਟਾਇਰ ਦੀ ਥਾਂ"
 ],
 "Fitted date": [
  "लगाने की तारीख",
  "ਲਾਉਣ ਦੀ ਤਾਰੀਖ"
 ],
 "Brand": [
  "ब्रांड",
  "ਬ੍ਰਾਂਡ"
 ],
 "Size / model": [
  "आकार / मॉडल",
  "ਆਕਾਰ / ਮਾਡਲ"
 ],
 "Odometer when fitted (km)": [
  "लगाते समय रीडिंग (किमी)",
  "ਲਾਉਣ ਵੇਲੇ ਰੀਡਿੰਗ (ਕਿਮੀ)"
 ],
 "Truckie community": [
  "चालक समुदाय",
  "ਡਰਾਈਵਰ ਭਾਈਚਾਰਾ"
 ],
 "Joke Stop 😂": [
  "चुटकुले 😂",
  "ਚੁਟਕਲੇ 😂"
 ],
 "Your handle": [
  "आपका उपनाम",
  "ਤੁਹਾਡਾ ਉਪਨਾਮ"
 ],
 "Your joke (max 240 characters)": [
  "आपका चुटकुला (अधिकतम 240 अक्षर)",
  "ਤੁਹਾਡਾ ਚੁਟਕਲਾ (ਵੱਧ ਤੋਂ ਵੱਧ 240 ਅੱਖਰ)"
 ],
 "Post your joke": [
  "चुटकुला पोस्ट करें",
  "ਚੁਟਕਲਾ ਪੋਸਟ ਕਰੋ"
 ],
 "Latest yarns": [
  "ताज़ा किस्से",
  "ਨਵੇਂ ਕਿੱਸੇ"
 ],
 "Remove": [
  "हटाएँ",
  "ਹਟਾਓ"
 ],
 "Account & data": [
  "खाता और डेटा",
  "ਖਾਤਾ ਅਤੇ ਡਾਟਾ"
 ],
 "More Stuff": [
  "अन्य सुविधाएँ",
  "ਹੋਰ ਸਹੂਲਤਾਂ"
 ],
 "Cloud account beta": [
  "क्लाउड खाता बीटा",
  "ਕਲਾਊਡ ਖਾਤਾ ਬੀਟਾ"
 ],
 "PRIVATE CLOUD WORKSPACE": [
  "निजी क्लाउड कार्यक्षेत्र",
  "ਨਿੱਜੀ ਕਲਾਊਡ ਵਰਕਸਪੇਸ"
 ],
 "Delete account & cloud data": [
  "खाता और क्लाउड डेटा हटाएँ",
  "ਖਾਤਾ ਤੇ ਕਲਾਊਡ ਡਾਟਾ ਮਿਟਾਓ"
 ],
 "Fleet HQ · beta": [
  "फ़्लीट केंद्र · बीटा",
  "ਫਲੀਟ ਕੇਂਦਰ · ਬੀਟਾ"
 ],
 "Manage company fleets": [
  "कंपनी के फ़्लीट सँभालें",
  "ਕੰਪਨੀ ਦੇ ਫਲੀਟ ਸੰਭਾਲੋ"
 ],
 "Open Fleet HQ": [
  "फ़्लीट केंद्र खोलें",
  "ਫਲੀਟ ਕੇਂਦਰ ਖੋਲ੍ਹੋ"
 ],
 "ATO & BAS centre": [
  "ATO और BAS केंद्र",
  "ATO ਤੇ BAS ਕੇਂਦਰ"
 ],
 "Tax calendar & due-date reminders": [
  "कर कैलेंडर और अंतिम तारीखों की याद",
  "ਟੈਕਸ ਕੈਲੰਡਰ ਤੇ ਆਖ਼ਰੀ ਤਾਰੀਖਾਂ ਦੀ ਯਾਦ"
 ],
 "Reminder type": [
  "रिमाइंडर का प्रकार",
  "ਰਿਮਾਈਂਡਰ ਦੀ ਕਿਸਮ"
 ],
 "Due date": [
  "अंतिम तारीख",
  "ਆਖ਼ਰੀ ਤਾਰੀਖ"
 ],
 "Reporting period / note": [
  "रिपोर्ट अवधि / टिप्पणी",
  "ਰਿਪੋਰਟ ਮਿਆਦ / ਟਿੱਪਣੀ"
 ],
 "＋ Add tax reminder": [
  "＋ कर रिमाइंडर जोड़ें",
  "＋ ਟੈਕਸ ਰਿਮਾਈਂਡਰ ਜੋੜੋ"
 ],
 "Backups": [
  "बैकअप",
  "ਬੈਕਅੱਪ"
 ],
 "Export backup": [
  "बैकअप निर्यात करें",
  "ਬੈਕਅੱਪ ਨਿਰਯਾਤ ਕਰੋ"
 ],
 "Restore backup": [
  "बैकअप बहाल करें",
  "ਬੈਕਅੱਪ ਬਹਾਲ ਕਰੋ"
 ],
 "Reset data": [
  "डेटा रीसेट करें",
  "ਡਾਟਾ ਰੀਸੈੱਟ ਕਰੋ"
 ],
 "Trip tracker": [
  "यात्रा ट्रैकर",
  "ਸਫ਼ਰ ਟਰੈਕਰ"
 ],
 "Stopped": [
  "रुका हुआ",
  "ਰੁਕਿਆ ਹੋਇਆ"
 ],
 "Current trip": [
  "मौजूदा यात्रा",
  "ਮੌਜੂਦਾ ਸਫ਼ਰ"
 ],
 "Not recording": [
  "रिकॉर्डिंग बंद",
  "ਰਿਕਾਰਡਿੰਗ ਬੰਦ"
 ],
 "Truck for this trip": [
  "इस यात्रा का ट्रक",
  "ਇਸ ਸਫ਼ਰ ਲਈ ਟਰੱਕ"
 ],
 "Start trip": [
  "यात्रा शुरू करें",
  "ਸਫ਼ਰ ਸ਼ੁਰੂ ਕਰੋ"
 ],
 "Resume paused trip": [
  "रुकी यात्रा जारी रखें",
  "ਰੁਕਿਆ ਸਫ਼ਰ ਜਾਰੀ ਰੱਖੋ"
 ],
 "Finish trip": [
  "यात्रा समाप्त करें",
  "ਸਫ਼ਰ ਖ਼ਤਮ ਕਰੋ"
 ],
 "Export trip GPS CSV": [
  "यात्रा GPS CSV निर्यात करें",
  "ਸਫ਼ਰ GPS CSV ਨਿਰਯਾਤ ਕਰੋ"
 ],
 "Plans & pricing": [
  "योजनाएँ और कीमतें",
  "ਪਲਾਨ ਅਤੇ ਕੀਮਤਾਂ"
 ],
 "Check subscription status": [
  "सदस्यता की स्थिति देखें",
  "ਗਾਹਕੀ ਦੀ ਸਥਿਤੀ ਵੇਖੋ"
 ],
 "Subscribe — A$16.49/month incl. GST": [
  "सदस्यता लें — GST सहित A$16.49 प्रति माह",
  "ਗਾਹਕੀ ਲਓ — GST ਸਮੇਤ A$16.49 ਪ੍ਰਤੀ ਮਹੀਨਾ"
 ],
 "Manage subscription": [
  "सदस्यता सँभालें",
  "ਗਾਹਕੀ ਸੰਭਾਲੋ"
 ],
 "Find weighbridges near me": [
  "पास के धर्मकाँटे खोजें",
  "ਨੇੜਲੇ ਧਰਮ ਕੰਡੇ ਲੱਭੋ"
 ],
 "Find a weighbridge by name, road, town or state": [
  "नाम, सड़क, शहर या राज्य से धर्मकाँटा खोजें",
  "ਨਾਮ, ਸੜਕ, ਸ਼ਹਿਰ ਜਾਂ ਰਾਜ ਨਾਲ ਧਰਮ ਕੰਡਾ ਲੱਭੋ"
 ],
 "Directions ↗": [
  "रास्ता ↗",
  "ਰਸਤਾ ↗"
 ],
 "Report status": [
  "स्थिति बताएँ",
  "ਸਥਿਤੀ ਦੱਸੋ"
 ],
 "Submit driver report": [
  "चालक रिपोर्ट जमा करें",
  "ਡਰਾਈਵਰ ਰਿਪੋਰਟ ਜਮ੍ਹਾਂ ਕਰੋ"
 ],
 "Open receipt capture": [
  "रसीद की तस्वीर लें",
  "ਰਸੀਦ ਦੀ ਤਸਵੀਰ ਲਓ"
 ],
 "Back to More": [
  "‘और’ पर लौटें",
  "‘ਹੋਰ’ ’ਤੇ ਵਾਪਸ ਜਾਓ"
 ],
 "Create your fleet": [
  "अपना फ़्लीट बनाएँ",
  "ਆਪਣਾ ਫਲੀਟ ਬਣਾਓ"
 ],
 "Fleet name": [
  "फ़्लीट का नाम",
  "ਫਲੀਟ ਦਾ ਨਾਮ"
 ],
 "＋ Create fleet": [
  "＋ फ़्लीट बनाएँ",
  "＋ ਫਲੀਟ ਬਣਾਓ"
 ],
 "View trucks and jobs": [
  "ट्रक और काम देखें",
  "ਟਰੱਕ ਅਤੇ ਕੰਮ ਵੇਖੋ"
 ],
 "Truck description": [
  "ट्रक का विवरण",
  "ਟਰੱਕ ਦਾ ਵੇਰਵਾ"
 ],
 "＋ Register truck": [
  "＋ ट्रक पंजीकृत करें",
  "＋ ਟਰੱਕ ਰਜਿਸਟਰ ਕਰੋ"
 ],
 "Close": [
  "बंद करें",
  "ਬੰਦ ਕਰੋ"
 ],
 "Check again": [
  "फिर जाँचें",
  "ਦੁਬਾਰਾ ਜਾਂਚੋ"
 ],
 "Check payment": [
  "भुगतान जाँचें",
  "ਭੁਗਤਾਨ ਜਾਂਚੋ"
 ],
 "Continue to Stripe · A$53.90": [
  "Stripe पर जाएँ · A$53.90",
  "Stripe ’ਤੇ ਜਾਓ · A$53.90"
 ],
 "Cancel unpaid order": [
  "बिना भुगतान वाला ऑर्डर रद्द करें",
  "ਬਿਨਾਂ ਭੁਗਤਾਨ ਵਾਲਾ ਆਰਡਰ ਰੱਦ ਕਰੋ"
 ],
 "Checking your custom colour order…": [
  "आपके रंगों का ऑर्डर जाँचा जा रहा है…",
  "ਤੁਹਾਡੇ ਰੰਗਾਂ ਦਾ ਆਰਡਰ ਜਾਂਚਿਆ ਜਾ ਰਿਹਾ ਹੈ…"
 ],
 "Sign in to review your custom colours. A$53.90 once including GST. Confirm payment on Stripe.": [
  "अपने रंग देखने के लिए साइन इन करें। GST सहित एक बार A$53.90। Stripe पर भुगतान की पुष्टि करें।",
  "ਆਪਣੇ ਰੰਗ ਵੇਖਣ ਲਈ ਸਾਈਨ ਇਨ ਕਰੋ। GST ਸਮੇਤ ਇੱਕ ਵਾਰ A$53.90। Stripe ’ਤੇ ਭੁਗਤਾਨ ਦੀ ਪੁਸ਼ਟੀ ਕਰੋ।"
 ],
 "Record tyre installation": [
  "टायर लगाना दर्ज करें",
  "ਟਾਇਰ ਲਾਉਣਾ ਦਰਜ ਕਰੋ"
 ],
 "Report weigh station status": [
  "तौल केंद्र की स्थिति बताएँ",
  "ਤੋਲ ਕੇਂਦਰ ਦੀ ਸਥਿਤੀ ਦੱਸੋ"
 ],
 "Edit vehicle": [
  "वाहन में बदलाव करें",
  "ਵਾਹਨ ਸੋਧੋ"
 ],
 "Add vehicle": [
  "वाहन जोड़ें",
  "ਵਾਹਨ ਜੋੜੋ"
 ],
 "New job profitability": [
  "नए काम का मुनाफ़ा",
  "ਨਵੇਂ ਕੰਮ ਦਾ ਮੁਨਾਫ਼ਾ"
 ],
 "Add expense": [
  "खर्च जोड़ें",
  "ਖ਼ਰਚਾ ਜੋੜੋ"
 ],
 "Record fuel": [
  "ईंधन दर्ज करें",
  "ਬਾਲਣ ਦਰਜ ਕਰੋ"
 ],
 "Add maintenance": [
  "रखरखाव जोड़ें",
  "ਰੱਖ-ਰਖਾਅ ਜੋੜੋ"
 ],
 "Receipt review": [
  "रसीद जाँचें",
  "ਰਸੀਦ ਜਾਂਚੋ"
 ],
 "Loading your account…": [
  "आपका खाता खुल रहा है…",
  "ਤੁਹਾਡਾ ਖਾਤਾ ਖੁੱਲ੍ਹ ਰਿਹਾ ਹੈ…"
 ],
 "● CLOUD SYNCED": [
  "● क्लाउड सिंक पूरा",
  "● ਕਲਾਊਡ ਸਿੰਕ ਪੂਰਾ"
 ],
 "● CLOUD ACCOUNT": [
  "● क्लाउड खाता",
  "● ਕਲਾਊਡ ਖਾਤਾ"
 ],
 "● LOADING CLOUD": [
  "● क्लाउड लोड हो रहा है",
  "● ਕਲਾਊਡ ਲੋਡ ਹੋ ਰਿਹਾ ਹੈ"
 ],
 "Fuel cost / km (measured intervals)": [
  "ईंधन खर्च / किमी (मापे गए अंतराल)",
  "ਬਾਲਣ ਖ਼ਰਚਾ / ਕਿਮੀ (ਮਾਪੇ ਵਕਫ਼ੇ)"
 ],
 "Fuel interval distance": [
  "ईंधन भरने के बीच की दूरी",
  "ਬਾਲਣ ਭਰਨ ਵਿਚਕਾਰਲੀ ਦੂਰੀ"
 ],
 "Fuel trend alert": [
  "ईंधन खपत की चेतावनी",
  "ਬਾਲਣ ਖਪਤ ਦੀ ਚੇਤਾਵਨੀ"
 ],
 "Tyre cost / km": [
  "टायर लागत / किमी",
  "ਟਾਇਰ ਲਾਗਤ / ਕਿਮੀ"
 ],
 "Waiting for Stripe confirmation. Do not pay again.": [
  "Stripe की पुष्टि की प्रतीक्षा है। दोबारा भुगतान न करें।",
  "Stripe ਦੀ ਪੁਸ਼ਟੀ ਦੀ ਉਡੀਕ ਹੈ। ਦੁਬਾਰਾ ਭੁਗਤਾਨ ਨਾ ਕਰੋ।"
 ],
 "Unable to verify payment. If you paid, check again before starting another order.": [
  "भुगतान की पुष्टि नहीं हो सकी। अगर भुगतान किया है तो नए ऑर्डर से पहले फिर जाँचें।",
  "ਭੁਗਤਾਨ ਦੀ ਪੁਸ਼ਟੀ ਨਹੀਂ ਹੋ ਸਕੀ। ਜੇ ਭੁਗਤਾਨ ਕੀਤਾ ਹੈ ਤਾਂ ਨਵੇਂ ਆਰਡਰ ਤੋਂ ਪਹਿਲਾਂ ਦੁਬਾਰਾ ਜਾਂਚੋ।"
 ],
 "No active colour order. Choose your colours on the homepage to start again.": [
  "कोई सक्रिय ऑर्डर नहीं है। फिर शुरू करने के लिए मुखपृष्ठ पर रंग चुनें।",
  "ਕੋਈ ਸਰਗਰਮ ਆਰਡਰ ਨਹੀਂ ਹੈ। ਦੁਬਾਰਾ ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਮੁੱਖ ਪੰਨੇ ’ਤੇ ਰੰਗ ਚੁਣੋ।"
 ]
};
const languages=['en','hi','pa'];
const key='tc-language';
const picker=document.getElementById('tc-language');
if(!picker)return;
try{const saved=localStorage.getItem(key);if(languages.includes(saved))picker.value=saved}catch{}
const app=!!document.getElementById('app');
const originals=new WeakMap();
let locale;
function translate(text){
 if(locale<0)return text;
 if(Object.hasOwn(messages,text))return messages[text][locale];
 const hi=locale===0;
 let m=text.match(/^([A$0-9,.]+) (a month incl\. GST|before GST)$/);
 if(m)return m[1]+' '+(m[2]==='before GST'?(hi?'GST से पहले':'GST ਤੋਂ ਪਹਿਲਾਂ'):(hi?'प्रति माह GST सहित':'ਪ੍ਰਤੀ ਮਹੀਨਾ GST ਸਮੇਤ'));
 m=text.match(/^Background (#[A-F0-9]{6}) \/ Accent (#[A-F0-9]{6})$/);
 if(m)return translate('Background')+' '+m[1]+' / '+translate('Accent')+' '+m[2];
 m=text.match(/^(Unpaid order\. )?One custom scheme for (.+) only\. Background (#[a-f0-9]{6}) and accent (#[a-f0-9]{6})\. A\$53\.90 once including GST\. This does not include a subscription\.$/);
 if(m)return (m[1]?(hi?'भुगतान बाकी है। ':'ਭੁਗਤਾਨ ਬਾਕੀ ਹੈ। '):'')+(hi?'केवल इस खाते के लिए ':'ਸਿਰਫ਼ ਇਸ ਖਾਤੇ ਲਈ ')+m[2]+' · '+translate('Background')+' '+m[3]+' / '+translate('Accent')+' '+m[4]+'. '+translate('A$53.90 once including GST')+(hi?'। सदस्यता शामिल नहीं है।':'। ਗਾਹਕੀ ਸ਼ਾਮਲ ਨਹੀਂ ਹੈ।');
 return text;
}
function render(node){
 const el=node.parentElement;
 if(!el||!node.data.trim()||el.closest('script,style,textarea,pre,code,[translate=no],[contenteditable],#language-bar label,#language-bar select'))return;
 if(app){
  if(el.matches('b,option[value]:not([data-tc-option]),p[style*="pre-wrap"],.item .small.muted')||el.closest('[data-record]'))return;
  if(el.tagName==='OPTION'&&!el.hasAttribute('value')){
    el.value=el.textContent;el.dataset.tcOption='true';
  }
 }
 const remembered=originals.get(node);
 const source=remembered?.shown===node.data?remembered.source:node.data;
 const clean=source.trim();
 const next=translate(clean);
 if(clean===next&&source===node.data)return;
 const shown=source.replace(clean,()=>next);
 originals.set(node,{source,shown});
 if(node.data!==shown)node.data=shown;
}
function scan(root){
 if(root.nodeType===3)return render(root);
 if(root.nodeType!==1)return;
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 while(walker.nextNode())render(walker.currentNode);
 const password=document.getElementById('cloudPassword');
 if(password)password.placeholder=translate('At least 8 characters');
}
function update(){
 locale=languages.indexOf(picker.value)-1;
 document.documentElement.lang=['en-AU','hi','pa-Guru'][locale+1];
 document.getElementById('language-caption').textContent=['Language','भाषा','ਭਾਸ਼ਾ'][locale+1];
 scan(document.body);
}
picker.addEventListener('change',()=>{try{localStorage.setItem(key,picker.value)}catch{}update()});
function syncPreference(){
 try{
  const saved=localStorage.getItem(key);
  if(languages.includes(saved)){
   picker.value=saved;
   if(locale!==languages.indexOf(saved)-1)update();
  }
 }catch{}
}
window.addEventListener('pageshow',()=>setTimeout(syncPreference,0));
window.addEventListener('storage',event=>{if(event.key===key)syncPreference()});
update();
new MutationObserver(records=>{
 if(locale<0)return;
 for(const rec of records){
  if(rec.type==='characterData')render(rec.target);
  else for(const node of rec.addedNodes)scan(node);
 }
}).observe(document.body,{childList:true,subtree:true,characterData:true});
})();