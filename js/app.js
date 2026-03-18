// js/app.js
// ==================== GHARDEKHO APP ====================

// Google Sheets URL - REPLACE WITH YOUR OWN
const SHEETS_URL = 'https://script.google.com/macros/s/AKfycbyIsw6C57O8Sdil-iZXpiuWnFo3UtvgqeSN37wlyok5JbjGQZOC_Eslj2mqlPdTkbf6LA/exec';

// State
let userLoc = { lat: 19.076, lng: 72.8777 };
let currentFilter = 'all';
let favorites = JSON.parse(localStorage.getItem('ghardekho_favs') || '[]');
let homeMap, fullMap, detailMap, nearMap;
let photos = [];
let formStep = 1;
let deferredPrompt;

// ==================== PROPERTIES DATA ====================
const properties = [
  {
    id:1,title:'Spacious 2 BHK in Andheri West',type:'flat',listing:'sell',price:9500000,
    bhk:'2 BHK',area:850,beds:2,baths:2,floor:'5th',floors:14,furn:'Semi-Furnished',
    city:'Mumbai',locality:'Andheri West',
    address:'Shree Sai Apt, JP Road, Andheri West, Mumbai-400058',
    lat:19.1364,lng:72.8296,
    imgs:['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600','https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600','https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600'],
    amenities:['Parking','Lift','Security','Power Backup','Garden'],
    owner:'Rajesh Sharma',phone:'+919876543210',posted:'2024-01-15',verified:true,
    desc:'Beautiful 2BHK with modern interiors. East-facing, near metro station.',
    nearby:{
      transit:[{n:'Andheri Metro',d:'0.3 km',t:'1 min',lat:19.137,lng:72.8305},{n:'Andheri Railway',d:'0.6 km',t:'3 min',lat:19.119,lng:72.8467}],
      schools:[{n:'Ryan International',d:'0.5 km',t:'2 min',lat:19.138,lng:72.831},{n:'DAV School',d:'0.8 km',t:'3 min',lat:19.135,lng:72.828}],
      hospitals:[{n:'Kokilaben Hospital',d:'1.2 km',t:'5 min',lat:19.131,lng:72.826}],
      shopping:[{n:'Infiniti Mall',d:'1.5 km',t:'6 min',lat:19.134,lng:72.825},{n:'D-Mart',d:'0.7 km',t:'3 min',lat:19.138,lng:72.833}],
      food:[{n:'Barbeque Nation',d:'0.4 km',t:'2 min',lat:19.1375,lng:72.829}],
      banks:[{n:'SBI Andheri',d:'0.3 km',t:'1 min',lat:19.1368,lng:72.8302},{n:'HDFC ATM',d:'0.2 km',t:'1 min',lat:19.136,lng:72.829}]
    }
  },
  {id:2,title:'Premium 3 BHK Villa Whitefield',type:'house',listing:'sell',price:25000000,bhk:'3 BHK',area:2200,beds:3,baths:3,floor:'G+1',floors:2,furn:'Fully Furnished',city:'Bangalore',locality:'Whitefield',address:'Prestige Lakeside, Whitefield, Bangalore-560066',lat:12.9698,lng:77.75,imgs:['https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=600','https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600'],amenities:['Parking','Pool','Gym','Security','Garden','Clubhouse'],owner:'Priya Nair',phone:'+919876511111',posted:'2024-01-10',verified:true,desc:'Luxury villa with Italian marble and private garden.',nearby:{transit:[{n:'Whitefield Bus',d:'1.2 km',t:'5 min',lat:12.969,lng:77.753}],schools:[{n:'Whitefield Global',d:'0.8 km',t:'3 min',lat:12.971,lng:77.752}],hospitals:[{n:'Columbia Asia',d:'1.0 km',t:'4 min',lat:12.972,lng:77.751}],shopping:[{n:'Phoenix Mall',d:'2.0 km',t:'8 min',lat:12.968,lng:77.756}],food:[{n:'Windmills',d:'1.5 km',t:'5 min',lat:12.9715,lng:77.7525}],banks:[{n:'ICICI Bank',d:'0.5 km',t:'2 min',lat:12.97,lng:77.7505}]}},
  {id:3,title:'1 BHK Rent Koregaon Park',type:'flat',listing:'rent',price:22000,bhk:'1 BHK',area:600,beds:1,baths:1,floor:'3rd',floors:7,furn:'Fully Furnished',city:'Pune',locality:'Koregaon Park',address:'Nyati Estate, Lane 6, Koregaon Park, Pune-411001',lat:18.5362,lng:73.8935,imgs:['https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=600'],amenities:['Parking','Lift','Security','WiFi','Gym'],owner:'Amit Kulkarni',phone:'+918765432109',posted:'2024-01-18',verified:true,desc:'Stylish 1BHK near cafes. Ideal for professionals.',nearby:{transit:[{n:'Pune Junction',d:'3.0 km',t:'10 min',lat:18.5285,lng:73.8742}],schools:[{n:"Bishop's School",d:'1.0 km',t:'4 min',lat:18.537,lng:73.895}],hospitals:[{n:'Ruby Hall',d:'0.8 km',t:'3 min',lat:18.535,lng:73.892}],shopping:[{n:'KP Plaza',d:'0.3 km',t:'1 min',lat:18.5365,lng:73.894}],food:[{n:'German Bakery',d:'0.2 km',t:'1 min',lat:18.5358,lng:73.893}],banks:[{n:'Axis Bank',d:'0.5 km',t:'2 min',lat:18.5355,lng:73.8925}]}},
  {id:4,title:'Luxury 4 BHK Penthouse GK Delhi',type:'flat',listing:'sell',price:85000000,bhk:'4 BHK',area:3500,beds:4,baths:4,floor:'15th',floors:15,furn:'Fully Furnished',city:'Delhi',locality:'Greater Kailash',address:'DLF Emporio View, GK II, New Delhi-110048',lat:28.5355,lng:77.241,imgs:['https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=600'],amenities:['Parking','Pool','Gym','Lift','Security','Garden','Clubhouse'],owner:'Vikram Malhotra',phone:'+919999988888',posted:'2024-01-12',verified:true,desc:'Ultra-luxury penthouse with panoramic views.',nearby:{transit:[{n:'GK Metro',d:'0.5 km',t:'2 min',lat:28.5345,lng:77.242}],schools:[{n:'Sanskriti School',d:'1.5 km',t:'5 min',lat:28.537,lng:77.243}],hospitals:[{n:'AIIMS',d:'4.0 km',t:'15 min',lat:28.5672,lng:77.21}],shopping:[{n:'Select Citywalk',d:'2.0 km',t:'7 min',lat:28.5289,lng:77.219},{n:'M Block Market',d:'0.3 km',t:'1 min',lat:28.536,lng:77.2415}],food:[{n:'SodaBottle',d:'0.5 km',t:'2 min',lat:28.535,lng:77.24}],banks:[{n:'SBI GK',d:'0.4 km',t:'2 min',lat:28.5358,lng:77.2408}]}},
  {id:5,title:'2 BHK Rent T Nagar Chennai',type:'flat',listing:'rent',price:18000,bhk:'2 BHK',area:900,beds:2,baths:2,floor:'4th',floors:8,furn:'Semi-Furnished',city:'Chennai',locality:'T Nagar',address:'Gemini Parsn, T Nagar, Chennai-600017',lat:13.0418,lng:80.2341,imgs:['https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600'],amenities:['Parking','Lift','Security','Water Supply'],owner:'Lakshmi Iyer',phone:'+918888877777',posted:'2024-01-20',verified:false,desc:'Well-maintained 2BHK near shopping areas.',nearby:{transit:[{n:'T Nagar Bus Stand',d:'0.3 km',t:'1 min',lat:13.0422,lng:80.2345},{n:'Mambalam Railway',d:'0.5 km',t:'2 min',lat:13.041,lng:80.233}],schools:[{n:'PSBB School',d:'0.8 km',t:'3 min',lat:13.043,lng:80.235}],hospitals:[{n:'Apollo Hospital',d:'2.0 km',t:'8 min',lat:13.04,lng:80.238}],shopping:[{n:'Saravana Stores',d:'0.2 km',t:'1 min',lat:13.0415,lng:80.2338}],food:[{n:'Saravana Bhavan',d:'0.3 km',t:'1 min',lat:13.042,lng:80.2343}],banks:[{n:'Indian Bank',d:'0.2 km',t:'1 min',lat:13.0416,lng:80.234}]}},
  {id:6,title:'3 BHK Banjara Hills Hyderabad',type:'flat',listing:'sell',price:15000000,bhk:'3 BHK',area:1800,beds:3,baths:3,floor:'8th',floors:12,furn:'Semi-Furnished',city:'Hyderabad',locality:'Banjara Hills',address:'My Home Vihanga, Road 12, Banjara Hills',lat:17.4156,lng:78.4347,imgs:['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600'],amenities:['Parking','Pool','Gym','Lift','Security','Garden','Clubhouse'],owner:'Srinivas Reddy',phone:'+917777766666',posted:'2024-01-08',verified:true,desc:'Premium 3BHK with city views.',nearby:{transit:[{n:'Ameerpet Metro',d:'1.5 km',t:'6 min',lat:17.437,lng:78.4482}],schools:[{n:'Chirec School',d:'1.0 km',t:'4 min',lat:17.417,lng:78.436}],hospitals:[{n:'Care Hospital',d:'0.8 km',t:'3 min',lat:17.414,lng:78.433}],shopping:[{n:'GVK One Mall',d:'0.5 km',t:'2 min',lat:17.415,lng:78.434}],food:[{n:"Ohri's",d:'0.3 km',t:'1 min',lat:17.416,lng:78.435}],banks:[{n:'HDFC Bank',d:'0.4 km',t:'2 min',lat:17.4155,lng:78.4345}]}},
  {id:7,title:'1 RK Studio Salt Lake Kolkata',type:'flat',listing:'rent',price:8000,bhk:'1 RK',area:350,beds:1,baths:1,floor:'2nd',floors:5,furn:'Fully Furnished',city:'Kolkata',locality:'Salt Lake',address:'Block FE, Sector III, Salt Lake, Kolkata-700106',lat:22.581,lng:88.415,imgs:['https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=600'],amenities:['Security','Water Supply','WiFi'],owner:'Subhash Banerjee',phone:'+916666655555',posted:'2024-01-22',verified:false,desc:'Compact studio for students and IT professionals.',nearby:{transit:[{n:'Salt Lake Metro',d:'0.8 km',t:'3 min',lat:22.5815,lng:88.4145}],schools:[{n:'DPS Salt Lake',d:'0.6 km',t:'2 min',lat:22.582,lng:88.416}],hospitals:[{n:'AMRI Hospital',d:'1.5 km',t:'5 min',lat:22.579,lng:88.413}],shopping:[{n:'City Centre',d:'1.0 km',t:'4 min',lat:22.58,lng:88.417}],food:[],banks:[{n:'SBI Salt Lake',d:'0.3 km',t:'1 min',lat:22.5812,lng:88.4155}]}},
  {id:8,title:'Office Space SG Highway Ahmedabad',type:'office',listing:'rent',price:45000,bhk:'Office',area:1200,beds:0,baths:2,floor:'6th',floors:10,furn:'Fully Furnished',city:'Ahmedabad',locality:'SG Highway',address:'Shivalik Business, SG Highway, Ahmedabad',lat:23.0225,lng:72.5714,imgs:['https://images.unsplash.com/photo-1497366216548-37526070297c?w=600'],amenities:['Parking','Lift','Security','Power Backup','WiFi'],owner:'Mehul Patel',phone:'+915555544444',posted:'2024-01-14',verified:true,desc:'Premium plug-and-play office.',nearby:{transit:[{n:'DD Metro',d:'0.5 km',t:'2 min',lat:23.023,lng:72.572}],schools:[],hospitals:[{n:'Sterling Hospital',d:'1.2 km',t:'5 min',lat:23.024,lng:72.573}],shopping:[{n:'Iscon Mall',d:'0.8 km',t:'3 min',lat:23.021,lng:72.57}],food:[{n:'Honest',d:'0.3 km',t:'1 min',lat:23.0228,lng:72.5718}],banks:[{n:'Kotak Bank',d:'0.2 km',t:'1 min',lat:23.0223,lng:72.5712}]}},
  {id:9,title:'Plot Jagatpura Jaipur',type:'plot',listing:'sell',price:3200000,bhk:'Plot',area:1500,beds:0,baths:0,floor:'N/A',floors:0,furn:'N/A',city:'Jaipur',locality:'Jagatpura',address:'JDA Approved, Jagatpura, Jaipur-302017',lat:26.835,lng:75.848,imgs:['https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600'],amenities:['Water Supply'],owner:'Ramesh Agarwal',phone:'+914444433333',posted:'2024-01-05',verified:true,desc:'JDA approved plot. 30ft road facing.',nearby:{transit:[{n:'Durgapura Stn',d:'2.5 km',t:'8 min',lat:26.84,lng:75.852}],schools:[{n:'JECRC School',d:'2.0 km',t:'7 min',lat:26.837,lng:75.85}],hospitals:[{n:'RUHS Hospital',d:'3.0 km',t:'10 min',lat:26.833,lng:75.845}],shopping:[{n:'WTP Mall',d:'3.5 km',t:'12 min',lat:26.838,lng:75.846}],food:[],banks:[{n:'PNB',d:'1.0 km',t:'4 min',lat:26.8355,lng:75.8485}]}},
  {id:10,title:'2 BHK Borivali West Mumbai',type:'flat',listing:'sell',price:7500000,bhk:'2 BHK',area:750,beds:2,baths:1,floor:'7th',floors:12,furn:'Unfurnished',city:'Mumbai',locality:'Borivali West',address:'Evershine Nagar, Borivali West, Mumbai-400092',lat:19.2307,lng:72.8567,imgs:['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600','https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600'],amenities:['Parking','Lift','Security','Power Backup','Play Area'],owner:'Suresh Patil',phone:'+913333322222',posted:'2024-01-25',verified:true,desc:'Near Borivali station. National Park nearby.',nearby:{transit:[{n:'Borivali Station',d:'0.4 km',t:'2 min',lat:19.2283,lng:72.8562},{n:'Bus Depot',d:'0.5 km',t:'2 min',lat:19.229,lng:72.857}],schools:[{n:'St. Francis',d:'0.5 km',t:'2 min',lat:19.2315,lng:72.8575}],hospitals:[{n:'Bhagwati Hospital',d:'0.8 km',t:'3 min',lat:19.232,lng:72.858},{n:'Shatabdi Hospital',d:'1.5 km',t:'6 min',lat:19.228,lng:72.854}],shopping:[{n:'Citi Mall',d:'0.6 km',t:'3 min',lat:19.23,lng:72.8575},{n:'D-Mart',d:'0.3 km',t:'1 min',lat:19.231,lng:72.856}],food:[{n:'Rajdhani',d:'0.4 km',t:'2 min',lat:19.2305,lng:72.857},{n:"McDonald's",d:'0.5 km',t:'2 min',lat:19.2312,lng:72.8565}],banks:[{n:'SBI Borivali',d:'0.3 km',t:'1 min',lat:19.2308,lng:72.8565},{n:'HDFC ATM',d:'0.1 km',t:'1 min',lat:19.2306,lng:72.8568},{n:'ICICI Bank',d:'0.4 km',t:'2 min',lat:19.231,lng:72.8572}]}},
  {id:11,title:'PG Sector 62 Noida',type:'pg',listing:'pg',price:6500,bhk:'Single',area:150,beds:1,baths:1,floor:'1st',floors:3,furn:'Fully Furnished',city:'Noida',locality:'Sector 62',address:'B-Block, Sector 62, Noida-201309',lat:28.627,lng:77.365,imgs:['https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=600'],amenities:['WiFi','Security','Water Supply','Power Backup'],owner:'Neha Gupta',phone:'+912222211111',posted:'2024-01-28',verified:false,desc:'Clean PG near IT companies. Meals included.',nearby:{transit:[{n:'Sector 62 Metro',d:'0.3 km',t:'1 min',lat:28.6275,lng:77.3655}],schools:[],hospitals:[{n:'Yatharth Hospital',d:'1.5 km',t:'5 min',lat:28.628,lng:77.366}],shopping:[{n:'DLF Mall of India',d:'3.0 km',t:'10 min',lat:28.5672,lng:77.3214}],food:[{n:"Haldiram's",d:'0.8 km',t:'3 min',lat:28.6265,lng:77.3645}],banks:[{n:'Canara Bank',d:'0.5 km',t:'2 min',lat:28.6272,lng:77.3652}]}},
  {id:12,title:'3 BHK Hinjewadi Pune',type:'flat',listing:'sell',price:8500000,bhk:'3 BHK',area:1350,beds:3,baths:2,floor:'10th',floors:18,furn:'Semi-Furnished',city:'Pune',locality:'Hinjewadi',address:'Blue Ridge, Hinjewadi Phase 1, Pune',lat:18.5912,lng:73.738,imgs:['https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=600'],amenities:['Parking','Pool','Gym','Lift','Security','Garden','Clubhouse','Play Area'],owner:'Sachin Joshi',phone:'+911111100000',posted:'2024-01-16',verified:true,desc:'Spacious 3BHK near IT parks.',nearby:{transit:[{n:'Hinjewadi Bus',d:'0.5 km',t:'2 min',lat:18.5918,lng:73.7385}],schools:[{n:'Vibgyor',d:'1.2 km',t:'4 min',lat:18.5925,lng:73.7395}],hospitals:[{n:'Sahyadri',d:'2.0 km',t:'7 min',lat:18.589,lng:73.736}],shopping:[{n:'Xion Mall',d:'1.5 km',t:'5 min',lat:18.59,lng:73.737}],food:[{n:'Corinthians',d:'1.0 km',t:'4 min',lat:18.592,lng:73.739}],banks:[{n:'Axis Bank',d:'0.4 km',t:'2 min',lat:18.5914,lng:73.7382}]}}
];

