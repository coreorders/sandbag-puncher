// --- Audio Context & BGM ---
const AudioContext = window.AudioContext || window.webkitAudioContext;
let audioCtx;
try { audioCtx = new AudioContext(); } catch (e) { }


// Mute Globals
let isBgmMuted = false;
let isSfxMuted = false;

let bgmInterval = null;
let bgmNoteIndex = 0;

const NOTES = {
    'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23, 'G4': 392.00, 'A4': 440.00, 'B4': 493.88,
    'C5': 523.25, 'D5': 587.33, 'E5': 659.25, 'F5': 698.46, 'G5': 783.99, 'A5': 880.00
};

// Simple Cheerful Melody Loop
const MELODY = [
    { n: 'C5', d: 0.2 }, { n: 'E5', d: 0.2 }, { n: 'G5', d: 0.2 }, { n: 'C6', d: 0.4 },
    { n: 'G5', d: 0.2 }, { n: 'E5', d: 0.2 }, { n: 'C5', d: 0.4 },
    { n: 'D5', d: 0.2 }, { n: 'F5', d: 0.2 }, { n: 'A5', d: 0.2 }, { n: 'D6', d: 0.4 },
    { n: 'A5', d: 0.2 }, { n: 'F5', d: 0.2 }, { n: 'D5', d: 0.4 }
];

const startBGM = () => {
    if (!audioCtx || bgmInterval || isBgmMuted) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();
    // Loop
    bgmInterval = setInterval(() => {
        if (isBgmMuted) return; // Silent but running
        const note = MELODY[bgmNoteIndex % MELODY.length];
        bgmNoteIndex++;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.type = 'triangle';
        let freq = NOTES[note.n] || 440;
        if (note.n === 'C6') freq = 1046.50;
        if (note.n === 'D6') freq = 1174.66;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + note.d);
        osc.start(audioCtx.currentTime);
        osc.stop(audioCtx.currentTime + note.d);
    }, 250);
};

const stopBGM = () => {
    if (bgmInterval) { clearInterval(bgmInterval); bgmInterval = null; }
};

const playSound = (type) => {
    if (!audioCtx || isSfxMuted) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === 'hit') {
        // A short noise transient gives the impact a leather snap.
        const noise = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * .055), audioCtx.sampleRate);
        const data = noise.getChannelData(0);
        for (let i = 0; i < data.length; i++) {
            data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3 * .6;
        }
        const snap = audioCtx.createBufferSource();
        snap.buffer = noise;
        snap.connect(gain);
        snap.start();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(165 + Math.random()*40, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(42, audioCtx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.2, audioCtx.currentTime); // Lower volume
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.1);
    } else if (type === 'drop_rare') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(800, audioCtx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.5);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.5);
    } else if (type === 'drop_legendary' || type === 'drop_unique') {
        const now = audioCtx.currentTime;
        [500, 1000].forEach((freq, i) => {
            const o = audioCtx.createOscillator();
            const g = audioCtx.createGain();
            o.connect(g);
            g.connect(audioCtx.destination);
            o.type = 'triangle';
            o.frequency.setValueAtTime(freq, now + i * 0.1);
            g.gain.setValueAtTime(0.2, now + i * 0.1);
            g.gain.linearRampToValueAtTime(0, now + i * 0.1 + 0.5);
            o.start(now + i * 0.1);
            o.stop(now + i * 0.1 + 0.5);
        });
    } else if (type === 'coin') {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.connect(g); g.connect(audioCtx.destination);
        o.type = 'sine'; o.frequency.setValueAtTime(1200, audioCtx.currentTime);
        g.gain.setValueAtTime(0.1, audioCtx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
        o.start(); o.stop(audioCtx.currentTime + 0.1);
    }
};

// --- Affix Data & Configuration (Localization) ---
const AFFIX_DATA = {
    weapon: {
        prefixes: [
            { id: 'phys_dmg', name: '폭군의', stat: 'incDmg', weight: 1000, tiers: [{ t: 5, min: 1, max: 10, w: 50 }, { t: 4, min: 11, max: 20, w: 250 }, { t: 3, min: 21, max: 30, w: 400 }, { t: 2, min: 31, max: 40, w: 250 }, { t: 1, min: 41, max: 50, w: 50 }] },
            { id: 'poison', name: '맹독의', stat: 'poisonDmg', weight: 1000, tiers: [{ t: 5, min: 20, max: 25, w: 50 }, { t: 4, min: 26, max: 30, w: 250 }, { t: 3, min: 31, max: 40, w: 400 }, { t: 2, min: 41, max: 45, w: 250 }, { t: 1, min: 46, max: 50, w: 50 }] }
        ],
        suffixes: [
            { id: 'crit_chance', name: '정밀함', stat: 'critChance', weight: 1000, tiers: [{ t: 5, min: 1, max: 5, w: 50 }, { t: 4, min: 6, max: 10, w: 250 }, { t: 3, min: 11, max: 15, w: 400 }, { t: 2, min: 16, max: 20, w: 250 }, { t: 1, min: 21, max: 25, w: 50 }] },
            { id: 'crit_multi', name: '파괴', stat: 'critMulti', weight: 1000, tiers: [{ t: 5, min: 1, max: 10, w: 50 }, { t: 4, min: 11, max: 20, w: 250 }, { t: 3, min: 21, max: 30, w: 400 }, { t: 2, min: 31, max: 40, w: 250 }, { t: 1, min: 41, max: 50, w: 50 }] }
        ]
    },
    ring: {
        prefixes: [
            { id: 'weapon_effect', name: '강화의', stat: 'weaponEffectScale', weight: 1000, tiers: [{ t: 5, min: 10, max: 20, w: 50 }, { t: 4, min: 21, max: 30, w: 250 }, { t: 3, min: 31, max: 40, w: 400 }, { t: 2, min: 41, max: 50, w: 250 }, { t: 1, min: 51, max: 60, w: 50 }] },
            { id: 'summon_skel', name: '강령술사의', stat: 'summonSkeleton', weight: 1000, tiers: [{ t: 3, min: 1, max: 1, w: 1000 }, { t: 2, min: 2, max: 2, w: 600 }, { t: 1, min: 3, max: 3, w: 200 }] },
            { id: 'copy', name: '뺏어옴의', stat: 'minionCopyDmg', weight: 300, tiers: [{ t: 5, min: 1, max: 5, w: 1000 }, { t: 4, min: 5, max: 15, w: 1000 }, { t: 3, min: 15, max: 20, w: 1000 }, { t: 2, min: 25, max: 30, w: 500 }, { t: 1, min: 31, max: 40, w: 50 }] }
        ],
        suffixes: [
            { id: 'wealth', name: '풍요', stat: 'skeletonArrow', weight: 1000, tiers: [{ t: 5, min: 1, max: 1, w: 500 }, { t: 4, min: 2, max: 2, w: 300 }, { t: 3, min: 3, max: 3, w: 200 }, { t: 2, min: 4, max: 4, w: 200 }, { t: 1, min: 5, max: 5, w: 100 }] },
            { id: 'fortune', name: '행운', stat: 'minionDmg', weight: 1000, tiers: [{ t: 5, min: 20, max: 30, w: 500 }, { t: 1, min: 40, max: 50, w: 500 }] },
            { id: 'toxic', name: '중독', stat: 'poisonChance', weight: 1000, tiers: [{ t: 5, min: 5, max: 10, w: 50 }, { t: 4, min: 11, max: 15, w: 250 }, { t: 3, min: 16, max: 20, w: 400 }, { t: 2, min: 21, max: 25, w: 250 }, { t: 1, min: 26, max: 30, w: 50 }] },
            { id: 'haste', name: '해골신속', stat: 'skelSpeedBonus', weight: 1000, tiers: [{ t: 5, min: 15, max: 20, w: 50 }, { t: 4, min: 21, max: 25, w: 250 }, { t: 3, min: 26, max: 30, w: 400 }, { t: 2, min: 31, max: 35, w: 250 }, { t: 1, min: 36, max: 40, w: 50 }] }
        ]
    }
};

