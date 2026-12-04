import React, {useEffect,useMemo,useRef,useState} from 'react';
import {SafeAreaView,View,Text,TextInput,ScrollView,Pressable,StatusBar,StyleSheet,Image,PanResponder,useWindowDimensions,Linking} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const C={bg:'#090B18',panel:'#14182B',panel2:'#1C2340',cyan:'#45E8FF',pink:'#FF4FCB',purple:'#9B70FF',white:'#F5F7FF',muted:'#929BB8',green:'#63E6A5',yellow:'#FFD166'};
const LANDMARKS=require('./assets/gtadb-landmarks.json');
const LOOT=require('./assets/loot.json');
const TILESET='yanis,18';
const TILE_RANGES=[[[0,0],[3,3]],[[1,1],[6,6]],[[2,2],[12,12]],[[5,5],[25,24]],[[10,10],[51,49]],[[21,21],[103,99]]];
const TYPES=['All',...Array.from(new Set(LANDMARKS.map(m=>m.type))).sort()];
const LOOT_CATEGORIES=['All',...Array.from(new Set(LOOT.map(m=>m.category))).sort()];
const mppx=z=>Math.pow(2,z-5);
const tileUrl=(z,x,y)=>'https://raw.githubusercontent.com/rolux/gtadb.org/main/maps/tiles/6/yanis%2C18/'+z+'/'+z+','+y+','+x+'.jpg';

function Chip({label,active,onPress}){return <Pressable onPress={onPress} style={[s.chip,active&&s.chipActive]}><Text style={[s.chipText,active&&s.chipTextActive]}>{label}</Text></Pressable>}

function TileMap({items,onSelect,selectedId}){
 const {width:screenWidth}=useWindowDimensions();
 const [size,setSize]=useState({width:screenWidth-24,height:390});
 const [zoom,setZoom]=useState(1);
 const [drag,setDrag]=useState({x:0,y:0});
 const [center,setCenter]=useState({x:-4000,y:2000});
 const centerRef=useRef(center); centerRef.current=center;
 const zoomRef=useRef(zoom); zoomRef.current=zoom;
 const pan=useRef({x:0,y:0});
 const scale=mppx(zoom);
 const centerPxX=(center.x+16384)*scale;
 const centerPxY=(16384-center.y)*scale;
 const left=centerPxX-size.width/2, top=centerPxY-size.height/2;
 const x0=Math.max(TILE_RANGES[zoom][0][0],Math.floor(left/256)-1);
 const x1=Math.min(TILE_RANGES[zoom][1][0],Math.floor((left+size.width)/256)+1);
 const y0=Math.max(TILE_RANGES[zoom][0][1],Math.floor(top/256)-1);
 const y1=Math.min(TILE_RANGES[zoom][1][1],Math.floor((top+size.height)/256)+1);
 const tiles=[];
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)tiles.push({x,y,key:zoom+'-'+x+'-'+y,left:x*256-left,top:y*256-top});
 const visible=items.filter(m=>{
  const px=(m.x+16384)*scale-left,py=(16384-m.y)*scale-top;
  return px>-30&&px<size.width+30&&py>-30&&py<size.height+30;
 }).slice(0,350);
 const responder=useMemo(()=>PanResponder.create({
  onStartShouldSetPanResponder:()=>false,
  onMoveShouldSetPanResponder:(_,g)=>Math.abs(g.dx)>3||Math.abs(g.dy)>3,
  onPanResponderGrant:()=>{pan.current={x:0,y:0};setDrag({x:0,y:0})},
  onPanResponderMove:(_,g)=>{pan.current={x:g.dx,y:g.dy};setDrag({x:g.dx,y:g.dy})},
  onPanResponderRelease:(_,g)=>{
   const z=zoomRef.current, f=mppx(z), c=centerRef.current;
   setCenter({x:c.x-g.dx/f,y:c.y+g.dy/f});
   pan.current={x:0,y:0};
   setDrag({x:0,y:0});
  }
 }),[]);
 const zoomBy=delta=>setZoom(z=>Math.max(0,Math.min(5,z+delta)));
 return <View style={s.mapFrame} onLayout={e=>setSize({width:e.nativeEvent.layout.width,height:e.nativeEvent.layout.height})} {...responder.panHandlers}>
  <View style={[s.tileSurface,{transform:[{translateX:drag.x},{translateY:drag.y}]}]}>
   {tiles.map(t=><Image key={t.key} source={{uri:tileUrl(zoom,t.x,t.y)}} resizeMode="stretch" style={{position:'absolute',width:256,height:256,left:t.left,top:t.top}} onError={()=>{}}/>)}
   {visible.map(m=>{
    const px=(m.x+16384)*scale-left,py=(16384-m.y)*scale-top;
    const active=m.id===selectedId;
    return <Pressable key={m.id} onPress={()=>onSelect(m)} style={[s.pin,{left:px-7,top:py-7,backgroundColor:active?C.pink:C.cyan,borderColor:active?C.white:'#07111F'}]}><View style={s.pinCore}/></Pressable>
   })}
  </View>
  <View style={s.mapControls}><Pressable onPress={()=>zoomBy(1)} style={s.zoomButton}><Text style={s.zoomText}>＋</Text></Pressable><Pressable onPress={()=>zoomBy(-1)} style={s.zoomButton}><Text style={s.zoomText}>−</Text></Pressable><Pressable onPress={()=>{setCenter({x:-4000,y:2000});setZoom(1)}} style={s.zoomButton}><Text style={s.homeText}>⌂</Text></Pressable></View>
  <View style={s.mapTag}><Text style={s.mapTagText}>GTADB COMMUNITY MAP • ZOOM {zoom}</Text></View>
 </View>
}

