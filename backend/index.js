require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'development-only-change-me';
const db = new Database(path.join(__dirname, 'relife.db'));
db.pragma('journal_mode = WAL');
const shopSearchCache=new Map();
const uploadDir=path.join(__dirname,'uploads');
fs.mkdirSync(uploadDir,{recursive:true});
const upload=multer({
  dest:uploadDir,
  limits:{fileSize:5*1024*1024,files:4},
  fileFilter:(req,file,cb)=>{
    if(!/^image\/(jpeg|png|webp)$/.test(file.mimetype)&&!/^application\/pdf$/.test(file.mimetype)) return cb(new Error('Only JPG, PNG, WEBP and PDF files are allowed'));
    cb(null,true);
  }
});

db.exec(`
CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, password TEXT NOT NULL, role TEXT DEFAULT 'consumer', created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS devices (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, name TEXT, category TEXT, brand TEXT, model TEXT, purchase_price REAL, purchase_date TEXT, condition TEXT, notes TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS decision_records (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, category TEXT, brand_model TEXT, purchase_price REAL, age_years REAL, replacement_price REAL, repair_cost REAL, resale_value REAL, fault_severity TEXT, warranty_status TEXT, previous_repairs INTEGER, expected_life REAL, recommendation TEXT, explanation TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS warranties (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, device_name TEXT, purchase_date TEXT, warranty_months INTEGER, expiry_date TEXT, invoice_details TEXT);
CREATE TABLE IF NOT EXISTS repair_history (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, device_name TEXT, issue TEXT, provider TEXT, cost REAL, repair_date TEXT, status TEXT);
CREATE TABLE IF NOT EXISTS reminders (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, device_name TEXT, task TEXT, due_date TEXT, completed INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS ewaste_bookings (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, category TEXT, quantity INTEGER, address TEXT, pickup_date TEXT, contact TEXT, status TEXT DEFAULT 'Request submitted');
CREATE TABLE IF NOT EXISTS rewards (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, activity TEXT, points INTEGER, activity_date TEXT);
CREATE TABLE IF NOT EXISTS attachments (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, device_name TEXT, original_name TEXT, stored_name TEXT, mime_type TEXT, size INTEGER, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
`);

app.use(helmet({ crossOriginResourcePolicy: false, contentSecurityPolicy: false }));
app.use(cors({ origin: ['http://localhost:5173'], credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, '..', 'frontend', 'dist')));

const auth = (req, res, next) => {
  const token = req.headers.authorization?.replace(/^Bearer /, '');
  if (!token) return res.status(401).json({ error: 'Authentication required' });
  try { req.user = jwt.verify(token, JWT_SECRET); next(); } catch { res.status(401).json({ error: 'Invalid or expired session' }); }
};

app.get('/api/health', (_, res) => res.json({ status: 'ok', service: 'ReLife API' }));
app.get('/api/integrations', (_,res)=>res.json({
  ai:process.env.AI_API_KEY?'configured':'demo',
  maps:process.env.GOOGLE_MAPS_API_KEY?'configured':'demo',
  email:process.env.EMAIL_PROVIDER_KEY?'configured':'demo',
  payments:process.env.PAYMENT_API_KEY?'configured':'demo',
  recycling:process.env.RECYCLING_PARTNER_API_KEY?'configured':'demo'
}));

app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password || password.length < 8) return res.status(400).json({ error: 'Name, email and an 8-character password are required' });
  try {
    const result = db.prepare('INSERT INTO users (name,email,password) VALUES (?,?,?)').run(name.trim(), email.trim().toLowerCase(), bcrypt.hashSync(password, 10));
    const user = { id: result.lastInsertRowid, name: name.trim(), email: email.trim().toLowerCase(), role: 'consumer' };
    res.status(201).json({ token: jwt.sign(user, JWT_SECRET, { expiresIn: '7d' }), user });
  } catch (e) { res.status(409).json({ error: 'An account with this email already exists' }); }
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE email=?').get((email || '').trim().toLowerCase());
  if (!user || !bcrypt.compareSync(password || '', user.password)) return res.status(401).json({ error: 'Invalid email or password' });
  const safe = { id: user.id, name: user.name, email: user.email, role: user.role };
  res.json({ token: jwt.sign(safe, JWT_SECRET, { expiresIn: '7d' }), user: safe });
});

