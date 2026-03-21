import React, { useState, useEffect, useMemo } from 'react';

// === 階級型能力定義 ===
const RANK_SKILLS_DEF = {
  chance: { label: "チャンス", gold: "勝負師", worst: null, type: 'batter' },
  vsLeftBat: { label: "対左投手", gold: "左キラー", worst: null, type: 'batter' },
  steal: { label: "盗塁", gold: "電光石火", worst: null, type: 'batter' },
  run: { label: "走塁", gold: "高速ベースラン", worst: null, type: 'batter' },
  throw: { label: "送球", gold: "ストライク送球", worst: null, type: 'batter' },
  catcher: { label: "キャッチャー", gold: "球界の頭脳", worst: null, type: 'batter' },
  vsPinch: { label: "対ピンチ", gold: "強心臓", worst: "ノミの心臓", type: 'pitcher' },
  vsLeftPitch: { label: "対左打者", gold: "左キラー", worst: null, type: 'pitcher' },
  toughness: { label: "打たれ強さ", gold: "不屈の魂", worst: "ガラスのハート", type: 'pitcher' },
  nobi: { label: "ノビ", gold: "怪童", worst: null, type: 'pitcher' },
  quick: { label: "クイック", gold: "走者釘付", worst: null, type: 'pitcher' },
  recovery: { label: "回復", gold: "ガソリンタンク", worst: null, type: 'pitcher' },
  injury: { label: "ケガしにくさ", gold: "鉄人", worst: "ガラスの体", type: 'common' }
};

const DEFAULT_RANKS = {
  batter: { chance: 4, vsLeftBat: 4, steal: 4, run: 4, throw: 4, catcher: 4, injury: 4 },
  pitcher: { vsPinch: 4, vsLeftPitch: 4, toughness: 4, nobi: 4, quick: 4, recovery: 4, chance: 4, vsLeftBat: 4, steal: 4, run: 4, throw: 4, catcher: 4, injury: 4 }
};

const TOGGLE_SKILLS = {
  batter: [
    { base: "アベレージヒッター", gold: "安打製造機", type: "blue" }, { base: "パワーヒッター", gold: "アーチスト", type: "blue" },
    { base: "広角打法", gold: "広角砲", type: "blue" }, { base: "プルヒッター", gold: "引っ張り屋", type: "blue" },
    { base: "流し打ち", gold: "芸術的流し打ち", type: "blue" }, { base: "固め打ち", gold: "メッタ打ち", type: "blue" },
    { base: "粘り打ち", gold: "悪あがき", type: "blue" }, { base: "初球◯", gold: "一球入魂", type: "blue" },
    { base: "代打◯", gold: "代打の神様", type: "blue" }, { base: "サヨナラ男", gold: "伝説のサヨナラ男", type: "blue" },
    { base: "逆境◯", gold: "逆襲", type: "blue" }, { base: "満塁男", gold: "恐怖の満塁男", type: "blue" },
    { base: "内野安打◯", gold: "ロケットスタート", type: "blue" }, { base: "バント◯", gold: "バント職人", type: "blue" },
    { base: "チャンスメーカー", gold: "切り込み隊長", type: "blue" }, { base: "ヘッドスライディング", gold: "気迫ヘッド", type: "blue" },
    { base: "いぶし銀", gold: "燻し銀", type: "blue" }, { base: "意外性", gold: "大番狂わせ", type: "blue" },
    { base: "決勝打", gold: "勝負強さ", type: "blue" }, { base: "レーザービーム", gold: "高速レーザー", type: "blue" },
    { base: "守備職人", gold: "魔術師", type: "blue" }, { base: "高速チャージ", gold: "ロケットカウル", type: "blue" },
    { base: "ホーム突入", gold: "重戦車", type: "blue" }, { base: "威圧感(野手)", type: "blue" },
    { base: "三振", worst: "扇風機", type: "red" }, { base: "併殺", type: "red" }, { base: "エラー", type: "red" }
  ],
  pitcher: [
    { base: "奪三振", gold: "ドクターK", type: "blue" }, { base: "キレ◯", gold: "驚異の切れ味", type: "blue" },
    { base: "重い球", gold: "怪物球威", type: "blue" }, { base: "逃げ球", gold: "本塁打厳禁", type: "blue" },
    { base: "尻上がり", gold: "終盤力", type: "blue" }, { base: "牽制◯", type: "blue" },
    { base: "打球反応◯", type: "blue" }, { base: "闘志", gold: "闘魂", type: "blue" }, 
    { base: "緩急◯", gold: "変幻自在", type: "blue" }, { base: "低め◯", gold: "精密機械", type: "blue" },
    { base: "クロスファイヤー", gold: "クロスキャノン", type: "blue" }, { base: "球持ち◯", gold: "ディレイドアーム", type: "blue" },
    { base: "勝ち運", gold: "勝利の星", type: "blue" }, { base: "根性◯", gold: "ド根性", type: "blue" },
    { base: "寸前×", type: "red" }, { base: "四球", worst: "荒れ球", type: "red" },
    { base: "スロースターター", type: "red" }, { base: "一発", type: "red" }, { base: "軽い球", type: "red" }
  ],
  common: [
    { base: "強振多用", type: "green" }, { base: "ミート多用", type: "green" },
    { base: "積極打法", type: "green" }, { base: "慎重打法", type: "green" },
    { base: "積極盗塁", type: "green" }, { base: "慎重盗塁", type: "green" },
    { base: "速球中心", type: "green" }, { base: "変化球中心", type: "green" },
    { base: "選球眼", type: "green" }, { base: "調子安定", type: "green" }
  ]
};

const PITCH_TYPES = ["スライダー", "カットボール", "カーブ", "スローカーブ", "ドロップ", "フォーク", "スプリット", "チェンジアップ", "シンカー", "スクリュー", "シュート", "ツーシーム"];

// === UI 輔助函式 ===
const getSkillTypeClass = (typeCode) => {
  switch (typeCode) {
    case 'blue': return "bg-blue-100 text-blue-800 border-blue-200";
    case 'red': return "bg-rose-100 text-rose-700 border-rose-200";
    case 'green': return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case 'gold': return "bg-gradient-to-r from-yellow-200 to-amber-400 text-amber-900 border-amber-500 font-black shadow-sm";
    case 'worst': return "bg-purple-200 text-purple-900 border-purple-400 font-black shadow-sm";
    default: return "bg-slate-100 text-slate-700 border-slate-200";
  }
};

