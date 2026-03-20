import React, { useState, useEffect, useMemo } from 'react';

// === 階級型能力定義 (Ranked Skills) ===
const RANK_SKILLS_DEF = {
  chance: { label: 'チャンス', gold: '勝負師', worst: null, type: 'batter' },
  vsLeftBat: {
    label: '対左投手',
    gold: '左キラー',
    worst: null,
    type: 'batter',
  },
  steal: { label: '盗塁', gold: '電光石火', worst: null, type: 'batter' },
  run: { label: '走塁', gold: '高速ベースラン', worst: null, type: 'batter' },
  throw: { label: '送球', gold: 'ストライク送球', worst: null, type: 'batter' },
  catcher: {
    label: 'キャッチャー',
    gold: '球界の頭脳',
    worst: null,
    type: 'batter',
  },
  vsPinch: {
    label: '対ピンチ',
    gold: '強心臓',
    worst: 'ノミの心臓',
    type: 'pitcher',
  },
  vsLeftPitch: {
    label: '対左打者',
    gold: '左キラー',
    worst: null,
    type: 'pitcher',
  },
  toughness: {
    label: '打たれ強さ',
    gold: '不屈の魂',
    worst: 'ガラスのハート',
    type: 'pitcher',
  },
  nobi: { label: 'ノビ', gold: '怪童', worst: null, type: 'pitcher' },
  quick: { label: 'クイック', gold: '走者釘付', worst: null, type: 'pitcher' },
  recovery: {
    label: '回復',
    gold: 'ガソリンタンク',
    worst: null,
    type: 'pitcher',
  },
  injury: {
    label: 'ケガしにくさ',
    gold: '鉄人',
    worst: 'ガラスの體',
    type: 'common',
  },
};

const DEFAULT_RANKS = {
  batter: {
    chance: 4,
    vsLeftBat: 4,
    steal: 4,
    run: 4,
    throw: 4,
    catcher: 4,
    injury: 4,
  },
  pitcher: {
    vsPinch: 4,
    vsLeftPitch: 4,
    toughness: 4,
    nobi: 4,
    quick: 4,
    recovery: 4,
    chance: 4,
    vsLeftBat: 4,
    steal: 4,
    run: 4,
    throw: 4,
    catcher: 4,
    injury: 4,
  },
};

// === 開關型能力定義 (2024-25 完整版) ===
const TOGGLE_SKILLS = {
  batter: [
    { base: 'アベレージヒッター', gold: '安打製造機', type: 'blue' },
    { base: 'パワーヒッター', gold: 'アーチスト', type: 'blue' },
    { base: '広角打法', gold: '広角砲', type: 'blue' },
    { base: 'プルヒッター', gold: '引っ張り屋', type: 'blue' },
    { base: '流し打ち', gold: '芸術的流し打ち', type: 'blue' },
    { base: '固め打ち', gold: 'メッタ打ち', type: 'blue' },
    { base: '粘り打ち', gold: '悪あがき', type: 'blue' },
    { base: '初球◯', gold: '一球入魂', type: 'blue' },
    { base: '代打◯', gold: '代打の神様', type: 'blue' },
    { base: 'サヨナラ男', gold: '伝説のサヨナラ男', type: 'blue' },
    { base: '逆境◯', gold: '逆襲', type: 'blue' },
    { base: '満壘男', gold: '恐怖の満壘男', type: 'blue' },
    { base: '内野安打◯', gold: 'ロケットスタート', type: 'blue' },
    { base: 'バント◯', gold: 'バント職人', type: 'blue' },
    { base: 'チャンスメーカー', gold: '切り込み隊長', type: 'blue' },
    { base: 'ヘッドスライディング', gold: '気迫ヘッド', type: 'blue' },
    { base: 'いぶし銀', gold: '燻し銀', type: 'blue' },
    { base: '意外性', gold: '大番狂わせ', type: 'blue' },
    { base: '決勝打', gold: '勝負強さ', type: 'blue' },
    { base: 'レーザービーム', gold: '高速レーザー', type: 'blue' },
    { base: '守備職人', gold: '魔術師', type: 'blue' },
    { base: '高速チャージ', gold: 'ロケットカウル', type: 'blue' },
    { base: 'ホーム突入', gold: '重戦車', type: 'blue' },
    { base: '威圧感(野手)', type: 'blue' },
    { base: '悪球打ち', type: 'blue' },
    { base: 'プレッシャーラン', type: 'blue' },
    { base: '三振', worst: '扇風機', type: 'red' },
    { base: '併殺', type: 'red' },
    { base: 'エラー', type: 'red' },
    { base: '悪送球', type: 'red' },
    { base: 'ムード×', type: 'red' },
  ],
  pitcher: [
    { base: '奪三振', gold: 'ドクターK', type: 'blue' },
    { base: 'キレ◯', gold: '驚異の切れ味', type: 'blue' },
    { base: '重い球', gold: '怪物球威', type: 'blue' },
    { base: '逃げ球', gold: '本塁打厳禁', type: 'blue' },
    { base: '尻上がり', gold: '終盤力', type: 'blue' },
    { base: '牽制◯', type: 'blue' },
    { base: '打球反応◯', type: 'blue' },
    { base: '闘志', gold: '闘魂', type: 'blue' },
    { base: '緩急◯', gold: '變幻自在', type: 'blue' },
    { base: '低め◯', gold: '精密機械', type: 'blue' },
    { base: 'クロスファイヤー', gold: 'クロスキャノン', type: 'blue' },
    { base: '球持ち◯', gold: 'ディレイドアーム', type: 'blue' },
    { base: '勝ち運', gold: '勝利の星', type: 'blue' },
    { base: '根性◯', gold: 'ド根性', type: 'blue' },
    { base: 'ジャイロボール', type: 'blue' },
    { base: 'リリース◯', type: 'blue' },
    { base: 'ゴロピッチャー', type: 'blue' },
    { base: 'フライピッチャー', type: 'blue' },
    { base: '奪ダッシュ', type: 'blue' },
    { base: '全開', type: 'blue' },
    { base: '威圧感(投手)', type: 'blue' },
    { base: '寸前×', type: 'red' },
    { base: '四球', worst: '荒れ球', type: 'red' },
    { base: 'スロースターター', type: 'red' },
    { base: '一發', type: 'red' },
    { base: '短気', type: 'red' },
    { base: '亂調', type: 'red' },
    { base: '負け運', type: 'red' },
    { base: 'シュート回転', type: 'red' },
    { base: '軽い球', type: 'red' },
    { base: 'スッポ抜け', type: 'red' },
  ],
  common: [
    { base: '強振多用', type: 'green' },
    { base: 'ミート多用', type: 'green' },
    { base: '積極打法', type: 'green' },
    { base: '慎重打法', type: 'green' },
    { base: '積極盗塁', type: 'green' },
    { base: '慎重盗塁', type: 'green' },
    { base: '積極走塁', type: 'green' },
    { base: '積極守備', type: 'green' },
    { base: '速球中心', type: 'green' },
    { base: '変化球中心', type: 'green' },
    { base: '選球眼', type: 'green' },
    { base: '調子安定', type: 'green' },
    { base: '調子極端', type: 'green' },
    { base: 'テンポ◯', type: 'green' },
    { base: 'チームプレイ◯', type: 'green' },
  ],
};