app.get('/api/auth/me', auth, (req,res) => {
  const user=db.prepare('SELECT id,name,email,role,created_at FROM users WHERE id=?').get(req.user.id);
  if(!user) return res.status(404).json({ error:'User not found' });
  res.json({ user });
});

app.patch('/api/auth/me', auth, (req,res) => {
  const name=(req.body.name||'').trim();
  if(!name) return res.status(400).json({ error:'Name is required' });
  db.prepare('UPDATE users SET name=? WHERE id=?').run(name,req.user.id);
  const user=db.prepare('SELECT id,name,email,role,created_at FROM users WHERE id=?').get(req.user.id);
  res.json({ user });
});

app.post('/api/assistant', (req,res)=>{
  const message=String(req.body.message||'').trim();
  if(!message) return res.status(400).json({error:'Please describe the issue'});
  const q=message.toLowerCase();
  const suggestions=q.includes('battery')
    ? ['Check unusual battery drain and active apps','Avoid heat while charging','Back up important data','Stop use and seek professional help if the battery swells or overheats']
    : q.includes('screen')
      ? ['Back up the device if it remains usable','Avoid pressing the damaged area','Check for glass shards or liquid entry','Use a professional inspection for touch or display faults']
      : ['Restart the device and install available updates','Back up important data','Test again after disconnecting accessories','Seek professional help for liquid, heat, smoke or repeated hardware faults'];
  res.json({ mode:process.env.AI_API_KEY?'ai-ready':'demo', message:'Structured demo response. No AI API key is connected.', suggestions, professionalHelp:q.includes('liquid')||q.includes('smoke')||q.includes('swelling')||q.includes('heat')||q.includes('crack') });
});