const PROBABILITIES = {
    weapon: [{ c: 1, w: 60 }, { c: 2, w: 35 }, { c: 3, w: 4 }, { c: 4, w: 1 }],
    ring: [{ c: 1, w: 60 }, { c: 2, w: 39 }, { c: 3, w: 0.9 }, { c: 4, w: 0.1 }]
};

function weightedRandom(items) {
    const totalWeight = items.reduce((sum, item) => sum + item.w, 0);
    let random = Math.random() * totalWeight;
    for (const item of items) {
        if (random < item.w) return item;
        random -= item.w;
    }
    return items[0];
}
function getRandomInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

class AffixSystem {
    static rollItem(type, sandbagLevel) {
        const item = new Item(type);
        item.level = sandbagLevel;
        item.baseDamage = sandbagLevel * 3;

        if (type === 'weapon') {
            if (Math.random() < 0.006) { // 0.6% Chance
                const roll = Math.random();
                if (roll < 0.5) { // 50% of Uniques = Awl (High Rate)
                    item.name = "송곳"; // Awl
                    item.rarity = "unique";
                    item.icon = "📍";
                    item.baseDamage = 1; // Fixed 1
                    item.affixes = [{ stat: 'uniqueAwl', value: 1, tier: 0 }];
                } else if (roll < 0.7) {
                    item.name = "전동드릴"; // Electric Drill
                    item.rarity = "unique";
                    item.icon = "🔩";
                    item.baseDamage = 1; // Fixed 1
                    const hits = getRandomInt(5, 10);
                    item.affixes = [{ stat: 'uniqueDrill', value: hits, tier: 0 }];
                } else if (roll < 0.85) {
                    item.name = "골아일체"; // Bone Unity
                    item.rarity = "unique";
                    item.icon = "☠️";
                    item.baseDamage *= 1.5;
                    item.affixes = [{ stat: 'uniqueBoneUnity', value: 1, tier: 0 }];
                } else {
                    item.name = "장수말벌침"; // Giant Hornet Stinger
                    item.rarity = "unique";
                    item.icon = "🐝";
                    item.baseDamage *= 1.2;
                    const extraDuration = getRandomInt(-50, 150);
                    item.affixes = [{ stat: 'uniqueHornet', value: extraDuration, tier: 0 }];
                }

                return item;
            }
        } else if (type === 'ring') {
            if (Math.random() < 0.003) { // 0.3% Chance
                const roll = Math.random();
                if (roll < 0.5) {
                    item.name = "해골폭풍"; // Skeleton Storm
                    item.rarity = "unique";
                    item.icon = "🌪️";
                    const spd = getRandomInt(30, 80);
                    item.affixes = [{ stat: 'uniqueSkelStorm', value: spd, tier: 0 }];
                } else {
                    item.name = "어처구니"; // Absurdity
                    item.rarity = "unique";
                    item.icon = "🪵"; // Millstone Handle (Wooden stick)
                    item.baseDamage = 50000;
                    item.affixes = []; // Just raw damage
                }
                return item;
            }
        }

        const config = PROBABILITIES[type];
        const countPool = config.map(c => ({ item: c.c, w: c.w }));
        const count = weightedRandom(countPool).item;

        let prefixes = [], suffixes = [];
        let availableP = [...AFFIX_DATA[type].prefixes];
        let availableS = [...AFFIX_DATA[type].suffixes];

        for (let i = 0; i < count; i++) {
            let canP = prefixes.length < 2 && availableP.length > 0;
            let canS = suffixes.length < 2 && availableS.length > 0;
            let pickP = (canP && canS) ? Math.random() < 0.5 : canP;

            if (pickP) {
                const pool = availableP.map(p => ({ item: p, w: p.weight || 100 }));
                const chosen = weightedRandom(pool).item;
                const tier = weightedRandom(chosen.tiers);
                const val = getRandomInt(tier.min, tier.max);
                prefixes.push({ ...chosen, tier: tier.t, value: val, type: 'prefix' });
                availableP = availableP.filter(p => p.id !== chosen.id);
            } else {
                const pool = availableS.map(p => ({ item: p, w: p.weight || 100 }));
                const chosen = weightedRandom(pool).item;
                const tier = weightedRandom(chosen.tiers);
                const val = getRandomInt(tier.min, tier.max);
                suffixes.push({ ...chosen, tier: tier.t, value: val, type: 'suffix' });
                availableS = availableS.filter(p => p.id !== chosen.id);
            }
        }

        item.affixes = [...prefixes, ...suffixes];
        item.rarity = item.affixes.length >= 4 ? 'legendary' : item.affixes.length === 3 ? 'epic' : item.affixes.length === 2 ? 'rare' : 'magic';
        item.generateName();
        return item;
    }
}

class Item {
    constructor(type) {
        this.id = Math.random().toString(36).substr(2, 9);
        this.type = type;
        this.affixes = [];
        this.name = '';
        this.icon = '';
        this.rarity = 'normal';
        this.baseDamage = 0;
        this.level = 1;

        if (type === 'weapon') this.icon = '🗡️';
        else if (type === 'ring') this.icon = '💍';
    }

    generateName() {
        const base = this.type === 'weapon' ? '검' : '반지';
        const p = this.affixes.find(a => a.type === 'prefix');
        const s = this.affixes.find(a => a.type === 'suffix');
        this.name = `${p ? p.name : ''} ${base} ${s ? s.name : ''}`.trim();
    }