// 安全的陣列檢測機制
const getCurrentSkillState = (skillDef, currentSkills = []) => {
  const safeSkills = Array.isArray(currentSkills) ? currentSkills : [];
  if (skillDef.gold && safeSkills.includes(skillDef.gold)) return { level: 'gold', text: skillDef.gold, styleType: 'gold' };
  if (skillDef.worst && safeSkills.includes(skillDef.worst)) return { level: 'worst', text: skillDef.worst, styleType: 'worst' };
  if (safeSkills.includes(skillDef.base)) return { level: 'base', text: skillDef.base, styleType: skillDef.type };
  return { level: 'none', text: skillDef.base, styleType: 'none' };
};

const getRankDisplay = (rankKey, rankValue) => {
  if (rankValue === 4) return null; 
  const def = RANK_SKILLS_DEF[rankKey];
  if (!def) return null;
  if (rankValue === 0) return { text: def.gold, type: 'gold' };
  if (rankValue === 8 && def.worst) return { text: def.worst, type: 'worst' };
  const gradeStr = ['Gold', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'G'][rankValue];
  return { text: `${def.label}${gradeStr}`, type: rankValue <= 3 ? 'blue' : 'red' };
};

const getStatColorClass = (statString) => {
  if (!statString) return 'text-slate-700';
  const grade = String(statString).charAt(0).toUpperCase();
  switch (grade) {
    case 'S': return 'text-pink-600 font-black'; case 'A': return 'text-rose-600 font-bold';
    case 'B': return 'text-orange-500 font-bold'; case 'C': return 'text-amber-600 font-bold';
    case 'D': return 'text-emerald-600 font-medium'; case 'E': return 'text-cyan-600 font-medium';
    case 'F': return 'text-blue-700'; case 'G': return 'text-purple-700';
    default: return 'text-slate-700';
  }
};

// === 核心元件：直覺化點擊編輯單元 (防護物件渲染錯誤) ===
const EditableCell = ({ value, onChange, type = "text", className = "", prefix = "", suffix = "" }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [tempVal, setTempVal] = useState(value ?? '');

  // 確保呈現在畫面上的絕對是字串，避免傳入物件導致 React 崩潰
  const displayValue = typeof value === 'object' && value !== null ? JSON.stringify(value) : String(value ?? '');

  const handleBlur = () => {
    setIsEditing(false);
    if (tempVal !== value && tempVal !== "") onChange(tempVal);
    else setTempVal(value ?? '');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') e.target.blur();
    if (e.key === 'Escape') { setTempVal(value ?? ''); setIsEditing(false); }
  };

  if (isEditing) {
    return (
      <div className="flex items-center justify-center">
        {prefix && <span className="text-slate-400 mr-1">{prefix}</span>}
        <input 
          autoFocus 
          type={type} 
          value={tempVal} 
          onChange={e => setTempVal(e.target.value)} 
          onBlur={handleBlur} 
          onKeyDown={handleKeyDown}
          className={`w-16 bg-indigo-50 border-b-2 border-indigo-500 text-indigo-900 font-black text-center outline-none px-1 rounded-t-sm shadow-inner ${className}`} 
        />
        {suffix && <span className="text-slate-400 ml-1">{suffix}</span>}
      </div>
    );
  }

  return (
    <div onClick={() => setIsEditing(true)} className={`cursor-pointer hover:bg-slate-200 hover:ring-2 hover:ring-indigo-300 rounded px-1 transition-all ${className} min-h-[24px] flex items-center justify-center group relative`} title="點擊直接編輯">
      {prefix && <span className="text-slate-400 mr-1">{prefix}</span>}
      <span>{displayValue}</span>
      {suffix && <span className="text-slate-400 ml-1">{suffix}</span>}
      <span className="absolute -top-1 -right-1 opacity-0 group-hover:opacity-100 text-[8px] text-indigo-500">✎</span>
    </div>
  );
};


