import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SafeAreaView, View, Text, TextInput, ScrollView, Pressable, StatusBar, StyleSheet, Image, PanResponder, Linking } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LANDMARKS from './assets/landmarks';
import LOOT_REPORTS from './assets/loot.json';

const C={bg:'#090B18',panel:'#14182B',panel2:'#1C2340',cyan:'#45E8FF',pink:'#FF4FCB',white:'#F5F7FF',muted:'#929BB8',green:'#63E6A5',yellow:'#FFD166'};
const MAP_W=32768, ZERO=16384, TILE=256, TILESET='yanis,18';
const RANGES={0:{x0:0,x1:3,y0:0,y1:3},1:{x0:1,x1:6,y0:1,y1:6},2:{x0:2,x1:12,y0:2,y1:12},3:{x0:5,x1:25,y0:5,y1:24},4:{x0:10,x1:51,y0:10,y1:49},5:{x0:21,x1:103,y0:21,y1:99}};
const SEED=LANDMARKS.map(m=>({...m,id:String(m.id)}));
const isGenericLandmark=m=>/^(mapped landmark|unnamed landmark)(\\s|$)/i.test((m.name||'').trim());
const PIN_FILTERS=['All pins','Named places','Unidentified pins'];
const FILTERS=['All',...Array.from(new Set(SEED.map(m=>m.type))).sort()];

function MapCanvas({markers,onSelect,selected,onZoomChange}){
 const [size,setSize]=useState({w:360,h:420});
 const [center,setCenter]=useState({x:-4000,y:2000});
 const [zoom,setZoom]=useState(2.5);
 const centerRef=useRef(center); centerRef.current=center;
 const zoomRef=useRef(zoom); zoomRef.current=zoom;
 const start=useRef(center);
 const scale=Math.pow(2,zoom-5);
 const tileZ=Math.min(5,Math.max(0,Math.ceil(zoom)));
 const tileScale=Math.pow(2,tileZ-5);
 const displayTile=TILE*Math.pow(2,zoom-tileZ);
 const cpx=(center.x+ZERO)*scale;
 const cpy=(ZERO-center.y)*scale;
 const left=Math.floor((cpx-size.w/2)/displayTile);
 const right=Math.floor((cpx+size.w/2)/displayTile);
 const top=Math.floor((cpy-size.h/2)/displayTile);
 const bottom=Math.floor((cpy+size.h/2)/displayTile);
 const range=RANGES[tileZ];
 const tiles=[];
 for(let y=Math.max(top,range.y0);y<=Math.min(bottom,range.y1);y++){
  for(let x=Math.max(left,range.x0);x<=Math.min(right,range.x1);x++){
   tiles.push({x,y,key:`${tileZ}-${x}-${y}`,left:x*displayTile-cpx+size.w/2,top:y*displayTile-cpy+size.h/2,url:`https://raw.githubusercontent.com/rolux/gtadb.org/main/maps/tiles/6/${TILESET}/${tileZ}/${tileZ},${y},${x}.jpg`});
  }
 }
 const visible=markers.filter(m=>{const x=(m.x-center.x)*scale+size.w/2,y=(center.y-m.y)*scale+size.h/2;return x>-12&&x<size.w+12&&y>-12&&y<size.h+12;});
 const responder=useRef(null);
 if(!responder.current) responder.current=PanResponder.create({
  onStartShouldSetPanResponder:()=>false,
  onMoveShouldSetPanResponder:(_,g)=>Math.abs(g.dx)+Math.abs(g.dy)>3,
  onPanResponderGrant:()=>{start.current=centerRef.current;},
  onPanResponderMove:(_,g)=>{const sc=Math.pow(2,zoomRef.current-5);setCenter({x:start.current.x-g.dx/sc,y:start.current.y+g.dy/sc});},
 });
 const zoomBy=(delta)=>{const next=Math.max(0,Math.min(5,Number((zoom+delta).toFixed(2))));setZoom(next);onZoomChange?.(next);};
 return <View style={s.mapFrame} onLayout={e=>setSize({w:e.nativeEvent.layout.width,h:e.nativeEvent.layout.height})} {...responder.current.panHandlers}>
  {tiles.map(t=><Image key={t.key} source={{uri:t.url}} resizeMode="stretch" style={{position:'absolute',left:t.left,top:t.top,width:displayTile,height:displayTile}} />)}
  {visible.map(m=>{const x=(m.x-center.x)*scale+size.w/2,y=(center.y-m.y)*scale+size.h/2;const active=selected?.id===m.id;return <Pressable key={m.id} onPress={()=>onSelect(m)} style={[s.marker,{left:x-7,top:y-7,backgroundColor:active?C.pink:C.cyan,borderColor:active?C.white:'#07101F',width:active?16:11,height:active?16:11}]}/>;})}
  <View pointerEvents="none" style={s.mapAttribution}><Text style={s.mapAttributionText}>MAP TILES: GTADB.ORG • CC BY 4.0</Text></View>
  <View style={s.zoomControls}><Pressable onPress={()=>zoomBy(.5)} style={s.zoomButton}><Text style={s.zoomText}>＋</Text></Pressable><Pressable onPress={()=>zoomBy(-.5)} style={s.zoomButton}><Text style={s.zoomText}>−</Text></Pressable></View>
  <View pointerEvents="none" style={s.mapScale}><Text style={s.mapScaleText}>DRAG TO EXPLORE • ZOOM {zoom.toFixed(1)}×</Text></View>
 </View>;
}
function Chip({label,active,onPress}){return <Pressable onPress={onPress} style={[s.chip,active&&s.chipActive]}><Text style={[s.chipText,active&&s.chipTextActive]}>{label}</Text></Pressable>;}

