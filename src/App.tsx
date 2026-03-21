import React, { useState } from 'react';
import { Settings, Plus, X, Shield, Activity, Target, Zap, ChevronRight, BarChart2 } from 'lucide-react';

// === 資料與常數設定 ===

// 能力值評級與顏色轉換 (參考常見棒球遊戲 S~G 系統)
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

// 球種分類 (依方向)
const PITCH_CATEGORIES = {
  '直球系 (上)': ['四縫線直球', '二縫線直球', '噴射球 (Shoot)'],
  '滑球系 (橫向)': ['滑球 (Slider)', '切球/卡特球 (Cutter)'],
  '曲球系 (斜下)': ['曲球 (Curve)', '慢速曲球', '彈指曲球', '滑曲球 (Slurve)'],
  '下沉系 (斜下)': ['伸卡球 (Sinker)', '螺旋球 (Screwball)'],
  '指叉/變速系 (下)': ['指叉球 (Fork)', '快速指叉球 (SFF)', '變速球 (Changeup)', '圈指變速球', '縱向滑球 (V-Slider)'],
  '特殊球種': ['彈指球 (Knuckle)', '超慢速球']
};

// 特殊能力清單
const SPECIAL_ABILITIES = {
  pitcher: [
    '對危機A', '對危機B', '對左打者A', '對左打者B', '打者壓制', '奪三振', '牽制〇', '打球反應〇', 
    '恢復A', '恢復B', '逃球', '重球', '跨步 (Crossfire)', '低角度控球', '速球中心', '變化球中心', 
    '緩急〇', '威壓感 (投)', '強心臟', '不屈之魂', '發動機'
  ],
  fielder: [
    '機會A', '機會B', '對左投手A', '對左投手B', '盜壘A', '盜壘B', '跑壘A', '送球A', '送球B',
    '廣角打法', '流向打法', '內野安打〇', '初球〇', '滿壘男', '逆境〇', '威壓感 (打)', '固打 (黏性打法)',
    '守備職人', '雷射肩', '代打〇', '拉打', '高球必打', '低球必打', '安打製造機', '勝負師'
  ]
};

// 初始模擬資料
const INITIAL_PLAYERS = [
  {
    id: 1, type: 'fielder', position: '中外', year: '3年', name: '陳金鋒', throws: '右', bats: '右',
    avg: '.385', hr: 22, rbi: 65, sb: 12, trajectory: 4, 
    stats: { meet: 92, power: 95, run: 75, arm: 82, field: 70, catch: 65 },
    abilities: ['廣角打法', '威壓感 (打)', '機會A', '初球〇', '安打製造機', '勝負師']
  },
  {
    id: 2, type: 'fielder', position: '遊擊', year: '3年', name: '林智勝', throws: '右', bats: '右',
    avg: '.330', hr: 18, rbi: 58, sb: 5, trajectory: 3, 
    stats: { meet: 80, power: 88, run: 65, arm: 78, field: 75, catch: 72 },
    abilities: ['機會B', '滿壘男', '拉打', '強心臟']
  },
  {
    id: 3, type: 'pitcher', position: '先發', year: '2年', name: '王建民', throws: '右', bats: '右',
    era: '2.85', win: 15, loss: 4, sv: 0, hld: 0, k: 120,
    stats: { velocity: 153, control: 85, stamina: 92 },
    pitches: [
      { name: '四縫線直球', dir: '直球系 (上)', level: 4 },
      { name: '伸卡球 (Sinker)', dir: '下沉系 (斜下)', level: 7 },
      { name: '滑球 (Slider)', dir: '滑球系 (橫向)', level: 3 }
    ],
    abilities: ['重球', '對危機A', '打者壓制', '低角度控球', '發動機']
  }
];

// === 共用小元件 ===
const StatBar = ({ label, value, max = 100, showGrade = true }) => {
  const grade = getGrade(value);
  const percentage = (value / max) * 100;
  
  return (
    <div className="flex items-center gap-3 mb-2">
      <div className="w-12 text-sm font-bold text-gray-600 text-right">{label}</div>
      {showGrade && (
        <div className={`w-8 h-8 rounded flex items-center justify-center font-black text-lg ${grade.bg} ${grade.color}`}>
          {grade.letter}
        </div>
      )}
      <div className="flex-1 h-3 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full ${grade.bar} transition-all duration-500`} style={{ width: `${percentage}%` }} />
      </div>
      <div className="w-8 text-right font-mono font-bold text-gray-700">{value}</div>
    </div>
  );
};

const BaseballIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" className="text-pink-200">
    <circle cx="12" cy="12" r="10"></circle>
    <path d="M5.6 5.6a10 10 0 0 0 0 12.8"></path>
    <path d="M18.4 18.4a10 10 0 0 0 0-12.8"></path>
  </svg>
);

const FlameIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" className="text-orange-500">
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"></path>
  </svg>
);

// === 應用程式主體 ===
export default function App() {
  const [activeTab, setActiveTab] = useState('fielder');
  const [players, setPlayers] = useState(INITIAL_PLAYERS);
  
  // 視窗狀態
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [formModalData, setFormModalData] = useState(null); // null:關閉, {}:新增, {...player}:編輯

  // 分類球員
  const fielders = players.filter(p => p.type === 'fielder');
  const pitchers = players.filter(p => p.type === 'pitcher');

  // 球員卡片 Modal
  const PlayerCardModal = ({ player, onClose }) => {
    if (!player) return null;
    const isPitcher = player.type === 'pitcher';

    return (
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
          {/* Header */}
          <div className="bg-slate-800 text-white p-6 relative flex items-center gap-6">
            <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors">
              <X size={24} />
            </button>
            <div className="w-24 h-24 bg-slate-700 rounded-xl flex items-center justify-center shadow-inner border-2 border-slate-600">
              <span className="text-4xl text-slate-500 font-bold">{player.name[0]}</span>
            </div>
            <div>
              <div className="flex gap-2 items-center mb-1">
                <span className={`px-2 py-1 rounded text-xs font-bold ${isPitcher ? 'bg-orange-500' : 'bg-blue-500'}`}>
                  {player.position}
                </span>
                <span className="text-slate-300 text-sm">{player.year} | 投打: {player.throws}投{player.bats}打</span>
              </div>
              <h2 className="text-3xl font-black tracking-wide">{player.name}</h2>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto bg-slate-50 flex-1 grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* 左側：基本能力值 */}
            <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Activity size={20} className="text-indigo-500" />
                基礎能力
              </h3>
              
              {isPitcher ? (
                <>
                  <div className="flex items-center gap-3 mb-4 p-3 bg-slate-50 rounded-lg">
                    <span className="text-sm font-bold text-slate-600">最高球速</span>
                    <span className="text-2xl font-black text-rose-600 ml-auto">{player.stats.velocity}</span>
                    <span className="text-sm text-slate-400">km/h</span>
                  </div>
                  <StatBar label="控球" value={player.stats.control} />
                  <StatBar label="體力" value={player.stats.stamina} />
                </>
              ) : (
                <>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 text-sm font-bold text-gray-600 text-right">彈道</div>
                    <div className="flex gap-1 flex-1 px-4">
                      {[1,2,3,4].map(t => (
                        <div key={t} className={`h-4 flex-1 rounded-sm ${t <= player.trajectory ? 'bg-rose-500' : 'bg-slate-200'}`} />
                      ))}
                    </div>
                    <div className="w-8 text-right font-mono font-bold">{player.trajectory}</div>
                  </div>
                  <StatBar label="擊球" value={player.stats.meet} />
                  <StatBar label="力量" value={player.stats.power} />
                  <StatBar label="走力" value={player.stats.run} />
                  <StatBar label="肩力" value={player.stats.arm} />
                  <StatBar label="守備" value={player.stats.field} />
                  <StatBar label="捕球" value={player.stats.catch} />
                </>
              )}
            </div>

            {/* 右側：特殊能力與球種 */}
            <div className="space-y-6">
              
              {/* 投手限定：球種顯示 */}
              {isPitcher && (
                <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100">
                  <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <Target size={20} className="text-rose-500" />
                    變化球種
                  </h3>
                  <div className="space-y-3">
                    {player.pitches.map((pitch, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2 hover:bg-slate-50 rounded">
                        <div>
                          <div className="text-xs text-slate-400">{pitch.dir}</div>
                          <div className="font-bold text-slate-700">{pitch.name}</div>
                        </div>
                        <div className="flex gap-1">
                          {[1,2,3,4,5,6,7].map(lvl => (
                            <div key={lvl} className={`w-3 h-4 rounded-sm ${lvl <= pitch.level ? 'bg-indigo-500' : 'bg-slate-200'}`} />
                          ))}
                          <span className="ml-2 w-4 font-mono font-bold text-indigo-600">{pitch.level}</span>
                        </div>
                      </div>
                    ))}
                    {player.pitches.length === 0 && <p className="text-slate-400 text-sm">無變化球</p>}
                  </div>
                </div>
              )}

              {/* 特殊能力區塊 */}
              <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100">
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <Zap size={20} className="text-yellow-500" />
                  特殊能力
                </h3>
                <div className="flex flex-wrap gap-2">
                  {player.abilities.map((ability, idx) => (
                    <span key={idx} className="px-3 py-1.5 bg-yellow-100 text-yellow-800 font-bold text-sm rounded-lg border border-yellow-200 shadow-sm">
                      {ability}
                    </span>
                  ))}
                  {player.abilities.length === 0 && <span className="text-slate-400 text-sm">無特殊能力</span>}
                </div>
              </div>
              
              {/* 當前賽季成績 */}
              <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100">
                <h3 className="text-lg font-bold text-slate-800 mb-3 flex items-center gap-2">
                  <BarChart2 size={20} className="text-green-500" />
                  賽季成績
                </h3>
                <div className="grid grid-cols-4 gap-4 text-center">
                  {isPitcher ? (
                    <>
                      <div><div className="text-xs text-slate-400">防禦率</div><div className="font-bold text-lg">{player.era}</div></div>
                      <div><div className="text-xs text-slate-400">勝投</div><div className="font-bold text-lg">{player.win}</div></div>
                      <div><div className="text-xs text-slate-400">敗投</div><div className="font-bold text-lg">{player.loss}</div></div>
                      <div><div className="text-xs text-slate-400">奪三振</div><div className="font-bold text-lg">{player.k}</div></div>
                    </>
                  ) : (
                    <>
                      <div><div className="text-xs text-slate-400">打擊率</div><div className="font-bold text-lg text-blue-600">{player.avg}</div></div>
                      <div><div className="text-xs text-slate-400">全壘打</div><div className="font-bold text-lg text-rose-600">{player.hr}</div></div>
                      <div><div className="text-xs text-slate-400">打點</div><div className="font-bold text-lg text-blue-600">{player.rbi}</div></div>
                      <div><div className="text-xs text-slate-400">盜壘</div><div className="font-bold text-lg text-green-600">{player.sb}</div></div>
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

  // 整合新增與編輯的表單 Modal (統一處理所有欄位的更新與綁定)
  const PlayerFormModal = ({ initialData, onClose, onSave }) => {
    const isEdit = !!initialData?.id;
    const [formType, setFormType] = useState(initialData?.type || 'fielder');
    
    // 將所有需要的欄位統合至 formData 中
    const [formData, setFormData] = useState(initialData || {
      type: 'fielder', name: '', year: '1年', position: '外野', throws: '右', bats: '右',
      avg: '.000', hr: 0, rbi: 0, sb: 0, 
      era: '0.00', win: 0, loss: 0, k: 0,
      stats: { meet: 50, power: 50, run: 50, arm: 50, field: 50, catch: 50, velocity: 140, control: 50, stamina: 50, trajectory: 2 },
      abilities: [], pitches: []
    });

    // 通用更新函數
    const updateField = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));
    const updateStat = (stat, value) => setFormData(prev => ({ ...prev, stats: { ...prev.stats, [stat]: Number(value) } }));

    const toggleAbility = (ability) => {
      setFormData(prev => ({
        ...prev,
        abilities: prev.abilities.includes(ability) ? prev.abilities.filter(a => a !== ability) : [...prev.abilities, ability]
      }));
    };

    const addPitch = () => {
      setFormData(prev => ({ ...prev, pitches: [...prev.pitches, { dir: '直球系 (上)', name: '四縫線直球', level: 1 }] }));
    };

    const updatePitch = (index, field, value) => {
      const newPitches = [...formData.pitches];
      newPitches[index][field] = value;
      setFormData(prev => ({ ...prev, pitches: newPitches }));
    };

    const removePitch = (index) => {
      setFormData(prev => ({ ...prev, pitches: prev.pitches.filter((_, i) => i !== index) }));
    };

    const handleSubmit = (e) => {
      e.preventDefault();
      onSave({ ...formData, type: formType });
    };

    return (
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
          <div className="bg-indigo-600 text-white p-5 flex justify-between items-center">
            <h2 className="text-xl font-bold flex items-center gap-2">
              {isEdit ? <Settings /> : <Plus />} {isEdit ? '編輯球員資料' : '新增球員登錄'}
            </h2>
            <button onClick={onClose} className="hover:text-indigo-200"><X size={24} /></button>
          </div>
          
          {!isEdit && (
            <div className="flex border-b">
              <button type="button" onClick={() => setFormType('fielder')} className={`flex-1 py-3 font-bold ${formType === 'fielder' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:bg-slate-50'}`}>野手</button>
              <button type="button" onClick={() => setFormType('pitcher')} className={`flex-1 py-3 font-bold ${formType === 'pitcher' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:bg-slate-50'}`}>投手</button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* 左半部：基本資料與成績 */}
            <div className="space-y-6">
              <div>
                <h3 className="font-bold text-slate-700 border-b pb-2 mb-4">基本資料</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-sm text-slate-500 mb-1">姓名</label><input type="text" value={formData.name} onChange={e => updateField('name', e.target.value)} className="w-full border rounded p-2 bg-slate-50" required /></div>
                  <div><label className="block text-sm text-slate-500 mb-1">學年</label><select value={formData.year} onChange={e => updateField('year', e.target.value)} className="w-full border rounded p-2 bg-slate-50"><option>1年</option><option>2年</option><option>3年</option><option>OB</option></select></div>
                  <div>
                    <label className="block text-sm text-slate-500 mb-1">守備位置</label>
                    <select value={formData.position} onChange={e => updateField('position', e.target.value)} className="w-full border rounded p-2 bg-slate-50">
                      {formType === 'pitcher' ? (
                        <><option>先發</option><option>中繼</option><option>救援</option></>
                      ) : (
                        <><option>捕手</option><option>一壘</option><option>二壘</option><option>三壘</option><option>遊擊</option><option>外野</option></>
                      )}
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <div className="flex-1"><label className="block text-sm text-slate-500 mb-1">投</label><select value={formData.throws} onChange={e => updateField('throws', e.target.value)} className="w-full border rounded p-2"><option>右</option><option>左</option></select></div>
                    <div className="flex-1"><label className="block text-sm text-slate-500 mb-1">打</label><select value={formData.bats} onChange={e => updateField('bats', e.target.value)} className="w-full border rounded p-2"><option>右</option><option>左</option><option>兩</option></select></div>
                  </div>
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

            {/* 右半部：能力值、特殊能力與球種 */}
            <div className="space-y-6">
              <div>
                <h3 className="font-bold text-slate-700 border-b pb-2 mb-4 flex justify-between items-center">
                  <span>基礎能力 <span className="text-xs text-indigo-500 font-normal bg-indigo-50 px-2 py-0.5 rounded ml-2">直接輸入數字即可自動換算評價</span></span>
                </h3>
                <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                  {formType === 'pitcher' ? (
                    <>
                      <div className="col-span-2"><label className="text-sm text-slate-500">最高球速 (km/h)</label><input type="number" value={formData.stats.velocity} onChange={e => updateStat('velocity', e.target.value)} className="w-full border rounded p-2 text-lg font-bold text-rose-600" /></div>
                      <div><label className="text-sm text-slate-500">控球</label><input type="number" value={formData.stats.control} onChange={e => updateStat('control', e.target.value)} className="w-full border rounded p-2 font-bold" /></div>
                      <div><label className="text-sm text-slate-500">體力</label><input type="number" value={formData.stats.stamina} onChange={e => updateStat('stamina', e.target.value)} className="w-full border rounded p-2 font-bold" /></div>
                    </>
                  ) : (
                    <>
                      <div className="col-span-2"><label className="text-sm text-slate-500">彈道 (1-4)</label><input type="number" min="1" max="4" value={formData.stats.trajectory} onChange={e => updateStat('trajectory', e.target.value)} className="w-full border rounded p-2 font-bold" /></div>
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

              {formType === 'pitcher' && (
                <div>
                  <div className="flex justify-between items-center border-b pb-2 mb-4">
                    <h3 className="font-bold text-slate-700">變化球種設定</h3>
                    <button type="button" onClick={addPitch} className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded font-bold hover:bg-indigo-200">
                      + 新增球種
                    </button>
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
                        <input type="number" min="1" max="7" value={pitch.level} onChange={e => updatePitch(idx, 'level', parseInt(e.target.value))} className="w-12 text-center text-sm p-1 border rounded font-bold text-indigo-600" title="變化量(1-7)" />
                        <button type="button" onClick={() => removePitch(idx)} className="text-red-500 hover:text-red-700"><X size={16} /></button>
                      </div>
                    ))}
                    {formData.pitches.length === 0 && <p className="text-sm text-slate-400">目前為純直球系投手</p>}
                  </div>
                </div>
              )}

              <div>
                <h3 className="font-bold text-slate-700 border-b pb-2 mb-4">特殊能力 (點擊選取)</h3>
                <div className="flex flex-wrap gap-2 max-h-60 overflow-y-auto p-1">
                  {SPECIAL_ABILITIES[formType].map((ability) => {
                    const isSelected = formData.abilities.includes(ability);
                    return (
                      <button
                        key={ability}
                        type="button"
                        onClick={() => toggleAbility(ability)}
                        className={`px-3 py-1.5 rounded-full text-sm font-bold border transition-colors ${
                          isSelected ? 'bg-yellow-400 border-yellow-500 text-yellow-900 shadow-sm' : 'bg-white border-slate-200 text-slate-500 hover:border-yellow-300'
                        }`}
                      >
                        {ability}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 底部按鈕 */}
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

  // 統一處理資料存檔
  const handleSavePlayer = (playerData) => {
    if (playerData.id) {
      setPlayers(players.map(p => p.id === playerData.id ? playerData : p));
    } else {
      setPlayers([...players, { ...playerData, id: Date.now() }]);
    }
    setFormModalData(null);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex justify-center font-sans">
      <div className="w-full max-w-5xl bg-white shadow-xl flex flex-col min-h-screen">
        
        {/* Header */}
        <header className="bg-[#0f172a] text-center pt-8 pb-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-pink-500 to-orange-500"></div>
          <h1 className="text-3xl font-black text-white tracking-widest mb-2 drop-shadow-lg">天翔高校</h1>
          <p className="text-sm font-bold text-orange-400 tracking-wider">BASEBALL CLUB DB</p>
        </header>

        {/* Navigation Tabs */}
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
        </nav>

        {/* Main Content */}
        <main className="flex-1 p-6 bg-slate-50 flex flex-col gap-6">
          
          <div className="bg-[#1e293b] rounded-xl p-4 flex items-center justify-between text-white shadow-lg">
            <span className="text-sm text-slate-300 font-medium">資料庫狀態：已連線</span>
            <button className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded-lg text-sm transition-colors font-medium">
              <Settings size={16} /> 設定 API
            </button>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-6 border-b border-slate-100 flex justify-between items-center bg-white">
              <div>
                <h2 className="text-2xl font-black text-slate-800 mb-1">
                  {activeTab === 'fielder' ? '現役野手陣容' : activeTab === 'pitcher' ? '現役投手陣容' : '球隊總覽'}
                </h2>
                <p className="text-sm text-slate-500 font-medium">點擊列開啟詳細能力卡；點擊齒輪直接編輯數據。</p>
              </div>
              
              <button onClick={() => setFormModalData({})} className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 text-sm font-bold transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5">
                <Plus size={18} /> 新增球員
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-center border-collapse">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="py-4 px-6 text-left text-xs font-bold text-slate-500 border-r border-slate-200 w-1/3">守備 / 姓名 / 學年</th>
                    {activeTab === 'pitcher' ? (
                      <>
                        <th className="py-4 px-4 text-xs font-bold text-slate-500">防禦率</th>
                        <th className="py-4 px-4 text-xs font-bold text-slate-500">勝敗</th>
                        <th className="py-4 px-4 text-xs font-bold text-slate-500">球速</th>
                        <th className="py-4 px-4 text-xs font-bold text-slate-500">控球</th>
                        <th className="py-4 px-4 text-xs font-bold text-slate-500">體力</th>
                      </>
                    ) : (
                      <>
                        <th className="py-4 px-4 text-xs font-bold text-slate-500">打擊率</th>
                        <th className="py-4 px-4 text-xs font-bold text-slate-500">全壘打</th>
                        <th className="py-4 px-4 text-xs font-bold text-slate-500">打點</th>
                        <th className="py-4 px-4 text-xs font-bold text-slate-500">擊球(Meet)</th>
                        <th className="py-4 px-4 text-xs font-bold text-slate-500">力量(Power)</th>
                      </>
                    )}
                    <th className="py-4 px-4 text-xs font-bold text-slate-500">詳細</th>
                  </tr>
                </thead>
                <tbody>
                  {(activeTab === 'pitcher' ? pitchers : fielders).map((player) => (
                    <tr 
                      key={player.id} 
                      onClick={() => setSelectedPlayer(player)}
                      className="border-b border-slate-100 hover:bg-indigo-50/50 transition-colors cursor-pointer group"
                    >
                      <td className="py-5 px-6 text-left border-r border-slate-100">
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center gap-2">
                            <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold shadow-sm border ${activeTab === 'pitcher' ? 'bg-orange-100 text-orange-700 border-orange-200' : 'bg-blue-100 text-blue-700 border-blue-200'}`}>
                              {player.position}
                            </span>
                            <span className="text-slate-400 text-xs font-medium">{player.year}</span>
                            <div className="ml-auto flex gap-1">
                                {player.abilities.slice(0,2).map((ab, i) => (
                                    <span key={i} className="text-[10px] bg-yellow-100 text-yellow-800 px-1.5 py-0.5 rounded font-bold">{ab}</span>
                                ))}
                                {player.abilities.length > 2 && <span className="text-[10px] text-slate-400 font-bold">+{player.abilities.length - 2}</span>}
                            </div>
                          </div>
                          <div className="text-lg font-black text-slate-800 group-hover:text-indigo-600 transition-colors">
                            {player.name}
                          </div>
                        </div>
                      </td>
                      
                      {activeTab === 'pitcher' ? (
                        <>
                          <td className="py-5 px-4 font-mono font-bold text-slate-700">{player.era}</td>
                          <td className="py-5 px-4 font-mono font-bold text-slate-700">{player.win}-{player.loss}</td>
                          <td className="py-5 px-4 font-mono font-black text-rose-600">{player.stats.velocity}</td>
                          <td className={`py-5 px-4 font-mono font-black ${getGrade(player.stats.control).color}`}>{getGrade(player.stats.control).letter}({player.stats.control})</td>
                          <td className={`py-5 px-4 font-mono font-black ${getGrade(player.stats.stamina).color}`}>{getGrade(player.stats.stamina).letter}({player.stats.stamina})</td>
                        </>
                      ) : (
                        <>
                          <td className="py-5 px-4 font-mono font-bold text-slate-700">{player.avg}</td>
                          <td className="py-5 px-4 font-mono font-bold text-rose-600">{player.hr}</td>
                          <td className="py-5 px-4 font-mono font-bold text-blue-600">{player.rbi}</td>
                          <td className={`py-5 px-4 font-mono font-black ${getGrade(player.stats.meet).color}`}>{getGrade(player.stats.meet).letter}({player.stats.meet})</td>
                          <td className={`py-5 px-4 font-mono font-black ${getGrade(player.stats.power).color}`}>{getGrade(player.stats.power).letter}({player.stats.power})</td>
                        </>
                      )}
                      <td className="py-5 px-4">
                        <div className="flex justify-center items-center gap-1">
                          <button 
                            onClick={(e) => { e.stopPropagation(); setFormModalData(player); }}
                            className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors"
                            title="編輯數值"
                          >
                            <Settings size={18} />
                          </button>
                          <ChevronRight className="text-slate-300 group-hover:text-indigo-500 transition-colors" />
                        </div>
                      </td>
                    </tr>
                  ))}
                  {(activeTab === 'pitcher' ? pitchers : fielders).length === 0 && (
                    <tr>
                      <td colSpan="7" className="py-12 text-slate-400 font-medium">目前尚無球員資料</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      {/* Modals 渲染 */}
      {selectedPlayer && <PlayerCardModal player={selectedPlayer} onClose={() => setSelectedPlayer(null)} />}
      {formModalData && <PlayerFormModal initialData={formModalData.id ? formModalData : null} onClose={() => setFormModalData(null)} onSave={handleSavePlayer} />}
    </div>
  );
}