const cities = [
  {name:'Mumbai',emoji:'🏙️',lat:19.076,lng:72.8777},{name:'Delhi',emoji:'🕌',lat:28.6139,lng:77.209},
  {name:'Bangalore',emoji:'💻',lat:12.9716,lng:77.5946},{name:'Pune',emoji:'🏔️',lat:18.5204,lng:73.8567},
  {name:'Chennai',emoji:'🏛️',lat:13.0827,lng:80.2707},{name:'Hyderabad',emoji:'🕌',lat:17.385,lng:78.4867},
  {name:'Kolkata',emoji:'🌉',lat:22.5726,lng:88.3639},{name:'Ahmedabad',emoji:'🏗️',lat:23.0225,lng:72.5714},
  {name:'Jaipur',emoji:'🏰',lat:26.9124,lng:75.7873}
];

const nearCats = [
  {key:'transit',label:'Transit',icon:'fa-train',cls:'transit'},
  {key:'schools',label:'Schools',icon:'fa-graduation-cap',cls:'schools'},
  {key:'hospitals',label:'Hospitals',icon:'fa-hospital',cls:'hospitals'},
  {key:'shopping',label:'Shopping',icon:'fa-shopping-bag',cls:'shopping'},
  {key:'food',label:'Food',icon:'fa-utensils',cls:'food'},
  {key:'banks',label:'Banks',icon:'fa-university',cls:'banks'}
];

