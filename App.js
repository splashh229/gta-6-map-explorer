import React, { useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView, View, Text, TextInput, ScrollView, Pressable, StatusBar, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

const C = { bg:'#090B18', panel:'#14182B', panel2:'#1C2340', cyan:'#45E8FF', pink:'#FF4FCB', purple:'#9B70FF', white:'#F5F7FF', muted:'#929BB8', green:'#63E6A5', yellow:'#FFD166' };
const RAW = require('./assets/gtadb-landmarks.json');
const SEED = RAW.map(item => ({...item, description:'GTADB community landmark. Game-map coordinates: X '+Number(item.x).toFixed(1)+', Y '+Number(item.y).toFixed(1)+'. This does not confirm a hidden-loot pickup.'}));
const FILTERS = ['All', ...Array.from(new Set(SEED.map(m => m.type))).sort()];
const DATA_JSON = JSON.stringify(SEED).replace(/</g, '\\u003c');
const MAP_HTML = String.raw\`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"><style>*{box-sizing:border-box}html,body,#map{height:100%;width:100%;margin:0;background:#101c32}.leaflet-container{background:#101c32;font-family:Arial,sans-serif}.leaflet-control-attribution{font-size:8px!important;background:#080d1ddd!important;color:#d6e4f2!important}.leaflet-control-attribution a{color:#45e8ff!important}.leaflet-popup-content-wrapper,.leaflet-popup-tip{background:#14182b;color:#f5f7ff}.leaflet-popup-content{font-size:12px;line-height:1.45}.pin-name{font-weight:800;color:#45e8ff}.pin-meta{color:#b7bfd4;font-size:10px}.leaflet-control-zoom a{background:#14182b!important;color:#45e8ff!important;border-color:#344267!important}</style></head><body><div id="map"></div><script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script><script>
const places=__DATA_JSON__;
const bounds=[[-16384,-16384],[16384,16384]];
if(!window.L){document.body.innerHTML='<div style="color:white;padding:24px;font:14px Arial">Map library could not load. Check your internet connection and reopen the map.</div>';}
else{
L.CRS.Simple.scale=function(zoom){return Math.pow(2,zoom-5)};
L.CRS.Simple.zoom=function(scale){return Math.log(scale)/Math.LN2+5};
L.CRS.Simple.transformation=new L.Transformation(1,16384,1,16384);
const map=L.map('map',{crs:L.CRS.Simple,minZoom:0,maxZoom:5,zoomControl:true,attributionControl:true,preferCanvas:true,maxBounds:bounds,maxBoundsViscosity:0.85}).setView([2000,-4000],2);
const Tiles=L.TileLayer.extend({getTileUrl:function(c){return 'https://raw.githubusercontent.com/rolux/gtadb.org/main/maps/tiles/6/yanis%2C18/'+c.z+'/'+c.z+'%2C'+c.y+'%2C'+c.x+'.jpg'}});
new Tiles('',{tileSize:256,minZoom:0,maxZoom:5,maxNativeZoom:5,noWrap:true,bounds:bounds,keepBuffer:3,attribution:'GTA VI Map Tiles (CC BY 4.0), gtadb.org and all contributors'}).addTo(map);
const renderer=L.canvas({padding:0.5});
const markers={};
const colors={Hotel:'#45e8ff',Residential:'#9b70ff',Retail:'#ff4fcb',Restaurant:'#ffd166',Transportation:'#63e6a5',Natural:'#79d7b2',Landmark:'#ffffff',Industrial:'#f39b62',Government:'#78a9ff',Leisure:'#ff8fd8'};
function escapeHtml(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
places.forEach(p=>{
 const color=colors[p.type]||'#45e8ff';
 const marker=L.circleMarker([p.y,p.x],{renderer,radius:3.1,color,weight:1,fillColor:color,fillOpacity:.88});
 marker.bindPopup('<div class="pin-name">'+escapeHtml(p.name)+'</div><div class="pin-meta">'+escapeHtml(p.type)+' · '+escapeHtml(p.area)+'</div><div class="pin-meta">'+escapeHtml(p.status)+'</div>');
 marker.on('click',()=>window.ReactNativeWebView&&window.ReactNativeWebView.postMessage(p.id));
 marker.addTo(map);markers[p.id]=marker;
});
window.focusLandmark=function(id){const p=places.find(x=>x.id===id);if(!p)return;map.setView([p.y,p.x],Math.max(4,map.getZoom()),{animate:true});if(markers[id])markers[id].openPopup();};
window.setCategory=function(category){places.forEach(p=>{const m=markers[p.id];if(m){if(category==='All'||p.type===category)m.addTo(map);else map.removeLayer(m);}})};
map.fitBounds([[-9500,-11500],[9500,11500]],{padding:[12,12]});
}
</script></body></html>\`;
const MAP_HTML_READY = MAP_HTML.replace('__DATA_JSON__', DATA_JSON);

function Chip({label,active,onPress}) { return <Pressable onPress={onPress} style={[s.chip,active&&s.chipActive]}><Text style={[s.chipText,active&&s.chipTextActive]}>{label}</Text></Pressable>; }

export default function App(){
  const [tab,setTab]=useState('Map'), [filter,setFilter]=useState('All'), [query,setQuery]=useState('');
  const [selected,setSelected]=useState(null), [saved,setSaved]=useState([]), [done,setDone]=useState([]);
  const [storageReady,setStorageReady]=useState(false);
  const mapRef=useRef(null);
  useEffect(()=>{(async()=>{try{const raw=await AsyncStorage.getItem('gta6-map-explorer-progress-v1');if(raw){const data=JSON.parse(raw);setSaved(Array.isArray(data.saved)?data.saved:[]);setDone(Array.isArray(data.done)?data.done:[]);}}catch(e){}finally{setStorageReady(true);}})();},[]);
  useEffect(()=>{if(storageReady)AsyncStorage.setItem('gta6-map-explorer-progress-v1',JSON.stringify({saved,done})).catch(()=>{});},[saved,done,storageReady]);
  useEffect(()=>{if(mapRef.current)mapRef.current.injectJavaScript('window.setCategory && window.setCategory('+JSON.stringify(filter)+'); true;');},[filter]);
  const filtered=useMemo(()=>SEED.filter(m=>(filter==='All'||m.type===filter)&&(\`\${m.name} \${m.area} \${m.type} \${m.id}\`).toLowerCase().includes(query.toLowerCase())),[filter,query]);
  const toggle=(arr,set,id)=>set(arr.includes(id)?arr.filter(x=>x!==id):[...arr,id]);
  const pct=SEED.length?Math.round(done.length/SEED.length*100):0;
  const focus=(m)=>{setSelected(m);mapRef.current?.injectJavaScript('window.focusLandmark && window.focusLandmark('+JSON.stringify(m.id)+'); true;');};
  return <SafeAreaView style={s.safe}><StatusBar barStyle="light-content" backgroundColor={C.bg}/>
    <View style={s.header}><View><Text style={s.eyebrow}>LEONIDA FIELD GUIDE</Text><Text style={s.logo}>GTA 6 <Text style={{color:C.cyan}}>MAP EXPLORER</Text></Text></View><View style={s.freePill}><Text style={s.freeText}>FREE</Text></View></View>
    <View style={s.tabs}>{['Map','Discoveries','Progress'].map(t=><Pressable key={t} onPress={()=>{setTab(t);setSelected(null)}} style={[s.tab,tab===t&&s.tabOn]}><Text style={[s.tabText,tab===t&&s.tabTextOn]}>{t}</Text></Pressable>)}</View>
    {tab==='Map'&&<View style={{flex:1}}>
      <View style={s.search}><Text style={{color:C.cyan,fontSize:17}}>⌕</Text><TextInput value={query} onChangeText={setQuery} placeholder="Search landmarks and areas..." placeholderTextColor={C.muted} style={s.searchInput}/></View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filters}>{FILTERS.map(f=><Chip key={f} label={f} active={filter===f} onPress={()=>setFilter(f)}/>)}</ScrollView>
      <View style={s.mapNotice}><Text style={s.mapNoticeText}>{SEED.length.toLocaleString()} COMMUNITY-MAPPED POINTS · YANIS 18 MAP TILES</Text></View>
      <View style={s.mapFrame}><WebView ref={mapRef} originWhitelist={['*']} source={{html:MAP_HTML_READY}} javaScriptEnabled domStorageEnabled onMessage={e=>{const m=SEED.find(x=>x.id===e.nativeEvent.data);if(m)setSelected(m);}} style={{backgroundColor:'#101c32'}} /></View>
      {selected?<View style={s.detail}><View style={{flex:1}}><Text style={s.detailType}>{selected.type.toUpperCase()} • {selected.status.toUpperCase()}</Text><Text style={s.detailTitle}>{selected.name}</Text><Text style={s.detailDesc}>{selected.area} — {selected.description}</Text></View><View style={{gap:8}}><Pressable onPress={()=>toggle(saved,setSaved,selected.id)} style={s.smallBtn}><Text style={s.smallBtnText}>{saved.includes(selected.id)?'★ Saved':'☆ Save'}</Text></Pressable><Pressable onPress={()=>toggle(done,setDone,selected.id)} style={s.smallBtn}><Text style={s.smallBtnText}>{done.includes(selected.id)?'✓ Found':'Mark found'}</Text></Pressable></View></View>:<View style={s.hint}><Text style={s.hintText}>Tap a map pin or a result below to see details. Community map data may be incomplete or misplaced.</Text></View>}
      <ScrollView style={{maxHeight:105}} keyboardShouldPersistTaps="handled">{filtered.slice(0,20).map(m=><Pressable key={m.id} style={s.listCard} onPress={()=>focus(m)}><Text style={s.listTitle}>{m.name}</Text><Text style={s.listMeta}>{m.type} · {m.area} · {m.status}</Text></Pressable>)}</ScrollView>
    </View>}
    {tab==='Discoveries'&&<ScrollView contentContainerStyle={s.page}><Text style={s.sectionTitle}>YOUR DISCOVERIES</Text><Text style={s.subTitle}>Saved locations and places you have found.</Text><Text style={s.sectionLabel}>SAVED ({saved.length})</Text>{SEED.filter(m=>saved.includes(m.id)).map(m=><View key={m.id} style={s.listCard}><Text style={s.listTitle}>{m.name}</Text><Text style={s.listMeta}>{m.type} · {m.area}</Text></View>)}{saved.length===0&&<Text style={s.empty}>No saved locations yet. Browse the map and save places.</Text>}<Text style={s.sectionLabel}>FOUND ({done.length})</Text>{SEED.filter(m=>done.includes(m.id)).map(m=><View key={m.id} style={s.listCard}><Text style={s.listTitle}>✓ {m.name}</Text></View>)}{done.length===0&&<Text style={s.empty}>Your completed discoveries will appear here.</Text>}</ScrollView>}
    {tab==='Progress'&&<ScrollView contentContainerStyle={s.page}><Text style={s.sectionTitle}>COMPLETION TRACKER</Text><Text style={s.subTitle}>Keep track of what you have discovered.</Text><View style={s.progressCard}><Text style={s.progressNumber}>{pct}%</Text><Text style={s.progressLabel}>COMMUNITY LANDMARKS FOUND</Text><View style={s.progressTrack}><View style={[s.progressFill,{width:\`\${pct}%\`}]}/></View><Text style={s.listMeta}>{done.length} of {SEED.length} imported landmarks marked found</Text></View></ScrollView>}
    <View style={s.footer}><Text style={s.footerText}>UNOFFICIAL FAN-MADE COMPANION • NOT AFFILIATED WITH ROCKSTAR GAMES</Text><Text style={s.footerText}>MAP DATA & TILES: GTADB.ORG AND CONTRIBUTORS · CC BY 4.0</Text></View>
  </SafeAreaView>;
}
const s=StyleSheet.create({safe:{flex:1,backgroundColor:C.bg},header:{paddingHorizontal:18,paddingTop:10,paddingBottom:14,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},eyebrow:{fontSize:9,letterSpacing:2,color:C.pink,fontWeight:'800'},logo:{fontSize:19,fontWeight:'900',color:C.white,letterSpacing:.3,marginTop:3},freePill:{borderWidth:1,borderColor:C.green,borderRadius:20,paddingHorizontal:12,paddingVertical:5},freeText:{color:C.green,fontWeight:'900',fontSize:10,letterSpacing:1},tabs:{flexDirection:'row',marginHorizontal:16,backgroundColor:C.panel,borderRadius:12,padding:4,marginBottom:10},tab:{flex:1,paddingVertical:10,alignItems:'center',borderRadius:9},tabOn:{backgroundColor:C.panel2,borderWidth:1,borderColor:C.cyan},tabText:{color:C.muted,fontWeight:'700',fontSize:12},tabTextOn:{color:C.cyan},search:{marginHorizontal:16,backgroundColor:C.panel,borderRadius:12,borderWidth:1,borderColor:'#252D4B',paddingHorizontal:12,flexDirection:'row',alignItems:'center',gap:8},searchInput:{height:42,color:C.white,flex:1,fontSize:12},filters:{paddingHorizontal:16,paddingVertical:10,gap:7},chip:{borderRadius:18,paddingHorizontal:13,paddingVertical:7,backgroundColor:C.panel,borderWidth:1,borderColor:'#252D4B'},chipActive:{backgroundColor:'#202D4C',borderColor:C.cyan},chipText:{color:C.muted,fontSize:11,fontWeight:'700'},chipTextActive:{color:C.cyan},mapFrame:{flex:1,minHeight:240,marginHorizontal:12,borderRadius:16,overflow:'hidden',borderWidth:1,borderColor:'#29415E'},mapNotice:{marginHorizontal:14,marginBottom:5,alignItems:'center'},mapNoticeText:{fontSize:8,color:C.yellow,fontWeight:'900',letterSpacing:.8},hint:{padding:7,alignItems:'center'},hintText:{color:C.muted,fontSize:10,textAlign:'center'},detail:{margin:10,marginBottom:4,padding:10,borderRadius:14,backgroundColor:C.panel,borderWidth:1,borderColor:C.pink,flexDirection:'row',gap:10,alignItems:'center'},detailType:{fontSize:7,color:C.cyan,fontWeight:'900',letterSpacing:.5},detailTitle:{fontSize:15,color:C.white,fontWeight:'900',marginTop:3},detailDesc:{fontSize:9,color:C.muted,marginTop:3,lineHeight:13},smallBtn:{paddingHorizontal:10,paddingVertical:8,borderRadius:8,backgroundColor:C.panel2,borderWidth:1,borderColor:'#344267'},smallBtnText:{color:C.white,fontSize:10,fontWeight:'800'},page:{padding:18,paddingBottom:30},sectionTitle:{fontSize:22,color:C.white,fontWeight:'900',letterSpacing:.5},subTitle:{fontSize:12,color:C.muted,marginTop:5,marginBottom:20},sectionLabel:{fontSize:10,color:C.cyan,fontWeight:'900',letterSpacing:1.5,marginTop:12,marginBottom:8},listCard:{backgroundColor:C.panel,borderRadius:11,padding:11,marginBottom:6,borderWidth:1,borderColor:'#252D4B'},listTitle:{color:C.white,fontWeight:'800',fontSize:12},listMeta:{color:C.muted,fontSize:9,marginTop:4},empty:{color:C.muted,fontSize:11,lineHeight:17,marginBottom:12},progressCard:{backgroundColor:C.panel,borderRadius:16,padding:18,borderWidth:1,borderColor:C.pink,alignItems:'center',marginBottom:18},progressNumber:{fontSize:44,color:C.cyan,fontWeight:'900'},progressLabel:{fontSize:9,color:C.pink,fontWeight:'900',letterSpacing:1.5,marginBottom:14},progressTrack:{height:9,backgroundColor:'#29314E',borderRadius:10,width:'100%',overflow:'hidden'},progressFill:{height:9,backgroundColor:C.cyan,borderRadius:10},footer:{paddingVertical:6,alignItems:'center',gap:3},footerText:{fontSize:6.5,color:'#69728F',letterSpacing:.45,fontWeight:'800',textAlign:'center'}});
