import React, { useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView, View, Text, TextInput, ScrollView, Pressable, StatusBar, StyleSheet } from 'react-native';
import Svg, { Path, Circle, Rect } from 'react-native-svg';

const C = { bg:'#090B18', panel:'#14182B', panel2:'#1C2340', cyan:'#45E8FF', pink:'#FF4FCB', purple:'#9B70FF', white:'#F5F7FF', muted:'#929BB8', green:'#63E6A5', yellow:'#FFD166' };
const RAW_LANDMARKS = require('./assets/gtadb-landmarks.json');
const SEED = RAW_LANDMARKS.map(item => ({
  id: item.id, name: item.name, type: item.type || 'Landmark', area: item.area || 'Leonida',
  x: 50, y: 50, status: item.verification || 'Community mapped',
  description: `GTADB community landmark. Game coordinates: ${Number(item.x).toFixed(1)}, ${Number(item.y).toFixed(1)}. This is not a hidden-loot confirmation.`,
  gameX: item.x, gameY: item.y, tags: item.tags || []
}));
const FILTERS = ['All', ...Array.from(new Set(SEED.map(m => m.type))).sort()];

function MapArt({zoom}) {
  const viewW = 360 / zoom, viewH = 520 / zoom;
  const viewX = (360 - viewW) / 2, viewY = (520 - viewH) / 2;
  return <View style={s.mapFrame}>
    <Svg viewBox={`${viewX} ${viewY} ${viewW} ${viewH}`} width="100%" height="100%">
      <Rect width="360" height="520" fill="#101C32" />
      <Path d="M0 0 H360 V92 C315 105 301 129 280 154 C256 181 239 194 219 226 C196 263 180 288 157 320 C134 351 108 367 85 390 C57 418 36 452 0 474 Z" fill="#142D47" />
      <Path d="M360 0 V520 H280 C290 478 281 445 267 412 C249 371 254 338 275 302 C296 267 303 235 292 201 C280 166 301 138 329 113 Z" fill="#142D47" />
      <Path d="M0 475 C58 441 77 411 111 377 C150 339 173 309 194 274 C222 229 250 207 279 174 C309 139 333 111 360 99" stroke="#2E5572" strokeWidth="3" fill="none" />
      <Path d="M12 120 C82 137 121 125 168 153 S257 193 343 174 M0 250 C75 234 125 256 179 239 S270 214 360 243 M28 358 C83 337 125 355 169 339 S253 308 330 334" stroke="#29415E" strokeWidth="2" fill="none" />
      <Path d="M35 0 L62 520 M115 0 L139 520 M205 0 L226 520 M300 0 L318 520 M0 185 L360 185 M0 300 L360 300 M0 410 L360 410" stroke="#203750" strokeWidth="1" />
      <Path d="M30 28 C85 6 145 18 173 54 C194 81 186 110 159 127 C126 148 77 135 52 111 C28 89 13 53 30 28Z" fill="#1A3850" stroke="#3B647A" strokeWidth="2" />
      <Path d="M220 355 C255 333 300 342 324 371 C345 396 333 433 305 450 C276 468 235 456 215 430 C196 405 198 375 220 355Z" fill="#1A3850" stroke="#3B647A" strokeWidth="2" />
    </Svg>
    <View style={s.mapTag}><Text style={s.mapTagText}>ILLUSTRATIVE PREVIEW • NOT GEO-ALIGNED</Text></View>
    <View style={s.zoomControls}><Pressable onPress={()=>{}} style={s.zoomButton}><Text style={s.zoomText}>＋</Text></Pressable><Pressable onPress={()=>{}} style={s.zoomButton}><Text style={s.zoomText}>−</Text></Pressable></View>
  </View>;
}
function Chip({label,active,onPress}) { return <Pressable onPress={onPress} style={[s.chip,active&&s.chipActive]}><Text style={[s.chipText,active&&s.chipTextActive]}>{label}</Text></Pressable>; }