app.post('/api/shops/search', async (req,res)=>{
  const city=String(req.body.city||'').trim();
  const category=String(req.body.category||'All devices').trim();
  if(!city) return res.status(400).json({error:'City is required'});
  const cacheKey=`${city.toLowerCase()}|${category.toLowerCase()}`;
  const cached=shopSearchCache.get(cacheKey);
  if(cached&&cached.expiresAt>Date.now()) return res.json(cached.data);
  {
    let center;
    try{
      const geocodeUrl=new URL('https://nominatim.openstreetmap.org/search');
      geocodeUrl.searchParams.set('q',city);
      geocodeUrl.searchParams.set('format','jsonv2');
      geocodeUrl.searchParams.set('limit','1');
      const geoResponse=await fetch(geocodeUrl,{headers:{'User-Agent':'ReLife-Mini-Project/1.0'},signal:AbortSignal.timeout(5000)});
      if(!geoResponse.ok) throw new Error(`OpenStreetMap geocoding returned ${geoResponse.status}`);
      const geo=await geoResponse.json();
      if(!geo.length) return res.status(404).json({error:'City not found'});
      const lat=Number(geo[0].lat),lon=Number(geo[0].lon);
      center={lat,lon};
    }catch(error){
      return res.status(503).json({error:`Could not locate that place on OpenStreetMap. ${error.message}`});
    }

    const query=`[out:json][timeout:10][maxsize:10000000];(
      nwr["shop"="electronics"](around:5000,${center.lat},${center.lon});
      nwr["shop"="mobile_phone"](around:5000,${center.lat},${center.lon});
      nwr["shop"="computer"](around:5000,${center.lat},${center.lon});
      nwr["craft"="electronics_repair"](around:5000,${center.lat},${center.lon});
    );out center tags;`;
    let providers=[];
    let listingNote='OpenStreetMap found this location, but repair-shop data is temporarily unavailable.';
    const overpassEndpoints=[
      'https://overpass-api.de/api/interpreter',
      'https://overpass.kumi.systems/api/interpreter'
    ];
    for(const endpoint of overpassEndpoints){
      try{
        const overpassResponse=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded','User-Agent':'ReLife-Mini-Project/1.0'},body:new URLSearchParams({data:query}),signal:AbortSignal.timeout(5000)});
        if(!overpassResponse.ok) continue;
        const payload=await overpassResponse.text();
        if(!payload.trimStart().startsWith('{')) continue;
        const data=JSON.parse(payload);
        providers=(data.elements||[]).slice(0,15).map(element=>{
          const tags=element.tags||{};
          const point=element.center||element;
          return {
            name:tags.name||'Unnamed OpenStreetMap listing',
            category:'Live OpenStreetMap listing',
            verified:false,
            services:tags.craft==='electronics_repair'?'Electronics repair':tags.shop==='mobile_phone'?'Mobile phone shop':tags.shop==='computer'?'Computer shop':'Electronics shop',
            address:[tags['addr:housenumber'],tags['addr:street'],tags['addr:city']].filter(Boolean).join(', ')||city,
            lat:point.lat,lon:point.lon
          };
        });
        listingNote=providers.length
          ? 'Live OpenStreetMap listings are unverified, may include retailers rather than repair providers, and may be incomplete. Confirm repair services directly.'
          : 'OpenStreetMap returned no matching repair listings here. Search the area directly for more results.';
        break;
      }catch(error){
        listingNote='OpenStreetMap found the location, but nearby business data is temporarily unavailable. Use the map links to explore the area.';
      }
    }
      const googleMapsApiKey=process.env.GOOGLE_MAPS_API_KEY;
      const result={
        mode:providers.length?'openstreetmap':'map-only',
        city,category,center,
        providers,
        note:listingNote,
        mapUrl:`https://www.openstreetmap.org/?mlat=${center.lat}&mlon=${center.lon}#map=14/${center.lat}/${center.lon}`,
        googleMapsUrl:`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${center.lat},${center.lon}`)}`,
        embedUrl:googleMapsApiKey
          ? `https://www.google.com/maps/embed/v1/view?key=${encodeURIComponent(googleMapsApiKey)}&center=${center.lat},${center.lon}&zoom=14`
          : null,
        searchUrl:`https://www.openstreetmap.org/search?query=${encodeURIComponent(`${category==='All devices'?'electronics repair':category+' repair'} ${city}`)}`
      };
      if(providers.length){
        if(shopSearchCache.size>=50) shopSearchCache.delete(shopSearchCache.keys().next().value);
        shopSearchCache.set(cacheKey,{data:result,expiresAt:Date.now()+5*60*1000});
      }
      return res.json(result);
  }
});

app.post('/api/upload', auth, upload.array('files',4), (req,res)=>{
  if(!req.files?.length) return res.status(400).json({error:'At least one file is required'});
  const deviceName=String(req.body.deviceName||'Unspecified device').trim();
  const inserted=req.files.map(file=>{
    const result=db.prepare('INSERT INTO attachments (user_id,device_name,original_name,stored_name,mime_type,size) VALUES (?,?,?,?,?,?)')
      .run(req.user.id,deviceName,file.originalname,file.filename,file.mimetype,file.size);
    return {id:result.lastInsertRowid,name:file.originalname,size:file.size,mimeType:file.mimetype,deviceName};
  });
  res.status(201).json({files:inserted});
});

app.get('/api/uploads',auth,(req,res)=>res.json(db.prepare('SELECT id,device_name,original_name,mime_type,size,created_at FROM attachments WHERE user_id=? ORDER BY id DESC').all(req.user.id)));

app.get('/api/notifications', auth, (req,res) => {
  const now=new Date();
  const reminders=db.prepare('SELECT id,device_name,task,due_date,completed FROM reminders WHERE user_id=? AND completed=0').all(req.user.id);
  const warranties=db.prepare('SELECT id,device_name,expiry_date FROM warranties WHERE user_id=?').all(req.user.id);
  const notifications=[];
  for(const reminder of reminders){
    if(reminder.due_date){
      const due=new Date(reminder.due_date+'T23:59:59');
      if(due>=now) notifications.push({ id:`reminder-${reminder.id}`, type:'Maintenance', title:`${reminder.task||'Maintenance'} due`, detail:reminder.device_name, date:reminder.due_date, severity:'attention' });
    }
  }
  for(const warranty of warranties){
    if(warranty.expiry_date){
      notifications.push({ id:`warranty-${warranty.id}`, type:'Warranty', title:'Warranty expiry tracked', detail:warranty.device_name, date:warranty.expiry_date, severity:'info' });
    }
  }
  notifications.sort((a,b)=>String(a.date).localeCompare(String(b.date)));
  res.json({ notifications });
});

