const CATS = [
  { n: 'Seeds', i: 'bi-flower1', cls: 'cat-icon-seeds', bg: '#fef3c7', c: '#d97706', b: '#fde68a' },
  { n: 'Fertilizers', i: 'bi-droplet-half', cls: 'cat-icon-fertilizers', bg: '#dbeafe', c: '#2563eb', b: '#bfdbfe' },
  { n: 'Pesticides', i: 'bi-bug', cls: 'cat-icon-pesticides', bg: '#fee2e2', c: '#dc2626', b: '#fecdd3' },
  { n: 'Farming Tools', i: 'bi-tools', cls: 'cat-icon-farming-tools', bg: '#ede9fe', c: '#7c3aed', b: '#ddd6fe' },
  { n: 'Irrigation', i: 'bi-water', cls: 'cat-icon-irrigation', bg: '#cffafe', c: '#0891b2', b: '#a5f3fc' },
  { n: 'Organic Products', i: 'bi-basket2', cls: 'cat-icon-organic-products', bg: '#dcfce7', c: '#16a34a', b: '#bbf7d0' },
  { n: 'Gardening', i: 'bi-flower3', cls: 'cat-icon-gardening', bg: '#fce7f3', c: '#db2777', b: '#fbcfe8' },
  { n: 'Planting Materials', i: 'bi-tree', cls: 'cat-icon-planting-materials', bg: '#ecfdf5', c: '#059669', b: '#a7f3d0' }
];
const SUB = {
  Seeds: [
    'Vegetable Seeds',
    'Fruit Seeds',
    'Cereal Seeds',
    'Flower Seeds'
  ],
  Fertilizers: [
    'Organic Fertilizers',
    'Chemical Fertilizers',
    'Bio Fertilizers',
    'Micronutrients'
  ],
  Pesticides: [
    'Insecticides',
    'Fungicides',
    'Herbicides',
    'Bio-pesticides'
  ],
  'Farming Tools': [
    'Sprayers',
    'Hand Tools',
    'Harvesting',
    'Safety Gear'
  ],
  Irrigation: [
    'Drip Kits',
    'Sprinklers',
    'Pipes & Fittings',
    'Pumps'
  ],
  'Organic Products': [
    'Compost',
    'Neem Products',
    'Natural Sweeteners',
    'Bio Inputs'
  ],
  Gardening: [
    'Pots & Planters',
    'Garden Tools',
    'Soil & Cocopeat',
    'Flower Care'
  ],
  'Planting Materials': [
    'Saplings',
    'Grafts',
    'Seedling Trays',
    'Grow Bags'
  ]
};
// Product photos: add assets/images/products/<id>.jpg (the emoji tile is the fallback).
let P = [
  [1, 'Premium Tomato Seeds', 'Seeds', '🍅', 149, 199, 4.6, 240, 10, '50 g'],
  [2, 'Organic Vermicompost', 'Organic Products', '🪴', 299, 399, 4.8, 120, 95, '5 kg'],
  [3, 'NPK 19-19-19 Fertilizer', 'Fertilizers', '🧪', 549, 649, 4.5, 86, 200, '5 kg'],
  [4, 'Neem Organic Pesticide', 'Pesticides', '🌿', 249, 299, 4.4, 150, 120, '1 L'],
  [5, 'Agricultural Sprayer 16L', 'Farming Tools', '💦', 1899, 2599, 4.7, 34, 170, '16 L'],
  [6, 'Drip Irrigation Kit', 'Irrigation', '💧', 2499, 3499, 4.6, 22, 205, '1 acre'],
  [7, 'Hybrid Maize Seeds', 'Seeds', '🌽', 399, 449, 4.3, 310, 48, '1 kg'],
  [8, 'Garden Hand Tool Set', 'Gardening', '⛏️', 699, 999, 4.5, 60, 30, '5 pcs'],
  [9, 'Bio Fertilizer Consortia', 'Fertilizers', '🌾', 349, 399, 4.2, 9, 60, '1 kg'],
  [10, 'Grafted Mango Sapling', 'Planting Materials', '🥭', 449, 549, 4.7, 45, 40, '1 plant'],
  [11, 'Organic Jaggery Powder', 'Organic Products', '🍯', 199, 249, 4.6, 200, 38, '1 kg'],
  [12, 'Marigold Flower Seed Mix', 'Gardening', '🌻', 129, 169, 4.4, 5, 50, '25 g']
].map(a => ({ id: a[0], n: a[1], c: a[2], e: a[3], p: a[4], m: a[5], r: a[6], k: a[7], h: a[8], pk: a[9] }));