export default function App(){
 const [tab,setTab]=useState('Map'),[filter,setFilter]=useState('All'),[query,setQuery]=useState(''),[pinKind,setPinKind]=useState('All pins');
 const [selected,setSelected]=useState(null),[selectedLoot,setSelectedLoot]=useState(null),[saved,setSaved]=useState([]),[done,setDone]=useState([]),[storageReady,setStorageReady]=useState(false);
 useEffect(()=>{(async()=>{try{const raw=await AsyncStorage.getItem('gta6-map-explorer-progress-v1');if(raw){const d=JSON.parse(raw);setSaved(Array.isArray(d.saved)?d.saved:[]);setDone(Array.isArray(d.done)?d.done:[]);}}catch(e){}finally{setStorageReady(true);}})();},[]);
 useEffect(()=>{if(storageReady)AsyncStorage.setItem('gta6-map-explorer-progress-v1',JSON.stringify({saved,done})).catch(()=>{});},[saved,done,storageReady]);
 const filtered=useMemo(()=>SEED.filter(m=>(filter==='All'||m.type===filter)&&(pinKind==='All pins'||(pinKind==='Named places'?!isGenericLandmark(m):isGenericLandmark(m)))&&(`${m.name} ${m.area} ${m.type} ${m.id} ${m.tags.join(' ')}`).toLowerCase().includes(query.toLowerCase())),[filter,pinKind,query]);
 const toggle=(arr,set,id)=>set(arr.includes(id)?arr.filter(x=>x!==id):[...arr,id]);
 const pct=SEED.length?Math.round(done.length/SEED.length*100):0;
 return <SafeAreaView style={s.safe}><StatusBar barStyle="light-content" backgroundColor={C.bg}/>
  <View style={s.header}><View><Text style={s.eyebrow}>LEONIDA FIELD GUIDE</Text><Text style={s.logo}>GTA 6 <Text style={{color:C.cyan}}>MAP EXPLORER</Text></Text></View><View style={s.freePill}><Text style={s.freeText}>FREE</Text></View></View>
  <View style={s.tabs}>{['Map','Discoveries','Progress'].map(t=><Pressable key={t} onPress={()=>{setTab(t);setSelected(null);setSelectedLoot(null)}} style={[s.tab,tab===t&&s.tabOn]}><Text style={[s.tabText,tab===t&&s.tabTextOn]}>{t}</Text></Pressable>)}</View>
  {tab==='Map'&&<View style={{flex:1}}>
   <View style={s.search}><Text style={{color:C.cyan,fontSize:17}}>⌕</Text><TextInput value={query} onChangeText={setQuery} placeholder="Search landmarks and areas..." placeholderTextColor={C.muted} style={s.searchInput}/></View>
   <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filters}>{PIN_FILTERS.map(f=><Chip key={f} label={f} active={pinKind===f} onPress={()=>setPinKind(f)}/>)}</ScrollView>
   <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[s.filters,{paddingTop:0}]}>{FILTERS.map(f=><Chip key={f} label={f} active={filter===f} onPress={()=>setFilter(f)}/>)}</ScrollView>
   <View style={s.mapNotice}><Text style={s.mapNoticeText}>{filtered.length.toLocaleString()} LANDMARKS • COMMUNITY-MAPPED DATA</Text></View>
   <MapCanvas markers={filtered} selected={selected} onSelect={setSelected}/>
   {selected?<View style={s.detail}><View style={{flex:1}}><Text style={s.detailType}>{isGenericLandmark(selected)?'UNIDENTIFIED COMMUNITY PIN':'NAMED COMMUNITY PLACE'} • {selected.status.toUpperCase()}</Text>
   <Text style={s.detailDesc}>Category: {selected.type}</Text><Text style={s.detailTitle}>{selected.name}</Text><Text style={s.detailDesc}>In-game area: {selected.area || 'Unknown'} · X: {selected.x.toFixed(1)} · Y: {selected.y.toFixed(1)}</Text><Text style={s.detailDesc}>{selected.tags?.length ? `Dataset tags: ${selected.tags.join(', ')}` : 'No additional tags supplied'}</Text><Text style={s.detailDesc}>{isGenericLandmark(selected)?'The source does not provide an in-game place name.':'Name supplied by the community map; not independently verified.'}</Text></View><View style={{gap:8}}><Pressable onPress={()=>toggle(saved,setSaved,selected.id)} style={s.smallBtn}><Text style={s.smallBtnText}>{saved.includes(selected.id)?'★ Saved':'☆ Save'}</Text></Pressable><Pressable onPress={()=>toggle(done,setDone,selected.id)} style={s.smallBtn}><Text style={s.smallBtnText}>{done.includes(selected.id)?'✓ Found':'Mark found'}</Text></Pressable></View></View>:<View style={s.hint}><Text style={s.hintText}>Drag the map to explore. Tap a pin or search result to see its details.</Text></View>}
   <ScrollView style={{maxHeight:115}} keyboardShouldPersistTaps="handled">{filtered.slice(0,20).map(m=><Pressable key={m.id} style={s.listCard} onPress={()=>setSelected(m)}><Text style={s.listTitle}>{m.name}</Text><Text style={s.listMeta}>{m.type} · {m.area} · {m.status}</Text></Pressable>)}</ScrollView>
  </View>}
  {tab==='Discoveries'&&<ScrollView contentContainerStyle={s.page}><Text style={s.sectionTitle}>YOUR DISCOVERIES</Text><Text style={s.subTitle}>Saved locations and places you have found.</Text><Text style={s.sectionLabel}>SAVED ({saved.length})</Text>{SEED.filter(m=>saved.includes(m.id)).map(m=><View key={m.id} style={s.listCard}><Text style={s.listTitle}>{m.name}</Text><Text style={s.listMeta}>{m.type} · {m.area}</Text></View>)}{saved.length===0&&<Text style={s.empty}>No saved locations yet. Browse the map and save places.</Text>}<Text style={s.sectionLabel}>FOUND ({done.length})</Text>{SEED.filter(m=>done.includes(m.id)).map(m=><View key={m.id} style={s.listCard}><Text style={s.listTitle}>✓ {m.name}</Text></View>)}{done.length===0&&<Text style={s.empty}>Your completed discoveries will appear here.</Text>}<Text style={s.sectionLabel}>COMMUNITY-REPORTED LOOT & DISCOVERIES ({LOOT_REPORTS.length})</Text><Text style={s.empty}>These reports come from community walkthroughs and are not independently verified. They have no exact map coordinates, so they are not shown as map pins.</Text>{LOOT_REPORTS.map(item=><View key={item.id}><Pressable style={s.listCard} onPress={()=>setSelectedLoot(selectedLoot?.id===item.id?null:item)}><Text style={s.listTitle}>{item.name}</Text><Text style={s.listMeta}>{item.category} · {item.region} · {item.verification}</Text><Text style={s.listMeta}>{selectedLoot?.id===item.id?'Tap to collapse':'Tap to view report details'}</Text></Pressable>{selectedLoot?.id===item.id&&<View style={s.lootDetail}><Text style={s.detailDesc}>{item.summary}</Text><Text style={s.lootLabel}>REPORTED REWARD</Text><Text style={s.detailDesc}>{item.reward}</Text><Text style={s.lootLabel}>REPORTED LOCATION</Text><Text style={s.detailDesc}>{item.location}</Text><Text style={s.lootLabel}>REQUIREMENTS</Text><Text style={s.detailDesc}>{item.requirements}</Text><Text style={s.detailDesc}>{item.pinAccuracy}</Text><Pressable onPress={()=>Linking.openURL(item.sourceUrls[0])} style={s.smallBtn}><Text style={s.smallBtnText}>Open source walkthrough ↗</Text></Pressable></View>}</View>)}</ScrollView>}
  {tab==='Progress'&&<ScrollView contentContainerStyle={s.page}><Text style={s.sectionTitle}>COMPLETION TRACKER</Text><Text style={s.subTitle}>Keep track of what you have discovered.</Text><View style={s.progressCard}><Text style={s.progressNumber}>{pct}%</Text><Text style={s.progressLabel}>COMMUNITY LANDMARKS FOUND</Text><View style={s.progressTrack}><View style={[s.progressFill,{width:`${pct}%`}]}/></View><Text style={s.listMeta}>{done.length} of {SEED.length} imported landmarks marked found</Text></View></ScrollView>}
  <View style={s.footer}><Text style={s.footerText}>UNOFFICIAL FAN-MADE COMPANION • NOT AFFILIATED WITH ROCKSTAR GAMES</Text><Text style={s.footerText}>LANDMARKS & MAP TILES: GTADB.ORG AND CONTRIBUTORS (CC BY 4.0)</Text></View>
 </SafeAreaView>;
}
const s=StyleSheet.create({safe:{flex:1,backgroundColor:C.bg},header:{paddingHorizontal:18,paddingTop:10,paddingBottom:14,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},eyebrow:{fontSize:9,letterSpacing:2,color:C.pink,fontWeight:'800'},logo:{fontSize:19,fontWeight:'900',color:C.white,letterSpacing:.3,marginTop:3},freePill:{borderWidth:1,borderColor:C.green,borderRadius:20,paddingHorizontal:12,paddingVertical:5},freeText:{color:C.green,fontWeight:'900',fontSize:10,letterSpacing:1},tabs:{flexDirection:'row',marginHorizontal:16,backgroundColor:C.panel,borderRadius:12,padding:4,marginBottom:10},tab:{flex:1,paddingVertical:10,alignItems:'center',borderRadius:9},tabOn:{backgroundColor:C.panel2,borderWidth:1,borderColor:C.cyan},tabText:{color:C.muted,fontWeight:'700',fontSize:12},tabTextOn:{color:C.cyan},search:{marginHorizontal:16,backgroundColor:C.panel,borderRadius:12,borderWidth:1,borderColor:'#252D4B',paddingHorizontal:12,flexDirection:'row',alignItems:'center',gap:8},searchInput:{height:42,color:C.white,flex:1,fontSize:12},filters:{paddingHorizontal:16,paddingVertical:10,gap:7},chip:{borderRadius:18,paddingHorizontal:13,paddingVertical:7,backgroundColor:C.panel,borderWidth:1,borderColor:'#252D4B'},chipActive:{backgroundColor:'#202D4C',borderColor:C.cyan},chipText:{color:C.muted,fontSize:11,fontWeight:'700'},chipTextActive:{color:C.cyan},mapFrame:{flex:1,marginHorizontal:12,borderRadius:16,overflow:'hidden',borderWidth:1,borderColor:'#29415E',minHeight:230,backgroundColor:'#10233B'},mapNotice:{marginHorizontal:14,marginBottom:5,alignItems:'center'},mapNoticeText:{fontSize:8,color:C.yellow,fontWeight:'900',letterSpacing:.8},zoomControls:{position:'absolute',right:10,top:10,gap:6},zoomButton:{width:34,height:34,borderRadius:9,backgroundColor:'#080D1DDD',borderWidth:1,borderColor:C.cyan,alignItems:'center',justifyContent:'center'},zoomText:{color:C.cyan,fontSize:21,fontWeight:'800',lineHeight:24},mapAttribution:{position:'absolute',left:8,bottom:8,backgroundColor:'#080D1BCC',paddingHorizontal:7,paddingVertical:5,borderRadius:5},mapAttributionText:{fontSize:7,color:C.white,fontWeight:'800'},mapScale:{position:'absolute',left:8,top:8,backgroundColor:'#080D1BCC',paddingHorizontal:7,paddingVertical:5,borderRadius:5},mapScaleText:{fontSize:7,color:C.yellow,fontWeight:'800'},marker:{position:'absolute',borderRadius:10,borderWidth:1.5},hint:{padding:8,alignItems:'center'},hintText:{color:C.muted,fontSize:10},detail:{margin:10,marginBottom:4,padding:11,borderRadius:14,backgroundColor:C.panel,borderWidth:1,borderColor:C.pink,flexDirection:'row',gap:10,alignItems:'center'},lootDetail:{marginHorizontal:12,marginTop:-2,marginBottom:8,padding:12,borderRadius:10,backgroundColor:C.panel2,borderWidth:1,borderColor:'#344267',gap:5},lootLabel:{fontSize:8,color:C.cyan,fontWeight:'900',letterSpacing:1,marginTop:5},detailType:{fontSize:8,color:C.cyan,fontWeight:'900',letterSpacing:1},detailTitle:{fontSize:15,color:C.white,fontWeight:'900',marginTop:3},detailDesc:{fontSize:9,color:C.muted,marginTop:3,lineHeight:14},smallBtn:{paddingHorizontal:9,paddingVertical:8,borderRadius:8,backgroundColor:C.panel2,borderWidth:1,borderColor:'#344267'},smallBtnText:{color:C.white,fontSize:10,fontWeight:'800'},listCard:{backgroundColor:C.panel,borderRadius:10,padding:10,marginHorizontal:12,marginBottom:6,borderWidth:1,borderColor:'#252D4B'},listTitle:{color:C.white,fontWeight:'800',fontSize:12},listMeta:{color:C.muted,fontSize:9,marginTop:3},page:{padding:18,paddingBottom:30},sectionTitle:{fontSize:22,color:C.white,fontWeight:'900',letterSpacing:.5},subTitle:{fontSize:12,color:C.muted,marginTop:5,marginBottom:20},sectionLabel:{fontSize:10,color:C.cyan,fontWeight:'900',letterSpacing:1.5,marginTop:12,marginBottom:8},empty:{color:C.muted,fontSize:11,lineHeight:17,marginBottom:12},progressCard:{backgroundColor:C.panel,borderRadius:16,padding:18,borderWidth:1,borderColor:C.pink,alignItems:'center',marginBottom:18},progressNumber:{fontSize:44,color:C.cyan,fontWeight:'900'},progressLabel:{fontSize:9,color:C.pink,fontWeight:'900',letterSpacing:1.5,marginBottom:14},progressTrack:{height:9,backgroundColor:'#29314E',borderRadius:10,width:'100%',overflow:'hidden'},progressFill:{height:9,backgroundColor:C.cyan,borderRadius:10},footer:{paddingVertical:7,alignItems:'center',gap:3},footerText:{fontSize:6.5,color:'#69728F',letterSpacing:.45,fontWeight:'800',textAlign:'center'}});