app.get('/api/summary', auth, (req,res)=>{
  const count=(table)=>db.prepare(`SELECT COUNT(*) AS count FROM ${table} WHERE user_id=?`).get(req.user.id).count;
  const decisions=db.prepare('SELECT repair_cost,replacement_price FROM decision_records WHERE user_id=?').all(req.user.id);
  const repairSpend=db.prepare('SELECT COALESCE(SUM(cost),0) AS total FROM repair_history WHERE user_id=?').get(req.user.id).total;
  const potentialSavings=decisions.reduce((sum,d)=>sum+Math.max(0,(d.replacement_price||0)-(d.repair_cost||0)),0);
  res.json({ devices:count('devices'), warranties:count('warranties'), repairs:count('repair_history'), reminders:count('reminders'), ewaste:count('ewaste_bookings'), decisions:decisions.length, repairSpend, potentialSavings });
});

for (const [table, columns] of [
  ['devices', ['name','category','brand','model','purchase_price','purchase_date','condition','notes']],
  ['warranties', ['device_name','purchase_date','warranty_months','expiry_date','invoice_details']],
  ['repair_history', ['device_name','issue','provider','cost','repair_date','status']],
  ['reminders', ['device_name','task','due_date','completed']],
  ['ewaste_bookings', ['category','quantity','address','pickup_date','contact','status']]
]) {
  app.get(`/api/${table}`, auth, (req,res) => res.json(db.prepare(`SELECT * FROM ${table} WHERE user_id=? ORDER BY id DESC`).all(req.user.id)));
  app.post(`/api/${table}`, auth, (req,res) => {
    const vals = columns.map(c => req.body[c] ?? null);
    const placeholders = columns.map(()=>'?').join(',');
    const result = db.prepare(`INSERT INTO ${table} (user_id,${columns.join(',')}) VALUES (?,${placeholders})`).run(req.user.id,...vals);
    res.status(201).json(db.prepare(`SELECT * FROM ${table} WHERE id=?`).get(result.lastInsertRowid));
  });
  app.patch(`/api/${table}/:id`, auth, (req,res)=>{
    const allowed=new Set(columns);
    const updates=Object.entries(req.body).filter(([key])=>allowed.has(key));
    if(!updates.length) return res.status(400).json({error:'No editable fields provided'});
    const sql=`UPDATE ${table} SET ${updates.map(([key])=>`${key}=?`).join(',')} WHERE id=? AND user_id=?`;
    const result=db.prepare(sql).run(...updates.map(([,value])=>value),req.params.id,req.user.id);
    if(!result.changes) return res.status(404).json({error:'Record not found'});
    res.json(db.prepare(`SELECT * FROM ${table} WHERE id=? AND user_id=?`).get(req.params.id,req.user.id));
  });
  app.delete(`/api/${table}/:id`, auth, (req,res)=>{
    const result=db.prepare(`DELETE FROM ${table} WHERE id=? AND user_id=?`).run(req.params.id,req.user.id);
    if(!result.changes) return res.status(404).json({error:'Record not found'});
    res.json({deleted:true});
  });
}