const amenIcons = {Parking:'fa-parking',Pool:'fa-swimming-pool',Gym:'fa-dumbbell',Lift:'fa-elevator',Security:'fa-shield-alt',Garden:'fa-tree','Power Backup':'fa-bolt','Water Supply':'fa-tint',WiFi:'fa-wifi','Play Area':'fa-futbol',Clubhouse:'fa-glass-cheers','Gas Pipeline':'fa-fire'};

// ==================== INIT ====================
window.addEventListener('load', () => {
  setTimeout(() => document.getElementById('splash').classList.add('hide'), 2000);
  detectLocation();
  renderProperties();
  renderCities();
  renderProfile();
  renderAddForm();
  initHomeMap();
  registerSW();
});

// PWA Install
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferredPrompt = e;
  document.getElementById('installBanner').classList.add('show');
  document.getElementById('installBtn').onclick = () => {
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then(() => {
      document.getElementById('installBanner').style.display = 'none';
      deferredPrompt = null;
    });
  };
});

function registerSW() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(e => console.log('SW error:', e));
  }
}

// ==================== HELPERS ====================
function fmtPrice(p) {
  if (p >= 10000000) return '₹' + (p/10000000).toFixed(1) + ' Cr';
  if (p >= 100000) return '₹' + (p/100000).toFixed(1) + ' Lakh';
  if (p >= 1000) return '₹' + (p/1000).toFixed(0) + 'K';
  return '₹' + p.toLocaleString('en-IN');
}
function fmtFull(p) { return '₹' + p.toLocaleString('en-IN'); }