/* Comprehensive list of all 28 States and 8 Union Territories with Districts */
const STATES_DISTRICTS = {
  "Andhra Pradesh": [
    "Alluri Sitharama Raju", "Anakapalli", "Ananthapuramu (Anantapur)", "Annamayya", "Bapatla", "Chittoor", "Dr. B.R. Ambedkar Konaseema",
    "East Godavari (Rajahmundry)", "Eluru", "Guntur", "Kakinada", "Krishna (Machilipatnam)", "Kurnool", "Nandyal", "NTR (Vijayawada)",
    "Palnadu (Narasaraopet)", "Parvathipuram Manyam", "Prakasam (Ongole)", "Sri Potti Sriramulu Nellore", "Sri Sathya Sai (Puttaparthi)",
    "Srikakulam", "Tirupati", "Visakhapatnam", "Vizianagaram", "West Godavari (Bhimavaram)", "YSR Kadapa"
  ],
  "Arunachal Pradesh": [
    "Anjaw", "Changlang", "Dibang Valley", "East Kameng", "East Siang", "Itanagar Capital Complex", "Kamle", "Kra Daadi", "Kurung Kumey",
    "Lepa Rada", "Lohit", "Longding", "Lower Dibang Valley", "Lower Siang", "Lower Subansiri", "Namsai", "Pakke Kessang", "Papum Pare",
    "Shi Yomi", "Siang", "Tawang", "Tirap", "Upper Siang", "Upper Subansiri", "West Kameng", "West Siang"
  ],
  "Assam": [
    "Bajali", "Baksa", "Barpeta", "Biswanath", "Bongaigaon", "Cachar", "Charaideo", "Chirang", "Darrang", "Dhemaji", "Dhubri", "Dibrugarh",
    "Dima Hasao", "Goalpara", "Golaghat", "Hailakandi", "Hojai", "Jorhat", "Kamrup", "Kamrup Metropolitan (Guwahati)", "Karbi Anglong",
    "Karimganj", "Kokrajhar", "Lakhimpur", "Majuli", "Morigaon", "Nagaon", "Nalbari", "Sivasagar", "Sonitpur", "South Salmara-Mankachar",
    "Tamulpur", "Tinsukia", "Udalguri", "West Karbi Anglong"
  ],
  "Bihar": [
    "Araria", "Arwal", "Aurangabad", "Banka", "Begusarai", "Bhagalpur", "Bhojpur (Arrah)", "Buxar", "Darbhanga", "East Champaran (Motihari)",
    "Gaya", "Gopalganj", "Jamui", "Jehanabad", "Kaimur (Bhabua)", "Katihar", "Khagaria", "Kishanganj", "Lakhisarai", "Madhepura", "Madhubani",
    "Munger", "Muzaffarpur", "Nalanda (Bihar Sharif)", "Nawada", "Patna", "Purnia", "Rohtas (Sasaram)", "Saharsa", "Samastipur",
    "Saran (Chhapra)", "Sheikhpura", "Sheohar", "Sitamarhi", "Siwan", "Supaul", "Vaishali (Hajipur)", "West Champaran (Bettiah)"
  ],
  "Chhattisgarh": [
    "Balod", "Baloda Bazar", "Balrampur", "Bastar (Jagdalpur)", "Bemetara", "Bijapur", "Bilaspur", "Dantewada (South Bastar)", "Dhamtari",
    "Durg", "Gariaband", "Gaurela-Pendra-Marwahi", "Janjgir-Champa", "Jashpur", "Kabirdham (Kawardha)", "Kanker (North Bastar)",
    "Khairagarh-Chhuikhadan-Gandai", "Kondagaon", "Korba", "Koriya", "Mahasamund", "Manendragarh-Chirmiri-Bharatpur",
    "Mohla-Manpur-Ambagarh Chowki", "Mungeli", "Narayanpur", "Raigarh", "Raipur", "Rajnandgaon", "Sakti", "Sarangarh-Bilaigarh",
    "Sukma", "Surajpur", "Surguja (Ambikapur)"
  ],
  "Goa": [
    "North Goa (Panaji)", "South Goa (Margao)"
  ],
  "Gujarat": [
    "Junagadh", "Ahmedabad", "Amreli", "Anand", "Aravalli (Modasa)", "Banaskantha (Palanpur)", "Bharuch", "Bhavnagar", "Botad",
    "Chhota Udepur", "Dahod", "Dang (Ahwa)", "Devbhumi Dwarka", "Gandhinagar", "Gir Somnath (Veraval)", "Jamnagar", "Kheda (Nadiad)",
    "Kutch (Bhuj)", "Mahisagar (Lunawada)", "Mehsana", "Morbi", "Narmada (Rajpipla)", "Navsari", "Panchmahal (Godhra)", "Patan",
    "Porbandar", "Rajkot", "Sabarkantha (Himmatnagar)", "Surat", "Surendranagar", "Tapi (Vyara)", "Vadodara", "Valsad"
  ],
  "Haryana": [
    "Ambala", "Bhiwani", "Charkhi Dadri", "Faridabad", "Fatehabad", "Gurugram (Gurgaon)", "Hisar", "Jhajjar", "Jind", "Kaithal", "Karnal",
    "Kurukshetra", "Mahendragarh (Narnaul)", "Nuh (Mewat)", "Palwal", "Panchkula", "Panipat", "Rewari", "Rohtak", "Sirsa", "Sonipat",
    "Yamunanagar"
  ],
  "Himachal Pradesh": [
    "Bilaspur", "Chamba", "Hamirpur", "Kangra (Dharamshala)", "Kinnaur", "Kullu", "Lahaul and Spiti", "Mandi", "Shimla", "Sirmaur",
    "Solan", "Una"
  ],
  "Jharkhand": [
    "Bokaro", "Chatra", "Deoghar", "Dhanbad", "Dumka", "East Singhbhum (Jamshedpur)", "Garhwa", "Giridih", "Godda", "Gumla", "Hazaribagh",
    "Jamtara", "Khunti", "Koderma", "Latehar", "Lohardaga", "Pakur", "Palamu (Daltonganj)", "Ramgarh", "Ranchi", "Sahibganj",
    "Seraikela Kharsawan", "Simdega", "West Singhbhum (Chaibasa)"
  ],
  "Karnataka": [
    "Bagalkote", "Ballari (Bellary)", "Belagavi (Belgaum)", "Bengaluru Rural", "Bengaluru Urban (Bangalore)", "Bidar", "Chamarajanagar",
    "Chikkaballapur", "Chikkamagaluru", "Chitradurga", "Dakshina Kannada (Mangaluru)", "Davanagere", "Dharwad (Hubballi)", "Gadag",
    "Hassan", "Haveri", "Kalaburagi (Gulbarga)", "Kodagu (Madikeri)", "Kolar", "Koppal", "Mandya", "Mysuru (Mysore)", "Raichur",
    "Ramanagara", "Shivamogga (Shimoga)", "Tumakuru (Tumkur)", "Udupi", "Uttara Kannada (Karwar)", "Vijayanagara", "Vijayapura (Bijapur)",
    "Yadgir"
  ],
  "Kerala": [
    "Alappuzha", "Ernakulam (Kochi)", "Idukki", "Kannur", "Kasaragod", "Kollam", "Kottayam", "Kozhikode (Calicut)", "Malappuram",
    "Palakkad", "Pathanamthitta", "Thiruvananthapuram", "Thrissur", "Wayanad"
  ],
  "Madhya Pradesh": [
    "Agar Malwa", "Alirajpur", "Anuppur", "Ashoknagar", "Balaghat", "Barwani", "Betul", "Bhind", "Bhopal", "Burhanpur", "Chhatarpur",
    "Chhindwara", "Damoh", "Datia", "Dewas", "Dhar", "Dindori", "Guna", "Gwalior", "Harda", "Hoshangabad (Narmadapuram)", "Indore",
    "Jabalpur", "Jhabua", "Katni", "Khandwa", "Khargone", "Maihar", "Mandla", "Mandsaur", "Mauganj", "Morena", "Narsinghpur", "Neemuch",
    "Niwari", "Panna", "Raisen", "Rajgarh", "Ratlam", "Rewa", "Sagar", "Satna", "Sehore", "Seoni", "Shahdol", "Shajapur", "Sheopur",
    "Shivpuri", "Sidhi", "Singrauli", "Tikamgarh", "Ujjain", "Umaria", "Vidisha"
  ],
  "Maharashtra": [
    "Ahmednagar", "Akola", "Amravati", "Beed", "Bhandara", "Buldhana", "Chandrapur", "Chhatrapati Sambhaji Nagar (Aurangabad)", "Dharashiv (Osmanabad)",
    "Dhule", "Gadchiroli", "Gondia", "Hingoli", "Jalgaon", "Jalna", "Kolhapur", "Latur", "Mumbai City", "Mumbai Suburban", "Nagpur",
    "Nanded", "Nandurbar", "Nashik", "Palghar", "Parbhani", "Pune", "Raigad (Alibag)", "Ratnagiri", "Sangli", "Satara", "Sindhudurg",
    "Solapur", "Thane", "Wardha", "Washim", "Yavatmal"
  ],
  "Manipur": [
    "Bishnupur", "Chandel", "Churachandpur", "Imphal East", "Imphal West", "Jiribam", "Kakching", "Kamjong", "Kangpokpi", "Noney",
    "Pherzawl", "Senapati", "Tamenglong", "Tengnoupal", "Thoubal", "Ukhrul"
  ],
  "Meghalaya": [
    "East Garo Hills", "East Jaintia Hills", "East Khasi Hills (Shillong)", "Eastern West Khasi Hills", "North Garo Hills", "Ri-Bhoi",
    "South Garo Hills", "South West Garo Hills", "South West Khasi Hills", "West Garo Hills (Tura)", "West Jaintia Hills", "West Khasi Hills"
  ],
  "Mizoram": [
    "Aizawl", "Champhai", "Hnahthial", "Khawzawl", "Kolasib", "Lawngtlai", "Lunglei", "Mamit", "Saitual", "Serchhip", "Siaha"
  ],
  "Nagaland": [
    "Chumoukedima", "Dimapur", "Kiphire", "Kohima", "Longleng", "Mokokchung", "Mon", "Niuland", "Noklak", "Peren", "Phek", "Shamator",
    "Tseminyu", "Tuensang", "Wokha", "Zunheboto"
  ],
  "Odisha": [
    "Angul", "Balangir", "Balasore", "Bargarh", "Bhadrak", "Boudh", "Cuttack", "Deogarh", "Dhenkanal", "Gajapati", "Ganjam (Berhampur)",
    "Jagatsinghpur", "Jajpur", "Jharsuguda", "Kalahandi", "Kandhamal", "Kendrapara", "Kendujhar (Keonjhar)", "Khordha (Bhubaneswar)",
    "Koraput", "Malkangiri", "Mayurbhanj (Baripada)", "Nabarangpur", "Nayagarh", "Nuapada", "Puri", "Rayagada", "Sambalpur",
    "Subarnapur (Sonepur)", "Sundargarh (Rourkela)"
  ],
  "Punjab": [
    "Amritsar", "Barnala", "Bathinda", "Faridkot", "Fatehgarh Sahib", "Fazilka", "Firozpur", "Gurdaspur", "Hoshiarpur", "Jalandhar",
    "Kapurthala", "Ludhiana", "Malerkotla", "Mansa", "Moga", "Muktsar", "Pathankot", "Patiala", "Rupnagar", "Sahibzada Ajit Singh Nagar (Mohali)",
    "Sangrur", "Shahid Bhagat Singh Nagar (Nawanshahr)", "Tarn Taran"
  ],
  "Rajasthan": [
    "Ajmer", "Alwar", "Anupgarh", "Balotra", "Banswara", "Baran", "Barmer", "Beawar", "Bharatpur", "Bhilwara", "Bikaner", "Bundi",
    "Chittorgarh", "Churu", "Dausa", "Deeg", "Dholpur", "Didwana-Kuchaman", "Dudu", "Dungarpur", "Gangapur City", "Hanumangarh",
    "Jaipur", "Jaipur Rural", "Jaisalmer", "Jalore", "Jhalawar", "Jhunjhunu", "Jodhpur", "Jodhpur Rural", "Karauli", "Kekri",
    "Khairthal-Tijara", "Kota", "Kotputli-Behror", "Nagaur", "Neem Ka Thana", "Pali", "Phalodi", "Pratapgarh", "Rajsamand", "Salumbar",
    "Sanchore", "Sawai Madhopur", "Shahpura", "Sikar", "Sirohi", "Sri Ganganagar", "Tonk", "Udaipur"
  ],
  "Sikkim": [
    "Gangtok", "Geyzing", "Mangan", "Namchi", "Pakyong", "Soreng"
  ],
  "Tamil Nadu": [
    "Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore", "Dharmapuri", "Dindigul", "Erode", "Kallakurichi", "Kancheepuram",
    "Kanyakumari (Nagercoil)", "Karur", "Krishnagiri", "Madurai", "Mayiladuthurai", "Nagapattinam", "Namakkal", "Nilgiris (Ooty)",
    "Perambalur", "Pudukkottai", "Ramanathapuram", "Ranipet", "Salem", "Sivaganga", "Tenkasi", "Thanjavur", "Theni", "Thoothukudi",
    "Tiruchirappalli", "Tirunelveli", "Tirupathur", "Tiruppur", "Tiruvallur", "Tiruvannamalai", "Tiruvarur", "Vellore", "Viluppuram",
    "Virudhunagar"
  ],
  "Telangana": [
    "Adilabad", "Bhadradri Kothagudem", "Hanamkonda", "Hyderabad", "Jagtial", "Jangaon", "Jayashankar Bhupalpally", "Jogulamba Gadwal",
    "Kamareddy", "Karimnagar", "Khammam", "Kumuram Bheem Asifabad", "Mahabubabad", "Mahbubnagar", "Mancherial", "Medak",
    "Medchal-Malkajgiri", "Mulugu", "Nagarkurnool", "Nalgonda", "Narayanpet", "Nirmal", "Nizamabad", "Peddapalli", "Rajanna Sircilla",
    "Ranga Reddy", "Sangareddy", "Siddipet", "Suryapet", "Vikarabad", "Wanaparthy", "Warangal", "Yadadri Bhuvanagiri"
  ],
  "Tripura": [
    "Dhalai", "Gomati (Udaipur)", "Khowai", "North Tripura (Dharmanagar)", "Sepahijala", "South Tripura (Belonia)", "Unakoti (Kailashahar)",
    "West Tripura (Agartala)"
  ],
  "Uttar Pradesh": [
    "Agra", "Aligarh", "Ambedkar Nagar", "Amethi", "Amroha", "Auraiya", "Ayodhya (Faizabad)", "Azamgarh", "Baghpat", "Bahraich", "Ballia",
    "Balrampur", "Banda", "Barabanki", "Bareilly", "Basti", "Bhadohi", "Bijnor", "Budaun", "Bulandshahr", "Chandauli", "Chitrakoot",
    "Deoria", "Etah", "Etawah", "Farrukhabad", "Fatehpur", "Firozabad", "Gautam Buddha Nagar (Noida)", "Ghaziabad", "Ghazipur", "Gonda",
    "Gorakhpur", "Hamirpur", "Hapur", "Hardoi", "Hathras", "Jalaun (Orai)", "Jaunpur", "Jhansi", "Kannauj", "Kanpur Dehat", "Kanpur Nagar",
    "Kasganj", "Kaushambi", "Kheri (Lakhimpur)", "Kushinagar", "Lalitpur", "Lucknow", "Maharajganj", "Mahoba", "Mainpuri", "Mathura", "Mau",
    "Meerut", "Mirzapur", "Moradabad", "Muzaffarnagar", "Pilibhit", "Pratapgarh", "Prayagraj (Allahabad)", "Raebareli", "Rampur",
    "Saharanpur", "Sambhal", "Sant Kabir Nagar", "Shahjahanpur", "Shamli", "Shravasti", "Siddharthnagar", "Sitapur", "Sonbhadra",
    "Sultanpur", "Unnao", "Varanasi"
  ],
  "Uttarakhand": [
    "Almora", "Bageshwar", "Chamoli", "Champawat", "Dehradun", "Haridwar", "Nainital", "Pauri Garhwal", "Pithoragarh", "Rudraprayag",
    "Tehri Garhwal", "Udham Singh Nagar (Rudrapur)", "Uttarkashi"
  ],
  "West Bengal": [
    "Alipurduar", "Bankura", "Birbhum", "Cooch Behar", "Dakshin Dinajpur", "Darjeeling", "Hooghly", "Howrah", "Jalpaiguri", "Jhargram",
    "Kalimpong", "Kolkata", "Malda", "Murshidabad", "Nadia", "North 24 Parganas", "Paschim Bardhaman (Asansol)", "Paschim Medinipur",
    "Purba Bardhaman", "Purba Medinipur", "Purulia", "South 24 Parganas", "Uttar Dinajpur"
  ],
  "Andaman and Nicobar Islands": [
    "Nicobar", "North and Middle Andaman", "South Andaman (Port Blair)"
  ],
  "Chandigarh": [
    "Chandigarh"
  ],
  "Dadra and Nagar Haveli and Daman and Diu": [
    "Dadra and Nagar Haveli (Silvassa)", "Daman", "Diu"
  ],
  "Delhi (NCT)": [
    "Central Delhi", "East Delhi", "New Delhi", "North Delhi", "North East Delhi", "North West Delhi", "Shahdara", "South Delhi",
    "South East Delhi", "South West Delhi", "West Delhi"
  ],
  "Jammu and Kashmir": [
    "Anantnag", "Bandipora", "Baramulla", "Budgam", "Doda", "Ganderbal", "Jammu", "Kathua", "Kishtwar", "Kulgam", "Kupwara", "Poonch",
    "Pulwama", "Rajouri", "Ramban", "Reasi", "Samba", "Shopian", "Srinagar", "Udhampur"
  ],
  "Ladakh": [
    "Kargil", "Leh"
  ],
  "Lakshadweep": [
    "Lakshadweep (Kavaratti)"
  ],
  "Puducherry": [
    "Karaikal", "Mahe", "Puducherry", "Yanam"
  ]
};