app.post('/api/decisions', auth, (req,res) => {
  const d=req.body;
  const purchase=Number(d.purchasePrice)||0, replacement=Number(d.replacementPrice)||0, repair=Number(d.repairCost)||0;
  const life=Number(d.expectedLife)||1;
  const ratio=replacement ? repair/replacement*100 : 0;
  let score=0;
  if(ratio<35) score+=3; else if(ratio<60) score+=1; else score-=3;
  if(Number(d.ageYears)<4) score+=1; else if(Number(d.ageYears)>7) score-=2;
  if(d.warrantyStatus==='Active') score+=2;
  if(d.faultSeverity==='Minor') score+=2; else if(d.faultSeverity==='Severe') score-=2;
  if(d.previousRepairs>=3) score-=2;
  const recommendation=score>=4?'Repair':score>=1?'Consider repair':ratio>80?'Recycle responsibly':'Replace';
  const repairVsReplace=ratio<50?'The repair estimate is notably lower than replacement cost.':'Repair cost is a substantial share of replacement cost.';
  const explanation=`${repairVsReplace} Based on the entered information, the decision engine compares cost, useful life and warranty status, but it is not a validated AI model.`;
  const record=db.prepare(`INSERT INTO decision_records (user_id,category,brand_model,purchase_price,age_years,replacement_price,repair_cost,resale_value,fault_severity,warranty_status,previous_repairs,expected_life,recommendation,explanation) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    .run(req.user.id,d.category,d.brandModel,purchase,d.ageYears,replacement,repair,d.resaleValue,d.faultSeverity,d.warrantyStatus,d.previousRepairs,life,recommendation,explanation);
  res.status(201).json({ id:record.lastInsertRowid, recommendation, repairCostPercentage:Math.round(ratio), costPerRemainingYear:life ? ((repair-(Number(d.resaleValue)||0))/life).toFixed(2):'0.00', costPerYear:Math.round((repair-(Number(d.resaleValue)||0))/life), repairVsReplacement:replacement?((repair/replacement)*100).toFixed(1):'0', explanation });
});

app.get('/api/decisions', auth, (req,res)=>res.json(db.prepare('SELECT * FROM decision_records WHERE user_id=? ORDER BY id DESC').all(req.user.id)));
app.delete('/api/decisions/:id', auth, (req,res)=>{
  const result=db.prepare('DELETE FROM decision_records WHERE id=? AND user_id=?').run(req.params.id,req.user.id);
  if(!result.changes) return res.status(404).json({error:'Decision record not found'});
  res.json({deleted:true});
});
app.get('/api/rewards',auth,(req,res)=>{
  const rows=db.prepare('SELECT id,activity,points,activity_date FROM rewards WHERE user_id=? ORDER BY id DESC').all(req.user.id);
  const balance=340+rows.reduce((sum,row)=>sum+Number(row.points||0),0);
  res.json({balance,baseBalance:340,rows});
});
app.post('/api/rewards/redeem',auth,(req,res)=>{
  const reward=String(req.body.reward||'').trim();
  const cost=Number(req.body.cost)||0;
  if(!reward||cost<1) return res.status(400).json({error:'Reward and cost are required'});
  const result=db.prepare('INSERT INTO rewards (user_id,activity,points,activity_date) VALUES (?,?,?,?)')
    .run(req.user.id,`Redemption requested: ${reward}`,-cost,new Date().toISOString().slice(0,10));
  res.status(201).json({requested:true,mode:'demo',redeemed:false,recordId:result.lastInsertRowid,note:'No reward partner or payment service is connected.'});
});
app.post('/api/payments/demo',auth,(req,res)=>{
  const amount=Number(req.body.amount)||0;
  if(amount<1) return res.status(400).json({error:'Payment amount must be greater than zero'});
  res.status(201).json({status:'demo-authorized',amount,currency:'INR',provider:process.env.PAYMENT_API_KEY?'configured':'demo',note:'No real charge was made.'});
});
app.post('/api/notifications/test',auth,(req,res)=>{
  const channel=String(req.body.channel||'email').trim();
  res.status(201).json({queued:!process.env.EMAIL_PROVIDER_KEY,mode:process.env.EMAIL_PROVIDER_KEY?'configured':'demo',channel,note:'No email or push provider is connected.'});
});
app.use((error,req,res,next)=>{
  if(error instanceof multer.MulterError||error.message?.includes('Only JPG')) return res.status(400).json({error:error.message});
  next(error);
});
app.use((req, res) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'API route not found' });
  res.type('html').send(fs.readFileSync(path.resolve(__dirname, '..', 'frontend', 'dist', 'index.html'), 'utf8'));
});
app.listen(PORT, () => console.log(`ReLife API listening on http://localhost:${PORT}`));