export default function App(){
  const [tab,setTab]=useState('Map'), [filter,setFilter]=useState('All'), [query,setQuery]=useState('');
  const [selected,setSelected]=useState(null), [saved,setSaved]=useState([]), [done,setDone]=useState([]);
  const [storageReady,setStorageReady]=useState(false);
  useEffect(()=>{(async()=>{try{const raw=await AsyncStorage.getItem('gta6-map-explorer-progress-v1');if(raw){const data=JSON.parse(raw);setSaved(Array.isArray(data.saved)?data.saved:[]);setDone(Array.isArray(data.done)?data.done:[]);}}catch(e){}finally{setStorageReady(true);}})();},[]);
  useEffect(()=>{if(storageReady)AsyncStorage.setItem('gta6-map-explorer-progress-v1',JSON.stringify({saved,done})).catch(()=>{});},[saved,done,storageReady]);
  const filtered=useMemo(()=>SEED.filter(m=>(filter==='All'||m.type===filter)&&(`${m.name} ${m.area} ${m.type} ${m.id}`).toLowerCase().includes(query.toLowerCase())),[filter,query]);
  const toggle=(arr,set,id)=>set(arr.includes(id)?arr.filter(x=>x!==id):[...arr,id]);
  const pct=SEED.length?Math.round(done.length/SEED.length*100):0;
  return <SafeAreaView style={s.safe}><StatusBar barStyle="light-content" backgroundColor={C.bg}/>
    <View style={s.header}><View><Text style={s.eyebrow}>LEONIDA FIELD GUIDE</Text><Text style={s.logo}>GTA 6 <Text style={{color:C.cyan}}>MAP EXPLORER</Text></Text></View><View style={s.freePill}><Text style={s.freeText}>FREE</Text></View></View>
    <View style={s.tabs}>{['Map','Discoveries','Progress'].map(t=><Pressable key={t} onPress={()=>{setTab(t);setSelected(null)}} style={[s.tab,tab===t&&s.tabOn]}><Text style={[s.tabText,tab===t&&s.tabTextOn]}>{t}</Text></Pressable>)}</View>
    {tab==='Map'&&<View style={{flex:1}}>
      <View style={s.search}><Text style={{color:C.cyan,fontSize:17}}>⌕</Text><TextInput value={query} onChangeText={setQuery} placeholder="Search locations, loot, vehicles..." placeholderTextColor={C.muted} style={s.searchInput}/></View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filters}>{FILTERS.map(f=><Chip key={f} label={f} active={filter===f} onPress={()=>setFilter(f)}/>)}</ScrollView>
      <View style={s.mapNotice}><Text style={s.mapNoticeText}>{SEED.length? `${SEED.length.toLocaleString()} COMMUNITY LANDMARKS IMPORTED`:'MAP SOURCE READY · RUN npm run map:sync TO IMPORT DATA'}</Text></View>
      <MapArt zoom={1}/>
      {selected?<View style={s.detail}><View style={{flex:1}}><Text style={s.detailType}>{selected.type.toUpperCase()} • {selected.status.toUpperCase()}</Text><Text style={s.detailTitle}>{selected.name}</Text><Text style={s.detailDesc}>{selected.area} — {selected.description}</Text></View><View style={{gap:8}}><Pressable onPress={()=>toggle(saved,setSaved,selected.id)} style={s.smallBtn}><Text style={s.smallBtnText}>{saved.includes(selected.id)?'★ Saved':'☆ Save'}</Text></Pressable><Pressable onPress={()=>toggle(done,setDone,selected.id)} style={s.smallBtn}><Text style={s.smallBtnText}>{done.includes(selected.id)?'✓ Found':'Mark found'}</Text></Pressable></View></View>:<View style={s.hint}><Text style={s.hintText}>The real Leonida tile layer is the next integration step. This preview is deliberately not presented as the in-game map.</Text></View>}
      <ScrollView style={{maxHeight:140}}>{filtered.slice(0,30).map(m=><Pressable key={m.id} style={s.listCard} onPress={()=>setSelected(m)}><Text style={s.listTitle}>{m.name}</Text><Text style={s.listMeta}>{m.type} · {m.area} · {m.status}</Text></Pressable>)}</ScrollView>
    </View>}
    {tab==='Discoveries'&&<ScrollView contentContainerStyle={s.page}><Text style={s.sectionTitle}>YOUR DISCOVERIES</Text><Text style={s.subTitle}>Saved locations and places you have found.</Text><Text style={s.sectionLabel}>SAVED ({saved.length})</Text>{SEED.filter(m=>saved.includes(m.id)).map(m=><View key={m.id} style={s.listCard}><Text style={s.listTitle}>{m.name}</Text><Text style={s.listMeta}>{m.type} · {m.area}</Text></View>)}{saved.length===0&&<Text style={s.empty}>No saved locations yet. Browse the map and save places.</Text>}<Text style={s.sectionLabel}>FOUND ({done.length})</Text>{SEED.filter(m=>done.includes(m.id)).map(m=><View key={m.id} style={s.listCard}><Text style={s.listTitle}>✓ {m.name}</Text></View>)}{done.length===0&&<Text style={s.empty}>Your completed discoveries will appear here.</Text>}</ScrollView>}
    {tab==='Progress'&&<ScrollView contentContainerStyle={s.page}><Text style={s.sectionTitle}>COMPLETION TRACKER</Text><Text style={s.subTitle}>Keep track of what you have discovered.</Text><View style={s.progressCard}><Text style={s.progressNumber}>{pct}%</Text><Text style={s.progressLabel}>COMMUNITY LANDMARKS FOUND</Text><View style={s.progressTrack}><View style={[s.progressFill,{width:`${pct}%`}]}/></View><Text style={s.listMeta}>{done.length} of {SEED.length} imported landmarks marked found</Text></View></ScrollView>}
    <View style={s.footer}><Text style={s.footerText}>FAN-MADE COMPANION • NOT AFFILIATED WITH ROCKSTAR GAMES</Text><Text style={s.footerText}>GTADB LANDMARK DATA: GTADB.ORG & CONTRIBUTORS (CC BY 4.0)</Text></View>
  </SafeAreaView>;
}
const s=StyleSheet.create({safe:{flex:1,backgroundColor:C.bg},header:{paddingHorizontal:18,paddingTop:10,paddingBottom:14,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},eyebrow:{fontSize:9,letterSpacing:2,color:C.pink,fontWeight:'800'},logo:{fontSize:19,fontWeight:'900',color:C.white,letterSpacing:.3,marginTop:3},freePill:{borderWidth:1,borderColor:C.green,borderRadius:20,paddingHorizontal:12,paddingVertical:5},freeText:{color:C.green,fontWeight:'900',fontSize:10,letterSpacing:1},tabs:{flexDirection:'row',marginHorizontal:16,backgroundColor:C.panel,borderRadius:12,padding:4,marginBottom:10},tab:{flex:1,paddingVertical:10,alignItems:'center',borderRadius:9},tabOn:{backgroundColor:C.panel2,borderWidth:1,borderColor:C.cyan},tabText:{color:C.muted,fontWeight:'700',fontSize:12},tabTextOn:{color:C.cyan},search:{marginHorizontal:16,backgroundColor:C.panel,borderRadius:12,borderWidth:1,borderColor:'#252D4B',paddingHorizontal:12,flexDirection:'row',alignItems:'center',gap:8},searchInput:{height:42,color:C.white,flex:1,fontSize:12},filters:{paddingHorizontal:16,paddingVertical:10,gap:7},chip:{borderRadius:18,paddingHorizontal:13,paddingVertical:7,backgroundColor:C.panel,borderWidth:1,borderColor:'#252D4B'},chipActive:{backgroundColor:'#202D4C',borderColor:C.cyan},chipText:{color:C.muted,fontSize:11,fontWeight:'700'},chipTextActive:{color:C.cyan},mapFrame:{flex:1,marginHorizontal:12,borderRadius:16,overflow:'hidden',borderWidth:1,borderColor:'#29415E',minHeight:230},mapNotice:{marginHorizontal:14,marginBottom:5,alignItems:'center'},mapNoticeText:{fontSize:8,color:C.yellow,fontWeight:'900',letterSpacing:.8},zoomControls:{position:'absolute',right:10,top:10,gap:6},zoomButton:{width:34,height:34,borderRadius:9,backgroundColor:'#080D1DDD',borderWidth:1,borderColor:C.cyan,alignItems:'center',justifyContent:'center'},zoomText:{color:C.cyan,fontSize:21,fontWeight:'800',lineHeight:24},mapTag:{position:'absolute',bottom:9,left:9,backgroundColor:'#080D1BCC',paddingHorizontal:8,paddingVertical:5,borderRadius:6},mapTagText:{fontSize:8,color:C.yellow,fontWeight:'800',letterSpacing:1},hint:{padding:12,alignItems:'center'},hintText:{color:C.muted,fontSize:11},detail:{margin:12,marginBottom:5,padding:12,borderRadius:14,backgroundColor:C.panel,borderWidth:1,borderColor:C.pink,flexDirection:'row',gap:10,alignItems:'center'},detailType:{fontSize:8,color:C.cyan,fontWeight:'900',letterSpacing:1},detailTitle:{fontSize:16,color:C.white,fontWeight:'900',marginTop:3},detailDesc:{fontSize:10,color:C.muted,marginTop:3,lineHeight:15},smallBtn:{paddingHorizontal:10,paddingVertical:8,borderRadius:8,backgroundColor:C.panel2,borderWidth:1,borderColor:'#344267'},smallBtnText:{color:C.white,fontSize:10,fontWeight:'800'},page:{padding:18,paddingBottom:30},sectionTitle:{fontSize:22,color:C.white,fontWeight:'900',letterSpacing:.5},subTitle:{fontSize:12,color:C.muted,marginTop:5,marginBottom:20},sectionLabel:{fontSize:10,color:C.cyan,fontWeight:'900',letterSpacing:1.5,marginTop:12,marginBottom:8},listCard:{backgroundColor:C.panel,borderRadius:11,padding:13,marginBottom:8,borderWidth:1,borderColor:'#252D4B'},listTitle:{color:C.white,fontWeight:'800',fontSize:13},listMeta:{color:C.muted,fontSize:10,marginTop:4},empty:{color:C.muted,fontSize:11,lineHeight:17,marginBottom:12},progressCard:{backgroundColor:C.panel,borderRadius:16,padding:18,borderWidth:1,borderColor:C.pink,alignItems:'center',marginBottom:18},progressNumber:{fontSize:44,color:C.cyan,fontWeight:'900'},progressLabel:{fontSize:9,color:C.pink,fontWeight:'900',letterSpacing:1.5,marginBottom:14},progressTrack:{height:9,backgroundColor:'#29314E',borderRadius:10,width:'100%',overflow:'hidden'},progressFill:{height:9,backgroundColor:C.cyan,borderRadius:10},footer:{paddingVertical:7,alignItems:'center',gap:3},footerText:{fontSize:6.5,color:'#69728F',letterSpacing:.55,fontWeight:'800',textAlign:'center'}});