const STATE_PIN_PREFIX = {
  "Andhra Pradesh": "51", "Arunachal Pradesh": "79", "Assam": "78", "Bihar": "80",
  "Chhattisgarh": "49", "Goa": "40", "Gujarat": "38", "Haryana": "12",
  "Himachal Pradesh": "17", "Jharkhand": "81", "Karnataka": "56", "Kerala": "68",
  "Madhya Pradesh": "46", "Maharashtra": "41", "Manipur": "79", "Meghalaya": "79",
  "Mizoram": "79", "Nagaland": "79", "Odisha": "75", "Punjab": "14",
  "Rajasthan": "30", "Sikkim": "73", "Tamil Nadu": "60", "Telangana": "50",
  "Tripura": "79", "Uttar Pradesh": "22", "Uttarakhand": "24", "West Bengal": "70",
  "Andaman and Nicobar Islands": "74", "Chandigarh": "16",
  "Dadra and Nagar Haveli and Daman and Diu": "39", "Delhi (NCT)": "11",
  "Jammu and Kashmir": "19", "Ladakh": "19", "Lakshadweep": "68", "Puducherry": "60"
};

const DISTRICT_PIN_OVERRIDES = {
  "Ahmedabad": "380001", "Amreli": "365601", "Anand": "388001", "Banaskantha (Palanpur)": "385001",
  "Bharuch": "392001", "Bhavnagar": "364001", "Dahod": "389151", "Gandhinagar": "382010",
  "Gir Somnath (Veraval)": "362265", "Jamnagar": "361001", "Junagadh": "362001", "Kutch (Bhuj)": "370001",
  "Kheda (Nadiad)": "387001", "Mehsana": "384001", "Morbi": "363641", "Navsari": "396445",
  "Panchmahal (Godhra)": "389001", "Patan": "384265", "Porbandar": "360575", "Rajkot": "360001",
  "Sabarkantha (Himmatnagar)": "383001", "Surat": "395003", "Surendranagar": "363001",
  "Vadodara": "390001", "Valsad": "396001", "Mumbai City": "400001", "Mumbai Suburban": "400051",
  "Pune": "411001", "Nagpur": "440001", "Nashik": "422001", "Thane": "400601",
  "Jaipur": "302001", "Jodhpur": "342001", "Udaipur": "313001", "Kota": "324001",
  "New Delhi": "110001", "Central Delhi": "110002", "South Delhi": "110017",
  "Bengaluru Urban": "560001", "Mysuru": "570001", "Chennai": "600001", "Coimbatore": "641001",
  "Hyderabad": "500001", "Kolkata": "700001", "Lucknow": "226001", "Kanpur Nagar": "208001",
  "Varanasi": "221001", "Patna": "800001", "Bhopal": "462001", "Indore": "452001",
  "Chandigarh": "160001", "Srinagar": "190001", "Jammu": "180001", "Thiruvananthapuram": "695001",
  "Ernakulam": "682011", "Bhubaneswar": "751001", "Khordha": "752055", "Ranchi": "834001",
  "Raipur": "492001", "Dehradun": "248001", "Shimla": "171001", "Amritsar": "143001",
  "Ludhiana": "141001", "Gurugram": "122001", "Faridabad": "121001", "Visakhapatnam": "530001"
};

function getDistrictPincode(state, district) {
  if (!state || !district) return "";
  if (DISTRICT_PIN_OVERRIDES[district]) return DISTRICT_PIN_OVERRIDES[district];
  const prefix = STATE_PIN_PREFIX[state] || "38";
  const list = STATES_DISTRICTS[state] || [];
  const idx = Math.max(0, list.indexOf(district));
  const mid = String((idx % 9) + 1);
  return `${prefix}${mid}001`;
}