export default function App(){
 const [tab,setTab]=useState('Map'),[filter,setFilter]=useState('All'),[query,setQuery]=useState('');
 const [selected,setSelected]=useState(null),[saved,setSaved]=useState([]),[done,setDone]=useState([]),[lootFound,setLootFound]=useState([]),[lootCategory,setLootCategory]=useState('All'),[lootQuery,setLootQuery]=useState(''),[storageReady,setStorageReady]=useState(false);
 useEffect(()=>{(async()=>{try{const raw=await AsyncStorage.getItem('gta6-map-explorer-progress-v1');if(raw){const d=JSON.parse(raw);setSaved(Array.isArray(d.saved)?d.saved:[]);setDone(Array.isArray(d.done)?d.done:[]);setLootFound(Array.isArray(d.lootFound)?d.lootFound:[]);}}catch(e){}finally{setStorageReady(true)}})()},[]);
 useEffect(()=>{if(storageReady)AsyncStorage.setItem('gta6-map-explorer-progress-v1',JSON.stringify({saved,done,lootFound})).catch(()=>{})},[saved,done,lootFound,storageReady]);
 const filtered=useMemo(()=>LANDMARKS.filter(m=>(filter==='All'||m.type===filter)&&(`${m.name} ${m.area} ${m.type} ${m.id} ${(m.tags||[]).join(' ')}`).toLowerCase().includes(query.toLowerCase())),[filter,query]);
 const toggle=(arr,set,id)=>set(arr.includes(id)?arr.filter(x=>x!==id):[...arr,id]);
 const pct=LANDMARKS.length?Math.round(done.length/LANDMARKS.length*100):0;
 const lootPct=LOOT.length?Math.round(lootFound.length/LOOT.length*100):0;
 const lootFiltered=useMemo(()=>LOOT.filter(item=>(lootCategory==='All'||item.category===lootCategory)&&[item.name,item.region,item.location,item.category,item.summary,item.reward].join(' ').toLowerCase().includes(lootQuery.toLowerCase())),[lootCategory,lootQuery]);
 return <SafeAreaView style={s.safe}><StatusBar barStyle="light-content" backgroundColor={C.bg}/>
  <View style={s.header}><View><Text style={s.eyebrow}>LEONIDA FIELD GUIDE</Text><Text style={s.logo}>GTA 6 <Text style={{color:C.cyan}}>MAP EXPLORER</Text></Text></View><View style={s.freePill}><Text style={s.freeText}>FREE</Text></View></View>
  <View style={s.tabs}>{['Map','Loot','Discoveries','Progress'].map(t=><Pressable key={t} onPress={()=>{setTab(t);setSelected(null)}} style={[s.tab,tab===t&&s.tabOn]}><Text style={[s.tabText,tab===t&&s.tabTextOn]}>{t}</Text></Pressable>)}</View>
  {tab==='Map'&&<View style={{flex:1}}>
   <View style={s.search}><Text style={{color:C.cyan,fontSize:17}}>⌕</Text><TextInput value={query} onChangeText={setQuery} placeholder="Search landmarks, districts, tags..." placeholderTextColor={C.muted} style={s.searchInput}/></View>
   <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filters}>{TYPES.map(f=><Chip key={f} label={f==='All'?f:f.replace(/^#/,'').replace(/-/g,' ')} active={filter===f} onPress={()=>setFilter(f)}/>)}</ScrollView>
   <View style={s.mapNotice}><Text style={s.mapNoticeText}>{filtered.length.toLocaleString()} MATCHING LANDMARKS • DRAG TO PAN • USE + / − TO ZOOM</Text></View>
   <TileMap items={filtered} onSelect={setSelected} selectedId={selected?.id}/>
   {selected?<View style={s.detail}><View style={{flex:1}}><Text style={s.detailType}>{selected.type.replace(/^#/,'').toUpperCase()} • {selected.verification.toUpperCase()}</Text><Text style={s.detailTitle}>{selected.name}</Text><Text style={s.detailDesc}>{selected.area} · Map coordinates {selected.x.toFixed(0)}, {selected.y.toFixed(0)}</Text>{selected.realWorldReference?<Text style={s.detailDesc}>Real-world reference: {selected.realWorldReference}</Text>:null}</View><View style={{gap:7}}><Pressable onPress={()=>toggle(saved,setSaved,selected.id)} style={s.smallBtn}><Text style={s.smallBtnText}>{saved.includes(selected.id)?'★ Saved':'☆ Save'}</Text></Pressable><Pressable onPress={()=>toggle(done,setDone,selected.id)} style={s.smallBtn}><Text style={s.smallBtnText}>{done.includes(selected.id)?'✓ Found':'Mark found'}</Text></Pressable></View></View>:<View style={s.hint}><Text style={s.hintText}>Tap a map pin or choose a result below to view its details.</Text></View>}
   <ScrollView style={{maxHeight:110}} keyboardShouldPersistTaps="handled">{filtered.slice(0,40).map(m=><Pressable key={m.id} style={s.listCard} onPress={()=>setSelected(m)}><Text style={s.listTitle}>{m.name}</Text><Text style={s.listMeta}>{m.type.replace(/^#/,'')} · {m.area} · {m.verification}</Text></Pressable>)}</ScrollView>
  </View>}
  {tab==='Loot'&&<ScrollView contentContainerStyle={s.page}><Text style={s.sectionTitle}>HIDDEN LOOT & SECRETS</Text><Text style={s.subTitle}>Cash stashes, weapon pickups, rare vehicles, collectibles and easter eggs.</Text><View style={s.search}><Text style={{color:C.cyan,fontSize:17}}>⌕</Text><TextInput value={lootQuery} onChangeText={setLootQuery} placeholder="Search reported loot..." placeholderTextColor={C.muted} style={s.searchInput}/></View><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filters}>{['All',...Array.from(new Set(LOOT.map(item=>item.category)))].map(category=><Chip key={category} label={category} active={lootCategory===category} onPress={()=>setLootCategory(category)}/>)}</ScrollView><View style={s.reportNotice}><Text style={s.reportNoticeTitle}>COMMUNITY REPORTS · NOT VERIFIED IN-GAME</Text><Text style={s.reportNoticeText}>{lootFiltered.length} of {LOOT.length} reports shown · {lootFound.length} marked found. Community walkthroughs are not independent in-game verification. Exact map pins are withheld when sources do not give precise coordinates.</Text></View>{lootFiltered.map(item=><View key={item.id} style={s.lootCard}><View style={s.lootTop}><Text style={s.lootTitle}>{item.name}</Text><Text style={s.lootStatus}>{item.verification}</Text></View><Text style={s.lootCategory}>{item.category}</Text><Text style={s.lootLocation}>{item.location} · {item.region}</Text><Text style={s.lootBody}>{item.summary}</Text>{item.reward?<Text style={s.lootReward}>Reported reward: {item.reward}</Text>:null}{item.requirements?<Text style={s.lootBody}>How to find: {item.requirements}</Text>:null}<Text style={s.lootAccuracy}>{item.pinAccuracy}</Text><Pressable onPress={()=>toggle(lootFound,setLootFound,item.id)} style={s.smallBtn}><Text style={s.smallBtnText}>{lootFound.includes(item.id)?'✓ FOUND':'MARK AS FOUND'}</Text></Pressable><View style={s.sourceRow}>{(item.sourceUrls||[]).map((url,i)=><Pressable key={url} onPress={()=>Linking.openURL(url).catch(()=>{})} style={s.sourceBtn}><Text style={s.sourceText}>SOURCE {i+1} ↗</Text></Pressable>)}</View></View>)}{lootFiltered.length===0?<Text style={s.empty}>No reports match that search. Try another term or choose All.</Text>:null}</ScrollView>}
  {tab==='Discoveries'&&<ScrollView contentContainerStyle={s.page}><Text style={s.sectionTitle}>YOUR DISCOVERIES</Text><Text style={s.subTitle}>Saved locations and places you have found. Progress stays on this device.</Text><Text style={s.sectionLabel}>SAVED ({saved.length})</Text>{LANDMARKS.filter(m=>saved.includes(m.id)).map(m=><View key={m.id} style={s.listCard}><Text style={s.listTitle}>{m.name}</Text><Text style={s.listMeta}>{m.type} · {m.area}</Text></View>)}{saved.length===0&&<Text style={s.empty}>No saved locations yet. Browse the map and save places.</Text>}<Text style={s.sectionLabel}>FOUND ({done.length})</Text>{LANDMARKS.filter(m=>done.includes(m.id)).map(m=><View key={m.id} style={s.listCard}><Text style={s.listTitle}>✓ {m.name}</Text></View>)}{done.length===0&&<Text style={s.empty}>Your completed discoveries will appear here.</Text>}<Text style={s.sectionLabel}>FOUND LOOT ({lootFound.length})</Text>{LOOT.filter(m=>lootFound.includes(m.id)).map(m=><View key={m.id} style={s.listCard}><Text style={s.listTitle}>✓ {m.name}</Text><Text style={s.listMeta}>{m.region} · {m.reward}</Text></View>)}{lootFound.length===0?<Text style={s.empty}>No reported loot marked found yet.</Text>:null}</ScrollView>}
  {tab==='Progress'&&<ScrollView contentContainerStyle={s.page}><Text style={s.sectionTitle}>COMPLETION TRACKER</Text><Text style={s.subTitle}>Track mapped landmarks you have visited.</Text><View style={s.progressCard}><Text style={s.progressNumber}>{pct}%</Text><Text style={s.progressLabel}>COMMUNITY LANDMARKS FOUND</Text><View style={s.progressTrack}><View style={[s.progressFill,{width:`${pct}%`}]}/></View><Text style={s.listMeta}>{done.length} of {LANDMARKS.length.toLocaleString()} imported landmarks marked found</Text></View><View style={s.progressCard}><Text style={s.progressNumber}>{lootPct}%</Text><Text style={s.progressLabel}>REPORTED LOOT CHECKLIST</Text><View style={s.progressTrack}><View style={[s.progressFill,{width:`${lootPct}%`}]}/></View><Text style={s.listMeta}>{lootFound.length} of {LOOT.length} reported finds marked found</Text></View></ScrollView>}
  <View style={s.footer}><Text style={s.footerText}>UNOFFICIAL FAN-MADE COMPANION • NOT AFFILIATED WITH ROCKSTAR GAMES</Text><Text style={s.footerText}>MAP DATA & TILES: GTADB.ORG AND CONTRIBUTORS • CC BY 4.0</Text></View>
 </SafeAreaView>
}
const s=StyleSheet.create({
 safe:{flex:1,backgroundColor:C.bg},header:{paddingHorizontal:18,paddingTop:8,paddingBottom:12,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},eyebrow:{fontSize:9,letterSpacing:2,color:C.pink,fontWeight:'800'},logo:{fontSize:19,fontWeight:'900',color:C.white,marginTop:3},freePill:{borderWidth:1,borderColor:C.green,borderRadius:20,paddingHorizontal:12,paddingVertical:5},freeText:{color:C.green,fontWeight:'900',fontSize:10,letterSpacing:1},tabs:{flexDirection:'row',marginHorizontal:16,backgroundColor:C.panel,borderRadius:12,padding:4,marginBottom:9},tab:{flex:1,paddingVertical:9,alignItems:'center',borderRadius:9},tabOn:{backgroundColor:C.panel2,borderWidth:1,borderColor:C.cyan},tabText:{color:C.muted,fontWeight:'700',fontSize:12},tabTextOn:{color:C.cyan},search:{marginHorizontal:16,backgroundColor:C.panel,borderRadius:12,borderWidth:1,borderColor:'#252D4B',paddingHorizontal:12,flexDirection:'row',alignItems:'center',gap:8},searchInput:{height:40,color:C.white,flex:1,fontSize:12},filters:{paddingHorizontal:16,paddingVertical:8,gap:7},chip:{borderRadius:18,paddingHorizontal:12,paddingVertical:7,backgroundColor:C.panel,borderWidth:1,borderColor:'#252D4B'},chipActive:{backgroundColor:'#202D4C',borderColor:C.cyan},chipText:{color:C.muted,fontSize:10,fontWeight:'700',textTransform:'capitalize'},chipTextActive:{color:C.cyan},mapNotice:{marginHorizontal:12,marginBottom:5,alignItems:'center'},mapNoticeText:{fontSize:8,color:C.yellow,fontWeight:'900',letterSpacing:.6},mapFrame:{flex:1,marginHorizontal:12,borderRadius:15,overflow:'hidden',borderWidth:1,borderColor:'#29415E',minHeight:220,backgroundColor:'#10233A'},tileSurface:{...StyleSheet.absoluteFillObject},mapControls:{position:'absolute',right:9,top:9,gap:6},zoomButton:{width:34,height:34,borderRadius:9,backgroundColor:'#080D1DDD',borderWidth:1,borderColor:C.cyan,alignItems:'center',justifyContent:'center'},zoomText:{color:C.cyan,fontSize:21,fontWeight:'800',lineHeight:24},homeText:{color:C.cyan,fontSize:18,fontWeight:'800'},mapTag:{position:'absolute',bottom:8,left:8,backgroundColor:'#080D1CDD',paddingHorizontal:8,paddingVertical:5,borderRadius:6},mapTagText:{fontSize:7,color:C.yellow,fontWeight:'900',letterSpacing:.6},pin:{position:'absolute',width:14,height:14,borderRadius:8,borderWidth:2,alignItems:'center',justifyContent:'center'},pinCore:{width:4,height:4,borderRadius:2,backgroundColor:'#07111F'},hint:{padding:8,alignItems:'center'},hintText:{color:C.muted,fontSize:10},detail:{marginHorizontal:12,marginTop:6,marginBottom:3,padding:10,borderRadius:12,backgroundColor:C.panel,borderWidth:1,borderColor:C.pink,flexDirection:'row',gap:8,alignItems:'center'},detailType:{fontSize:7,color:C.cyan,fontWeight:'900',letterSpacing:.7},detailTitle:{fontSize:14,color:C.white,fontWeight:'900',marginTop:2},detailDesc:{fontSize:9,color:C.muted,marginTop:3,lineHeight:13},smallBtn:{paddingHorizontal:9,paddingVertical:7,borderRadius:8,backgroundColor:C.panel2,borderWidth:1,borderColor:'#344267'},smallBtnText:{color:C.white,fontSize:9,fontWeight:'800'},listCard:{backgroundColor:C.panel,borderRadius:9,padding:10,marginHorizontal:12,marginBottom:5,borderWidth:1,borderColor:'#252D4B'},listTitle:{color:C.white,fontWeight:'800',fontSize:12},listMeta:{color:C.muted,fontSize:9,marginTop:3},page:{padding:18,paddingBottom:30},reportNotice:{backgroundColor:'#251D37',borderWidth:1,borderColor:C.pink,borderRadius:12,padding:12,marginBottom:12},reportNoticeTitle:{fontSize:9,color:C.pink,fontWeight:'900',letterSpacing:.8},reportNoticeText:{fontSize:10,color:C.white,marginTop:5,lineHeight:15},lootCard:{backgroundColor:C.panel,borderRadius:12,padding:12,marginBottom:9,borderWidth:1,borderColor:'#303958'},lootTop:{flexDirection:'row',alignItems:'flex-start',justifyContent:'space-between',gap:8},lootTitle:{color:C.white,fontWeight:'900',fontSize:13,flex:1},lootStatus:{color:C.yellow,fontWeight:'800',fontSize:8,maxWidth:130,textAlign:'right'},lootCategory:{color:C.cyan,fontSize:9,fontWeight:'900',marginTop:6},lootLocation:{color:C.purple,fontSize:10,fontWeight:'800',marginTop:5},lootBody:{color:C.muted,fontSize:10,lineHeight:15,marginTop:6},lootReward:{color:C.green,fontSize:10,lineHeight:15,marginTop:6,fontWeight:'700'},lootAccuracy:{color:C.yellow,fontSize:9,lineHeight:13,marginTop:7},sourceRow:{flexDirection:'row',gap:7,marginTop:9},sourceBtn:{borderRadius:7,paddingHorizontal:9,paddingVertical:6,backgroundColor:C.panel2,borderWidth:1,borderColor:'#3B496C'},sourceText:{color:C.cyan,fontSize:8,fontWeight:'900'},sectionTitle:{fontSize:22,color:C.white,fontWeight:'900'},subTitle:{fontSize:12,color:C.muted,marginTop:5,marginBottom:18},sectionLabel:{fontSize:10,color:C.cyan,fontWeight:'900',letterSpacing:1.5,marginTop:12,marginBottom:8},empty:{color:C.muted,fontSize:11,lineHeight:17,marginBottom:12},progressCard:{backgroundColor:C.panel,borderRadius:16,padding:18,borderWidth:1,borderColor:C.pink,alignItems:'center',marginBottom:18},progressNumber:{fontSize:44,color:C.cyan,fontWeight:'900'},progressLabel:{fontSize:9,color:C.pink,fontWeight:'900',letterSpacing:1.5,marginBottom:14},progressTrack:{height:9,backgroundColor:'#29314E',borderRadius:10,width:'100%',overflow:'hidden'},progressFill:{height:9,backgroundColor:C.cyan,borderRadius:10},lootBody:{color:C.muted,fontSize:10,lineHeight:15,marginTop:7},lootReward:{color:C.yellow,fontSize:10,lineHeight:15,marginTop:6,fontWeight:'700'},lootPin:{color:C.pink,fontSize:8,lineHeight:13,marginTop:7,fontWeight:'800'},lootSources:{flexDirection:'row',flexWrap:'wrap',gap:12,marginTop:8},lootLink:{color:C.cyan,fontSize:9,fontWeight:'800'},footer:{paddingVertical:6,alignItems:'center',gap:3},footerText:{fontSize:6.5,color:'#69728F',letterSpacing:.45,fontWeight:'800',textAlign:'center'}
});