function showToast(msg, type='info') {
  const t = document.getElementById('toast');
  t.className = `toast ${type} show`;
  t.innerHTML = `<i class="fas ${type==='success'?'fa-check-circle':type==='error'?'fa-exclamation-circle':'fa-info-circle'}"></i> ${msg}`;
  setTimeout(() => t.classList.remove('show'), 3000);
}

// ==================== LOCATION ====================
function detectLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(pos => {
      userLoc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${userLoc.lat}&lon=${userLoc.lng}`)
        .then(r => r.json()).then(d => {
          document.getElementById('cityName').textContent = `${d.address.city||d.address.town||'India'}, ${d.address.state||''}`;
          document.getElementById('addressText').textContent = d.address.suburb || d.address.neighbourhood || '';
        }).catch(() => {
          document.getElementById('cityName').textContent = 'India';
        });
    }, () => {
      document.getElementById('cityName').textContent = 'Mumbai, Maharashtra';
      document.getElementById('addressText').textContent = 'Default location';
    }, { enableHighAccuracy: true, timeout: 10000 });
  }
}

function selectCity(c) {
  userLoc = { lat: c.lat, lng: c.lng };
  document.getElementById('cityName').textContent = c.name;
  document.getElementById('addressText').textContent = 'Selected';
  showToast(`Location: ${c.name}`, 'success');
  if (homeMap) homeMap.setView([c.lat, c.lng], 12);
}

// ==================== RENDER PROPERTIES ====================
function renderProperties(list) {
  const el = document.getElementById('propertyList');
  const ps = list || filterProps();
  document.getElementById('propCount').textContent = ps.length + ' found';

  if (!ps.length) { el.innerHTML = '<div class="empty"><i class="fas fa-search"></i><h3>No Properties Found</h3><p>Try different filters</p></div>'; return; }

  el.innerHTML = ps.map(p => `
    <div class="prop-card fade-up" onclick="showDetail(${p.id})">
      <div class="prop-img-wrap">
        <img src="${p.imgs[0]}" alt="${p.title}" loading="lazy" onerror="this.src='https://placehold.co/600x300/E53935/fff?text=Property'">
        <span class="prop-badge ${p.listing==='rent'?'badge-rent':p.listing==='pg'?'badge-pg':'badge-sell'}">${p.listing==='rent'?'For Rent':p.listing==='pg'?'PG':'For Sale'}</span>
        <button class="prop-fav" onclick="event.stopPropagation();toggleFav(${p.id})"><i class="${favorites.includes(p.id)?'fas':'far'} fa-heart"></i></button>
        ${p.verified?'<span class="verified-tag"><i class="fas fa-check-circle"></i> Verified</span>':''}
        ${p.imgs.length>1?`<span class="img-count"><i class="fas fa-camera"></i> ${p.imgs.length}</span>`:''}
      </div>
      <div class="prop-info">
        <div class="prop-price">${p.listing==='rent'||p.listing==='pg'?fmtFull(p.price)+'<small>/month</small>':fmtPrice(p.price)}</div>
        <div class="prop-title">${p.title}</div>
        <div class="prop-loc"><i class="fas fa-map-marker-alt"></i>${p.locality}, ${p.city}</div>
        <div class="prop-features">
          ${p.beds>0?`<span class="feat"><i class="fas fa-bed"></i>${p.beds} Bed</span>`:''}
          ${p.baths>0?`<span class="feat"><i class="fas fa-bath"></i>${p.baths} Bath</span>`:''}
          <span class="feat"><i class="fas fa-vector-square"></i>${p.area} sqft</span>
        </div>
      </div>
      <div class="prop-actions">
        <button class="act-btn" onclick="event.stopPropagation();location.href='tel:${p.phone}'"><i class="fas fa-phone" style="color:#43A047"></i> Call</button>
        <button class="act-btn" onclick="event.stopPropagation();window.open('https://wa.me/${p.phone.replace(/[\\s+-]/g,'')}?text=${encodeURIComponent('Interested in: '+p.title+' - GharDekho')}')"><i class="fab fa-whatsapp" style="color:#25D366"></i> WhatsApp</button>
        <button class="act-btn primary" onclick="event.stopPropagation();window.open('https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}')"><i class="fas fa-directions"></i> Directions</button>
      </div>
    </div>
  `).join('');
}

function filterProps() {
  const s = document.getElementById('searchInput')?.value?.toLowerCase() || '';
  return properties.filter(p => {
    if (currentFilter !== 'all') {
      if (currentFilter === 'commercial' && !['office','shop'].includes(p.type)) return false;
      if (currentFilter !== 'commercial' && p.listing !== currentFilter) return false;
    }
    if (s) return p.title.toLowerCase().includes(s)||p.city.toLowerCase().includes(s)||p.locality.toLowerCase().includes(s)||p.bhk.toLowerCase().includes(s);
    return true;
  });
}

function filterProperties() { renderProperties(); }
function setFilter(el, type) {
  document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
  el.classList.add('active');
  currentFilter = type;
  renderProperties();
}
function filterByType(type) {
  renderProperties(properties.filter(p => p.type === type));
  showToast(`Showing ${type} properties`, 'success');
}

// ==================== FAVORITES ====================
function toggleFav(id) {
  const i = favorites.indexOf(id);
  if (i > -1) { favorites.splice(i, 1); showToast('Removed from favorites'); }
  else { favorites.push(id); showToast('Added to favorites ❤️', 'success'); }
  localStorage.setItem('ghardekho_favs', JSON.stringify(favorites));
  renderProperties();
  renderFavorites();
}

function renderFavorites() {
  const el = document.getElementById('favList');
  const fp = properties.filter(p => favorites.includes(p.id));
  if (!fp.length) { el.innerHTML = '<div class="empty"><i class="far fa-heart"></i><h3>No Favorites Yet</h3><p>Save properties you love</p></div>'; return; }
  el.innerHTML = fp.map(p => `
    <div class="fav-card" onclick="showDetail(${p.id})">
      <img src="${p.imgs[0]}" onerror="this.src='https://placehold.co/90x72/E53935/fff?text=Img'">
      <div class="fav-card-info">
        <div class="price">${p.listing==='rent'?fmtFull(p.price)+'/mo':fmtPrice(p.price)}</div>
        <div class="title">${p.title}</div>
        <div class="loc"><i class="fas fa-map-marker-alt" style="color:var(--primary)"></i> ${p.locality}, ${p.city}</div>
      </div>
    </div>
  `).join('');
}

// ==================== CITIES ====================
function renderCities() {
  document.getElementById('cityGrid').innerHTML = cities.map(c =>
    `<div class="city-card" onclick="selectCity(${JSON.stringify(c).replace(/"/g,'&quot;')})">
      <span class="emoji">${c.emoji}</span><span>${c.name}</span>
    </div>`
  ).join('');
}

// ==================== PROFILE ====================
function renderProfile() {
  const items = [
    {icon:'fa-building',color:'#1565C0',bg:'#E3F2FD',t:'My Properties',s:'View & manage'},
    {icon:'fa-heart',color:'#C62828',bg:'#FCE4EC',t:'Saved',s:'Favorites'},
    {icon:'fa-calculator',color:'#E65100',bg:'#FFF3E0',t:'EMI Calculator',s:'Home loan EMI'},
    {icon:'fa-cog',color:'#7B1FA2',bg:'#F3E5F5',t:'Settings',s:'Notifications'},
    {icon:'fa-headset',color:'#00695C',bg:'#E0F2F1',t:'Help & Support',s:'FAQs'},
    {icon:'fa-info-circle',color:'#F57F17',bg:'#FFF8E1',t:'About GharDekho',s:'v1.0.0'}
  ];
  document.getElementById('profileMenu').innerHTML = items.map(i => `
    <div class="menu-item">
      <div class="menu-icon" style="background:${i.bg};color:${i.color}"><i class="fas ${i.icon}"></i></div>
      <div class="menu-text"><h4>${i.t}</h4><p>${i.s}</p></div>
      <i class="fas fa-chevron-right" style="color:var(--text-light);font-size:14px"></i>
    </div>
  `).join('');
}

// ==================== MAPS ====================
function initHomeMap() {
  homeMap = L.map('homeMap', { zoomControl: false, attributionControl: false }).setView([userLoc.lat, userLoc.lng], 5);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(homeMap);
  properties.forEach(p => {
    L.marker([p.lat, p.lng], { icon: L.divIcon({ className: 'price-marker', html: fmtPrice(p.price), iconSize: [75, 24], iconAnchor: [37, 24] }) })
      .addTo(homeMap).bindPopup(`<b>${fmtPrice(p.price)}</b><br>${p.title}<br><small>${p.locality}, ${p.city}</small><br><a onclick="showDetail(${p.id})" style="color:var(--primary);cursor:pointer;font-weight:600">View →</a>`);
  });
  setTimeout(() => homeMap.invalidateSize(), 200);
}

function initFullMap() {
  if (fullMap) fullMap.remove();
  fullMap = L.map('fullMap', { attributionControl: false }).setView([20.5, 78.9], 5);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(fullMap);
  properties.forEach(p => {
    L.marker([p.lat, p.lng], { icon: L.divIcon({ className: 'price-marker', html: fmtPrice(p.price), iconSize: [75, 24], iconAnchor: [37, 24] }) })
      .addTo(fullMap).bindPopup(`<b style="font-size:14px;color:var(--primary)">${p.listing==='rent'?fmtFull(p.price)+'/mo':fmtPrice(p.price)}</b><br><b>${p.title}</b><br><small>📍 ${p.locality}, ${p.city}</small><br><a onclick="showDetail(${p.id})" style="color:var(--primary);cursor:pointer;font-weight:700">View Details →</a>`);
  });
  L.marker([userLoc.lat, userLoc.lng], { icon: L.divIcon({ className: 'user-dot', iconSize: [18, 18], iconAnchor: [9, 9] }) }).addTo(fullMap).bindPopup('📍 You');
  setTimeout(() => fullMap.invalidateSize(), 200);
}

// ==================== DETAIL PAGE ====================
function showDetail(id) {
  const p = properties.find(x => x.id === id);
  if (!p) return;

  const el = document.getElementById('detailContent');
  el.innerHTML = `
    <div class="detail-header">
      <button onclick="switchPage('homePage')"><i class="fas fa-arrow-left"></i></button>
      <span style="font-size:14px;font-weight:700">${p.bhk} in ${p.locality}</span>
      <div class="actions">
        <i class="fas fa-share-alt" onclick="navigator.share?.({text:'${p.title} - ${fmtPrice(p.price)} - ${p.address} - GharDekho'}).catch(()=>showToast('Share not supported'))"></i>
        <i class="${favorites.includes(p.id)?'fas':'far'} fa-heart" style="color:var(--primary)" onclick="toggleFav(${p.id});showDetail(${p.id})"></i>
      </div>
    </div>
    <div class="detail-imgs"><img src="${p.imgs[0]}" id="dImg" onerror="this.src='https://placehold.co/600x260/E53935/fff?text=Property'"></div>
    <div class="dots">${p.imgs.map((_,i)=>`<div class="dot${i===0?' active':''}" onclick="document.getElementById('dImg').src='${p.imgs[i]}';document.querySelectorAll('.dot').forEach((d,j)=>d.classList.toggle('active',j===${i}))"></div>`).join('')}</div>

    <div class="detail-body">
      <div class="detail-price-row">
        <div class="detail-price">${p.listing==='rent'||p.listing==='pg'?fmtFull(p.price)+'/mo':fmtFull(p.price)}</div>
        <span class="prop-badge ${p.listing==='rent'?'badge-rent':p.listing==='pg'?'badge-pg':'badge-sell'}" style="position:static">${p.listing==='rent'?'For Rent':p.listing==='pg'?'PG':'For Sale'}</span>
      </div>
      ${p.listing==='sell'&&p.price>500000?`<div class="emi-line">EMI: <span>₹${Math.round(p.price*0.008).toLocaleString('en-IN')}/month</span></div>`:''}
      <div class="detail-title">${p.title}</div>
      <div class="detail-addr"><i class="fas fa-map-marker-alt"></i><span>${p.address}</span></div>
      ${p.verified?'<div class="verified-row"><i class="fas fa-check-circle"></i> Verified Property</div>':''}

      <div class="features-grid">
        ${p.beds>0?`<div class="feat-box"><i class="fas fa-bed"></i><span class="val">${p.beds}</span><span class="lab">Beds</span></div>`:''}
        ${p.baths>0?`<div class="feat-box"><i class="fas fa-bath"></i><span class="val">${p.baths}</span><span class="lab">Baths</span></div>`:''}
        <div class="feat-box"><i class="fas fa-vector-square"></i><span class="val">${p.area}</span><span class="lab">sq.ft</span></div>
        ${p.floor!=='N/A'?`<div class="feat-box"><i class="fas fa-layer-group"></i><span class="val">${p.floor}</span><span class="lab">Floor</span></div>`:''}
        <div class="feat-box"><i class="fas fa-rupee-sign"></i><span class="val">${Math.round(p.price/p.area).toLocaleString('en-IN')}</span><span class="lab">₹/sqft</span></div>
      </div>

      ${p.desc?`<div class="sec-box"><h3>📝 Description</h3><p style="font-size:14px;line-height:22px">${p.desc}</p></div>`:''}

      <div class="sec-box"><h3>ℹ️ Details</h3>
        <table class="detail-table">
          ${[['Type',p.type],['BHK',p.bhk],['Area',p.area+' sqft'],['Furnishing',p.furn],['Owner',p.owner],['City',p.city]].map(([l,v])=>`<tr><td>${l}</td><td>${v}</td></tr>`).join('')}
        </table>
      </div>

      ${p.amenities.length?`<div class="sec-box"><h3>🏢 Amenities</h3>
        <div class="amenities-grid">${p.amenities.map(a=>`<div class="amenity-chip"><i class="fas ${amenIcons[a]||'fa-check'}"></i>${a}</div>`).join('')}</div>
      </div>`:''}

      <div class="sec-box"><h3>📍 Location</h3>
        <div id="detailMapEl" class="detail-map"></div>
        <div class="map-btns">
          <button class="map-btn" style="background:var(--primary)" onclick="window.open('https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}')"><i class="fas fa-directions"></i> Get Directions</button>
          <button class="map-btn" style="background:var(--secondary)" onclick="window.open('https://www.google.com/maps?q=${p.lat},${p.lng}')"><i class="fas fa-map"></i> Open Maps</button>
        </div>
      </div>

      <!-- NEIGHBOURHOOD -->
      <div class="sec-box"><h3>🏘️ Neighbourhood</h3>
        <div class="near-tabs" id="nearTabs">${nearCats.map((c,i)=>`<button class="near-tab${i===0?' active':''}" onclick="showNear(${p.id},'${c.key}',this)"><i class="fas ${c.icon}"></i> ${c.label}</button>`).join('')}</div>
        <div id="nearList"></div>
        <div id="nearMapEl" class="near-map"></div>
      </div>

      <div class="sec-box"><h3>👤 Owner</h3>
        <div class="owner-card">
          <div class="owner-avatar"><i class="fas fa-user"></i></div>
          <div class="owner-info"><h4>${p.owner}</h4><p>Property Owner</p></div>
          ${p.verified?'<span style="background:#E8F5E9;color:#43A047;padding:4px 10px;border-radius:5px;font-size:11px;font-weight:600">✓ Verified</span>':''}
        </div>
      </div>
      <div style="height:90px"></div>
    </div>

    <div class="contact-bar">
      <button class="c-btn" style="background:var(--success)" onclick="location.href='tel:${p.phone}'"><i class="fas fa-phone"></i> Call</button>
      <button class="c-btn" style="background:#25D366" onclick="window.open('https://wa.me/${p.phone.replace(/[\\s+-]/g,'')}?text=${encodeURIComponent('Interested: '+p.title+' '+fmtPrice(p.price)+' - GharDekho')}')"><i class="fab fa-whatsapp"></i> WhatsApp</button>
      <button class="c-btn" style="background:var(--secondary)" onclick="window.open('https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}')"><i class="fas fa-directions"></i> Directions</button>
    </div>
  `;

  switchPage('detailPage');
  document.getElementById('bottomNav').style.display = 'none';

  setTimeout(() => {
    if (detailMap) detailMap.remove();
    detailMap = L.map('detailMapEl', { zoomControl: false, attributionControl: false }).setView([p.lat, p.lng], 15);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(detailMap);
    L.marker([p.lat, p.lng]).addTo(detailMap).bindPopup(`<b>${p.title}</b>`).openPopup();
    detailMap.invalidateSize();
    showNear(p.id, 'transit', document.querySelector('.near-tab'));
  }, 300);
}

function showNear(id, cat, el) {
  document.querySelectorAll('.near-tab').forEach(t=>t.classList.remove('active'));
  if (el) el.classList.add('active');
  const p = properties.find(x=>x.id===id);
  const items = p.nearby[cat] || [];
  const catInfo = nearCats.find(c=>c.key===cat);

  document.getElementById('nearList').innerHTML = items.length ? items.map(it => `
    <div class="near-item">
      <div class="near-icon ${catInfo.cls}"><i class="fas ${catInfo.icon}"></i></div>
      <div class="near-info">
        <h4>${it.n}</h4><p>${it.t}</p>
        <button class="dir-btn" onclick="window.open('https://www.google.com/maps/dir/?api=1&origin=${p.lat},${p.lng}&destination=${it.lat},${it.lng}')"><i class="fas fa-directions"></i> Get Direction</button>
      </div>
      <div class="near-dist"><span class="d">${it.d}</span><span class="t">${it.t}</span></div>
    </div>
  `).join('') : `<div style="text-align:center;padding:20px;color:var(--text-light)"><i class="fas fa-info-circle" style="font-size:22px;margin-bottom:8px;display:block"></i>No ${cat} found nearby</div>`;

  // Nearby map
  if (nearMap) nearMap.remove();
  nearMap = L.map('nearMapEl', { zoomControl: false, attributionControl: false }).setView([p.lat, p.lng], 14);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(nearMap);
  L.marker([p.lat, p.lng], { icon: L.divIcon({ className: 'price-marker', html: '🏠 Property', iconSize: [80, 22], iconAnchor: [40, 22] }) }).addTo(nearMap);
  const colors = {transit:'#2E7D32',schools:'#1565C0',hospitals:'#C62828',shopping:'#E65100',food:'#7B1FA2',banks:'#00695C'};
  items.forEach(it => {
    L.marker([it.lat, it.lng], { icon: L.divIcon({ className: '', html: `<div style="background:${colors[cat]};color:#fff;padding:2px 6px;border-radius:4px;font-size:9px;font-weight:700;white-space:nowrap">${it.n.substring(0,18)}</div>`, iconSize: [120, 20], iconAnchor: [60, 20] }) })
      .addTo(nearMap).bindPopup(`<b>${it.n}</b><br>${it.d} · ${it.t}`);
  });
  setTimeout(() => nearMap.invalidateSize(), 100);
}

// ==================== ADD PROPERTY FORM ====================
function renderAddForm() {
  const el = document.getElementById('addForm');
  el.innerHTML = `
    <div class="form-steps"><div class="step-dot active" id="s1"></div><div class="step-dot" id="s2"></div><div class="step-dot" id="s3"></div></div>
    <form id="propForm" onsubmit="submitProp(event)">
      <div id="fs1">
        <div class="form-group"><label>Listing Type <span class="req">*</span></label><div class="chip-group" id="cgListing"><button type="button" class="chip active" onclick="selChip(this)">🏷️ Sell</button><button type="button" class="chip" onclick="selChip(this)">🔑 Rent</button><button type="button" class="chip" onclick="selChip(this)">🏠 PG</button></div></div>
        <div class="form-group"><label>Property Type <span class="req">*</span></label><div class="chip-group" id="cgProp"><button type="button" class="chip active" onclick="selChip(this)">🏢 Flat</button><button type="button" class="chip" onclick="selChip(this)">🏠 House</button><button type="button" class="chip" onclick="selChip(this)">📐 Plot</button><button type="button" class="chip" onclick="selChip(this)">🏪 Shop</button><button type="button" class="chip" onclick="selChip(this)">💼 Office</button></div></div>
        <div class="form-group"><label>BHK <span class="req">*</span></label><div class="chip-group" id="cgBhk"><button type="button" class="chip" onclick="selChip(this)">1 RK</button><button type="button" class="chip active" onclick="selChip(this)">1 BHK</button><button type="button" class="chip" onclick="selChip(this)">2 BHK</button><button type="button" class="chip" onclick="selChip(this)">3 BHK</button><button type="button" class="chip" onclick="selChip(this)">4 BHK</button></div></div>
        <div class="form-group"><label>Title <span class="req">*</span></label><input class="form-input" id="fTitle" placeholder="e.g., Spacious 2BHK in Andheri" required></div>
        <div class="form-group"><label>Description</label><textarea class="form-input" id="fDesc" placeholder="Describe your property..."></textarea></div>
        <button type="button" class="btn-primary" onclick="goStep(2)">Next Step <i class="fas fa-arrow-right"></i></button>
      </div>

      <div id="fs2" style="display:none">
        <div class="form-row"><div class="form-group"><label>Price ₹ <span class="req">*</span></label><input class="form-input" id="fPrice" type="number" placeholder="5000000" required></div><div class="form-group"><label>Area sqft <span class="req">*</span></label><input class="form-input" id="fArea" type="number" placeholder="850" required></div></div>
        <div class="form-row"><div class="form-group"><label>Bedrooms</label><input class="form-input" id="fBeds" type="number" value="2"></div><div class="form-group"><label>Bathrooms</label><input class="form-input" id="fBaths" type="number" value="1"></div></div>
        <div class="form-group"><label>Furnishing</label><div class="chip-group" id="cgFurn"><button type="button" class="chip active" onclick="selChip(this)">Unfurnished</button><button type="button" class="chip" onclick="selChip(this)">Semi</button><button type="button" class="chip" onclick="selChip(this)">Fully</button></div></div>
        <div class="form-group"><label>City <span class="req">*</span></label><select class="form-input" id="fCity" required><option value="">Select City</option>${['Mumbai','Delhi','Bangalore','Pune','Chennai','Hyderabad','Kolkata','Ahmedabad','Jaipur','Noida','Gurgaon','Lucknow','Chandigarh','Indore','Nagpur','Surat','Kochi','Coimbatore'].map(c=>`<option>${c}</option>`).join('')}</select></div>
        <div class="form-group"><label>Address <span class="req">*</span></label><textarea class="form-input" id="fAddr" placeholder="Full address..." required></textarea></div>
        <div class="form-group"><label>📍 GPS Location</label><button type="button" class="gps-btn" onclick="getGPS()"><i class="fas fa-crosshairs"></i><span id="gpsLabel">Tap to detect GPS</span></button><div class="gps-ok" id="gpsOk"><i class="fas fa-check-circle"></i><span id="gpsCoords"></span></div><input type="hidden" id="fLat"><input type="hidden" id="fLng"></div>
        <div class="btn-row"><button type="button" class="btn-secondary" onclick="goStep(1)"><i class="fas fa-arrow-left"></i> Back</button><button type="button" class="btn-primary" onclick="goStep(3)">Next <i class="fas fa-arrow-right"></i></button></div>
      </div>

      <div id="fs3" style="display:none">
        <div class="form-group"><label>Photos</label><div class="photo-upload" onclick="document.getElementById('photoIn').click()"><i class="fas fa-camera"></i><p>Tap to add photos (Max 10)</p></div><input type="file" id="photoIn" multiple accept="image/*" style="display:none" onchange="handlePhotos(event)"><div class="photo-previews" id="photoPrev"></div></div>
        <div class="form-group"><label>Amenities</label><div class="chip-group" id="cgAmen">${['Parking','Pool','Gym','Lift','Security','Garden','Power Backup','Water Supply','WiFi','Play Area','Clubhouse'].map(a=>`<button type="button" class="chip" onclick="this.classList.toggle('active')">${a}</button>`).join('')}</div></div>
        <div class="form-group"><label>Your Name <span class="req">*</span></label><input class="form-input" id="fName" placeholder="Full Name" required></div>
        <div class="form-group"><label>Phone <span class="req">*</span></label><input class="form-input" id="fPhone" type="tel" placeholder="+91 XXXXXXXXXX" required></div>
        <div class="form-group"><label>Email</label><input class="form-input" id="fEmail" type="email" placeholder="email@example.com"></div>
        <div class="btn-row"><button type="button" class="btn-secondary" onclick="goStep(2)"><i class="fas fa-arrow-left"></i> Back</button><button type="submit" class="btn-primary" id="submitBtn"><i class="fas fa-paper-plane"></i> Submit Property</button></div>
      </div>
    </form>
  `;
}

function selChip(el) { el.parentElement.querySelectorAll('.chip').forEach(c=>c.classList.remove('active')); el.classList.add('active'); }

function goStep(n) {
  if (n===2 && !document.getElementById('fTitle').value) { showToast('Enter title','error'); return; }
  if (n===3 && (!document.getElementById('fPrice').value||!document.getElementById('fCity').value||!document.getElementById('fAddr').value)) { showToast('Fill required fields','error'); return; }
  document.getElementById(`fs${formStep}`).style.display='none';
  document.getElementById(`fs${n}`).style.display='block';
  for(let i=1;i<=3;i++){const d=document.getElementById(`s${i}`);d.className='step-dot';if(i<n)d.classList.add('done');if(i===n)d.classList.add('active');}
  formStep=n;
  window.scrollTo(0,0);
}

function getGPS() {
  document.getElementById('gpsLabel').textContent='Detecting...';
  navigator.geolocation?.getCurrentPosition(pos=>{
    document.getElementById('fLat').value=pos.coords.latitude;
    document.getElementById('fLng').value=pos.coords.longitude;
    document.getElementById('gpsLabel').textContent='✅ GPS Captured';
    document.getElementById('gpsCoords').textContent=`${pos.coords.latitude.toFixed(6)}, ${pos.coords.longitude.toFixed(6)}`;
    document.getElementById('gpsOk').classList.add('show');
    showToast('GPS captured!','success');
  },()=>{document.getElementById('gpsLabel').textContent='❌ Failed';showToast('Enable location','error');},{enableHighAccuracy:true,timeout:15000});
}

function handlePhotos(e) {
  Array.from(e.target.files).forEach(f=>{
    if(photos.length>=10)return;
    const r=new FileReader();
    r.onload=ev=>{photos.push(ev.target.result);renderPhotoPrev();};
    r.readAsDataURL(f);
  });
}

function renderPhotoPrev() {
  document.getElementById('photoPrev').innerHTML=photos.map((src,i)=>`<div class="prev"><img src="${src}"><button type="button" onclick="photos.splice(${i},1);renderPhotoPrev()">✕</button></div>`).join('');
}

async function submitProp(e) {
  e.preventDefault();
  if(!document.getElementById('fName').value||!document.getElementById('fPhone').value){showToast('Fill name & phone','error');return;}
  const btn=document.getElementById('submitBtn');
  btn.disabled=true;btn.innerHTML='<i class="fas fa-spinner fa-spin"></i> Submitting...';

  const data={
    timestamp:new Date().toLocaleString('en-IN',{timeZone:'Asia/Kolkata'}),
    listingType:document.querySelector('#cgListing .active')?.textContent.trim()||'Sell',
    propertyType:document.querySelector('#cgProp .active')?.textContent.trim()||'Flat',
    bhkType:document.querySelector('#cgBhk .active')?.textContent.trim()||'2 BHK',
    title:document.getElementById('fTitle').value,
    description:document.getElementById('fDesc').value,
    price:document.getElementById('fPrice').value,
    area:document.getElementById('fArea').value,
    bedrooms:document.getElementById('fBeds').value,
    bathrooms:document.getElementById('fBaths').value,
    furnishing:document.querySelector('#cgFurn .active')?.textContent.trim()||'Unfurnished',
    city:document.getElementById('fCity').value,
    address:document.getElementById('fAddr').value,
    latitude:document.getElementById('fLat').value,
    longitude:document.getElementById('fLng').value,
    amenities:[...document.querySelectorAll('#cgAmen .active')].map(c=>c.textContent.trim()).join(', '),
    ownerName:document.getElementById('fName').value,
    phone:document.getElementById('fPhone').value,
    email:document.getElementById('fEmail').value,
    photos:photos.length
  };

  try{await fetch(SHEETS_URL,{method:'POST',mode:'no-cors',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});}catch{}
  const local=JSON.parse(localStorage.getItem('ghardekho_submitted')||'[]');
  local.push(data);localStorage.setItem('ghardekho_submitted',JSON.stringify(local));

  showToast('🎉 Property submitted!','success');
  btn.disabled=false;btn.innerHTML='<i class="fas fa-paper-plane"></i> Submit Property';
  document.getElementById('propForm').reset();photos=[];renderPhotoPrev();goStep(1);
  document.getElementById('gpsOk').classList.remove('show');
  document.getElementById('gpsLabel').textContent='Tap to detect GPS';
  setTimeout(()=>switchPage('homePage'),1500);
}

// ==================== NAVIGATION ====================
function switchPage(id) {
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  const nav=document.getElementById('bottomNav');
  nav.style.display=id==='detailPage'?'none':'flex';
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
  const map={homePage:0,mapPage:1,addPage:2,favPage:3,profilePage:4};
  if(map[id]!==undefined)document.querySelectorAll('.nav-item')[map[id]].classList.add('active');
  if(id==='mapPage')setTimeout(initFullMap,100);
  if(id==='favPage')renderFavorites();
  window.scrollTo(0,0);
}

// ==================== MODALS ====================
function openModal(id){document.getElementById(id).classList.add('show');}
function closeModal(id){document.getElementById(id).classList.remove('show');}
document.getElementById('filterModal')?.addEventListener('click',function(e){if(e.target===this)closeModal('filterModal');});

function applyFilters() {
  const min=parseInt(document.getElementById('minPrice').value)||0;
  const max=parseInt(document.getElementById('maxPrice').value)||Infinity;
  renderProperties(properties.filter(p=>p.price>=min&&p.price<=max));
  closeModal('filterModal');
  showToast('Filters applied!','success');
}