const PITCH_TYPES = [
  'スライダー',
  'カットボール',
  'カーブ',
  'スローカーブ',
  'ドロップ',
  'フォーク',
  'スプリット',
  'チェンジアップ',
  'Vスライダー',
  'シンカー',
  'スクリュー',
  'サークルチェンジ',
  'シュート',
  'ツーシーム',
];

// === UI 輔助函式 ===
const getSkillTypeClass = (typeCode) => {
  switch (typeCode) {
    case 'blue':
      return 'bg-blue-100 text-blue-800 border-blue-300 font-medium';
    case 'red':
      return 'bg-pink-100 text-red-700 border-red-300 font-medium';
    case 'green':
      return 'bg-emerald-100 text-emerald-800 border-emerald-300 font-medium';
    case 'gold':
      return 'bg-gradient-to-r from-yellow-200 to-yellow-400 text-yellow-900 border-yellow-500 font-bold shadow-sm';
    case 'worst':
      return 'bg-purple-200 text-purple-900 border-purple-500 font-bold shadow-sm';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const getCurrentSkillState = (skillDef, currentSkills) => {
  if (skillDef.gold && currentSkills.includes(skillDef.gold))
    return { level: 'gold', text: skillDef.gold, styleType: 'gold' };
  if (skillDef.worst && currentSkills.includes(skillDef.worst))
    return { level: 'worst', text: skillDef.worst, styleType: 'worst' };
  if (currentSkills.includes(skillDef.base))
    return { level: 'base', text: skillDef.base, styleType: skillDef.type };
  return { level: 'none', text: skillDef.base, styleType: 'none' };
};

const getRankDisplay = (rankKey, rankValue) => {
  if (rankValue === 4) return null;
  const def = RANK_SKILLS_DEF[rankKey];
  if (!def) return null;
  if (rankValue === 0) return { text: def.gold, type: 'gold' };
  if (rankValue === 8 && def.worst) return { text: def.worst, type: 'worst' };
  const gradeStr = ['Gold', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'G'][rankValue];
  const type = rankValue <= 3 ? 'blue' : 'red';
  return { text: `${def.label}${gradeStr}`, type };
};

const getStatColorClass = (statString) => {
  if (!statString) return 'text-gray-700';
  const grade = statString.toString().charAt(0).toUpperCase();
  switch (grade) {
    case 'S':
      return 'text-pink-600 font-extrabold';
    case 'A':
      return 'text-red-600 font-bold';
    case 'B':
      return 'text-orange-500 font-bold';
    case 'C':
      return 'text-yellow-600 font-bold';
    case 'D':
      return 'text-green-600 font-semibold';
    case 'E':
      return 'text-cyan-600 font-semibold';
    case 'F':
      return 'text-blue-700';
    case 'G':
      return 'text-purple-700';
    default:
      return 'text-gray-700';
  }
};

export default function App() {
  // 自動載入 Tailwind CSS 的保險機制
  useEffect(() => {
    const scriptId = 'tailwind-cdn-inject';
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.src = 'https://cdn.tailwindcss.com';
      document.head.appendChild(script);
    }
  }, []);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [dashboardYear, setDashboardYear] = useState('ALL');

  const [teamInfo] = useState({
    schoolName: '天翔高校',
    reputation: '名門',
    tactic: '積極打法',
    coach: '熱血教練',
    championships: { summer: 3, spring: 1, jingu: 2 },
    matchHistory: [
      {
        id: 1,
        group: '2025夏甲',
        tournament: '決勝',
        opponent: '大阪桐蔭',
        score: '5 - 4',
        result: 'W',
      },
      {
        id: 2,
        group: '2025夏甲',
        tournament: '準決勝',
        opponent: '智辯和歌山',
        score: '3 - 1',
        result: 'W',
      },
      {
        id: 3,
        group: '2025春甲',
        tournament: '準決勝',
        opponent: '報徳學園',
        score: '2 - 5',
        result: 'L',
      },
      {
        id: 4,
        group: '2024神宮',
        tournament: '決勝',
        opponent: '仙臺育英',
        score: '6 - 2',
        result: 'W',
      },
      {
        id: 5,
        group: '2024夏甲',
        tournament: '決勝',
        opponent: '履正社',
        score: '8 - 7',
        result: 'W',
      },
    ],
  });

  const historyGroups = [...new Set(teamInfo.matchHistory.map((m) => m.group))];
  const [selectedHistoryGroup, setSelectedHistoryGroup] = useState(
    historyGroups[0]
  );

  const [fielders, setFielders] = useState([
    {
      id: 101,
      pos: '中外',
      grade: '3年',
      name: '陳金鋒',
      throwBat: '右投右打',
      traj: 4,
      contact: 'S(92)',
      power: 'S(95)',
      speed: 'B(75)',
      arm: 'A(82)',
      fielding: 'C(65)',
      catching: 'D(55)',
      stats: { avg: '.385', hr: 22, rbi: 65, sb: 12 },
      rankSkills: { ...DEFAULT_RANKS.batter, chance: 0, vsLeftBat: 2 },
      skills: ['アーチスト', '広角砲', '一球入魂', '強振多用'],
    },
    {
      id: 102,
      pos: '游擊',
      grade: '3年',
      name: '林智勝',
      throwBat: '右投右打',
      traj: 3,
      contact: 'A(80)',
      power: 'A(88)',
      speed: 'C(68)',
      arm: 'B(76)',
      fielding: 'B(72)',
      catching: 'E(45)',
      stats: { avg: '.330', hr: 18, rbi: 58, sb: 5 },
      rankSkills: { ...DEFAULT_RANKS.batter, chance: 1, injury: 3 },
      skills: ['アベレージヒッター', '満塁男', '闘志'],
    },
  ]);

  const [pitchers, setPitchers] = useState([
    {
      id: 201,
      pos: '先發',
      grade: '3年',
      name: '王建民',
      throwBat: '右投右打',
      velo: 153,
      control: 'A(85)',
      stamina: 'S(92)',
      breaking: { シンカー: 6, スライダー: 2 },
      stats: { era: '1.85', win: 15, loss: 2, so: 120 },
      rankSkills: { ...DEFAULT_RANKS.pitcher, vsPinch: 2, recovery: 0 },
      skills: ['重い球', '打球反應◯', '尻上がり'],
    },
  ]);

  const [alumni, setAlumni] = useState([]);
  const [editingPlayer, setEditingPlayer] = useState(null);

  const DEFAULT_WEBHOOK =
    'https://script.google.com/macros/s/AKfycbxCVDLQoZH3Jqdb3ZPAmAhc722_pv-APmOe4f8S5OJu1jCw2rOc7c-MQNMSXmqBi5k5/exec';
  const [webhookUrl, setWebhookUrl] = useState(
    localStorage.getItem('pawa_webhook') || DEFAULT_WEBHOOK
  );
  const [showSettings, setShowSettings] = useState(false);
  const [syncStatus, setSyncStatus] = useState('');

  const [cloudData, setCloudData] = useState({
    fielders: [],
    pitchers: [],
    history: [],
  });
  const [isFetchingCloud, setIsFetchingCloud] = useState(false);

  const fetchFromCloud = async () => {
    if (!webhookUrl) return;
    setIsFetchingCloud(true);
    try {
      const res = await fetch(webhookUrl, { redirect: 'follow' });
      const data = await res.json();
      setCloudData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsFetchingCloud(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'alumni') fetchFromCloud();
  }, [activeTab]);

  const mapPlayerToFlatData = (p, type) => ({
    年度: p.gradYear || '現役',
    狀態: p.grade === 'OB' ? 'OB' : '現役',
    ポジション: p.pos,
    選手名: p.name,
    學年: p.grade,
    投打: p.throwBat,
    打率_防禦率: type === 'fielder' ? p.stats?.avg : p.stats?.era,
    本塁打_勝利: type === 'fielder' ? p.stats?.hr : p.stats?.win,
    打点_敗戦: type === 'fielder' ? p.stats?.rbi : p.stats?.loss,
    盗塁_奪三振: type === 'fielder' ? p.stats?.sb : p.stats?.so,
    特殊能力: p.skills.join(' / '),
  });

  useEffect(() => {
    if (!webhookUrl) return;
    const timer = setTimeout(async () => {
      setSyncStatus('syncing');
      try {
        const payload = {
          history: teamInfo.matchHistory,
          fielders: fielders.map((p) => mapPlayerToFlatData(p, 'fielder')),
          pitchers: pitchers.map((p) => mapPlayerToFlatData(p, 'pitcher')),
          alumniFielders: alumni
            .filter((a) => a.alumniType === 'fielder')
            .map((p) => mapPlayerToFlatData(p, 'fielder')),
          alumniPitchers: alumni
            .filter((a) => a.alumniType === 'pitcher')
            .map((p) => mapPlayerToFlatData(p, 'pitcher')),
        };
        await fetch(webhookUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        setSyncStatus('success');
        setTimeout(() => setSyncStatus(''), 3000);
      } catch (error) {
        setSyncStatus('error');
      }
    }, 2000);
    return () => clearTimeout(timer);
  }, [fielders, pitchers, alumni, webhookUrl]);

  const cloudAlumniFielders = useMemo(
    () =>
      cloudData.fielders.filter(
        (f) =>
          f['狀態'] === 'OB' &&
          (dashboardYear === 'ALL' || f['年度'] === dashboardYear)
      ),
    [cloudData.fielders, dashboardYear]
  );
  const cloudAlumniPitchers = useMemo(
    () =>
      cloudData.pitchers.filter(
        (p) =>
          p['狀態'] === 'OB' &&
          (dashboardYear === 'ALL' || p['年度'] === dashboardYear)
      ),
    [cloudData.pitchers, dashboardYear]
  );
  const availableDashboardYears = useMemo(() => {
    const years = new Set([
      ...cloudData.fielders
        .filter((f) => f['狀態'] === 'OB')
        .map((f) => f['年度']),
      ...cloudData.pitchers
        .filter((p) => p['狀態'] === 'OB')
        .map((p) => p['年度']),
    ]);
    return ['ALL', ...Array.from(years).sort((a, b) => b.localeCompare(a))];
  }, [cloudData]);

  const topHR = [...cloudAlumniFielders]
    .sort(
      (a, b) =>
        (parseInt(b['本塁打_勝利']) || 0) - (parseInt(a['本塁打_勝利']) || 0)
    )
    .slice(0, 3);
  const topWins = [...cloudAlumniPitchers]
    .sort(
      (a, b) =>
        (parseInt(b['本塁打_勝利']) || 0) - (parseInt(a['本塁打_勝利']) || 0)
    )
    .slice(0, 3);

  const openSkillEditor = (player, type) =>
    setEditingPlayer({ ...player, playerType: type });
  const handleAddPlayer = (type) => {
    const newId = Date.now();
    const newPlayer =
      type === 'fielder'
        ? {
            id: newId,
            pos: '遊擊',
            grade: '1年',
            name: '新入部員',
            throwBat: '右投右打',
            traj: 2,
            contact: 'F(30)',
            power: 'F(30)',
            speed: 'F(30)',
            arm: 'F(30)',
            fielding: 'F(30)',
            catching: 'F(30)',
            stats: { avg: '.000', hr: 0, rbi: 0, sb: 0 },
            rankSkills: { ...DEFAULT_RANKS.batter },
            skills: [],
            playerType: 'fielder',
            isNew: true,
          }
        : {
            id: newId,
            pos: '先發',
            grade: '1年',
            name: '新入部員',
            throwBat: '右投右打',
            velo: 130,
            control: 'F(30)',
            stamina: 'F(30)',
            breaking: {},
            stats: { era: '0.00', win: 0, loss: 0, so: 0 },
            rankSkills: { ...DEFAULT_RANKS.pitcher },
            skills: [],
            playerType: 'pitcher',
            isNew: true,
          };
    setEditingPlayer(newPlayer);
  };
  const handleDeletePlayer = (player, type) => {
    if (!window.confirm(`確定要讓 ${player.name} 退部嗎？`)) return;
    if (type === 'fielder')
      setFielders((prev) => prev.filter((p) => p.id !== player.id));
    else setPitchers((prev) => prev.filter((p) => p.id !== player.id));
  };
  const handleGraduate = (player, type) => {
    const year = window.prompt(`畢業年度：`, new Date().getFullYear());
    if (!year) return;
    setAlumni((prev) => [
      ...prev,
      { ...player, grade: 'OB', alumniType: type, gradYear: year.toString() },
    ]);
    if (type === 'fielder')
      setFielders((prev) => prev.filter((p) => p.id !== player.id));
    else setPitchers((prev) => prev.filter((p) => p.id !== player.id));
    setActiveTab('alumni');
  };
  const saveSkills = () => {
    if (editingPlayer.playerType === 'fielder') {
      if (editingPlayer.isNew) setFielders((prev) => [...prev, editingPlayer]);
      else
        setFielders((prev) =>
          prev.map((p) => (p.id === editingPlayer.id ? editingPlayer : p))
        );
    } else {
      if (editingPlayer.isNew) setPitchers((prev) => [...prev, editingPlayer]);
      else
        setPitchers((prev) =>
          prev.map((p) => (p.id === editingPlayer.id ? editingPlayer : p))
        );
    }
    setEditingPlayer(null);
  };

  const renderPlayerTags = (player) => {
    const tags = [];
    if (player.rankSkills)
      Object.entries(player.rankSkills).forEach(([key, val]) => {
        const disp = getRankDisplay(key, val);
        if (disp) tags.push(disp);
      });
    player.skills.forEach((skillName) => {
      let type = 'blue';
      const allDefs = [
        ...TOGGLE_SKILLS.batter,
        ...TOGGLE_SKILLS.pitcher,
        ...TOGGLE_SKILLS.common,
      ];
      const def = allDefs.find(
        (d) =>
          d.base === skillName || d.gold === skillName || d.worst === skillName
      );
      if (def) {
        if (skillName === def.gold) type = 'gold';
        else if (skillName === def.worst) type = 'worst';
        else type = def.type;
      }
      tags.push({ text: skillName, type });
    });
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        {tags.length === 0 ? (
          <span className="text-gray-400 text-xs">無</span>
        ) : (
          tags.map((tag, idx) => (
            <span
              key={idx}
              className={`text-[10px] px-1.5 py-0.5 rounded border ${getSkillTypeClass(
                tag.type
              )}`}
            >
              {tag.text}
            </span>
          ))
        )}
      </div>
    );
  };

  const BarChart = ({ value, max, color, label }) => (
    <div className="flex items-center gap-3 mb-2">
      <div className="w-20 text-sm font-bold text-gray-700 truncate">
        {label}
      </div>
      <div className="flex-1 bg-gray-200 rounded-full h-4 overflow-hidden">
        <div
          className={`h-full ${color} rounded-full transition-all duration-1000`}
          style={{ width: `${Math.min((value / max) * 100, 100)}%` }}
        ></div>
      </div>
      <div className="w-10 text-right text-sm font-bold text-gray-800">
        {value}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100 p-2 md:p-6 font-sans text-slate-800">
      <div className="max-w-[1400px] mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col min-h-[90vh] border border-slate-200">
        {/* Header */}
        <div className="bg-slate-900 text-white p-6 border-b-8 border-yellow-500 shrink-0">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left">
            <div>
              <h1 className="text-4xl font-black tracking-widest text-yellow-400 drop-shadow-md">
                {teamInfo.schoolName} 野球部
              </h1>
              <div className="mt-2 flex items-center justify-center md:justify-start gap-4">
                <span className="bg-white/10 px-3 py-1 rounded-full text-sm font-bold border border-white/20">
                  評價：{teamInfo.reputation}
                </span>
                <span className="bg-white/10 px-3 py-1 rounded-full text-sm font-bold border border-white/20">
                  方針：{teamInfo.tactic}
                </span>
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <div className="flex gap-2">
                {syncStatus === 'syncing' && (
                  <span className="text-yellow-400 text-xs font-bold animate-pulse">
                    ↻ 同步中...
                  </span>
                )}
                {syncStatus === 'success' && (
                  <span className="text-emerald-400 text-xs font-bold">
                    ✓ 已儲存
                  </span>
                )}
                <button
                  onClick={() => setShowSettings(!showSettings)}
                  className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg text-sm font-bold shadow transition flex items-center gap-2"
                >
                  <span>⚙️</span> API 設定
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* API Settings Overlay */}
        {showSettings && (
          <div className="bg-slate-800 text-white p-4 border-b border-white/10 flex flex-col md:flex-row items-center gap-4 animate-fade-in">
            <label className="font-bold whitespace-nowrap">
              Webhook URL (GAS):
            </label>
            <input
              type="text"
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              className="flex-1 bg-slate-900 border border-slate-700 p-2 rounded text-xs text-yellow-200 font-mono"
            />
            <div className="flex gap-2">
              <button
                onClick={() => {
                  localStorage.setItem('pawa_webhook', webhookUrl);
                  setShowSettings(false);
                }}
                className="bg-emerald-600 px-4 py-2 rounded font-bold hover:bg-emerald-500 transition"
              >
                保存設定
              </button>
              <button
                onClick={() => setShowSettings(false)}
                className="px-4 py-2 font-bold text-slate-400"
              >
                關閉
              </button>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex overflow-x-auto bg-slate-100 border-b border-slate-300">
          {[
            { id: 'dashboard', label: '🏟️ 球隊戰績', color: 'indigo' },
            { id: 'fielders', label: '⚾ 現役野手', color: 'blue' },
            { id: 'pitchers', label: '🔥 現役投手', color: 'red' },
            { id: 'alumni', label: '🎓 殿堂儀表板', color: 'yellow' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 min-w-[120px] py-4 font-black text-sm transition-all border-b-4 ${
                activeTab === tab.id
                  ? `bg-white text-${tab.color}-600 border-${tab.color}-500 shadow-inner`
                  : `text-slate-500 border-transparent hover:bg-slate-200`
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto bg-white">
          {/* Dashboard (球隊戰績) */}
          {activeTab === 'dashboard' && (
            <div className="p-6 space-y-10 animate-fade-in">
              <div>
                <h2 className="text-2xl font-black text-slate-800 mb-6 flex items-center gap-2 border-l-8 border-indigo-500 pl-4">
                  🏆 優勝回数
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    {
                      icon: '☀️',
                      label: '夏の甲子園',
                      count: teamInfo.championships.summer,
                      color: 'from-orange-500 to-red-600',
                    },
                    {
                      icon: '🌸',
                      label: '春のセンバツ',
                      count: teamInfo.championships.spring,
                      color: 'from-pink-500 to-rose-600',
                    },
                    {
                      icon: '⛩️',
                      label: '明治神宮大會',
                      count: teamInfo.championships.jingu,
                      color: 'from-indigo-500 to-blue-700',
                    },
                  ].map((award, i) => (
                    <div
                      key={i}
                      className={`bg-gradient-to-br ${award.color} text-white p-8 rounded-3xl shadow-xl flex flex-col items-center justify-center transform hover:scale-105 transition`}
                    >
                      <span className="text-5xl mb-3">{award.icon}</span>
                      <span className="font-bold opacity-80 uppercase tracking-tighter">
                        {award.label}
                      </span>
                      <div className="text-5xl font-black mt-1">
                        {award.count}
                        <span className="text-xl ml-1">回</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-black text-slate-800 mb-6 flex items-center gap-2 border-l-8 border-indigo-500 pl-4">
                  📊 對戰履歷
                </h2>
                <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                  {historyGroups.map((g) => (
                    <button
                      key={g}
                      onClick={() => setSelectedHistoryGroup(g)}
                      className={`px-5 py-2 rounded-full font-bold whitespace-nowrap border-2 transition-all ${
                        selectedHistoryGroup === g
                          ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg'
                          : 'bg-white border-slate-300 text-slate-600 hover:border-indigo-400'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
                <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm bg-slate-50">
                  <table className="w-full text-center">
                    <thead className="bg-slate-200 text-slate-700 font-black">
                      <tr>
                        <th className="p-4">大會詳情</th>
                        <th className="p-4">對戰對象</th>
                        <th className="p-4">比數</th>
                        <th className="p-4">結果</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {teamInfo.matchHistory
                        .filter((m) => m.group === selectedHistoryGroup)
                        .map((match) => (
                          <tr
                            key={match.id}
                            className="hover:bg-white transition font-bold"
                          >
                            <td className="p-4 text-indigo-700">
                              {match.tournament}
                            </td>
                            <td className="p-4 text-slate-800">
                              {match.opponent}
                            </td>
                            <td className="p-4 text-2xl font-black tracking-widest">
                              {match.score}
                            </td>
                            <td
                              className={`p-4 ${
                                match.result === 'W'
                                  ? 'text-red-600'
                                  : 'text-blue-600'
                              }`}
                            >
                              {match.result === 'W' ? '★ 勝利' : '● 敗北'}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Fielder/Pitcher Table Views (簡化版呈現，與先前邏輯一致但加上排版保險) */}
          {(activeTab === 'fielders' || activeTab === 'pitchers') && (
            <div className="p-6 animate-fade-in">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-black text-slate-800">
                  {activeTab === 'fielders' ? '現役野手管理' : '現役投手管理'}
                </h2>
                <button
                  onClick={() =>
                    handleAddPlayer(
                      activeTab === 'fielders' ? 'fielder' : 'pitcher'
                    )
                  }
                  className={`px-6 py-3 rounded-xl text-white font-black shadow-lg hover:brightness-110 transition ${
                    activeTab === 'fielders' ? 'bg-blue-600' : 'bg-red-600'
                  }`}
                >
                  + 新增選手
                </button>
              </div>
              <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-lg">
                <table className="w-full text-center whitespace-nowrap">
                  <thead
                    className={`text-white ${
                      activeTab === 'fielders' ? 'bg-blue-800' : 'bg-red-800'
                    }`}
                  >
                    <tr>
                      <th className="p-3">守備</th>
                      <th className="p-3 text-left">姓名</th>
                      <th className="p-3">學年</th>
                      <th className="p-3">成績</th>
                      <th className="p-3">能力</th>
                      <th className="p-3 text-left">特殊能力</th>
                      <th className="p-3">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(activeTab === 'fielders' ? fielders : pitchers).map(
                      (p) => (
                        <tr key={p.id} className="hover:bg-slate-50 transition">
                          <td className="p-3 font-black text-slate-500">
                            {p.pos}
                          </td>
                          <td className="p-3 font-black text-left text-lg text-slate-900">
                            {p.name}
                          </td>
                          <td className="p-3 font-bold text-slate-400">
                            {p.grade}
                          </td>
                          <td className="p-3">
                            <div className="text-xs space-y-1 font-mono">
                              {activeTab === 'fielders' ? (
                                <>
                                  <div>打率: {p.stats?.avg}</div>
                                  <div>
                                    本: {p.stats?.hr} 打: {p.stats?.rbi}
                                  </div>
                                </>
                              ) : (
                                <>
                                  <div>防禦: {p.stats?.era}</div>
                                  <div>
                                    {p.stats?.win}勝 {p.stats?.loss}敗
                                  </div>
                                </>
                              )}
                            </div>
                          </td>
                          <td className="p-3">
                            <div className="text-sm font-black flex flex-wrap justify-center gap-1">
                              {activeTab === 'fielders' ? (
                                <>
                                  <span
                                    className={getStatColorClass(p.contact)}
                                  >
                                    M:{p.contact}
                                  </span>
                                  <span className={getStatColorClass(p.power)}>
                                    P:{p.power}
                                  </span>
                                </>
                              ) : (
                                <>
                                  <span className="text-red-600">
                                    {p.velo}k
                                  </span>
                                  <span
                                    className={getStatColorClass(p.control)}
                                  >
                                    C:{p.control}
                                  </span>
                                </>
                              )}
                            </div>
                          </td>
                          <td className="p-3 text-left max-w-xs overflow-hidden">
                            {renderPlayerTags(p)}
                          </td>
                          <td className="p-3">
                            <div className="flex gap-1 justify-center font-bold">
                              <button
                                onClick={() => openSkillEditor(p, p.playerType)}
                                className="bg-slate-100 px-3 py-1 rounded border border-slate-300 text-xs hover:bg-slate-200"
                              >
                                編輯
                              </button>
                              <button
                                onClick={() =>
                                  handleGraduate(
                                    p,
                                    activeTab === 'fielders'
                                      ? 'fielder'
                                      : 'pitcher'
                                  )
                                }
                                className="bg-yellow-100 px-3 py-1 rounded border border-yellow-300 text-xs text-yellow-800"
                              >
                                畢業
                              </button>
                              <button
                                onClick={() =>
                                  handleDeletePlayer(
                                    p,
                                    activeTab === 'fielders'
                                      ? 'fielder'
                                      : 'pitcher'
                                  )
                                }
                                className="bg-red-50 px-3 py-1 rounded border border-red-200 text-xs text-red-600"
                              >
                                退部
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Alumni Dashboard (雲端讀取) */}
          {activeTab === 'alumni' && (
            <div className="p-6 bg-slate-50 min-h-full space-y-8 animate-fade-in">
              <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <h2 className="text-3xl font-black text-slate-800">
                  🎓 殿堂校友數據中心
                </h2>
                <div className="flex items-center gap-2 bg-slate-900 p-2 rounded-2xl shadow-xl">
                  <button
                    onClick={fetchFromCloud}
                    className="text-xs bg-indigo-600 text-white px-4 py-2 rounded-xl font-bold hover:bg-indigo-500"
                  >
                    🔄 雲端讀取
                  </button>
                  <select
                    value={dashboardYear}
                    onChange={(e) => setDashboardYear(e.target.value)}
                    className="bg-slate-800 text-white p-2 rounded-xl text-sm font-bold border-none outline-none"
                  >
                    {availableDashboardYears.map((y) => (
                      <option key={y} value={y}>
                        {y === 'ALL' ? '全年度總計' : `${y}年畢業`}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {isFetchingCloud ? (
                <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                  <div className="animate-spin text-5xl mb-4">⚾</div>
                  <p className="font-black text-xl">
                    正在從 Google 試算表傳輸大數據中...
                  </p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-white p-6 rounded-3xl shadow-xl border border-slate-100">
                      <h3 className="text-xl font-black text-blue-700 mb-6 flex justify-between">
                        <span>👑 歷屆長打王 (本壘打)</span>
                        <span className="text-slate-300">{dashboardYear}</span>
                      </h3>
                      {topHR.map((p, i) => (
                        <BarChart
                          key={i}
                          label={p['選手名']}
                          value={p['本塁打_勝利']}
                          max={40}
                          color="bg-blue-500"
                        />
                      ))}
                    </div>
                    <div className="bg-white p-6 rounded-3xl shadow-xl border border-slate-100">
                      <h3 className="text-xl font-black text-red-700 mb-6 flex justify-between">
                        <span>👑 歷屆勝利王 (勝投)</span>
                        <span className="text-slate-300">{dashboardYear}</span>
                      </h3>
                      {topWins.map((p, i) => (
                        <BarChart
                          key={i}
                          label={p['選手名']}
                          value={p['本塁打_勝利']}
                          max={25}
                          color="bg-red-500"
                        />
                      ))}
                    </div>
                  </div>
                  <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200">
                    <div className="bg-slate-800 text-white p-4 font-black text-lg">
                      📜 殿堂校友名錄 (雲端即時同步)
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-center">
                        <thead className="bg-slate-100 text-slate-500 text-xs font-bold border-b">
                          <tr>
                            <th className="p-4">年度</th>
                            <th className="p-4 text-left">選手</th>
                            <th className="p-4">位置</th>
                            <th className="p-4">最終成績</th>
                            <th className="p-4 text-left">特殊能力</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {[...cloudAlumniFielders, ...cloudAlumniPitchers].map(
                            (p, i) => (
                              <tr
                                key={i}
                                className="hover:bg-slate-50 transition"
                              >
                                <td className="p-4 font-black text-slate-400">
                                  {p['年度']}
                                </td>
                                <td className="p-4 font-black text-left text-slate-800">
                                  {p['選手名']}
                                </td>
                                <td className="p-4 font-bold text-slate-500">
                                  {p['ポジション']}
                                </td>
                                <td className="p-4 font-mono text-sm text-indigo-600">
                                  {p['打率_防禦率']} | {p['本塁打_勝利']}
                                </td>
                                <td className="p-4 text-left text-[10px] text-slate-400 truncate max-w-xs">
                                  {p['特殊能力']}
                                </td>
                              </tr>
                            )
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Editor Modal (合併後的完整編輯器) */}
      {editingPlayer && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col border-4 border-slate-800 animate-fade-in-up">
            <div className="bg-slate-800 text-white p-6 flex justify-between items-center shrink-0">
              <h3 className="text-2xl font-black tracking-wider">
                選手檔案編輯：
                <span className="text-yellow-400 underline">
                  {editingPlayer.name}
                </span>
              </h3>
              <button
                onClick={() => setEditingPlayer(null)}
                className="text-3xl hover:rotate-90 transition"
              >
                &times;
              </button>
            </div>

            <div className="p-8 overflow-y-auto space-y-10 flex-1 bg-slate-50">
              {/* 基本情報與基礎能力 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                  <h4 className="text-lg font-black text-slate-800 border-b-2 border-slate-100 mb-4 pb-1 flex items-center gap-2">
                    👤 基本資料
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col">
                      <label className="text-[10px] font-black text-slate-400">
                        選手姓名
                      </label>
                      <input
                        type="text"
                        value={editingPlayer.name}
                        onChange={(e) =>
                          setEditingPlayer({
                            ...editingPlayer,
                            name: e.target.value,
                          })
                        }
                        className="border-2 border-slate-200 p-2 rounded-lg font-black text-slate-800 focus:border-indigo-500 outline-none"
                      />
                    </div>
                    <div className="flex flex-col">
                      <label className="text-[10px] font-black text-slate-400">
                        學年
                      </label>
                      <input
                        type="text"
                        value={editingPlayer.grade}
                        onChange={(e) =>
                          setEditingPlayer({
                            ...editingPlayer,
                            grade: e.target.value,
                          })
                        }
                        className="border-2 border-slate-200 p-2 rounded-lg font-black text-slate-800 focus:border-indigo-500 outline-none"
                      />
                    </div>
                    <div className="flex flex-col">
                      <label className="text-[10px] font-black text-slate-400">
                        位置適性
                      </label>
                      <input
                        type="text"
                        value={editingPlayer.pos}
                        onChange={(e) =>
                          setEditingPlayer({
                            ...editingPlayer,
                            pos: e.target.value,
                          })
                        }
                        className="border-2 border-slate-200 p-2 rounded-lg font-black text-slate-800 focus:border-indigo-500 outline-none"
                      />
                    </div>
                    <div className="flex flex-col">
                      <label className="text-[10px] font-black text-slate-400">
                        投打習慣
                      </label>
                      <input
                        type="text"
                        value={editingPlayer.throwBat}
                        onChange={(e) =>
                          setEditingPlayer({
                            ...editingPlayer,
                            throwBat: e.target.value,
                          })
                        }
                        className="border-2 border-slate-200 p-2 rounded-lg font-black text-slate-800 focus:border-indigo-500 outline-none"
                      />
                    </div>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                  <h4 className="text-lg font-black text-slate-800 border-b-2 border-slate-100 mb-4 pb-1 flex items-center gap-2">
                    ⚡ 基礎戰力
                  </h4>
                  <div className="grid grid-cols-3 gap-3">
                    {editingPlayer.playerType === 'fielder' ? (
                      <>
                        <div className="flex flex-col">
                          <label className="text-[10px] font-black text-slate-400">
                            彈道
                          </label>
                          <input
                            type="number"
                            value={editingPlayer.traj}
                            onChange={(e) =>
                              setEditingPlayer({
                                ...editingPlayer,
                                traj: parseInt(e.target.value),
                              })
                            }
                            className="border-2 border-slate-200 p-2 rounded-lg font-black"
                          />
                        </div>
                        <div className="flex flex-col">
                          <label className="text-[10px] font-black text-slate-400">
                            ミート
                          </label>
                          <input
                            type="text"
                            value={editingPlayer.contact}
                            onChange={(e) =>
                              setEditingPlayer({
                                ...editingPlayer,
                                contact: e.target.value,
                              })
                            }
                            className="border-2 border-slate-200 p-2 rounded-lg font-black"
                          />
                        </div>
                        <div className="flex flex-col">
                          <label className="text-[10px] font-black text-slate-400">
                            パワー
                          </label>
                          <input
                            type="text"
                            value={editingPlayer.power}
                            onChange={(e) =>
                              setEditingPlayer({
                                ...editingPlayer,
                                power: e.target.value,
                              })
                            }
                            className="border-2 border-slate-200 p-2 rounded-lg font-black"
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex flex-col col-span-3">
                          <label className="text-[10px] font-black text-slate-400">
                            球速 (km/h)
                          </label>
                          <input
                            type="number"
                            value={editingPlayer.velo}
                            onChange={(e) =>
                              setEditingPlayer({
                                ...editingPlayer,
                                velo: parseInt(e.target.value),
                              })
                            }
                            className="border-2 border-slate-200 p-2 rounded-lg font-black text-red-600"
                          />
                        </div>
                        <div className="flex flex-col">
                          <label className="text-[10px] font-black text-slate-400">
                            控球
                          </label>
                          <input
                            type="text"
                            value={editingPlayer.control}
                            onChange={(e) =>
                              setEditingPlayer({
                                ...editingPlayer,
                                control: e.target.value,
                              })
                            }
                            className="border-2 border-slate-200 p-2 rounded-lg font-black"
                          />
                        </div>
                        <div className="flex flex-col">
                          <label className="text-[10px] font-black text-slate-400">
                            體力
                          </label>
                          <input
                            type="text"
                            value={editingPlayer.stamina}
                            onChange={(e) =>
                              setEditingPlayer({
                                ...editingPlayer,
                                stamina: e.target.value,
                              })
                            }
                            className="border-2 border-slate-200 p-2 rounded-lg font-black"
                          />
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* 特殊能力與變化球 (略，保持原有功能) */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h4 className="text-lg font-black text-slate-800 border-b-2 border-slate-100 mb-6 pb-1">
                  🧩 特殊能力設定
                </h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {Object.entries(RANK_SKILLS_DEF)
                    .filter(([_, def]) =>
                      editingPlayer.playerType === 'pitcher'
                        ? true
                        : def.type === 'batter' || def.type === 'common'
                    )
                    .map(([key, def]) => (
                      <div key={key}>
                        <label className="text-[10px] font-black text-slate-500 uppercase">
                          {def.label}
                        </label>
                        <select
                          value={editingPlayer.rankSkills?.[key] || 4}
                          onChange={(e) =>
                            handleRankChange(key, e.target.value)
                          }
                          className="w-full border-2 border-slate-200 p-2 rounded-lg text-sm font-bold bg-white outline-none"
                        >
                          <option value={0}>金特 ({def.gold})</option>
                          <option value={1}>A</option>
                          <option value={2}>B</option>
                          <option value={3}>C</option>
                          <option value={4}>D (無)</option>
                          <option value={5}>E</option>
                          <option value={6}>F</option>
                          <option value={7}>G</option>
                        </select>
                      </div>
                    ))}
                </div>
              </div>
            </div>

            <div className="bg-slate-50 border-t-4 border-slate-800 p-6 flex justify-end gap-4 shrink-0">
              <button
                onClick={() => setEditingPlayer(null)}
                className="px-8 py-3 rounded-xl font-black text-slate-500 hover:text-slate-800 transition"
              >
                取消
              </button>
              <button
                onClick={saveSkills}
                className="px-12 py-3 rounded-xl font-black text-white bg-slate-900 shadow-xl hover:scale-105 active:scale-95 transition"
              >
                確認保存選手檔案
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="text-center p-6 text-slate-400 text-xs font-black uppercase tracking-widest">
        TENSHO HIGH SCHOOL BASEBALL DB © 2024
      </footer>
    </div>
  );
}