export default function App() {
  useEffect(() => {
    if (!document.getElementById('tw-cdn')) {
      const script = document.createElement('script');
      script.id = 'tw-cdn'; script.src = 'https://cdn.tailwindcss.com';
      document.head.appendChild(script);
    }
  }, []);

  const [activeTab, setActiveTab] = useState('fielders'); 
  const [dashboardYear, setDashboardYear] = useState('ALL');

  const [teamInfo] = useState({ 
    schoolName: "天翔高校", reputation: "名門", tactic: "積極打法", coach: "熱血教練",
    championships: { summer: 3, spring: 1, jingu: 2 },
    matchHistory: [
      { id: 1, group: "2025夏甲", tournament: "決勝", opponent: "大阪桐蔭", score: "5 - 4", result: "W" },
      { id: 2, group: "2025夏甲", tournament: "準決勝", opponent: "智辯和歌山", score: "3 - 1", result: "W" },
      { id: 4, group: "2024神宮", tournament: "決勝", opponent: "仙台育英", score: "6 - 2", result: "W" },
    ]
  });

  const historyGroups = [...new Set((teamInfo.matchHistory || []).map(m => m.group))];
  const [selectedHistoryGroup, setSelectedHistoryGroup] = useState(historyGroups[0]);

  const [fielders, setFielders] = useState([
    { id: 101, pos: "中外", grade: "3年", name: "陳金鋒", throwBat: "右投右打", traj: 4, contact: "S(92)", power: "S(95)", speed: "B(75)", arm: "A(82)", fielding: "C(65)", catching: "D(55)", stats: { avg: ".385", hr: 22, rbi: 65, sb: 12 }, rankSkills: { ...DEFAULT_RANKS.batter, chance: 0, vsLeftBat: 2 }, skills: ["アーチスト", "広角砲", "一球入魂", "強振多用"], playerType: 'fielder' },
    { id: 102, pos: "遊撃", grade: "3年", name: "林智勝", throwBat: "右投右打", traj: 3, contact: "A(80)", power: "A(88)", speed: "C(68)", arm: "B(76)", fielding: "B(72)", catching: "E(45)", stats: { avg: ".330", hr: 18, rbi: 58, sb: 5 }, rankSkills: { ...DEFAULT_RANKS.batter, chance: 1, injury: 3 }, skills: ["アベレージヒッター", "満塁男", "闘志"], playerType: 'fielder' }
  ]);

  const [pitchers, setPitchers] = useState([
    { id: 201, pos: "先発", grade: "3年", name: "王建民", throwBat: "右投右打", velo: 153, control: "A(85)", stamina: "S(92)", breaking: { "シンカー": 6, "スライダー": 2 }, stats: { era: "1.85", win: 15, loss: 2, so: 120 }, rankSkills: { ...DEFAULT_RANKS.pitcher, vsPinch: 2, recovery: 0 }, skills: ["重い球", "打球反応◯", "尻上がり"], playerType: 'pitcher' }
  ]);

  const [alumni, setAlumni] = useState([]); 
  const [skillEditingPlayer, setSkillEditingPlayer] = useState(null); 
  
  const DEFAULT_WEBHOOK = 'https://script.google.com/macros/s/AKfycbxCVDLQoZH3Jqdb3ZPAmAhc722_pv-APmOe4f8S5OJu1jCw2rOc7c-MQNMSXmqBi5k5/exec';
  const [webhookUrl, setWebhookUrl] = useState(localStorage.getItem('pawa_webhook') || DEFAULT_WEBHOOK);
  const [showSettings, setShowSettings] = useState(false);
  const [syncStatus, setSyncStatus] = useState('');
  
  const [cloudData, setCloudData] = useState({ fielders: [], pitchers: [], history: [] });
  const [isFetchingCloud, setIsFetchingCloud] = useState(false);

  // === 資料處理與更新邏輯 ===
  const fetchFromCloud = async () => {
    if (!webhookUrl) return;
    setIsFetchingCloud(true);
    try {
      const res = await fetch(webhookUrl, { redirect: "follow" });
      const data = await res.json();
      setCloudData(data || { fielders: [], pitchers: [], history: [] });
    } catch (err) { 
      console.error(err); 
      setCloudData({ fielders: [], pitchers: [], history: [] });
    } finally { 
      setIsFetchingCloud(false); 
    }
  };
  useEffect(() => { if (activeTab === 'alumni') fetchFromCloud(); }, [activeTab]);

  const mapPlayerToFlatData = (p, type) => ({
    年度: p.gradYear || "現役", 状態: p.grade === 'OB' ? 'OB' : '現役',
    ポジション: p.pos, 選手名: p.name, 学年: p.grade, 投打: p.throwBat,
    打率_防禦率: type === 'fielder' ? p.stats?.avg : p.stats?.era,
    本塁打_勝利: type === 'fielder' ? p.stats?.hr : p.stats?.win,
    打点_敗戦: type === 'fielder' ? p.stats?.rbi : p.stats?.loss,
    盗塁_奪三振: type === 'fielder' ? p.stats?.sb : p.stats?.so,
    特殊能力: (Array.isArray(p.skills) ? p.skills : []).join(' / ')
  });

  useEffect(() => {
    if (!webhookUrl) return;
    const timer = setTimeout(async () => {
      setSyncStatus('syncing');
      try {
        const payload = { 
          history: teamInfo.matchHistory || [], 
          fielders: (fielders || []).map(p => mapPlayerToFlatData(p, 'fielder')), 
          pitchers: (pitchers || []).map(p => mapPlayerToFlatData(p, 'pitcher')), 
          alumniFielders: (alumni || []).filter(a=>a.alumniType==='fielder').map(p => mapPlayerToFlatData(p, 'fielder')), 
          alumniPitchers: (alumni || []).filter(a=>a.alumniType==='pitcher').map(p => mapPlayerToFlatData(p, 'pitcher')) 
        };
        await fetch(webhookUrl, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        setSyncStatus('success');
        setTimeout(() => setSyncStatus(''), 3000);
      } catch (error) { setSyncStatus('error'); }
    }, 2000);
    return () => clearTimeout(timer);
  }, [fielders, pitchers, alumni, webhookUrl]);

  // === 強化雲端資料的陣列防護 (防止因為 API 回傳非預期格式而崩潰) ===
  const safeCloudFielders = Array.isArray(cloudData?.fielders) ? cloudData.fielders : [];
  const safeCloudPitchers = Array.isArray(cloudData?.pitchers) ? cloudData.pitchers : [];

  const cloudAlumniFielders = useMemo(() => {
    return safeCloudFielders.filter(f => f['状態'] === 'OB' && (dashboardYear === 'ALL' || String(f['年度']) === String(dashboardYear)));
  }, [safeCloudFielders, dashboardYear]);

  const cloudAlumniPitchers = useMemo(() => {
    return safeCloudPitchers.filter(p => p['状態'] === 'OB' && (dashboardYear === 'ALL' || String(p['年度']) === String(dashboardYear)));
  }, [safeCloudPitchers, dashboardYear]);

  const availableDashboardYears = useMemo(() => {
    const years = new Set([
      ...safeCloudFielders.filter(f => f['状態'] === 'OB').map(f => String(f['年度'] || '')),
      ...safeCloudPitchers.filter(p => p['状態'] === 'OB').map(p => String(p['年度'] || ''))
    ]);
    return ['ALL', ...Array.from(years).filter(y => y !== '').sort((a, b) => b.localeCompare(a))];
  }, [safeCloudFielders, safeCloudPitchers]);

  const topHR = [...cloudAlumniFielders].sort((a, b) => (Number(b['本塁打_勝利']) || 0) - (Number(a['本塁打_勝利']) || 0)).slice(0, 3);
  const topWins = [...cloudAlumniPitchers].sort((a, b) => (Number(b['本塁打_勝利']) || 0) - (Number(a['本塁打_勝利']) || 0)).slice(0, 3);

  const updatePlayerField = (id, type, field, value, isStat = false) => {
    const updater = type === 'fielder' ? setFielders : setPitchers;
    updater(prev => prev.map(p => {
      if (p.id !== id) return p;
      if (isStat) return { ...p, stats: { ...(p.stats || {}), [field]: value } };
      return { ...p, [field]: value };
    }));
  };

  const handleAddPlayer = (type) => {
    const newId = Date.now();
    const newPlayer = type === 'fielder' 
      ? { id: newId, pos: "遊撃", grade: "1年", name: "新入生", throwBat: "右投右打", traj: 2, contact: "F(30)", power: "F(30)", speed: "F(30)", arm: "F(30)", fielding: "F(30)", catching: "F(30)", stats: { avg: ".000", hr: 0, rbi: 0, sb: 0 }, rankSkills: { ...DEFAULT_RANKS.batter }, skills: [], playerType: 'fielder' } 
      : { id: newId, pos: "先発", grade: "1年", name: "新入生", throwBat: "右投右打", velo: 130, control: "F(30)", stamina: "F(30)", breaking: {}, stats: { era: "0.00", win: 0, loss: 0, so: 0 }, rankSkills: { ...DEFAULT_RANKS.pitcher }, skills: [], playerType: 'pitcher' };
    if (type === 'fielder') setFielders(prev => [...prev, newPlayer]);
    else setPitchers(prev => [...prev, newPlayer]);
  };

  const handleDeletePlayer = (id, type) => {
    if (!window.confirm(`確定要永久刪除此球員嗎？`)) return;
    if (type === 'fielder') setFielders(prev => prev.filter(p => p.id !== id));
    else setPitchers(prev => prev.filter(p => p.id !== id));
  };

  const handleGraduate = (player) => {
    const year = window.prompt(`請輸入 ${player.name} 的畢業年度：`, new Date().getFullYear());
    if(!year) return;
    setAlumni(prev => [...prev, { ...player, grade: "OB", alumniType: player.playerType, gradYear: String(year) }]);
    if (player.playerType === 'fielder') setFielders(prev => prev.filter(p => p.id !== player.id));
    else setPitchers(prev => prev.filter(p => p.id !== player.id));
    setActiveTab('alumni');
  };

  // === 顯示元件 Helper ===
  const renderPlayerTags = (player) => {
    const tags = [];
    if(player.rankSkills) Object.entries(player.rankSkills).forEach(([key, val]) => { const disp = getRankDisplay(key, val); if (disp) tags.push(disp); });
    
    const safeSkills = Array.isArray(player.skills) ? player.skills : [];
    safeSkills.forEach(skillName => {
      let type = 'blue';
      const allDefs = [...TOGGLE_SKILLS.batter, ...TOGGLE_SKILLS.pitcher, ...TOGGLE_SKILLS.common];
      const def = allDefs.find(d => d.base === skillName || d.gold === skillName || d.worst === skillName);
      if (def) { if (skillName === def.gold) type = 'gold'; else if (skillName === def.worst) type = 'worst'; else type = def.type; }
      tags.push({ text: skillName, type });
    });
    
    return (
      <div className="flex flex-wrap gap-1 mt-1">
        {tags.length === 0 ? <span className="text-slate-300 text-[10px]">尚無特能</span> : tags.map((tag, idx) => (
          <span key={idx} className={`text-[10px] px-1.5 py-0.5 rounded border ${getSkillTypeClass(tag.type)}`}>{String(tag.text || '')}</span>
        ))}
      </div>
    );
  };

  const BarChart = ({ value, max, color, label }) => {
    const numValue = Number(value) || 0;
    return (
      <div className="flex items-center gap-3 mb-2">
        <div className="w-20 text-sm font-bold text-gray-700 truncate" title={String(label)}>{String(label || '')}</div>
        <div className="flex-1 bg-gray-200 rounded-full h-4 overflow-hidden">
          <div className={`h-full ${color} rounded-full transition-all duration-1000`} style={{ width: `${Math.min((numValue/max)*100, 100)}%` }}></div>
        </div>
        <div className="w-10 text-right text-sm font-bold text-gray-800">{numValue}</div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-800 flex flex-col md:flex-row">
      
      {/* === 左側 / 頂部 導覽側邊欄 === */}
      <aside className="bg-slate-900 text-slate-300 w-full md:w-64 flex flex-col shrink-0 shadow-2xl z-10">
        <div className="p-6 border-b border-slate-700/50">
          <h1 className="text-2xl font-black text-white tracking-widest">{teamInfo.schoolName}</h1>
          <p className="text-xs text-yellow-400 font-bold mt-1 tracking-wider uppercase">Baseball Club DB</p>
        </div>
        
        <nav className="flex-1 py-4 flex flex-row md:flex-col overflow-x-auto hide-scrollbar">
          {[
            { id: 'dashboard', icon: '📊', label: '球隊戰績' },
            { id: 'fielders', icon: '⚾', label: '現役野手 (管理)' },
            { id: 'pitchers', icon: '🔥', label: '現役投手 (管理)' },
            { id: 'alumni', icon: '🎓', label: '殿堂儀表板 (雲端)' }
          ].map(tab => (
            <button 
              key={tab.id} 
              onClick={() => setActiveTab(tab.id)} 
              className={`flex items-center gap-3 px-6 py-4 md:py-3 transition-colors text-sm font-bold whitespace-nowrap border-l-4 ${activeTab === tab.id ? 'bg-indigo-600/20 text-white border-indigo-500' : 'border-transparent hover:bg-slate-800 hover:text-white'}`}
            >
              <span className="text-lg">{tab.icon}</span> {tab.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-700/50 text-xs">
          <div className="bg-slate-800 p-3 rounded-xl border border-slate-700">
            <div className="flex justify-between items-center mb-2">
              <span className="font-bold">雲端同步狀態</span>
              {syncStatus === 'syncing' && <span className="text-yellow-400 animate-pulse">↻ 同步中</span>}
              {syncStatus === 'success' && <span className="text-emerald-400">✓ 已備份</span>}
              {!syncStatus && <span className="text-slate-500">待命</span>}
            </div>
            <button onClick={() => setShowSettings(!showSettings)} className="w-full bg-slate-700 hover:bg-slate-600 text-white py-1.5 rounded transition">⚙️ 設定 API URL</button>
          </div>
        </div>
      </aside>

      {/* === 右側 主內容區 === */}
      <main className="flex-1 overflow-auto bg-slate-50 relative flex flex-col">
        
        {/* API 設定層 (Overlay) */}
        {showSettings && (
          <div className="absolute top-0 left-0 w-full bg-indigo-600 text-white p-4 flex flex-col md:flex-row items-center gap-4 z-20 shadow-lg animate-fade-in">
            <label className="font-bold text-sm">Webhook URL (GAS):</label>
            <input type="text" value={webhookUrl} onChange={(e) => setWebhookUrl(e.target.value)} className="flex-1 bg-white/10 border border-white/30 px-3 py-1.5 rounded text-xs font-mono placeholder-white/50 w-full focus:outline-none focus:ring-2 focus:ring-white" />
            <div className="flex gap-2 w-full md:w-auto">
              <button onClick={() => { localStorage.setItem('pawa_webhook', webhookUrl); setShowSettings(false); }} className="flex-1 md:flex-none bg-white text-indigo-700 px-4 py-1.5 rounded font-black hover:bg-indigo-50 transition">儲存</button>
              <button onClick={() => setShowSettings(false)} className="px-4 py-1.5 font-bold hover:bg-indigo-700 rounded transition">關閉</button>
            </div>
          </div>
        )}

        <div className="p-4 md:p-8 flex-1">
          {/* 1. 現役野手 */}
          {activeTab === 'fielders' && (
            <div className="animate-fade-in h-full flex flex-col">
               <div className="flex justify-between items-end mb-6">
                <div>
                  <h2 className="text-2xl font-black text-slate-800 mb-1">現役野手管理</h2>
                  <p className="text-xs text-slate-500">提示：點擊表格內的任何文字或數字，即可直接編輯。特殊能力請點擊右側齒輪。</p>
                </div>
                <button onClick={() => handleAddPlayer('fielder')} className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-black shadow-md hover:bg-indigo-500 transition">+ 新增野手</button>
               </div>
               
               <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex-1">
                <div className="overflow-x-auto">
                  <table className="w-full text-center text-sm whitespace-nowrap">
                    <thead className="bg-slate-100 text-slate-600 text-xs font-black uppercase tracking-wider border-b">
                      <tr><th className="p-3">守備/姓名/學年</th><th className="p-3">打率</th><th className="p-3">本塁打</th><th className="p-3">打点</th><th className="p-3 border-r">盗塁</th><th className="p-3">彈道</th><th className="p-3">ミート</th><th className="p-3">パワー</th><th className="p-3">走力</th><th className="p-3">肩力</th><th className="p-3">守備</th><th className="p-3 border-r">捕球</th><th className="p-3 text-left w-64">特殊能力 (點齒輪編輯)</th><th className="p-3">操作</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {fielders.map(p => (
                        <tr key={p.id} className="hover:bg-slate-50/80 transition-colors group">
                          <td className="p-3 text-left">
                            <div className="flex flex-col gap-0.5 w-32">
                              <div className="flex items-center gap-2">
                                <EditableCell value={p.pos} onChange={v => updatePlayerField(p.id, 'fielder', 'pos', v)} className="text-xs font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded" />
                                <EditableCell value={p.grade} onChange={v => updatePlayerField(p.id, 'fielder', 'grade', v)} className="text-xs font-bold text-slate-400" />
                              </div>
                              <EditableCell value={p.name} onChange={v => updatePlayerField(p.id, 'fielder', 'name', v)} className="text-base font-black text-slate-800 justify-start" />
                            </div>
                          </td>
                          <td className="p-3"><EditableCell value={p.stats?.avg} onChange={v => updatePlayerField(p.id, 'fielder', 'avg', v, true)} className="font-mono text-blue-700 font-bold" /></td>
                          <td className="p-3"><EditableCell type="number" value={p.stats?.hr} onChange={v => updatePlayerField(p.id, 'fielder', 'hr', v, true)} className="font-mono text-blue-700 font-bold" /></td>
                          <td className="p-3"><EditableCell type="number" value={p.stats?.rbi} onChange={v => updatePlayerField(p.id, 'fielder', 'rbi', v, true)} className="font-mono text-blue-700 font-bold" /></td>
                          <td className="p-3 border-r"><EditableCell type="number" value={p.stats?.sb} onChange={v => updatePlayerField(p.id, 'fielder', 'sb', v, true)} className="font-mono text-blue-700 font-bold" /></td>
                          <td className="p-3"><EditableCell type="number" value={p.traj} onChange={v => updatePlayerField(p.id, 'fielder', 'traj', v)} className="font-bold text-slate-700" /></td>
                          <td className="p-3"><EditableCell value={p.contact} onChange={v => updatePlayerField(p.id, 'fielder', 'contact', v)} className={`${getStatColorClass(p.contact)} font-mono w-14`} /></td>
                          <td className="p-3"><EditableCell value={p.power} onChange={v => updatePlayerField(p.id, 'fielder', 'power', v)} className={`${getStatColorClass(p.power)} font-mono w-14`} /></td>
                          <td className="p-3"><EditableCell value={p.speed} onChange={v => updatePlayerField(p.id, 'fielder', 'speed', v)} className={`${getStatColorClass(p.speed)} font-mono w-14`} /></td>
                          <td className="p-3"><EditableCell value={p.arm} onChange={v => updatePlayerField(p.id, 'fielder', 'arm', v)} className={`${getStatColorClass(p.arm)} font-mono w-14`} /></td>
                          <td className="p-3"><EditableCell value={p.fielding} onChange={v => updatePlayerField(p.id, 'fielder', 'fielding', v)} className={`${getStatColorClass(p.fielding)} font-mono w-14`} /></td>
                          <td className="p-3 border-r"><EditableCell value={p.catching} onChange={v => updatePlayerField(p.id, 'fielder', 'catching', v)} className={`${getStatColorClass(p.catching)} font-mono w-14`} /></td>
                          <td className="p-3 text-left w-64 whitespace-normal">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">{renderPlayerTags(p)}</div>
                              <button onClick={() => setSkillEditingPlayer(p)} className="ml-2 bg-slate-100 hover:bg-slate-200 p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 transition shadow-sm border border-slate-200" title="編輯特殊能力">⚙️</button>
                            </div>
                          </td>
                          <td className="p-3">
                            <div className="flex gap-2 justify-center opacity-30 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => handleGraduate(p)} className="bg-amber-100 text-amber-800 px-3 py-1.5 rounded-lg text-xs font-black hover:bg-amber-200 transition">畢業</button>
                              <button onClick={() => handleDeletePlayer(p.id, 'fielder')} className="bg-rose-50 text-rose-500 px-2 py-1.5 rounded-lg text-xs font-bold hover:bg-rose-100 transition">刪除</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {fielders.length === 0 && <tr><td colSpan="14" className="py-12 text-slate-400 font-bold">目前沒有現役野手，請點擊右上方新增。</td></tr>}
                    </tbody>
                  </table>
                </div>
               </div>
            </div>
          )}

          {/* 2. 現役投手 */}
          {activeTab === 'pitchers' && (
            <div className="animate-fade-in h-full flex flex-col">
               <div className="flex justify-between items-end mb-6">
                <div>
                  <h2 className="text-2xl font-black text-slate-800 mb-1">現役投手管理</h2>
                  <p className="text-xs text-slate-500">提示：點擊表格內的任何文字或數字，即可直接編輯。變化球與特殊能力請點擊右側齒輪。</p>
                </div>
                <button onClick={() => handleAddPlayer('pitcher')} className="bg-rose-600 text-white px-4 py-2 rounded-xl text-sm font-black shadow-md hover:bg-rose-500 transition">+ 新增投手</button>
               </div>
               
               <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex-1">
                <div className="overflow-x-auto">
                  <table className="w-full text-center text-sm whitespace-nowrap">
                    <thead className="bg-slate-100 text-slate-600 text-xs font-black uppercase tracking-wider border-b">
                      <tr><th className="p-3">適性/姓名/學年</th><th className="p-3">防禦率</th><th className="p-3">勝</th><th className="p-3">敗</th><th className="p-3 border-r">奪三振</th><th className="p-3">球速(km)</th><th className="p-3">コン</th><th className="p-3 border-r">スタ</th><th className="p-3 text-left w-64">特殊能力 & 變化球 (點齒輪)</th><th className="p-3">操作</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {pitchers.map(p => (
                        <tr key={p.id} className="hover:bg-slate-50/80 transition-colors group">
                          <td className="p-3 text-left">
                            <div className="flex flex-col gap-0.5 w-32">
                              <div className="flex items-center gap-2">
                                <EditableCell value={p.pos} onChange={v => updatePlayerField(p.id, 'pitcher', 'pos', v)} className="text-xs font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded" />
                                <EditableCell value={p.grade} onChange={v => updatePlayerField(p.id, 'pitcher', 'grade', v)} className="text-xs font-bold text-slate-400" />
                              </div>
                              <EditableCell value={p.name} onChange={v => updatePlayerField(p.id, 'pitcher', 'name', v)} className="text-base font-black text-slate-800 justify-start" />
                            </div>
                          </td>
                          <td className="p-3"><EditableCell value={p.stats?.era} onChange={v => updatePlayerField(p.id, 'pitcher', 'era', v, true)} className="font-mono text-red-700 font-bold" /></td>
                          <td className="p-3"><EditableCell type="number" value={p.stats?.win} onChange={v => updatePlayerField(p.id, 'pitcher', 'win', v, true)} className="font-mono text-red-700 font-bold" /></td>
                          <td className="p-3"><EditableCell type="number" value={p.stats?.loss} onChange={v => updatePlayerField(p.id, 'pitcher', 'loss', v, true)} className="font-mono text-red-700 font-bold" /></td>
                          <td className="p-3 border-r"><EditableCell type="number" value={p.stats?.so} onChange={v => updatePlayerField(p.id, 'pitcher', 'so', v, true)} className="font-mono text-red-700 font-bold" /></td>
                          <td className="p-3"><EditableCell type="number" value={p.velo} onChange={v => updatePlayerField(p.id, 'pitcher', 'velo', v)} className="font-bold text-red-600 font-mono" /></td>
                          <td className="p-3"><EditableCell value={p.control} onChange={v => updatePlayerField(p.id, 'pitcher', 'control', v)} className={`${getStatColorClass(p.control)} font-mono w-14`} /></td>
                          <td className="p-3 border-r"><EditableCell value={p.stamina} onChange={v => updatePlayerField(p.id, 'pitcher', 'stamina', v)} className={`${getStatColorClass(p.stamina)} font-mono w-14`} /></td>
                          <td className="p-3 text-left w-64 whitespace-normal">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="text-[11px] font-bold text-slate-600 mb-1 leading-tight">{Object.entries(p.breaking || {}).map(([name, lvl]) => `${name}${lvl}`).join(' / ') || '直球のみ'}</div>
                                {renderPlayerTags(p)}
                              </div>
                              <button onClick={() => setSkillEditingPlayer(p)} className="ml-2 bg-slate-100 hover:bg-slate-200 p-1.5 rounded-lg text-slate-500 hover:text-rose-600 transition shadow-sm border border-slate-200" title="編輯特能與變化球">⚙️</button>
                            </div>
                          </td>
                          <td className="p-3">
                            <div className="flex gap-2 justify-center opacity-30 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => handleGraduate(p)} className="bg-amber-100 text-amber-800 px-3 py-1.5 rounded-lg text-xs font-black hover:bg-amber-200 transition">畢業</button>
                              <button onClick={() => handleDeletePlayer(p.id, 'pitcher')} className="bg-rose-50 text-rose-500 px-2 py-1.5 rounded-lg text-xs font-bold hover:bg-rose-100 transition">刪除</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {pitchers.length === 0 && <tr><td colSpan="10" className="py-12 text-slate-400 font-bold">目前沒有現役投手，請點擊右上方新增。</td></tr>}
                    </tbody>
                  </table>
                </div>
               </div>
            </div>
          )}

          {/* 3. 球隊戰績 */}
          {activeTab === 'dashboard' && (
            <div className="animate-fade-in max-w-4xl mx-auto space-y-8">
               <h2 className="text-3xl font-black text-slate-800 border-b-4 border-indigo-500 inline-block pb-2">球隊榮譽榜</h2>
               
               <div className="grid grid-cols-3 gap-6">
                  {[{ icon: '☀️', label: '夏の甲子園', count: teamInfo.championships?.summer, color: 'from-orange-400 to-red-500' },
                    { icon: '🌸', label: '春のセンバツ', count: teamInfo.championships?.spring, color: 'from-pink-400 to-rose-500' },
                    { icon: '⛩️', label: '明治神宮大會', count: teamInfo.championships?.jingu, color: 'from-indigo-400 to-blue-600' }
                  ].map((award, i) => (
                    <div key={i} className={`bg-gradient-to-br ${award.color} text-white p-6 rounded-3xl shadow-lg flex flex-col items-center justify-center transform hover:-translate-y-1 transition duration-300`}>
                      <span className="text-4xl mb-2 drop-shadow-md">{award.icon}</span>
                      <span className="font-bold opacity-90 tracking-wider text-sm">{award.label}</span>
                      <div className="text-4xl font-black mt-2 drop-shadow-md">{Number(award.count) || 0}<span className="text-base ml-1 opacity-80">回</span></div>
                    </div>
                  ))}
               </div>

               <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6">
                 <h3 className="text-xl font-black text-slate-800 mb-4 flex items-center gap-2"><span className="text-indigo-500">⚔️</span> 歷史對戰紀錄</h3>
                 <div className="flex gap-2 mb-4 overflow-x-auto hide-scrollbar">
                    {historyGroups.map(g => (
                      <button key={g} onClick={() => setSelectedHistoryGroup(g)} className={`px-4 py-1.5 rounded-full text-sm font-bold transition-all ${selectedHistoryGroup === g ? 'bg-indigo-600 text-white shadow' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>{g}</button>
                    ))}
                 </div>
                 <table className="w-full text-center">
                    <thead className="text-xs text-slate-400 uppercase tracking-widest border-b">
                      <tr><th className="pb-3 text-left">大會賽事</th><th className="pb-3">對手</th><th className="pb-3">比數</th><th className="pb-3 text-right">結果</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(teamInfo.matchHistory || []).filter(m => m.group === selectedHistoryGroup).map(m => (
                        <tr key={m.id}>
                          <td className="py-4 text-left font-bold text-slate-600">{String(m.tournament || '')}</td>
                          <td className="py-4 font-black text-slate-800">{String(m.opponent || '')}</td>
                          <td className="py-4 font-mono font-black text-lg tracking-widest">{String(m.score || '')}</td>
                          <td className={`py-4 text-right font-black ${m.result === 'W' ? 'text-rose-500' : 'text-blue-500'}`}>{m.result === 'W' ? 'WIN' : 'LOSE'}</td>
                        </tr>
                      ))}
                    </tbody>
                 </table>
               </div>
            </div>
          )}

          {/* 4. 殿堂校友 */}
          {activeTab === 'alumni' && (
            <div className="animate-fade-in space-y-6">
              <div className="flex flex-col md:flex-row justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">🎓</span>
                  <div>
                    <h2 className="text-xl font-black text-slate-800">殿堂校友數據中心</h2>
                    <p className="text-xs text-slate-500">此頁面資料即時同步自 Google Apps Script 雲端資料庫</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 mt-4 md:mt-0">
                   <select value={dashboardYear} onChange={(e) => setDashboardYear(e.target.value)} className="bg-slate-100 text-slate-800 px-4 py-2 rounded-xl text-sm font-bold border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500">
                     {availableDashboardYears.map(y => <option key={y} value={y}>{y === 'ALL' ? '全年度總計' : `${y}年畢業`}</option>)}
                   </select>
                   <button onClick={fetchFromCloud} className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-sm font-black shadow-md transition">🔄 刷新</button>
                </div>
              </div>

              {isFetchingCloud ? (
                <div className="flex flex-col items-center justify-center py-20 text-indigo-400">
                  <div className="animate-spin text-5xl mb-4">⚾</div>
                  <p className="font-black">讀取雲端大數據中...</p>
                </div>
              ) : (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                  <table className="w-full text-center text-sm">
                    <thead className="bg-slate-50 text-slate-500 text-xs font-black uppercase tracking-wider border-b">
                      <tr><th className="p-4 text-left">年度 / 選手</th><th className="p-4">位置</th><th className="p-4 text-right">投打表現 (打率/防禦率 | 本/勝)</th><th className="p-4 text-left w-1/3">特殊能力</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {[...cloudAlumniFielders, ...cloudAlumniPitchers].map((p, i) => (
                        <tr key={i} className="hover:bg-slate-50/50 transition">
                          <td className="p-4 text-left">
                            <div className="text-xs font-bold text-slate-400">{String(p['年度'] || '未知')}年畢業</div>
                            <div className="text-base font-black text-slate-800">{String(p['選手名'] || '無名')}</div>
                          </td>
                          <td className="p-4 font-bold text-slate-500">{String(p['ポジション'] || '')}</td>
                          <td className="p-4 text-right font-mono font-bold text-indigo-700">
                            {String(p['打率_防禦率'] || '')} <span className="text-slate-300 mx-2">|</span> {String(p['本塁打_勝利'] || '')}
                          </td>
                          <td className="p-4 text-left">
                            <div className="text-[10px] text-slate-500 leading-relaxed max-w-sm truncate whitespace-normal">{String(p['特殊能力'] || '無')}</div>
                          </td>
                        </tr>
                      ))}
                      {cloudAlumniFielders.length === 0 && cloudAlumniPitchers.length === 0 && <tr><td colSpan="4" className="py-12 text-slate-400 font-bold">雲端尚無此年份的畢業資料，或尚未成功連線。</td></tr>}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

        </div>
      </main>

      {/* === 專屬特殊能力編輯 Modal === */}
      {skillEditingPlayer && (() => {
        const p = skillEditingPlayer;
        const isPitcher = p.playerType === 'pitcher';
        
        const saveModal = () => {
          if (isPitcher) setPitchers(prev => prev.map(x => x.id === p.id ? p : x));
          else setFielders(prev => prev.map(x => x.id === p.id ? p : x));
          setSkillEditingPlayer(null);
        };

        const toggleSkill = (skillDef) => {
          setSkillEditingPlayer(prev => {
            const safeSkills = Array.isArray(prev.skills) ? prev.skills : [];
            let newSkills = safeSkills.filter(s => s !== skillDef.base && s !== skillDef.gold && s !== skillDef.worst);
            const hasBase = safeSkills.includes(skillDef.base);
            const hasGold = skillDef.gold && safeSkills.includes(skillDef.gold);
            const hasWorst = skillDef.worst && safeSkills.includes(skillDef.worst);
            if (!hasBase && !hasGold && !hasWorst) newSkills.push(skillDef.base);
            else if (hasBase) { if (skillDef.gold) newSkills.push(skillDef.gold); else if (skillDef.worst) newSkills.push(skillDef.worst); }
            return { ...prev, skills: newSkills };
          });
        };

        return (
          <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col border border-slate-200">
              <div className="bg-slate-800 text-white p-6 flex justify-between items-center shrink-0">
                <div>
                  <h3 className="text-xl font-black">{String(p.name)} <span className="text-sm font-medium text-slate-400 ml-2">特殊能力與進階設定</span></h3>
                </div>
                <button onClick={() => setSkillEditingPlayer(null)} className="text-2xl hover:text-rose-400 transition">&times;</button>
              </div>
              
              <div className="p-8 overflow-y-auto space-y-8 flex-1 bg-slate-50">
                {/* 特能 Ranks */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                  <h4 className="font-black text-slate-700 mb-4 flex items-center gap-2">📊 基礎特殊能力 (ランク)</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {Object.entries(RANK_SKILLS_DEF).filter(([_, def]) => isPitcher ? true : (def.type === 'batter' || def.type === 'common')).map(([key, def]) => (
                      <div key={key}>
                        <label className="text-[10px] font-black text-slate-400 uppercase">{def.label}</label>
                        <select value={p.rankSkills?.[key] || 4} onChange={(e) => setSkillEditingPlayer({...p, rankSkills: {...(p.rankSkills||{}), [key]: parseInt(e.target.value)}})} className="w-full border-2 border-slate-100 p-2 rounded-xl text-sm font-bold bg-slate-50 outline-none focus:border-indigo-400">
                          <option value={0}>金特 ({def.gold})</option><option value={1}>A</option><option value={2}>B</option><option value={3}>C</option><option value={4}>D (無)</option><option value={5}>E</option><option value={6}>F</option><option value={7}>G</option>{def.worst && <option value={8}>最悪 ({def.worst})</option>}
                        </select>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 變化球 (投手限定) */}
                {isPitcher && (
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <h4 className="font-black text-slate-700 mb-4">⚾ 變化球與變化量</h4>
                    <div className="flex flex-wrap gap-2">
                      {PITCH_TYPES.map(pitch => {
                        const isActive = p.breaking && p.breaking[pitch] !== undefined;
                        return (
                          <div key={pitch} className={`flex items-center border-2 rounded-xl overflow-hidden transition-colors ${isActive ? 'border-rose-400' : 'border-slate-100'}`}>
                            <button onClick={() => { const newB = {...(p.breaking||{})}; if(isActive) delete newB[pitch]; else newB[pitch]=1; setSkillEditingPlayer({...p, breaking: newB}); }} className={`px-3 py-1.5 text-xs font-black transition-colors ${isActive ? 'bg-rose-50 text-rose-700' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}>{pitch}</button>
                            {isActive && <select value={p.breaking[pitch]} onChange={(e) => setSkillEditingPlayer({...p, breaking: {...p.breaking, [pitch]: parseInt(e.target.value)}})} className="bg-white text-rose-700 font-black px-2 py-1.5 outline-none text-sm">{[1,2,3,4,5,6,7].map(l => <option key={l} value={l}>{l}</option>)}</select>}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 切換型特能 */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                  <h4 className="font-black text-slate-700 mb-4">✨ 追加特殊能力 (點擊切換級別)</h4>
                  <div className="space-y-6">
                    {isPitcher && <div><h5 className="text-xs font-black text-rose-500 mb-2">投手特能</h5><div className="flex flex-wrap gap-2">{TOGGLE_SKILLS.pitcher.map(def => { const state = getCurrentSkillState(def, Array.isArray(p.skills) ? p.skills : []); return <button key={def.base} onClick={()=>toggleSkill(def)} className={`px-3 py-1.5 rounded-lg border-2 text-xs font-bold transition-all ${state.level !== 'none' ? getSkillTypeClass(state.styleType) + ' shadow-sm' : 'border-slate-100 bg-slate-50 text-slate-400 hover:bg-slate-100'}`}>{String(state.text || '')}</button> })}</div></div>}
                    <div><h5 className="text-xs font-black text-blue-500 mb-2">野手特能</h5><div className="flex flex-wrap gap-2">{TOGGLE_SKILLS.batter.map(def => { const state = getCurrentSkillState(def, Array.isArray(p.skills) ? p.skills : []); return <button key={def.base} onClick={()=>toggleSkill(def)} className={`px-3 py-1.5 rounded-lg border-2 text-xs font-bold transition-all ${state.level !== 'none' ? getSkillTypeClass(state.styleType) + ' shadow-sm' : 'border-slate-100 bg-slate-50 text-slate-400 hover:bg-slate-100'}`}>{String(state.text || '')}</button> })}</div></div>
                    <div><h5 className="text-xs font-black text-emerald-500 mb-2">共通 / 風格</h5><div className="flex flex-wrap gap-2">{TOGGLE_SKILLS.common.map(def => { const state = getCurrentSkillState(def, Array.isArray(p.skills) ? p.skills : []); return <button key={def.base} onClick={()=>toggleSkill(def)} className={`px-3 py-1.5 rounded-lg border-2 text-xs font-bold transition-all ${state.level !== 'none' ? getSkillTypeClass(state.styleType) + ' shadow-sm' : 'border-slate-100 bg-slate-50 text-slate-400 hover:bg-slate-100'}`}>{String(state.text || '')}</button> })}</div></div>
                  </div>
                </div>
              </div>
              
              <div className="bg-white border-t border-slate-100 p-6 flex justify-end gap-3 shrink-0">
                <button onClick={() => setSkillEditingPlayer(null)} className="px-6 py-2.5 rounded-xl text-sm font-black text-slate-500 hover:bg-slate-100 transition">放棄修改</button>
                <button onClick={saveModal} className="px-8 py-2.5 rounded-xl text-sm font-black text-white bg-slate-900 shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition">儲存並關閉</button>
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
}