    getTooltipHTML() {
        let html = `<div class='tooltip-header ${this.rarity}'>${this.name}</div><div class='tooltip-body'>`;
        if (this.rarity === 'unique') {
            if (this.name === "골아일체") {
                html += `<div class='affix-line unique'>고유 효과:<br>소환수 데미지가 플레이어 데미지를 따름<br></div>`;
            } else if (this.name === "장수말벌침") {
                let dur = this.affixes[0].value;
                html += `<div class='affix-line unique'>고유 효과:<br>중독 확률 +100%<br>중독 데미지 +100%<br>중독 지속시간 ${dur > 0 ? '+' : ''}${dur}%</div>`;
            } else if (this.name === "송곳") {
                html += `<div class='affix-line unique'>고유 효과:<br>10% 확률로 적 전체 체력 1% 피해<br></div>`;
            } else if (this.name === "전동드릴") {
                let hits = this.affixes[0].value;
                html += `<div class='affix-line unique'>고유 효과:<br>초당 ${hits}회 자동 공격<br></div>`;
            } else if (this.name === "해골폭풍") {
                let spd = this.affixes[0].value;
                html += `<div class='affix-line unique'>고유 효과:<br>해골 궁수 데미지 5배<br>해골 궁수 공격속도 +${spd}%</div>`;
            } else if (this.name === "어처구니") {
                html += `<div class='affix-line unique'>고유 효과:<br>기본 공격력 대폭 증가</div>`;
            } else if (this.name === "악마 샌드백") {
                html += `<div class='affix-line unique'>고유 효과:<br>1% 확률로 1~1억 피해</div>`;
            } else if (this.name === "오목거울 반지") {
                html += `<div class='affix-line unique'>고유 효과:<br>반대쪽 반지 효과 3배 증폭</div>`;
            }
        }
        if (this.baseDamage > 0) html += `<div class='affix-line'>기본 공격력: +${Math.floor(this.baseDamage)}</div>`;

        this.affixes.forEach(a => {
            if (a.stat.startsWith('unique')) return;
            let txt = '';
            // Stat Formatting: Integers Only
            if (a.stat === 'incDmg') txt = `물리 피해 +${a.value}%`;
            else if (a.stat === 'poisonDmg') txt = `중독 (3초간 물리 피해의 ${a.value}%)`;
            else if (a.stat === 'poisonChance') txt = `중독 확률 +${a.value}%`;
            else if (a.stat === 'critChance') txt = `치명타 확률 +${a.value}%`;
            else if (a.stat === 'critMulti') txt = `치명타 피해 +${a.value}%`;
            else if (a.stat === 'summonSkeleton') txt = `해골 궁수 소환 +${a.value}마리`;
            else if (a.stat === 'skeletonArrow') txt = `해골 화살 수 +${a.value}`;
            else if (a.stat === 'minionDmg') txt = `소환수 피해 +${a.value}%`;
            else if (a.stat === 'proj_count') txt = `투사체 추가 +${a.value}`;
            else if (a.stat === 'weaponEffectScale') txt = `무기 효과 증폭 +${a.value}%`;
            else if (a.stat === 'minionCopyDmg') txt = `해골이 플레이어 데미지의 ${a.value}%로 공격`;
            else if (a.stat === 'skelSpeedBonus') txt = `해골 공격 속도 +${a.value}%`;
            else txt = `${a.stat} +${a.value}`;
            html += `<div class='affix-line'><span class='affix-tier'>(T${a.tier})</span> ${txt}</div>`;
        });
        return html + '</div>';
    }
}
const $ = id => document.getElementById(id);
const slots = {weapon1:'무기 1',weapon2:'무기 2',ring1:'반지 1',ring2:'반지 2'};
const ranks = {magic:'마법',rare:'희귀',epic:'영웅',legendary:'전설',unique:'고유'};
const number = n => Math.ceil(n).toLocaleString('ko-KR');
function brief(n) {
    if (n < 100000) return number(n);
    const unit = n >= 1e12 ? 12 : n >= 1e8 ? 8 : 4;
    return +(n / 10**unit).toFixed(1) + ({4:'만',8:'억',12:'조'})[unit];
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const mobile = matchMedia('(max-width:680px)');
const capacity = 20;
const bossLevel = 1000;
const storage = {auto:'sb_auto_v2', manual:'sb_manual_v2', legacy:'sb_save_v1'};
const emptyGear = ()=>Object.fromEntries(Object.keys(slots).map(k=>[k,null]));

function starter(type, name, stat, value, rarity='magic') {
    const item = new Item(type);
    item.name = name;
    item.baseDamage = 3;
    item.rarity = rarity;
    item.affixes = [{stat,value,tier:4}];
    if (rarity==='rare') item.affixes.push({stat:'critMulti',value:12,tier:4});
    return item;
}

class Game {
    constructor() {
        this.char = { level:1, xp:0, maxXp:100, baseDmg:1 };
        this.sandbagLevel = 1;
        this.gold = this.damage = this.training = this.kills = this.best = this.bossWins = 0;
        this.filters = Object.keys(ranks);
        this.audio = {music:false, effects:true, muted:false};
        this.auto = this.goldMode = this.sellMode = false;
        this.equipment = {
            weapon1:starter('weapon','수련용 검','incDmg',12),
            ring1:starter('ring','수련용 반지','poisonChance',6),weapon2:null,ring2:null
        };
        this.inventory = [
            starter('weapon','정밀한 검','critChance',8,'rare'),
            starter('ring','강화의 반지','weaponEffectScale',24),
            starter('weapon','맹독의 검','poisonDmg',28)
        ];
        this.drops = [];
        this.poison = [];
        this.summonCharge = this.drillCharge = this.poisonCharge = 0;
        this.combo = this.heat = this.feverEnd = this.lastHit = 0;
        this.running = true;
        this.initArt();
        this.initControls();
        if (!this.restore(storage.auto) && !this.restore(storage.manual) && !this.restore(storage.legacy)) {
            this.setLevel(1);
            this.refresh();
        }
        this.applyAudio();
        setInterval(()=>this.tick(),50);
        addEventListener('pagehide',()=>this.save(storage.auto));
        document.addEventListener('visibilitychange',()=>{
            if(document.hidden) {
                this.save(storage.auto);
                stopBGM();
            } else if(this.interacted) startBGM();
        });
    }

    initArt() {
        document.querySelectorAll('[data-art]').forEach(el=>el.src = Art.sprites[el.dataset.art]);
        const icon = document.createElement('link');
        icon.rel='icon'; icon.href=Art.sprites.glove; document.head.append(icon);
        for(const glove of document.querySelectorAll('#fists canvas')) Art.glove(glove);
        drawChains($('chain'));
        new ResizeObserver(()=>drawArena($('scene'))).observe($('arena'));
        const hint=$('hint'), desktopHint=hint.innerHTML;
        const help=()=>hint.innerHTML=mobile.matches?'화면을 탭해서 펀치!':desktopHint;
        help(); mobile.addEventListener('change',help);
    }

    initControls() {
        const on = (id,fn)=>$(id).onclick=fn;
        on('btn-prev-lvl',()=>this.stepLevel(-1));
        on('btn-next-lvl',()=>this.stepLevel(1));
        on('choose',()=>this.levelMenu());
        on('btn-boss',()=>this.bossMenu());
        on('stats',()=>this.statsMenu());
        on('btn-open-shop',()=>this.shop());
        on('btn-info-intro',()=>this.help());
        on('btn-settings',()=>this.settings());
        on('filter',()=>this.filterMenu());
        on('collect',()=>this.collect());
        on('trash-can',()=>this.sale(!this.sellMode));
        on('sound',()=>{
            this.audio.muted=!this.audio.muted;
            this.applyAudio();
            if(!this.audio.muted) playSound('coin');
            this.changed();
        });
        $('gold-mode-toggle').onchange=e=>{
            this.goldMode=e.target.checked;
            this.toast(this.goldMode?'골드 모드 · 장비 대신 골드 획득':'장비 드롭 활성화');
            this.changed();
        };
        $('auto').onchange=e=>{
            this.auto=e.target.checked;
            this.toast(this.auto?'처치할 때마다 다음 레벨로 이동':'현재 레벨에서 반복 훈련');
            this.changed();
        };
        on('close',()=>$('modal').close());
        $('modal').addEventListener('click',e=>{
            if(e.target===$('modal') && !e.target.closest('#content')){
                const rect=$('modal').getBoundingClientRect();
                if(e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom) $('modal').close();
            }
        });
        const begin=()=>{
            this.interacted=true;
            if(audioCtx?.state==='suspended') audioCtx.resume();
            startBGM();
        };
        document.addEventListener('pointerdown',begin,{once:true});
        document.addEventListener('keydown',begin,{once:true});
        $('sandbag-container').onpointerdown=e=>{
            if(e.button===0){
                e.preventDefault();
                document.activeElement?.blur();
                this.punch(true);
            }
        };
        document.addEventListener('keydown',e=>{
            if($('modal').open || e.altKey || e.ctrlKey || e.metaKey) return;
            if(e.key==='Escape') this.sale(false);
            if(e.code==='KeyG' && !e.repeat) $('gold-mode-toggle').click();
            if(e.code==='Space' || e.code==='Enter' && e.target===$('sandbag-container')){
                if(e.target.matches('button:focus-visible,input:focus-visible')) return;
                e.preventDefault();
                if(!e.repeat) this.punch(true);
            }
        });
        document.addEventListener('click',e=>{
            if(e.detail>0 && e.target.closest('button,input')) e.target.closest('button,input').blur();
        });
    }

    applyAudio() {
        isBgmMuted=this.audio.muted || !this.audio.music;
        isSfxMuted=this.audio.muted || !this.audio.effects;
        $('sound').classList.toggle('off',this.audio.muted);
        $('sound').ariaLabel=this.audio.muted?'소리 켜기':'소리 끄기';
        if(isBgmMuted) stopBGM();
        else if(this.interacted) startBGM();
    }

    stepLevel(delta) {
        const next=this.sandbagLevel+delta;
        if(next===bossLevel) this.bossMenu();
        else this.setLevel(next);
    }

    setLevel(level) {
        const previous=this.sandbagLevel;
        this.sandbagLevel=Math.max(1,Math.min(1000000, Math.floor(level)));
        const n=this.sandbagLevel, extra=Math.max(0,n-3000);
        this.boss=n===bossLevel;
        if(this.boss && previous!==bossLevel) this.returnLevel=previous;
        this.sandbagMaxHp=this.boss?100000000:n*100+5*extra*(extra+1);
        this.sandbagHp=this.sandbagMaxHp;
        this.poison=[];
        this.startTime=Date.now();
        this.startDamage=this.damage;
        $('stage').textContent='Lv.'+n;
        $('stage').classList.toggle('long',n>=1000);
        $('enemy').textContent=this.boss?'악마':n>=3000?'황금백':'센드백';
        $('btn-boss').querySelector('span').textContent=this.boss?'전투 이탈':'보스 도전';
        $('btn-prev-lvl').disabled=n===1;
        $('btn-next-lvl').disabled=n===1000000;
        Art.bag($('normal'),this.boss,false,n>=3000);
        Art.bag($('hurt'),this.boss,true,n>=3000);
        this.updateHp();
        this.changed();
    }

    updateHp() {
        $('hp-bar').style.width=Math.max(0,this.sandbagHp/this.sandbagMaxHp*100)+'%';
        const fmt=mobile.matches || this.sandbagMaxHp>1e10 ? brief:number;
        $('hp-text').textContent=fmt(Math.max(0,this.sandbagHp))+' / '+fmt(this.sandbagMaxHp);
    }

    stats() {
        const s={base:this.char.baseDmg+this.training*3,incDmg:0,critChance:0,critMulti:200,
            weaponEffectScale:0,poisonDmg:0,poisonChance:10,poisonDuration:100,summonSkeleton:0,
            skeletonArrow:1,skelSpeedBonus:0,minionDmg:0,minionCopyDmg:0,drillRate:0,storm:0};
        // Resolve ring amplification before calculating weapon affixes.
        for(const key of ['ring1','ring2','weapon1','weapon2']){
            const item=this.equipment[key];
            if(!item) continue;
            const ring=key.startsWith('ring');
            const other=this.equipment[key==='ring1'?'ring2':'ring1'];
            const mirrored=ring && other?.name==='오목거울 반지';
            s.base+=item.baseDamage*(mirrored?3:1);
            const scale=ring?(mirrored?3:1):1+s.weaponEffectScale/100;
            for(const {stat,value} of item.affixes){
                if(stat==='uniqueBoneUnity') s.copy=true;
                else if(stat==='uniqueAwl') s.awl=true;
                else if(stat==='uniqueDrill') s.drillRate+=value;
                else if(stat==='uniqueDemonSandbag') s.demon=true;
                else if(stat==='uniqueHornet'){
                    s.poisonChance+=100; s.poisonDmg+=100; s.poisonDuration+=value;
                } else if(stat==='uniqueSkelStorm'){
                    s.storm+=scale; s.skelSpeedBonus+=value*scale;
                } else if(Object.hasOwn(s,stat)) s[stat]+=value*scale;
            }
        }
        s.critChance=Math.min(100,s.critChance);
        s.mult=1+s.incDmg/100;
        s.expected=Math.floor((15+s.base)*s.mult*(1+s.critChance/100*(s.critMulti/100-1))*5);
        return s;
    }

    punch(manual) {
        if(!this.running || $('modal').open) return;
        const now=performance.now();
        if(manual) {
            if(this.lastHit && now-this.lastHit<40) return;
            this.combo=now-this.lastHit>1300 ? 1 : this.combo+1;
            this.lastHit=now;
            this.best=Math.max(this.best,this.combo);
            if(this.combo%10===0){
                this.gold+=5;
                $('bonus').textContent=this.combo+' COMBO  +5 G';
                clearTimeout(this.bonusTimer);
                this.bonusTimer=setTimeout(()=>$('bonus').textContent='',1050);
                this.updateWallet();
            }
            $('hint').style.opacity=0;
            if(now>=this.feverEnd && ++this.heat>=20){
                this.heat=0;
                this.feverEnd=now+7000;
                this.toast('FEVER!  7초간 펀치 피해 ×3');
                playSound('drop_legendary');
            }
            this.meter(now);
        }
        const s=this.power;
        const crit=Math.random()*100<s.critChance;
        const hot=now<this.feverEnd;
        let dmg=(getRandomInt(10,20)+s.base)*s.mult*(crit?s.critMulti/100:1)*(hot?3:1);
        if(s.awl && Math.random()<.1) dmg+=this.sandbagMaxHp*.01;
        const jackpot=s.demon && Math.random()<.01;
        if(jackpot) dmg=getRandomInt(1,100000000);
        if(manual) this.animatePunch(crit || hot);
        this.dealDamage(dmg,crit || hot || jackpot,jackpot?'#ff5879':undefined);
        if(this.running && s.poisonDmg && Math.random()*100<s.poisonChance){
            this.poison.push({dmg:dmg*s.poisonDmg/100,until:now+30*s.poisonDuration});
        }
    }

    meter(now) {
        const hot=now<this.feverEnd;
        $('arena').classList.toggle('hot',hot);
        $('combo').textContent=this.combo;
        $('fever').style.width=(hot?(this.feverEnd-now)/70:this.heat*5)+'%';
        $('fever-label').innerHTML=hot?'FEVER ×3 <span>'+((this.feverEnd-now)/1000).toFixed(1)+'s</span>':'FEVER <span>'+this.heat+' / 20</span>';
    }

    tick() {
        const now=performance.now();
        if(this.combo && now-this.lastHit>1300){
            this.combo=0;
            this.meter(now);
            $('hint').style.opacity=1;
        }
        if(this.feverEnd){
            if(now>=this.feverEnd) this.feverEnd=0;
            this.meter(now);
        }
        if(!this.running || document.hidden || $('modal').open) return;
        const s=this.power;
        this.drillCharge+=s.drillRate/20;
        if(this.drillCharge>=1){
            this.drillCharge--;
            this.punch(false);
        }
        if(s.summonSkeleton && this.running){
            this.summonCharge+=(1+s.skelSpeedBonus/100)/20;
            if(this.summonCharge>=1) {
                this.summonCharge--;
                const base=s.copy||s.minionCopyDmg ? s.base*s.mult*(s.copy?1:s.minionCopyDmg/100) : this.sandbagLevel*10;
                this.dealDamage(base*(1+s.minionDmg/100)*Math.max(1,s.storm*5)*s.skeletonArrow*s.summonSkeleton,false,'#90edff');
                this.arrow();
            }
        }
        if(this.poison.length && this.running && ++this.poisonCharge>=20){
            this.poisonCharge=0;
            this.poison=this.poison.filter(p=>p.until+50>=now);
            if(this.poison.length) this.dealDamage(this.poison.reduce((sum,p)=>sum+p.dmg,0),false,'#8eff83');
        }
    }

    dealDamage(amount,crit=false,color) {
        if(!this.running) return;
        const damage=Math.ceil(amount);
        this.damage+=damage;
        this.sandbagHp-=damage;
        this.float(brief(damage)+(crit?'!':''),crit,color);
        if(this.sandbagHp<=0) this.kill();
        this.updateHp();
        $('score').textContent=brief(this.damage);
        $('score').classList.toggle('long',$('score').textContent.length>5);
        this.changed();
    }

    kill() {
        this.kills++;
        if(this.boss){
            this.bossWins++;
            this.running=false;
            const time=((Date.now()-this.startTime)/1000).toFixed(1);
            const damage=this.damage-this.startDamage;
            const item=this.bossDrop();
            this.drop(item);
            this.sandbagHp=this.sandbagMaxHp;
            this.open('보스 처치!',`<p>전투 시간 ${time}초 · 피해 ${number(damage)}</p>
                <p>전리품에 <em>${item.name}</em> 추가!</p>
                <button id="again" class="red">재도전</button><button id="back">훈련으로 돌아가기</button>`);
            $('modal').onclose=()=>{
                $('modal').onclose=null;
                this.running=true;
                this.setLevel(this.retry ? bossLevel : this.returnLevel||1);
                this.retry=false;
            };
            $('again').onclick=()=>{this.retry=true; $('modal').close()};
            $('back').onclick=()=>$('modal').close();
            playSound('drop_unique');
            return;
        }
        const ch=this.char;
        ch.xp+=this.sandbagMaxHp;
        while(ch.xp>=ch.maxXp){
            ch.xp-=ch.maxXp;
            ch.maxXp=Math.floor(ch.maxXp*1.5);
            ch.level++;ch.baseDmg++;
        }
        this.sandbagHp=this.sandbagMaxHp;
        const bonus=this.goldMode ? getRandomInt(5,15) : 2;
        this.gold+=bonus*this.sandbagLevel;
        if(this.goldMode) {
            playSound('coin');
            this.float('+'+brief(bonus*this.sandbagLevel)+' G',false,'#ffda48');
        } else {
            const item=AffixSystem.rollItem(Math.random()<.5?'ring':'weapon',this.sandbagLevel);
            this.drop(item);
            if(['epic','rare'].includes(item.rarity)) playSound('drop_rare');
            if(['legendary','unique'].includes(item.rarity)) {
                playSound('drop_legendary');
                this.toast(ranks[item.rarity]+' 전리품 · '+item.name);
            }
        }
        if(this.auto && this.sandbagLevel<1000000) this.setLevel(this.sandbagLevel===999?1001:this.sandbagLevel+1);
        this.updateStats();
    }

    bossDrop() {
        const demon=Math.random()<.5;
        const item=new Item(demon?'weapon':'ring');
        item.name=demon?'악마 샌드백':'오목거울 반지';
        item.rarity='unique';item.level=bossLevel;
        item.baseDamage=demon?666:0;
        item.affixes=[{stat:demon?'uniqueDemonSandbag':'uniqueConcaveMirror',value:demon?1:3,tier:0}];
        return item;
    }

    animatePunch(big) {
        playSound('hit');
        this.left=!this.left;
        const fist=$(this.left?'left':'right');
        fist.classList.remove('punch');
        void fist.offsetWidth;
        fist.classList.add('punch');
        fist.onanimationend=()=>fist.classList.remove('punch');
        $('sandbag').classList.add('hit');
        clearTimeout(this.faceTimer);
        this.faceTimer=setTimeout(()=>$('sandbag').classList.remove('hit'),160);
        if(reduced.matches) return;
        const deg=(this.left?-1:1)*(big?12:7);
        this.swing?.cancel();
        this.swing=$('swing').animate([{transform:'rotate(0)'},{transform:`rotate(${deg}deg) scaleY(.95)`,offset:.2},{transform:`rotate(${-deg*.38}deg)`,offset:.6},{transform:'rotate(0)'}],{duration:380,easing:'ease-out'});
        for(let i=0;i<(big?14:8);i++){
            const el=document.createElement('i'),angle=Math.random()*Math.PI*2;
            el.className='spark';
            el.style.cssText=`top:57%;left:calc(50% + ${this.left?-1:1} * 9cqh);--dx:${Math.cos(angle)*18}cqh;--dy:${Math.sin(angle)*18}cqh;background:${['#fffbd2','#ffbc1e','#ff7145'][i%3]}`;
            $('effects').append(el);
            setTimeout(()=>el.remove(),350);
        }
    }

    float(value,crit,color) {
        const el=document.createElement('div');
        el.className='float'+(crit?' crit':'');
        el.textContent=value;
        el.style.left=(50+(this.left?1:-1)*(10+Math.random()*6))+'%';
        el.style.top=(40+Math.random()*14)+'%';
        if(color) el.style.color=color;
        $('effects').append(el);
        setTimeout(()=>el.remove(),750);
    }

    arrow() {
        if(reduced.matches) return;
        const arrow=new Image();
        arrow.src='arrow.png';arrow.className='arrow';
        $('effects').append(arrow);
        arrow.animate([{left:'84%',top:'74%'},{left:'49%',top:'50%'}],200).onfinish=()=>arrow.remove();
    }
    updateWallet() {
        const wallet=$('gold-display-top');
        wallet.textContent=brief(this.gold)+' G';
        wallet.classList.toggle('long',wallet.textContent.length>6);
    }

    updateStats() {
        const ch=this.char;
        $('char-level').textContent='Lv.'+ch.level;
        $('xp-bar').style.width=ch.xp/ch.maxXp*100+'%';
        $('xp-text').textContent=brief(ch.xp)+' / '+brief(ch.maxXp);
        this.updateWallet();
        $('score').textContent=brief(this.damage);
        $('score').classList.toggle('long',$('score').textContent.length>5);
        this.power=this.stats();
        $('dps').textContent=brief(this.power.expected);
        const minions=$('minion-container');
        if(minions.childElementCount!==this.power.summonSkeleton){
            minions.innerHTML='<img src="skeleton_archer.png" alt="">'.repeat(this.power.summonSkeleton);
        }
    }

    refresh() {
        this.updateStats();
        $('tip').hidden=true;
        $('auto').checked=this.auto;
        $('gold-mode-toggle').checked=this.goldMode;
        $('inv-count').textContent=this.inventory.length+' / '+capacity;
        $('equipment-slots').replaceChildren(...Object.entries(slots).map(([key,label])=>{
            const wrap=document.createElement('div');
            wrap.className='equip-slot';
            const tile=this.tile(this.equipment[key],key);
            tile.dataset.key=key;
            if(!this.equipment[key]){
                tile.innerHTML='<img class="ghost" alt="" src="'+Art.sprites[key.slice(0,-1)]+'">';
                tile.title=label;
            }
            wrap.append(tile,label);
            return wrap;
        }));
        this.grid('inventory-grid',this.inventory,'inventory');
        this.renderDrops();
        this.changed();
    }

    grid(id,list,source) {
        $(id).replaceChildren(...Array.from({length:capacity},(_,i)=>this.tile(list[i],source)));
    }

    visible() {
        return this.drops.filter(i=>this.filters.includes(i.rarity)).reverse();
    }

    drop(item) {
        if(this.drops.length>=100){
            const oldest=this.drops.findIndex(i=>i.rarity!=='unique');
            if(oldest<0 && item.rarity!=='unique') return;
            this.drops.splice(Math.max(0,oldest),1);
        }
        this.drops.push(item);
        this.renderDrops();
    }

    renderDrops() {
        $('tip').hidden=true;
        this.grid('ground-items',this.visible(),'drops');
        $('filter').classList.toggle('blue',this.filters.length<5);
    }

    tile(item,source) {
        const tile=document.createElement(item?'button':'div');
        tile.className='slot';
        if(!item) return tile;
        tile.classList.add('item',item.rarity);
        tile.ariaLabel=item.name+' Lv.'+item.level;
        const img=new Image();
        img.src=Art.sprites[item.type];
        img.alt='';
        if(item.rarity==='unique') img.style.filter='hue-rotate(250deg) drop-shadow(0 0 5px #ff87bf)';
        const lvl=document.createElement('span');
        lvl.textContent=brief(item.level);
        tile.append(img,lvl);
        tile.onpointerenter=e=>{
            if(e.pointerType!=='mouse' || this.drag || $('modal').open) return;
            const tip=$('tip'),rect=tile.getBoundingClientRect();
            tip.innerHTML=item.getTooltipHTML();
            tip.hidden=false;
            tip.style.left=Math.min(rect.left,innerWidth-tip.offsetWidth-10)+'px';
            tip.style.top=Math.max(8,rect.top-tip.offsetHeight-10)+'px';
        };
        tile.onpointerleave=()=>$('tip').hidden=true;
        tile.onpointerdown=e=>{
            if(e.button!==0 || this.drag) return;
            $('tip').hidden=true;
            const startX=e.clientX,startY=e.clientY;
            let ghost;
            const move=ev=>{
                if(ev.pointerId!==e.pointerId) return;
                if(!ghost && Math.hypot(ev.clientX-startX,ev.clientY-startY)>8){
                    ghost=tile.cloneNode(true);
                    this.drag=true;
                    ghost.classList.add('drag');
                    document.body.append(ghost);
                }
                if(ghost) {ghost.style.left=ev.clientX+'px';ghost.style.top=ev.clientY+'px'}
            };
            const end=ev=>{
                if(ev.pointerId!==e.pointerId) return;
                removeEventListener('pointermove',move);
                removeEventListener('pointerup',end);
                removeEventListener('pointercancel',end);
                if(!ghost) return;
                ghost.remove();this.drag=false;
                if(ev.type==='pointercancel') return;
                const target=document.elementFromPoint(ev.clientX,ev.clientY);
                const key=target?.closest('[data-key]')?.dataset.key;
                if(key && !slots[source]) this.moveItem(item,source,key);
                else if(target?.closest('#inventory-grid') && source!=='inventory') this.moveItem(item,source,'inventory');
                else if(target?.closest('#trash-can') && source==='inventory') this.moveItem(item,source,'sell');
            };
            addEventListener('pointermove',move);
            addEventListener('pointerup',end);
            addEventListener('pointercancel',end);
        };
        tile.onclick=()=>{
            if(source==='inventory' && this.sellMode) this.moveItem(item,source,'sell');
            else this.itemMenu(item,source);
        };
        return tile;
    }

    sale(enabled) {
        this.sellMode=enabled;
        $('inventory-grid').classList.toggle('selling',enabled);
        $('trash-can').classList.toggle('active',enabled);
        $('trash-can').textContent=enabled?'판매 종료':'판매';
        if(enabled) this.toast('판매할 장비를 선택하세요');
    }

    moveItem(item,source,dest) {
        const equipped=!!slots[source];
        const idx=equipped?-1:this[source].indexOf(item);
        if(equipped?this.equipment[source]!==item:idx<0) return;
        if(slots[dest] && !dest.startsWith(item.type)) return this.toast('장비 종류를 확인하세요');
        const old=this.equipment[dest];
        if(source!=='inventory' && this.inventory.length>=capacity && (old || dest==='inventory')) return this.toast('인벤토리가 가득 찼습니다');
        if(equipped) this.equipment[source]=null;
        else this[source].splice(idx,1);
        if(dest==='sell'){
            const gold=item.level*5;
            this.gold+=gold;
            this.toast('판매 완료  +'+number(gold)+' G');
            playSound('coin');
        } else if(dest==='inventory') {
            this.inventory.push(item);
        } else {
            if(old) this.inventory.push(old);
            this.equipment[dest]=item;
        }
        $('modal').close();
        this.refresh();
    }

    collect() {
        const list=this.visible().slice(0,capacity-this.inventory.length);
        if(!list.length) return this.toast(this.inventory.length===capacity?'인벤토리가 가득 찼습니다':'주울 전리품이 없습니다');
        this.drops=this.drops.filter(i=>!list.includes(i));
        this.inventory.push(...list);
        this.sale(false);
        this.refresh();
        this.toast('전리품 '+list.length+'개 획득!');
    }

    toast(text) {
        if($('modal').open) {
            $('notice').textContent=text;
            return;
        }
        clearTimeout(this.toastTimer);
        $('toast').textContent=text;
        this.toastTimer=setTimeout(()=>$('toast').textContent='',1650);
    }

    open(title,html) {
        $('tip').hidden=true;
        $('title').textContent=title;
        $('content').innerHTML=html+'<div id="notice" role="status"></div>';
        if(!$('modal').open) $('modal').showModal();
        $('modal').scrollTop=0;
    }

    itemMenu(item,source) {
        const keys=Object.keys(slots).filter(k=>k.startsWith(item.type));
        this.open(ranks[item.rarity]+' · Lv.'+item.level,item.getTooltipHTML()+
            (slots[source]?'':`<div class="buttons">${keys.map(k=>`<button class="blue" data-move="${k}">${slots[k]} ${this.equipment[k]?'교체':'장착'}</button>`).join('')}</div>`)+
            (source==='inventory'?`<button data-move="sell">판매 · ${number(item.level*5)} G</button>`:
                `<button data-move="inventory">${source==='drops'?'줍기':'장착 해제'}</button>`));
        document.querySelectorAll('[data-move]').forEach(btn=>btn.onclick=()=>this.moveItem(item,source,btn.dataset.move));
    }

    filterMenu() {
        this.open('전리품 필터',Object.entries(ranks).map(([key,label])=>
            `<label class="${key}">${label}<input type="checkbox" value="${key}" ${this.filters.includes(key)?'checked':''} ${key==='unique'?'disabled':''}></label>`).join('')+
            '<p>최근 전리품 100개까지 보관하며 고유 장비는 항상 표시합니다. 모두 줍기는 선택한 등급만 수집합니다.</p>');
        $('content').onchange=()=>{
            this.filters=Array.from(document.querySelectorAll('#content input:checked'),el=>el.value);
            this.renderDrops();this.changed();
        };
        $('modal').addEventListener('close',()=>$('content').onchange=null,{once:true});
    }

    levelMenu() {
        this.open('센드백 레벨',`<input id="level" aria-label="레벨" type="number" min="1" max="1000000" value="${this.sandbagLevel}">
            <div class="buttons">${[-100,-10,10,100].map(n=>`<button data-delta="${n}">${n>0?'+':''}${n}</button>`).join('')}</div>
            <p>레벨이 높을수록 더 강한 장비와 많은 골드를 얻습니다. Lv.1000은 보스 전용입니다.</p>
            <button class="gold" id="go">이동</button>`);
        const field=$('level');
        document.querySelectorAll('[data-delta]').forEach(btn=>btn.onclick=()=>field.value=Math.min(1000000,Math.max(1,+field.value + +btn.dataset.delta)));
        $('go').onclick=()=>{
            if(!field.reportValidity() || !field.value) return;
            if(+field.value===bossLevel && !this.boss) return this.bossMenu();
            this.setLevel(+field.value);
            $('modal').close();
        };
    }

    bossMenu() {
        if(this.boss) return this.setLevel(this.returnLevel||1);
        this.open('악마 센드백',`<p>Lv.1000 · 체력 100,000,000</p>
            <p>보스를 쓰러뜨리면 고유 장비 <em>악마 샌드백</em> 또는 <em>오목거울 반지</em>를 얻습니다.</p>
            <p>전투 중 이탈하면 보스 체력이 초기화됩니다.</p><button class="red" id="enter">전투 시작</button>`);
        $('enter').onclick=()=>{this.setLevel(bossLevel);$('modal').close()};
    }

    statsMenu() {
        const s=this.power;
        const lines=[
            ['레벨',this.char.level],['경험치',brief(this.char.xp)+' / '+brief(this.char.maxXp)],
            ['기본 공격력',number(s.base)],['물리 피해 증가',s.incDmg.toFixed(1)+'%'],
            ['치명타 확률',s.critChance.toFixed(1)+'%'],['치명타 피해',s.critMulti.toFixed(1)+'%'],
            ['중독 피해',s.poisonDmg.toFixed(1)+'%'],['해골 궁수',s.summonSkeleton+'명'],
            ['누적 데미지',number(this.damage)],['최고 콤보',number(this.best)],['센드백 처치',number(this.kills)],['보스 처치',number(this.bossWins)]
        ];
        this.open('능력치와 기록',lines.map(([label,value])=>`<div class="split">${label}<em>${value}</em></div>`).join('')+
            '<p>평타는 기본 공격력에 10~20을 더한 뒤 물리 피해와 치명타 배율을 적용합니다. 5타 예상치는 피버와 특수 효과를 제외한 평균입니다.</p>');
    }

    shop() {
        const cost=this.sandbagLevel*100, trainingCost=30*(this.training+1);
        this.open('상점',`<div class="split">보유 골드 <em>${number(this.gold)} G</em></div>
            <p>주먹 강화 Lv.${this.training} · 기본 공격력 +${this.training*3}</p>
            <button class="gold" id="train">공격력 +3 강화 · ${number(trainingCost)} G</button>
            <p>Lv.${this.sandbagLevel} 랜덤 장비 · 개당 ${number(cost)} G</p>
            <div class="buttons"><button id="weapon">검 구매</button><button id="ring">반지 구매</button></div>
            <p>장비를 팔거나 골드 모드를 켜면 골드를 더 빨리 모을 수 있습니다.</p>`);
        for(const type of ['train','weapon','ring']){
            $(type).onclick=()=>{
                const train=type==='train', price=train?trainingCost:cost;
                if(this.gold<price) return this.toast(number(price-this.gold)+' G 부족');
                if(!train && this.inventory.length===capacity) return this.toast('인벤토리가 가득 찼습니다');
                this.gold-=price;
                if(train) this.training++;
                else this.inventory.push(AffixSystem.rollItem(type,this.sandbagLevel));
                playSound('coin');
                this.refresh();
                this.shop();
                this.toast(train?'강화 성공!':this.inventory.at(-1).name+' 획득!');
            };
        }
    }

    help() {
        this.open('센드백 펀쳐 v2.0',`<p><em>펀치와 피버</em><br>링을 탭하거나 스페이스바를 누르세요. 1.3초 안에 이어 치면 콤보가 늘어나고 10콤보마다 5 G를 받습니다. 직접 20번 치면 7초 동안 펀치 피해가 3배가 됩니다.</p>
            <p><em>성장과 보상</em><br>센드백을 쓰러뜨려 경험치와 골드를 모으세요. 레벨이 오르면 기본 공격력이 1 증가합니다. 자동 진행을 켜면 처치할 때마다 다음 레벨로 넘어갑니다.</p>
            <p><em>장비</em><br>장비를 눌러 옵션을 보고 장착하거나 원하는 칸으로 끌어 놓으세요. 골드 모드(G)에서는 장비 대신 추가 골드를 받습니다.</p>
            <p><em>저장</em><br>진행 상황은 이 브라우저에 자동 저장됩니다. 설정에서 별도로 수동 저장할 수 있습니다.</p>`);
    }

    settings() {
        this.open('설정',`<label>배경 음악<input type="checkbox" id="music" ${this.audio.music?'checked':''}></label>
            <label>효과음<input type="checkbox" id="effects-toggle" ${this.audio.effects?'checked':''}></label>
            <div class="buttons"><button id="save">수동 저장</button><button id="load">불러오기</button></div>
            <div class="buttons"><button id="help">게임 방법</button><button id="notes">패치 노트</button></div>
            <p>제작자 민대식 · <a href="https://open.kakao.com/o/gpLMSS6h" target="_blank" rel="noopener">버그 제보</a></p>`);
        $('help').onclick=()=>this.help();
        $('notes').onclick=()=>this.open('패치 노트 · v2.0',`
            <p><em>옥상 링 개장</em><br>도시의 노을을 배경으로 양손 글러브가 번갈아 타격합니다. 악마 보스와 3000레벨 이상 황금 센드백도 새 모습으로 등장합니다.</p>
            <p><em>콤보와 피버</em><br>10콤보마다 5 G를 획득하고, 직접 20번 펀치하면 7초 동안 펀치 피해가 3배가 됩니다.</p>
            <p><em>장비와 성장</em><br>전리품 모두 줍기, 장비 판매, 상점의 주먹 강화, 자동 진행을 추가했습니다. 센드백 이름을 누르면 원하는 레벨로 이동할 수 있습니다.</p>
            <p><em>이어 하기</em><br>기존 저장본을 유지하면서 자동 저장과 수동 저장을 분리했습니다.</p>
            <p>민대식 · <a href="mailto:ddokddogi@gmail.com">아이템 아이디어 보내기</a></p>`);
        $('save').onclick=()=>this.toast(this.save(storage.manual)?'수동 저장 완료':'저장 공간을 확인하세요');
        $('load').onclick=()=>{
            const ok=this.restore(storage.manual)||this.restore(storage.legacy);
            if(ok) $('modal').close();
            this.toast(ok?'저장 기록을 불러왔습니다':'불러올 수 있는 수동 기록이 없습니다');
        };
        for(const [id,key] of [['music','music'],['effects-toggle','effects']]){
            $(id).onchange=e=>{
                this.audio[key]=e.target.checked;
                if(e.target.checked) this.audio.muted=false;
                this.applyAudio();this.changed();
            };
        }
    }

    changed() {
        if(this.saveTimer) return;
        this.saveTimer=setTimeout(()=>{
            this.saveTimer=null;
            if(!this.save(storage.auto) && !this.warned){
                this.warned=true;this.toast('자동 저장 불가 · 저장 공간을 확인하세요');
            }
        },500);
    }

    save(key) {
        const fields=['char','gold','training','damage','kills','best','bossWins','heat','sandbagLevel','sandbagHp','returnLevel',
            'auto','goldMode','audio','filters','inventory','equipment','drops'];
        try{
            const data=Object.fromEntries(fields.map(k=>[k,this[k]]));
            localStorage.setItem(key,JSON.stringify(data));
            return true;
        }catch{return false}
    }

    restore(key) {
        try{
            const data=JSON.parse(localStorage.getItem(key));
            if(!data?.char || !data.equipment || !Array.isArray(data.inventory)) return false;
            const hydrate=item=>item?Object.assign(new Item(item.type),item):null;
            const gear=emptyGear();
            for(const k of Object.keys(gear)) gear[k]=hydrate(data.equipment[k]);
            const inventory=data.inventory.map(hydrate),drops=(data.drops||[]).map(hydrate);
            this.equipment=gear;
            this.inventory=inventory;this.drops=drops;
            this.char=data.char;
            for(const k of ['gold','training','kills','damage','best','bossWins']) this[k]=data[k]??0;
            this.auto=!!data.auto;this.goldMode=!!data.goldMode;
            this.audio=data.audio||{music:false,effects:true,muted:false};
            this.filters=key===storage.legacy ? [...(data.filters||[]).filter(f=>f.v).map(f=>f.k),'unique'] : data.filters;
            if(!data.filters) this.filters=Object.keys(ranks);
            this.setLevel(data.sandbagLevel||1);
            this.returnLevel=data.returnLevel||1;
            if(data.sandbagHp>0) this.sandbagHp=Math.min(data.sandbagHp,this.sandbagMaxHp);
            this.heat=data.heat||0;
            this.combo=this.lastHit=this.feverEnd=0;
            this.meter(performance.now());
            this.summonCharge=this.poisonCharge=this.drillCharge=0;
            $('hint').style.opacity=1;
            $('bonus').textContent='';
            this.sale(false);
            this.updateHp();
            this.applyAudio();
            this.refresh();
            return true;
        }catch{return false}
    }
}

new Game();
