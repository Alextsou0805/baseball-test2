import React, { useState, useEffect } from 'react';

// 引入 Firebase 雲端資料庫套件
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged, signInWithCustomToken } from 'firebase/auth';
import { getFirestore, collection, onSnapshot, doc, setDoc } from 'firebase/firestore';

// === Firebase 雲端資料庫設定 ===
const getFirebaseConfig = () => {
  if (typeof __firebase_config !== 'undefined') return JSON.parse(__firebase_config);
  return { apiKey: "YOUR_API_KEY", authDomain: "YOUR_AUTH_DOMAIN", projectId: "YOUR_PROJECT_ID", storageBucket: "YOUR_STORAGE_BUCKET", messagingSenderId: "YOUR_MESSAGING_SENDER_ID", appId: "YOUR_APP_ID" };
};

const app = initializeApp(getFirebaseConfig());
const auth = getAuth(app);
const db = getFirestore(app);
const globalAppId = typeof __app_id !== 'undefined' ? __app_id : 'baseball-club-db';

// === 自訂圖示元件 ===
const Settings = ({ size = 24, className = "" }) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>);
const Plus = ({ size = 24, className = "" }) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>);
const X = ({ size = 24, className = "" }) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>);
const Shield = ({ size = 24, className = "" }) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>);
const Activity = ({ size = 24, className = "" }) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>);
const Target = ({ size = 24, className = "" }) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="6"></circle><circle cx="12" cy="12" r="2"></circle></svg>);
const Zap = ({ size = 24, className = "" }) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>);
const ChevronRight = ({ size = 24, className = "" }) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="9 18 15 12 9 6"></polyline></svg>);
const BarChart2 = ({ size = 24, className = "" }) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>);
const Cloud = ({ size = 24, className = "" }) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"></path></svg>);
const BaseballIcon = () => (<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" className="text-pink-200"><circle cx="12" cy="12" r="10"></circle><path d="M5.6 5.6a10 10 0 0 0 0 12.8"></path><path d="M18.4 18.4a10 10 0 0 0 0-12.8"></path></svg>);
const FlameIcon = () => (<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" className="text-orange-500"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"></path></svg>);

// === 棒球資料與階級常數設定 ===

const getGrade = (value) => {
  if (value >= 90) return { letter: 'S', color: 'text-pink-500', bg: 'bg-pink-100', bar: 'bg-pink-400' };
  if (value >= 80) return { letter: 'A', color: 'text-rose-500', bg: 'bg-rose-100', bar: 'bg-rose-400' };
  if (value >= 70) return { letter: 'B', color: 'text-blue-500', bg: 'bg-blue-100', bar: 'bg-blue-400' };
  if (value >= 60) return { letter: 'C', color: 'text-yellow-500', bg: 'bg-yellow-100', bar: 'bg-yellow-400' };
  if (value >= 50) return { letter: 'D', color: 'text-green-500', bg: 'bg-green-100', bar: 'bg-green-400' };
  if (value >= 40) return { letter: 'E', color: 'text-orange-500', bg: 'bg-orange-100', bar: 'bg-orange-400' };
  if (value >= 30) return { letter: 'F', color: 'text-red-700', bg: 'bg-red-100', bar: 'bg-red-600' };
  return { letter: 'G', color: 'text-gray-500', bg: 'bg-gray-100', bar: 'bg-gray-400' };
};

const PITCH_CATEGORIES = {
  '直球系 (上)': ['四縫線直球', '二縫線直球', '噴射球 (Shoot)'],
  '滑球系 (橫向)': ['滑球 (Slider)', '切球/卡特球 (Cutter)'],
  '曲球系 (斜下)': ['曲球 (Curve)', '慢速曲球', '彈指曲球', '滑曲球 (Slurve)'],
  '下沉系 (斜下)': ['伸卡球 (Sinker)', '螺旋球 (Screwball)'],
  '指叉/變速系 (下)': ['指叉球 (Fork)', '快速指叉球 (SFF)', '變速球 (Changeup)', '圈指變速球', '縱向滑球 (V-Slider)'],
  '特殊球種': ['彈指球 (Knuckle)', '超慢速球']
};

// 1. 基礎 A~G 階級能力 (下拉選單，選S會轉為金特)
const GRADED_ABILITIES = {
  pitcher: ['對危機', '對左打者', '打球反應', '恢復'],
  fielder: ['得點圈', '對左投手', '盜壘', '走壘', '送球']
};

const GRADED_S_NAMES = {
  '對危機': '強心臟', '對左打者': '左殺手(投)', '打球反應': '精密機械', '恢復': '鐵腕',
  '得點圈': '勝負師', '對左投手': '左殺手(打)', '盜壘': '電光石火', '走壘': '高速跑壘', '送球': '雷射肩'
};

// 2. 互斥與階梯型能力 (同陣列內點擊循環切換，不會同時存在)
const MUTUAL_TRAIT_GROUPS = {
  pitcher: [
    { group: '三振系', traits: [ {name: '奪三振', type: 'blue'}, {name: 'Dr.K', type: 'gold'}, {name: '三振', type: 'red'}, {name: '扇風機', type: 'purple'} ] },
    { group: '球質系', traits: [ {name: '重球', type: 'blue'}, {name: '怪物球威', type: 'gold'}, {name: '輕球', type: 'red'} ] },
    { group: '四壞/逃球', traits: [ {name: '逃球', type: 'blue'}, {name: '鐵壁', type: 'gold'}, {name: '四壞球', type: 'red'}, {name: '崩盤', type: 'purple'} ] },
    { group: '牽制系', traits: [ {name: '牽制〇', type: 'blue'}, {name: '魔術師(牽)', type: 'gold'}, {name: '牽制×', type: 'red'} ] },
    { group: '節奏系', traits: [ {name: '緩急〇', type: 'blue'}, {name: '變幻自在', type: 'gold'}, {name: '短氣', type: 'red'}, {name: '亂調', type: 'red'} ] },
    { group: '威壓氣場', traits: [ {name: '鬥志', type: 'blue'}, {name: '威壓感(投)', type: 'gold'}, {name: '撲克臉', type: 'green'} ] },
    { group: '一發/壓制', traits: [ {name: '打者壓制', type: 'blue'}, {name: '不屈之魂', type: 'gold'}, {name: '一發', type: 'red'} ] },
    { group: '投球中心', traits: [ {name: '速球中心', type: 'green'}, {name: '變化球中心', type: 'green'} ] },
    { group: '投球節奏', traits: [ {name: '節奏快', type: 'green'}, {name: '節奏慢', type: 'green'} ] }
  ],
  fielder: [
    { group: '打向(拉/推)', traits: [ {name: '廣角打法', type: 'blue'}, {name: '藝術的流打', type: 'gold'}, {name: '流向打法', type: 'blue'}, {name: '拉打', type: 'blue'}, {name: '傳說的拉打', type: 'gold'} ] },
    { group: '安打系', traits: [ {name: '固打', type: 'blue'}, {name: '內野安打〇', type: 'blue'}, {name: '安打製造機', type: 'gold'} ] },
    { group: '滿壘系', traits: [ {name: '滿壘男', type: 'blue'}, {name: '恐怖的滿壘男', type: 'gold'} ] },
    { group: '初球系', traits: [ {name: '初球〇', type: 'blue'}, {name: '一球入魂', type: 'gold'} ] },
    { group: '三振系', traits: [ {name: '三振(打)', type: 'red'}, {name: '扇風機(打)', type: 'purple'} ] },
    { group: '守備系', traits: [ {name: '守備職人', type: 'blue'}, {name: '魔術師', type: 'gold'}, {name: '失誤', type: 'red'} ] },
    { group: '受傷耐性', traits: [ {name: '受傷不易', type: 'blue'}, {name: '鐵人', type: 'gold'}, {name: '容易受傷', type: 'red'}, {name: '玻璃劍', type: 'purple'} ] },
    { group: '氣氛/威壓', traits: [ {name: '氣氛製造者', type: 'green'}, {name: '精神支柱', type: 'gold'}, {name: '氣氛破壞者', type: 'red'}, {name: '威壓感(打)', type: 'gold'} ] },
    { group: '揮棒打法', traits: [ {name: '積極打法', type: 'green'}, {name: '慎重打法', type: 'green'} ] },
    { group: '盜壘傾向', traits: [ {name: '積極盜壘', type: 'green'}, {name: '慎重盜壘', type: 'green'} ] }
  ]
};

// 3. 完全獨立特殊能力 (單選開關，可同時擁有多個)
const INDEPENDENT_TRAITS = {
  pitcher: [
    { name: '跨步', type: 'blue' }, { name: '內角攻勢', type: 'blue' }, { name: '低角度控球', type: 'blue' },
    { name: '尾勁〇', type: 'blue' }, { name: '根性〇', type: 'blue' }, { name: '奪空三振', type: 'blue' }, 
    { name: '快速傳球', type: 'blue' }, { name: '舒緩', type: 'blue' }, { name: '被打球反應', type: 'red' },
    { name: '慢慢發動', type: 'red' }, { name: '敗戰處理', type: 'red' }, { name: '全開', type: 'mixed' }, 
    { name: '荒球', type: 'mixed' }, { name: '暴投', type: 'red' }
  ],
  fielder: [
    { name: '纏鬥', type: 'blue' }, { name: '逆境〇', type: 'blue' }, { name: '滿球數〇', type: 'blue' },
    { name: '高球必打', type: 'blue' }, { name: '低球必打', type: 'blue' }, { name: '內角必打', type: 'blue' },
    { name: '外角必打', type: 'blue' }, { name: '代打〇', type: 'blue' }, { name: '突襲短打', type: 'blue' },
    { name: '觸擊職人', type: 'blue' }, { name: '意外性', type: 'blue' }, { name: '祭典男', type: 'blue' },
    { name: '容易雙殺', type: 'red' }, { name: '碰球×', type: 'red' }, { name: '惡球打', type: 'mixed' },
    { name: '盲砲', type: 'mixed' }, { name: '全開(打)', type: 'mixed' }, { name: '窮地〇', type: 'mixed' },
    { name: '選球眼', type: 'green' }, { name: '強振多用', type: 'green' }, { name: '巧打多用', type: 'green' },
    { name: '團隊配合', type: 'green' }
  ]
};

// 取得能力徽章的樣式 (區分是否在卡片/表單中)
const getTraitStyle = (type, isBadge = false) => {
  const base = isBadge ? "px-1.5 py-0.5 rounded text-[10px] whitespace-nowrap" : "px-3 py-1.5 rounded-full text-sm";
  switch(type) {
    case 'gold': return `${base} font-bold bg-gradient-to-r from-amber-300 to-yellow-500 text-amber-950 border border-amber-500 shadow-md ${!isBadge ? 'transform scale-105' : ''}`;
    case 'blue': return `${base} font-bold bg-blue-100 text-blue-800 border border-blue-300 shadow-sm`;
    case 'red': return `${base} font-bold bg-red-100 text-red-800 border border-red-300 shadow-sm`;
    case 'purple': return `${base} font-bold bg-purple-200 text-purple-900 border border-purple-400 shadow-sm`;
    case 'green': return `${base} font-bold bg-green-100 text-green-800 border border-green-300 shadow-sm`;
    case 'mixed': return `${base} font-bold bg-gradient-to-r from-blue-200 to-red-200 text-slate-800 border border-slate-300 shadow-sm`;
    default: return `${base} font-bold bg-white text-slate-400 border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors`;
  }
};

// 解析陣列能力以供 UI 渲染
const getDisplayableAbilities = (abilities, formType) => {
  return (abilities || []).map(ab => {
    if (Object.values(GRADED_S_NAMES).includes(ab)) return { name: ab, type: 'gold', display: ab };
    
    for (const key of (GRADED_ABILITIES[formType] || [])) {
      if (ab.startsWith(key)) {
        const grade = ab.replace(key, '');
        if (grade === 'S') return { name: ab, type: 'gold', display: GRADED_S_NAMES[key] };
        if (['A', 'B'].includes(grade)) return { name: ab, type: 'blue', display: ab };
        if (['E', 'F', 'G'].includes(grade)) return { name: ab, type: 'red', display: ab };
        return null;
      }
    }
    
    for (const group of (MUTUAL_TRAIT_GROUPS[formType] || [])) {
      const found = group.traits.find(t => t.name === ab);
      if (found) return { name: ab, type: found.type, display: ab };
    }

    const indepFound = (INDEPENDENT_TRAITS[formType] || []).find(t => t.name === ab);
    if (indepFound) return { name: ab, type: indepFound.type, display: ab };

    return { name: ab, type: 'blue', display: ab };
  }).filter(Boolean);
};

// 初始示範資料
const INITIAL_PLAYERS = [
  {
    id: 1, type: 'fielder', position: '中外', year: '3年', name: '陳金鋒', throws: '右', bats: '右',
    avg: '.385', hr: 22, rbi: 65, sb: 12, trajectory: 4, 
    stats: { meet: 92, power: 95, run: 75, arm: 82, field: 70, catch: 65 },
    abilities: ['廣角打法', '威壓感(打)', '勝負師', '初球〇', '安打製造機', '全開(打)', '惡球打', '強振多用'],
    pitches: []
  },
  {
    id: 2, type: 'pitcher', position: '先發', year: 'OB', name: '王建民', throws: '右', bats: '右',
    era: '2.85', win: 15, loss: 4, k: 120,
    stats: { velocity: 153, control: 85, stamina: 92 },
    pitches: [
      { name: '四縫線直球', dir: '直球系 (上)', level: 4 },
      { name: '伸卡球 (Sinker)', dir: '下沉系 (斜下)', level: 7 }
    ],
    abilities: ['重球', '強心臟', '打者壓制', '變幻自在', '荒球', '速球中心']
  }
];

// === 共用小元件 ===
const StatBar = ({ label, value, max = 100, showGrade = true }) => {
  const grade = getGrade(value || 0);
  const percentage = ((value || 0) / max) * 100;
  return (
    <div className="flex items-center gap-3 mb-2">
      <div className="w-12 text-sm font-bold text-gray-600 text-right">{label}</div>
      {showGrade && (
        <div className={`w-8 h-8 rounded flex items-center justify-center font-black text-lg ${grade.bg} ${grade.color}`}>{grade.letter}</div>
      )}
      <div className="flex-1 h-3 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full ${grade.bar} transition-all duration-500`} style={{ width: `${Math.min(percentage, 100)}%` }} />
      </div>
      <div className="w-8 text-right font-mono font-bold text-gray-700">{value || 0}</div>
    </div>
  );
};

// 互斥型特徵循環按鈕
const CycleButton = ({ group, selected, onChange }) => {
  const currentTrait = group.traits.find(t => selected.includes(t.name));
  const currentIndex = currentTrait ? group.traits.indexOf(currentTrait) : -1;
  
  const handleClick = () => {
     const nextIndex = currentIndex + 1;
     const newSelection = [...selected];
     if (currentTrait) newSelection.splice(newSelection.indexOf(currentTrait.name), 1);
     if (nextIndex < group.traits.length) newSelection.push(group.traits[nextIndex].name);
     onChange(newSelection);
  };

  const displayType = currentTrait ? currentTrait.type : 'none';
  const displayName = currentTrait ? currentTrait.name : group.group;

  return (
    <button type="button" onClick={handleClick} className={getTraitStyle(displayType, false)}>
       {displayName}
    </button>
  );
};

// 獨立型特徵開關按鈕
const ToggleButton = ({ trait, selected, onChange }) => {
  const isSelected = selected.includes(trait.name);
  return (
    <button type="button" onClick={() => onChange(trait.name)} className={getTraitStyle(isSelected ? trait.type : 'none', false)}>
       {trait.name}
    </button>
  );
}

// === 應用程式主體 ===
export default function App() {
  const [activeTab, setActiveTab] = useState('fielder');
  const [players, setPlayers] = useState(INITIAL_PLAYERS);
  
  const [user, setUser] = useState(null);
  const [isDbConnected, setIsDbConnected] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [formModalData, setFormModalData] = useState(null);

  useEffect(() => {
    // 動態載入 Tailwind CSS 確保樣式正常顯示
    if (!document.getElementById('tailwind-cdn')) {
      const script = document.createElement('script');
      script.id = 'tailwind-cdn';
      script.src = 'https://cdn.tailwindcss.com';
      document.head.appendChild(script);
    }

    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) await signInWithCustomToken(auth, __initial_auth_token);
        else await signInAnonymously(auth);
      } catch (error) { console.warn("Auth mode local only."); }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    try {
      const playersRef = collection(db, 'artifacts', globalAppId, 'public', 'data', 'players');
      const unsubscribe = onSnapshot(playersRef, (snapshot) => {
        const loadedPlayers = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        if (loadedPlayers.length > 0) setPlayers(loadedPlayers);
        setIsDbConnected(true);
      });
      return () => unsubscribe();
    } catch (e) { console.warn("Cloud connection error, using local state."); }
  }, [user]);

  const displayPlayers = activeTab === 'ob' 
    ? players.filter(p => p.year === 'OB')
    : players.filter(p => p.type === activeTab && p.year !== 'OB');

  // === 球員卡片 Modal ===
  const PlayerCardModal = ({ player, onClose }) => {
    if (!player) return null;
    const isPitcher = player.type === 'pitcher';
    const displayAbilities = getDisplayableAbilities(player.abilities, player.type);

    return (
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
          {/* Header */}
          <div className="bg-slate-800 text-white p-6 relative flex items-center gap-6">
            <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white"><X size={24} /></button>
            <div className="w-24 h-24 bg-slate-700 rounded-xl flex items-center justify-center shadow-inner border-2 border-slate-600">
              <span className="text-4xl text-slate-500 font-bold">{player.name[0]}</span>
            </div>
            <div>
              <div className="flex gap-2 items-center mb-1">
                <span className={`px-2 py-1 rounded text-xs font-bold ${isPitcher ? 'bg-orange-500' : 'bg-blue-500'}`}>{player.position}</span>
                <span className="text-slate-300 text-sm">{player.year} | 投打: {player.throws}投{player.bats}打</span>
              </div>
              <h2 className="text-3xl font-black tracking-wide">{player.name}</h2>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto bg-slate-50 flex-1 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><Activity size={20} className="text-indigo-500" />基礎能力</h3>
              {isPitcher ? (
                <>
                  <div className="flex items-center gap-3 mb-4 p-3 bg-slate-50 rounded-lg">
                    <span className="text-sm font-bold text-slate-600">最高球速</span>
                    <span className="text-2xl font-black text-rose-600 ml-auto">{player.stats?.velocity || 140}</span><span className="text-sm text-slate-400">km/h</span>
                  </div>
                  <StatBar label="控球" value={player.stats?.control} />
                  <StatBar label="體力" value={player.stats?.stamina} />
                </>
              ) : (
                <>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 text-sm font-bold text-gray-600 text-right">彈道</div>
                    <div className="flex gap-1 flex-1 px-4">{[1,2,3,4].map(t => (<div key={t} className={`h-4 flex-1 rounded-sm ${t <= (player.trajectory || 2) ? 'bg-rose-500' : 'bg-slate-200'}`} />))}</div>
                    <div className="w-8 text-right font-mono font-bold">{player.trajectory || 2}</div>
                  </div>
                  <StatBar label="擊球" value={player.stats?.meet} />
                  <StatBar label="力量" value={player.stats?.power} />
                  <StatBar label="走力" value={player.stats?.run} />
                  <StatBar label="肩力" value={player.stats?.arm} />
                  <StatBar label="守備" value={player.stats?.field} />
                  <StatBar label="捕球" value={player.stats?.catch} />
                </>
              )}
            </div>

            <div className="space-y-6">
              {isPitcher && (
                <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100">
                  <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><Target size={20} className="text-rose-500" />變化球種</h3>
                  <div className="space-y-3">
                    {(player.pitches || []).map((pitch, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2 hover:bg-slate-50 rounded">
                        <div><div className="text-xs text-slate-400">{pitch.dir}</div><div className="font-bold text-slate-700">{pitch.name}</div></div>
                        <div className="flex gap-1">
                          {[1,2,3,4,5,6,7].map(lvl => (<div key={lvl} className={`w-3 h-4 rounded-sm ${lvl <= pitch.level ? 'bg-indigo-500' : 'bg-slate-200'}`} />))}
                          <span className="ml-2 w-4 font-mono font-bold text-indigo-600">{pitch.level}</span>
                        </div>
                      </div>
                    ))}
                    {(!player.pitches || player.pitches.length === 0) && <p className="text-slate-400 text-sm">無變化球</p>}
                  </div>
                </div>
              )}

              <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100">
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><Zap size={20} className="text-yellow-500" />特殊能力</h3>
                <div className="flex flex-wrap gap-2">
                  {displayAbilities.map((ab, idx) => (
                    <span key={idx} className={getTraitStyle(ab.type, false)}>{ab.display}</span>
                  ))}
                  {displayAbilities.length === 0 && <span className="text-slate-400 text-sm">無特殊能力</span>}
                </div>
              </div>
              
              <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100">
                <h3 className="text-lg font-bold text-slate-800 mb-3 flex items-center gap-2"><BarChart2 size={20} className="text-green-500" />賽季成績</h3>
                <div className="grid grid-cols-4 gap-4 text-center">
                  {isPitcher ? (
                    <>
                      <div><div className="text-xs text-slate-400">防禦率</div><div className="font-bold text-lg">{player.era || '0.00'}</div></div>
                      <div><div className="text-xs text-slate-400">勝投</div><div className="font-bold text-lg">{player.win || 0}</div></div>
                      <div><div className="text-xs text-slate-400">敗投</div><div className="font-bold text-lg">{player.loss || 0}</div></div>
                      <div><div className="text-xs text-slate-400">奪三振</div><div className="font-bold text-lg">{player.k || 0}</div></div>
                    </>
                  ) : (
                    <>
                      <div><div className="text-xs text-slate-400">打擊率</div><div className="font-bold text-lg text-blue-600">{player.avg || '.000'}</div></div>
                      <div><div className="text-xs text-slate-400">全壘打</div><div className="font-bold text-lg text-rose-600">{player.hr || 0}</div></div>
                      <div><div className="text-xs text-slate-400">打點</div><div className="font-bold text-lg text-blue-600">{player.rbi || 0}</div></div>
                      <div><div className="text-xs text-slate-400">盜壘</div><div className="font-bold text-lg text-green-600">{player.sb || 0}</div></div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // === 整合新增與編輯的表單 Modal ===
  const PlayerFormModal = ({ initialData, onClose, onSave }) => {
    const isEdit = !!initialData?.id;
    const [formType, setFormType] = useState(initialData?.type || 'fielder');
    
    const [formData, setFormData] = useState(() => initialData || {
      type: 'fielder', name: '', year: '1年', position: '外野', throws: '右', bats: '右',
      avg: '.000', hr: 0, rbi: 0, sb: 0, era: '0.00', win: 0, loss: 0, k: 0,
      stats: { meet: 50, power: 50, run: 50, arm: 50, field: 50, catch: 50, velocity: 140, control: 50, stamina: 50, trajectory: 2 },
      pitches: []
    });

    const [selectedTraits, setSelectedTraits] = useState([]);
    const [gradedAbilities, setGradedAbilities] = useState({});

    useEffect(() => {
      const initialTraits = [];
      const initialGraded = {};
      
      GRADED_ABILITIES[formType].forEach(key => initialGraded[key] = 'D');

      (initialData?.abilities || []).forEach(ab => {
        let isGraded = false;
        const sKey = Object.keys(GRADED_S_NAMES).find(k => GRADED_S_NAMES[k] === ab);
        if (sKey) {
          initialGraded[sKey] = 'S';
          isGraded = true;
        } else {
          for (const key of GRADED_ABILITIES[formType]) {
            if (ab.startsWith(key)) {
              const grade = ab.replace(key, '');
              if (['A','B','C','D','E','F','G'].includes(grade)) {
                initialGraded[key] = grade;
                isGraded = true;
                break;
              }
            }
          }
        }
        if (!isGraded) initialTraits.push(ab);
      });

      setSelectedTraits(initialTraits);
      setGradedAbilities(initialGraded);
    }, [initialData, formType]);

    const updateField = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));
    const updateStat = (stat, value) => setFormData(prev => ({ ...prev, stats: { ...prev.stats, [stat]: Number(value) } }));
    const updateGraded = (key, grade) => setGradedAbilities(prev => ({ ...prev, [key]: grade }));
    
    const toggleIndependentTrait = (traitName) => {
      setSelectedTraits(prev => prev.includes(traitName) ? prev.filter(t => t !== traitName) : [...prev, traitName]);
    };

    const addPitch = () => setFormData(prev => ({ ...prev, pitches: [...prev.pitches, { dir: '直球系 (上)', name: '四縫線直球', level: 1 }] }));
    const updatePitch = (index, field, value) => {
      const newPitches = [...formData.pitches];
      newPitches[index][field] = value;
      setFormData(prev => ({ ...prev, pitches: newPitches }));
    };
    const removePitch = (index) => setFormData(prev => ({ ...prev, pitches: prev.pitches.filter((_, i) => i !== index) }));

    const handleSubmit = (e) => {
      e.preventDefault();
      const finalAbilities = [
        ...selectedTraits,
        ...Object.entries(gradedAbilities)
          .filter(([_, grade]) => grade !== 'C' && grade !== 'D') 
          .map(([key, grade]) => grade === 'S' ? GRADED_S_NAMES[key] : `${key}${grade}`)
      ];
      onSave({ ...formData, abilities: finalAbilities, type: formType });
    };

    return (
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
          <div className="bg-indigo-600 text-white p-5 flex justify-between items-center">
            <h2 className="text-xl font-bold flex items-center gap-2">{isEdit ? <Settings /> : <Plus />} {isEdit ? '編輯球員資料' : '新增球員登錄'}</h2>
            <button type="button" onClick={onClose} className="hover:text-indigo-200"><X size={24} /></button>
          </div>
          
          {!isEdit && (
            <div className="flex border-b">
              <button type="button" onClick={() => setFormType('fielder')} className={`flex-1 py-3 font-bold ${formType === 'fielder' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:bg-slate-50'}`}>野手</button>
              <button type="button" onClick={() => setFormType('pitcher')} className={`flex-1 py-3 font-bold ${formType === 'pitcher' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:bg-slate-50'}`}>投手</button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <h3 className="font-bold text-slate-700 border-b pb-2 mb-4">基本資料</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-sm text-slate-500 mb-1">姓名</label><input type="text" value={formData.name} onChange={e => updateField('name', e.target.value)} className="w-full border rounded p-2 bg-slate-50" required /></div>
                  <div><label className="block text-sm text-slate-500 mb-1">學年 (可選 OB)</label><select value={formData.year} onChange={e => updateField('year', e.target.value)} className="w-full border rounded p-2 bg-slate-50"><option>1年</option><option>2年</option><option>3年</option><option>OB</option></select></div>
                  <div>
                    <label className="block text-sm text-slate-500 mb-1">守備位置</label>
                    <select value={formData.position} onChange={e => updateField('position', e.target.value)} className="w-full border rounded p-2 bg-slate-50">
                      {formType === 'pitcher' ? (<><option>先發</option><option>中繼</option><option>救援</option></>) : (<><option>捕手</option><option>一壘</option><option>二壘</option><option>三壘</option><option>遊擊</option><option>外野</option></>)}
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <div className="flex-1"><label className="block text-sm text-slate-500 mb-1">投</label><select value={formData.throws} onChange={e => updateField('throws', e.target.value)} className="w-full border rounded p-2"><option>右</option><option>左</option></select></div>
                    <div className="flex-1"><label className="block text-sm text-slate-500 mb-1">打</label><select value={formData.bats} onChange={e => updateField('bats', e.target.value)} className="w-full border rounded p-2"><option>右</option><option>左</option><option>兩</option></select></div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-bold text-slate-700 border-b pb-2 mb-4">基礎能力 (純數字輸入)</h3>
                <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                  {formType === 'pitcher' ? (
                    <>
                      <div className="col-span-2"><label className="text-sm text-slate-500">最高球速 (km/h)</label><input type="number" value={formData.stats.velocity} onChange={e => updateStat('velocity', e.target.value)} className="w-full border rounded p-2 text-lg font-bold text-rose-600" /></div>
                      <div><label className="text-sm text-slate-500">控球</label><input type="number" value={formData.stats.control} onChange={e => updateStat('control', e.target.value)} className="w-full border rounded p-2 font-bold" /></div>
                      <div><label className="text-sm text-slate-500">體力</label><input type="number" value={formData.stats.stamina} onChange={e => updateStat('stamina', e.target.value)} className="w-full border rounded p-2 font-bold" /></div>
                    </>
                  ) : (
                    <>
                      <div className="col-span-2"><label className="text-sm text-slate-500">彈道 (1-4)</label><input type="number" min="1" max="4" value={formData.stats.trajectory || formData.trajectory} onChange={e => updateField('trajectory', Number(e.target.value))} className="w-full border rounded p-2 font-bold" /></div>
                      <div><label className="text-sm text-slate-500">擊球 (Meet)</label><input type="number" value={formData.stats.meet} onChange={e => updateStat('meet', e.target.value)} className="w-full border rounded p-2 font-bold text-blue-600" /></div>
                      <div><label className="text-sm text-slate-500">力量 (Power)</label><input type="number" value={formData.stats.power} onChange={e => updateStat('power', e.target.value)} className="w-full border rounded p-2 font-bold text-rose-600" /></div>
                      <div><label className="text-sm text-slate-500">走力</label><input type="number" value={formData.stats.run} onChange={e => updateStat('run', e.target.value)} className="w-full border rounded p-2 font-bold" /></div>
                      <div><label className="text-sm text-slate-500">肩力</label><input type="number" value={formData.stats.arm} onChange={e => updateStat('arm', e.target.value)} className="w-full border rounded p-2 font-bold" /></div>
                      <div><label className="text-sm text-slate-500">守備</label><input type="number" value={formData.stats.field} onChange={e => updateStat('field', e.target.value)} className="w-full border rounded p-2 font-bold" /></div>
                      <div><label className="text-sm text-slate-500">捕球</label><input type="number" value={formData.stats.catch} onChange={e => updateStat('catch', e.target.value)} className="w-full border rounded p-2 font-bold" /></div>
                    </>
                  )}
                </div>
              </div>

              <div>
                <h3 className="font-bold text-slate-700 border-b pb-2 mb-4">當前賽季成績</h3>
                <div className="grid grid-cols-3 gap-3">
                  {formType === 'pitcher' ? (
                    <>
                      <div><label className="text-sm text-slate-500">防禦率</label><input type="text" value={formData.era} onChange={e => updateField('era', e.target.value)} className="w-full border rounded p-2" /></div>
                      <div><label className="text-sm text-slate-500">勝投</label><input type="number" value={formData.win} onChange={e => updateField('win', Number(e.target.value))} className="w-full border rounded p-2" /></div>
                      <div><label className="text-sm text-slate-500">敗投</label><input type="number" value={formData.loss} onChange={e => updateField('loss', Number(e.target.value))} className="w-full border rounded p-2" /></div>
                      <div><label className="text-sm text-slate-500">奪三振</label><input type="number" value={formData.k} onChange={e => updateField('k', Number(e.target.value))} className="w-full border rounded p-2" /></div>
                    </>
                  ) : (
                    <>
                      <div><label className="text-sm text-slate-500">打擊率</label><input type="text" value={formData.avg} onChange={e => updateField('avg', e.target.value)} className="w-full border rounded p-2" /></div>
                      <div><label className="text-sm text-slate-500">全壘打</label><input type="number" value={formData.hr} onChange={e => updateField('hr', Number(e.target.value))} className="w-full border rounded p-2" /></div>
                      <div><label className="text-sm text-slate-500">打點</label><input type="number" value={formData.rbi} onChange={e => updateField('rbi', Number(e.target.value))} className="w-full border rounded p-2" /></div>
                      <div><label className="text-sm text-slate-500">盜壘</label><input type="number" value={formData.sb} onChange={e => updateField('sb', Number(e.target.value))} className="w-full border rounded p-2" /></div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* 右半部：特殊能力與球種 */}
            <div className="space-y-6">
              {formType === 'pitcher' && (
                <div>
                  <div className="flex justify-between items-center border-b pb-2 mb-4">
                    <h3 className="font-bold text-slate-700">變化球種設定</h3>
                    <button type="button" onClick={addPitch} className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded font-bold hover:bg-indigo-200">+ 新增球種</button>
                  </div>
                  <div className="space-y-3">
                    {formData.pitches.map((pitch, idx) => (
                      <div key={idx} className="flex gap-2 items-center bg-slate-50 p-2 rounded border">
                        <select className="flex-1 text-sm p-1 border rounded" value={pitch.dir} onChange={e => updatePitch(idx, 'dir', e.target.value)}>
                          {Object.keys(PITCH_CATEGORIES).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                        </select>
                        <select className="flex-1 text-sm p-1 border rounded" value={pitch.name} onChange={e => updatePitch(idx, 'name', e.target.value)}>
                          {PITCH_CATEGORIES[pitch.dir]?.map(name => <option key={name} value={name}>{name}</option>)}
                        </select>
                        <input type="number" min="1" max="7" value={pitch.level} onChange={e => updatePitch(idx, 'level', parseInt(e.target.value))} className="w-12 text-center text-sm p-1 border rounded font-bold text-indigo-600" />
                        <button type="button" onClick={() => removePitch(idx)} className="text-red-500 hover:text-red-700"><X size={16} /></button>
                      </div>
                    ))}
                    {formData.pitches.length === 0 && <p className="text-sm text-slate-400">目前為純直球系投手</p>}
                  </div>
                </div>
              )}

              <div>
                <h3 className="font-bold text-slate-700 border-b pb-2 mb-4">基本能力 (等級下拉選單)</h3>
                <div className="grid grid-cols-2 gap-3 mb-6">
                  {GRADED_ABILITIES[formType].map(key => (
                    <div key={key} className="flex items-center justify-between bg-slate-50 p-2 rounded border">
                      <span className="text-sm font-bold text-slate-600">{key}</span>
                      <select
                        value={gradedAbilities[key] || 'D'}
                        onChange={(e) => updateGraded(key, e.target.value)}
                        className={`text-sm border rounded p-1 font-bold outline-none bg-white ${gradedAbilities[key] === 'S' ? 'text-amber-600 border-amber-400' : ''}`}
                      >
                        <option value="S">S ({GRADED_S_NAMES[key]})</option>
                        {['A', 'B', 'C', 'D', 'E', 'F', 'G'].map(grade => (
                          <option key={grade} value={grade}>{grade}</option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>

                <h3 className="font-bold text-slate-700 border-b pb-2 mb-4">
                  互斥/階段能力 <span className="text-xs text-indigo-500 font-normal ml-2">持續點擊按鈕來循環切換</span>
                </h3>
                <div className="flex flex-wrap gap-2 max-h-56 overflow-y-auto p-1 mb-6">
                  {MUTUAL_TRAIT_GROUPS[formType].map(group => (
                    <CycleButton key={group.group} group={group} selected={selectedTraits} onChange={setSelectedTraits} />
                  ))}
                </div>

                <h3 className="font-bold text-slate-700 border-b pb-2 mb-4">
                  獨立特殊能力 <span className="text-xs text-indigo-500 font-normal ml-2">點擊自由開關 (可同時擁有多個)</span>
                </h3>
                <div className="flex flex-wrap gap-2 max-h-56 overflow-y-auto p-1 mb-6">
                  {INDEPENDENT_TRAITS[formType].map(trait => (
                    <ToggleButton key={trait.name} trait={trait} selected={selectedTraits} onChange={toggleIndependentTrait} />
                  ))}
                </div>

              </div>
            </div>

            <div className="col-span-1 md:col-span-2 mt-4 pt-4 border-t flex justify-end gap-3">
              <button type="button" onClick={onClose} className="px-6 py-2 rounded text-slate-600 hover:bg-slate-100 font-bold">取消</button>
              <button type="submit" className="px-8 py-2 rounded bg-indigo-600 text-white font-bold hover:bg-indigo-700 shadow-md">
                {isEdit ? '儲存變更' : '確認登錄'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const handleSavePlayer = async (playerData) => {
    const id = playerData.id || Date.now().toString();
    const dataToSave = { ...playerData, id };
    
    if (playerData.id) setPlayers(players.map(p => p.id === id ? dataToSave : p));
    else setPlayers([...players, dataToSave]);
    
    setFormModalData(null);

    if (user) {
      try {
        const playerRef = doc(db, 'artifacts', globalAppId, 'public', 'data', 'players', id.toString());
        await setDoc(playerRef, dataToSave);
      } catch (error) { console.error("Firebase 上傳失敗：", error); }
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex justify-center font-sans">
      <div className="w-full max-w-5xl bg-white shadow-xl flex flex-col min-h-screen">
        
        <header className="bg-[#0f172a] text-center pt-8 pb-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-pink-500 to-orange-500"></div>
          <h1 className="text-3xl font-black text-white tracking-widest mb-2 drop-shadow-lg">天翔高校</h1>
          <p className="text-sm font-bold text-orange-400 tracking-wider">BASEBALL CLUB DB</p>
        </header>

        <nav className="bg-[#1e293b] flex justify-center border-b-4 border-slate-300 relative">
          <button onClick={() => setActiveTab('team')} className={`flex items-center gap-2 px-8 py-4 text-sm font-bold transition-colors ${activeTab === 'team' ? 'bg-[#2a244d] text-white border-t-2 border-indigo-400' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}>
            球隊戰績
          </button>
          <button onClick={() => setActiveTab('fielder')} className={`flex items-center gap-2 px-8 py-4 text-sm font-bold transition-colors ${activeTab === 'fielder' ? 'bg-[#2a244d] text-white border-t-2 border-indigo-400' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}>
            <BaseballIcon /> 野手管理
          </button>
          <button onClick={() => setActiveTab('pitcher')} className={`flex items-center gap-2 px-8 py-4 text-sm font-bold transition-colors ${activeTab === 'pitcher' ? 'bg-[#2a244d] text-white border-t-2 border-indigo-400' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}>
            <FlameIcon /> 投手管理
          </button>
          <button onClick={() => setActiveTab('ob')} className={`flex items-center gap-2 px-8 py-4 text-sm font-bold transition-colors ${activeTab === 'ob' ? 'bg-[#2a244d] text-white border-t-2 border-indigo-400' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}>
            <Shield size={18} /> OB 球員 (殿堂)
          </button>
        </nav>

        <main className="flex-1 p-6 bg-slate-50 flex flex-col gap-6">
          <div className="bg-[#1e293b] rounded-xl p-4 flex items-center justify-between text-white shadow-lg">
            <span className="text-sm text-slate-300 font-medium flex items-center gap-2">
               <Cloud size={18} className={isDbConnected ? "text-green-400" : "text-yellow-400"} />
               雲端同步狀態：{isDbConnected ? '已連線 (即時儲存)' : '連線中 / 本地模式'}
            </span>
            <button className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded-lg text-sm transition-colors font-medium">
              <Settings size={16} /> API / 雲端設定
            </button>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-6 border-b border-slate-100 flex justify-between items-center bg-white">
              <div>
                <h2 className="text-2xl font-black text-slate-800 mb-1">
                  {activeTab === 'fielder' ? '現役野手陣容' : activeTab === 'pitcher' ? '現役投手陣容' : activeTab === 'ob' ? '退役 OB 球員名單' : '球隊總覽'}
                </h2>
                <p className="text-sm text-slate-500 font-medium">點擊列開啟詳細能力卡；點擊齒輪直接編輯數據。{activeTab === 'ob' && ' (所有設為 OB 學年的球員皆會在此顯示)'}</p>
              </div>
              
              <button onClick={() => setFormModalData({ year: activeTab === 'ob' ? 'OB' : '1年' })} className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 text-sm font-bold transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5">
                <Plus size={18} /> 新增球員
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-center border-collapse">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="py-4 px-6 text-left text-xs font-bold text-slate-500 border-r border-slate-200 w-1/3">守備 / 姓名 / 學年</th>
                    <th className="py-4 px-4 text-xs font-bold text-slate-500">{activeTab === 'pitcher' ? '防禦率' : activeTab === 'fielder' ? '打擊率' : '防禦率 / 打擊率'}</th>
                    <th className="py-4 px-4 text-xs font-bold text-slate-500">{activeTab === 'pitcher' ? '勝敗' : activeTab === 'fielder' ? '全壘打' : '勝敗 / 全壘打'}</th>
                    <th className="py-4 px-4 text-xs font-bold text-slate-500">{activeTab === 'pitcher' ? '球速' : activeTab === 'fielder' ? '打點' : '球速 / 打點'}</th>
                    <th className="py-4 px-4 text-xs font-bold text-slate-500">{activeTab === 'pitcher' ? '控球' : activeTab === 'fielder' ? '擊球(Meet)' : '控球 / 擊球'}</th>
                    <th className="py-4 px-4 text-xs font-bold text-slate-500">{activeTab === 'pitcher' ? '體力' : activeTab === 'fielder' ? '力量(Power)' : '體力 / 力量'}</th>
                    <th className="py-4 px-4 text-xs font-bold text-slate-500">編輯/詳細</th>
                  </tr>
                </thead>
                <tbody>
                  {displayPlayers.map((player) => {
                    const displayAbils = getDisplayableAbilities(player.abilities, player.type);
                    return (
                      <tr key={player.id} onClick={() => setSelectedPlayer(player)} className="border-b border-slate-100 hover:bg-indigo-50/50 transition-colors cursor-pointer group">
                        <td className="py-5 px-6 text-left border-r border-slate-100">
                          <div className="flex flex-col gap-1.5">
                            <div className="flex items-center gap-2">
                              <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold shadow-sm border ${player.type === 'pitcher' ? 'bg-orange-100 text-orange-700 border-orange-200' : 'bg-blue-100 text-blue-700 border-blue-200'}`}>
                                {player.position}
                              </span>
                              <span className={`text-xs font-medium ${player.year === 'OB' ? 'text-indigo-600 font-bold' : 'text-slate-400'}`}>{player.year}</span>
                              <div className="ml-auto flex gap-1 flex-wrap justify-end">
                                  {displayAbils.slice(0,2).map((ab, i) => (
                                      <span key={i} className={getTraitStyle(ab.type, true)}>{ab.display}</span>
                                  ))}
                                  {displayAbils.length > 2 && <span className="text-[10px] text-slate-400 font-bold">+{displayAbils.length - 2}</span>}
                              </div>
                            </div>
                            <div className="text-lg font-black text-slate-800 group-hover:text-indigo-600 transition-colors flex items-center gap-2">
                              {player.name} {player.year === 'OB' && <Shield size={14} className="text-yellow-500" />}
                            </div>
                          </div>
                        </td>
                        
                        {player.type === 'pitcher' ? (
                          <>
                            <td className="py-5 px-4 font-mono font-bold text-slate-700">{player.era || '0.00'}</td>
                            <td className="py-5 px-4 font-mono font-bold text-slate-700">{player.win || 0}-{player.loss || 0}</td>
                            <td className="py-5 px-4 font-mono font-black text-rose-600">{player.stats?.velocity || 140}</td>
                            <td className={`py-5 px-4 font-mono font-black ${getGrade(player.stats?.control).color}`}>{getGrade(player.stats?.control).letter}({player.stats?.control || 50})</td>
                            <td className={`py-5 px-4 font-mono font-black ${getGrade(player.stats?.stamina).color}`}>{getGrade(player.stats?.stamina).letter}({player.stats?.stamina || 50})</td>
                          </>
                        ) : (
                          <>
                            <td className="py-5 px-4 font-mono font-bold text-slate-700">{player.avg || '.000'}</td>
                            <td className="py-5 px-4 font-mono font-bold text-rose-600">{player.hr || 0}</td>
                            <td className="py-5 px-4 font-mono font-bold text-blue-600">{player.rbi || 0}</td>
                            <td className={`py-5 px-4 font-mono font-black ${getGrade(player.stats?.meet).color}`}>{getGrade(player.stats?.meet).letter}({player.stats?.meet || 50})</td>
                            <td className={`py-5 px-4 font-mono font-black ${getGrade(player.stats?.power).color}`}>{getGrade(player.stats?.power).letter}({player.stats?.power || 50})</td>
                          </>
                        )}
                        <td className="py-5 px-4">
                          <div className="flex justify-center items-center gap-1">
                            <button onClick={(e) => { e.stopPropagation(); setFormModalData(player); }} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors" title="編輯數值">
                              <Settings size={18} />
                            </button>
                            <ChevronRight className="text-slate-300 group-hover:text-indigo-500 transition-colors" />
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                  {displayPlayers.length === 0 && (
                    <tr><td colSpan="7" className="py-12 text-slate-400 font-medium">目前尚無符合的球員資料</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      {selectedPlayer && <PlayerCardModal player={selectedPlayer} onClose={() => setSelectedPlayer(null)} />}
      {formModalData && <PlayerFormModal initialData={formModalData.id ? formModalData : null} onClose={() => setFormModalData(null)} onSave={handleSavePlayer} />}
    </div>
  );
}