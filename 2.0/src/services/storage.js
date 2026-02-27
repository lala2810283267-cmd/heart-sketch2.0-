import { generateCardImage, generateSurpriseImage } from './placeholderImages'

export const STORAGE_KEY = 'giftExchange_cards'
export const MEMORY_STORAGE_KEY = 'giftExchange_memory_logs'
export const SURPRISE_STORAGE_KEY = 'giftExchange_surprises'
export const PARTY_STORAGE_KEY = 'giftExchange_events'
export const GAME_STORAGE_KEY = 'giftExchange_gameState'
export const PERSONS_STORAGE_KEY = 'giftExchange_persons'
export const CURRENT_PERSON_KEY = 'giftExchange_currentPerson'
export const TOTAL_SLOTS = 18
export const DEFAULT_GROUPS = ['奖励', '惩罚']

/* ── Person Data ── */
export const PET_TYPES = ['puppy', 'kitty', 'snake']

const DEFAULT_PERSONS = [
  { id: 'p1', name: '男朋友', theme: 'camel', petType: 'puppy' },
]

export function loadPersons() {
  const raw = localStorage.getItem(PERSONS_STORAGE_KEY)
  const parsed = safeParse(raw, null)
  if (Array.isArray(parsed) && parsed.length > 0) return parsed
  savePersons(DEFAULT_PERSONS)
  return DEFAULT_PERSONS
}

export function savePersons(persons) {
  localStorage.setItem(PERSONS_STORAGE_KEY, JSON.stringify(persons))
}

export function loadCurrentPersonId() {
  const stored = localStorage.getItem(CURRENT_PERSON_KEY)
  return stored || 'p1'
}

export function saveCurrentPersonId(id) {
  localStorage.setItem(CURRENT_PERSON_KEY, id)
}

/* ── Game Economy Constants ── */
export const GAME_CONFIG = {
  STARTING_COINS: 120,
  DAILY_LOGIN_BONUS: 20,
  STREAK_BONUS_PER_DAY: 5,
  MAX_STREAK_BONUS: 50,
  FREE_DAILY_FLIPS: 3,
  FLIP_COIN_COST: 8,
  FLIP_COIN_REWARD: 5,
  SURPRISE_COIN_COST: 30,
  XP_PER_FLIP: 10,
  XP_PER_SURPRISE: 25,
  XP_PER_DAILY_LOGIN: 15,
  PITY_THRESHOLD: 10,
  LEVEL_XP_BASE: 100,
}

function safeParse(rawValue, fallbackValue) {
  try {
    const parsed = JSON.parse(rawValue)
    return parsed ?? fallbackValue
  } catch {
    return fallbackValue
  }
}

export function normalizeGroupName(groupName) {
  return String(groupName || '').trim().replace(/\s+/g, ' ')
}

const DATA_VERSION_KEY = 'giftExchange_dataVersion'
const CURRENT_DATA_VERSION = 4

export function createId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now()}_${Math.random().toString(16).slice(2, 8)}`
}

export function normalizeCard(rawCard, fallbackIndex = 0) {
  const titleSeed = `礼物 ${fallbackIndex + 1}`
  const title = String(rawCard?.title || titleSeed).trim() || titleSeed
  const group = normalizeGroupName(rawCard?.group) || DEFAULT_GROUPS[1]
  const image = typeof rawCard?.image === 'string' ? rawCard.image : ''
  const rawStatus = String(rawCard?.status || 'locked').toLowerCase()
  const status = rawStatus === 'redeemed' || rawStatus === 'unlocked' ? 'redeemed' : 'locked'
  const date = String(rawCard?.date || '').trim()
  const link = String(rawCard?.link || '').trim()
  const personId = String(rawCard?.personId || 'p1').trim()
  let redeemDate = String(rawCard?.redeemDate || '').trim()
  if (!redeemDate && status === 'redeemed' && date) {
    const dateText = date.replace(/\./g, '-')
    const parsed = new Date(`${dateText}T12:00:00`)
    if (!Number.isNaN(parsed.getTime())) {
      redeemDate = parsed.toISOString()
    }
  }

  return { id: rawCard?.id || createId(), image, title, group, status, date, redeemDate, link, personId }
}

export function formatUnlockDate(dateObj) {
  const year = dateObj.getFullYear()
  const month = String(dateObj.getMonth() + 1).padStart(2, '0')
  const day = String(dateObj.getDate()).padStart(2, '0')
  return `${year}.${month}.${day}`
}

/* ══════════════════════════════════════════════
   GAME STATE SYSTEM
   ══════════════════════════════════════════════ */
function getToday() {
  return new Date().toISOString().slice(0, 10)
}

function createDefaultGameState() {
  return {
    coins: GAME_CONFIG.STARTING_COINS,
    xp: 0,
    level: 1,
    streak: 0,
    lastLoginDate: '',
    dailyFlipsUsed: 0,
    dailyFlipsDate: '',
    pityCounter: 0,
    totalFlips: 0,
    totalSurprises: 0,
    achievements: [],
  }
}

export function calcLevelFromXP(xp) {
  let level = 1
  let remaining = xp
  while (remaining >= level * GAME_CONFIG.LEVEL_XP_BASE) {
    remaining -= level * GAME_CONFIG.LEVEL_XP_BASE
    level++
  }
  const needed = level * GAME_CONFIG.LEVEL_XP_BASE
  return { level, currentXP: remaining, neededXP: needed, progress: remaining / needed }
}

export function loadGameState() {
  const raw = localStorage.getItem(GAME_STORAGE_KEY)
  if (!raw) {
    const def = createDefaultGameState()
    saveGameState(def)
    return def
  }
  const parsed = safeParse(raw, null)
  if (!parsed || typeof parsed !== 'object') {
    const def = createDefaultGameState()
    saveGameState(def)
    return def
  }
  return { ...createDefaultGameState(), ...parsed }
}

export function saveGameState(state) {
  localStorage.setItem(GAME_STORAGE_KEY, JSON.stringify(state))
}

export function performDailyLogin(state) {
  const today = getToday()
  if (state.lastLoginDate === today) {
    return { state, reward: 0, isNew: false }
  }

  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const yesterdayStr = yesterday.toISOString().slice(0, 10)
  const isConsecutive = state.lastLoginDate === yesterdayStr

  const newStreak = isConsecutive ? state.streak + 1 : 1
  const streakBonus = Math.min(
    (newStreak - 1) * GAME_CONFIG.STREAK_BONUS_PER_DAY,
    GAME_CONFIG.MAX_STREAK_BONUS,
  )
  const reward = GAME_CONFIG.DAILY_LOGIN_BONUS + streakBonus

  const newState = {
    ...state,
    coins: state.coins + reward,
    xp: state.xp + GAME_CONFIG.XP_PER_DAILY_LOGIN,
    streak: newStreak,
    lastLoginDate: today,
    dailyFlipsUsed: 0,
    dailyFlipsDate: today,
  }

  return { state: newState, reward, isNew: true }
}

export function canFlipFree(state) {
  const today = getToday()
  if (state.dailyFlipsDate !== today) return true
  return state.dailyFlipsUsed < GAME_CONFIG.FREE_DAILY_FLIPS
}

export function getRemainingFreeFlips(state) {
  const today = getToday()
  if (state.dailyFlipsDate !== today) return GAME_CONFIG.FREE_DAILY_FLIPS
  return Math.max(0, GAME_CONFIG.FREE_DAILY_FLIPS - state.dailyFlipsUsed)
}

export function performFlip(state) {
  const today = getToday()
  const isFree = canFlipFree(state)
  if (!isFree && state.coins < GAME_CONFIG.FLIP_COIN_COST) {
    return { state, success: false, reason: 'not_enough_coins' }
  }

  const coinDelta = isFree
    ? GAME_CONFIG.FLIP_COIN_REWARD
    : GAME_CONFIG.FLIP_COIN_REWARD - GAME_CONFIG.FLIP_COIN_COST

  const newState = {
    ...state,
    coins: state.coins + coinDelta,
    xp: state.xp + GAME_CONFIG.XP_PER_FLIP,
    dailyFlipsUsed: (state.dailyFlipsDate === today ? state.dailyFlipsUsed : 0) + 1,
    dailyFlipsDate: today,
    totalFlips: state.totalFlips + 1,
  }

  return { state: newState, success: true, isFree, coinDelta }
}

export function canOpenSurprise(state) {
  return state.coins >= GAME_CONFIG.SURPRISE_COIN_COST
}

export function performSurpriseOpen(state) {
  if (!canOpenSurprise(state)) {
    return { state, success: false, reason: 'not_enough_coins' }
  }

  const newState = {
    ...state,
    coins: state.coins - GAME_CONFIG.SURPRISE_COIN_COST,
    xp: state.xp + GAME_CONFIG.XP_PER_SURPRISE,
    pityCounter: state.pityCounter + 1,
    totalSurprises: state.totalSurprises + 1,
  }

  return { state: newState, success: true }
}

export function resetPityCounter(state) {
  return { ...state, pityCounter: 0 }
}

/* ── Achievement Definitions ── */
export const ACHIEVEMENTS = [
  { id: 'first_flip', name: '初次翻牌', desc: '翻开第一张卡牌', emoji: '🃏', check: (s) => s.totalFlips >= 1 },
  { id: 'flip_10', name: '卡牌收藏家', desc: '累计翻开 10 张卡牌', emoji: '🎴', check: (s) => s.totalFlips >= 10 },
  { id: 'first_surprise', name: '初次开盒', desc: '开启第一个盲盒', emoji: '🎁', check: (s) => s.totalSurprises >= 1 },
  { id: 'surprise_10', name: '盲盒达人', desc: '累计开启 10 个盲盒', emoji: '📦', check: (s) => s.totalSurprises >= 10 },
  { id: 'streak_3', name: '三日之约', desc: '连续签到 3 天', emoji: '🔥', check: (s) => s.streak >= 3 },
  { id: 'streak_7', name: '一周相伴', desc: '连续签到 7 天', emoji: '💫', check: (s) => s.streak >= 7 },
  { id: 'level_5', name: '甜蜜升级', desc: '达到 5 级', emoji: '⭐', check: (s) => calcLevelFromXP(s.xp).level >= 5 },
  { id: 'coins_500', name: '小金库', desc: '累计持有 500 金币', emoji: '💰', check: (s) => s.coins >= 500 },
]

export function checkAchievements(state) {
  const newAchievements = []
  for (const ach of ACHIEVEMENTS) {
    if (!state.achievements.includes(ach.id) && ach.check(state)) {
      newAchievements.push(ach)
    }
  }
  if (newAchievements.length > 0) {
    return {
      state: { ...state, achievements: [...state.achievements, ...newAchievements.map((a) => a.id)] },
      newAchievements,
    }
  }
  return { state, newAchievements: [] }
}

/* ══════════════════════════════════════════════
   CARD DECK
   ══════════════════════════════════════════════ */
const SEED_CARDS = [
  /* ── 奖励 (9) ── */
  { title: '一双球鞋', emoji: '👟', group: '奖励', link: '' },
  { title: '一套护肤品', emoji: '🧴', group: '奖励', link: '' },
  { title: '52元红包', emoji: '🧧', group: '奖励', link: '' },
  { title: '200元红包', emoji: '💰', group: '奖励', link: '' },
  { title: '迪士尼门票', emoji: '🏰', group: '奖励', link: '' },
  { title: '米其林餐厅晚餐', emoji: '🍷', group: '奖励', link: '' },
  { title: '吵架立即停止券', emoji: '🤫', group: '奖励', link: '' },
  { title: '家务豁免券', emoji: '🧹', group: '奖励', link: '' },
  { title: '晚睡豁免券', emoji: '🌙', group: '奖励', link: '' },
  /* ── 惩罚 (9) ── */
  { title: '公主抱深蹲5个', emoji: '💪', group: '惩罚', link: '' },
  { title: '给对方洗脚', emoji: '🦶', group: '惩罚', link: '' },
  { title: '大冒险：朋友圈秀恩爱', emoji: '📱', group: '惩罚', link: '' },
  { title: '模仿对方说话一小时', emoji: '🗣️', group: '惩罚', link: '' },
  { title: '做一周早餐', emoji: '🥞', group: '惩罚', link: '' },
  { title: '唱一首情歌录视频', emoji: '🎤', group: '惩罚', link: '' },
  { title: '素颜出门一天', emoji: '😳', group: '惩罚', link: '' },
  { title: '请对方喝奶茶一周', emoji: '🧋', group: '惩罚', link: '' },
  { title: '手写道歉信', emoji: '✉️', group: '惩罚', link: '' },
]

function buildSeedCards() {
  return SEED_CARDS.map((item, idx) =>
    normalizeCard(
      { id: `seed_${idx}`, title: item.title, group: item.group, image: generateCardImage(item.emoji, idx), status: 'locked', date: '', redeemDate: '', link: item.link || '', personId: 'p1' },
      idx,
    ),
  )
}

function needsReseed() {
  const v = localStorage.getItem(DATA_VERSION_KEY)
  return !v || Number(v) < CURRENT_DATA_VERSION
}

function markDataVersion() {
  localStorage.setItem(DATA_VERSION_KEY, String(CURRENT_DATA_VERSION))
}

export function loadCards() {
  if (needsReseed()) {
    const seed = buildSeedCards()
    saveCards(seed)
    markDataVersion()
    return seed
  }
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) {
    const seed = buildSeedCards()
    saveCards(seed)
    return seed
  }
  const parsed = safeParse(raw, [])
  if (!Array.isArray(parsed) || parsed.length === 0) {
    const seed = buildSeedCards()
    saveCards(seed)
    return seed
  }
  return parsed.map((item, idx) => normalizeCard(item, idx))
}

export function saveCards(cards) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cards))
}

export function repairOrphanCards(cards, persons, currentPersonId) {
  const personIds = new Set(persons.map((p) => p.id))
  const hasOrphans = cards.some((c) => !personIds.has(c.personId))
  if (!hasOrphans) return null

  const targetId = personIds.has(currentPersonId) ? currentPersonId : persons[0]?.id || 'p1'
  return cards.map((c) => personIds.has(c.personId) ? c : { ...c, personId: targetId })
}

export function loadMemoryLogs() {
  const raw = localStorage.getItem(MEMORY_STORAGE_KEY)
  const parsed = safeParse(raw, [])
  return Array.isArray(parsed) ? parsed : []
}

export function saveMemoryLogs(logs) {
  localStorage.setItem(MEMORY_STORAGE_KEY, JSON.stringify(logs))
}

/* ══════════════════════════════════════════════
   SURPRISE BOX
   ══════════════════════════════════════════════ */
export const SURPRISE_POOL = [
  { name: '一个拥抱', emoji: '🤗', desc: '此刻，给彼此一个温暖的拥抱吧', rarity: 'common' },
  { name: '手写便签', emoji: '📝', desc: '写一张只有你们才懂的小纸条', rarity: 'common' },
  { name: '早安吻', emoji: '💋', desc: '明天醒来的第一件事', rarity: 'common' },
  { name: '晚安故事', emoji: '📖', desc: '今晚给对方讲一个睡前故事', rarity: 'common' },
  { name: '一起散步', emoji: '🚶', desc: '放下手机，牵手走一走', rarity: 'common' },
  { name: '洗碗一次', emoji: '🍽️', desc: '今天的碗我来洗！', rarity: 'common' },
  { name: '做早餐', emoji: '🥞', desc: '明早为对方准备一份爱心早餐', rarity: 'common' },
  { name: '选歌权', emoji: '🎵', desc: '今天车里的音乐你说了算', rarity: 'common' },
  { name: '按摩30分钟', emoji: '💆', desc: '专业级肩颈按摩', rarity: 'rare' },
  { name: '甜品外卖', emoji: '🍰', desc: '选一家甜品店，即刻下单', rarity: 'rare' },
  { name: '电影选择权', emoji: '🎬', desc: '今晚看什么片，完全由你决定', rarity: 'rare' },
  { name: '周末出游', emoji: '🏕️', desc: '这个周末，去个没去过的地方', rarity: 'rare' },
  { name: '一日约会', emoji: '💑', desc: '安排一整天，全程由对方策划', rarity: 'rare' },
  { name: '买花一束', emoji: '💐', desc: '不需要理由的鲜花', rarity: 'rare' },
  { name: '奶茶基金', emoji: '🧋', desc: '本周奶茶无限量供应', rarity: 'rare' },
  { name: '心愿达成卡', emoji: '⭐', desc: '一个合理的愿望，无条件实现', rarity: 'legendary' },
  { name: '旅行任意门', emoji: '🌍', desc: '选一个目的地，我们出发', rarity: 'legendary' },
  { name: '无条件服从卡', emoji: '👑', desc: '持卡一日内，一切听你的', rarity: 'legendary' },
  { name: '星空露营', emoji: '⛺', desc: '找一个晴朗的夜晚，一起看星星', rarity: 'legendary' },
]

export const RARITY_CONFIG = {
  common: { label: '普通', color: 'var(--rarity-common)', weight: 60 },
  rare: { label: '稀有', color: 'var(--rarity-rare)', weight: 30 },
  legendary: { label: '传说', color: 'var(--rarity-legendary)', weight: 10 },
}

export function loadSurprises() {
  const raw = localStorage.getItem(SURPRISE_STORAGE_KEY)
  const parsed = safeParse(raw, [])
  return Array.isArray(parsed) ? parsed : []
}

export function saveSurprises(items) {
  localStorage.setItem(SURPRISE_STORAGE_KEY, JSON.stringify(items))
}

export function drawSurprise(pityCounter = 0) {
  let rarity
  if (pityCounter >= GAME_CONFIG.PITY_THRESHOLD) {
    rarity = 'legendary'
  } else {
    const roll = Math.random() * 100
    if (roll < RARITY_CONFIG.legendary.weight) {
      rarity = 'legendary'
    } else if (roll < RARITY_CONFIG.legendary.weight + RARITY_CONFIG.rare.weight) {
      rarity = 'rare'
    } else {
      rarity = 'common'
    }
  }

  const candidates = SURPRISE_POOL.filter((p) => p.rarity === rarity)
  const pick = candidates[Math.floor(Math.random() * candidates.length)]

  return {
    id: createId(),
    ...pick,
    image: generateSurpriseImage(pick.emoji, pick.rarity),
    openedDate: new Date().toISOString(),
  }
}

/* ══════════════════════════════════════════════
   PARTY EVENTS
   ══════════════════════════════════════════════ */
const SEED_EVENTS = [
  { title: '情人节', emoji: '💕', date: '2026-02-14', type: 'holiday', desc: '属于我们的浪漫日', personId: 'p1' },
  { title: '恋爱纪念日', emoji: '💍', date: '2026-03-14', type: 'anniversary', desc: '我们在一起的那一天', personId: 'p1' },
  { title: '她的生日', emoji: '🎂', date: '2026-06-15', type: 'birthday', desc: '世界上最重要的人的生日', personId: 'p1' },
  { title: '七夕节', emoji: '🌌', date: '2026-08-22', type: 'holiday', desc: '属于中国人的浪漫节日', personId: 'p1' },
  { title: '圣诞节', emoji: '🎄', date: '2026-12-25', type: 'holiday', desc: '交换礼物的温馨时刻', personId: 'p1' },
  { title: '新年倒计时', emoji: '🎆', date: '2027-01-01', type: 'holiday', desc: '新的一年，新的开始', personId: 'p1' },
]

export function loadPartyEvents() {
  if (needsReseed()) {
    const seed = SEED_EVENTS.map((ev, idx) => ({ id: `event_${idx}`, ...ev }))
    savePartyEvents(seed)
    return seed
  }
  const raw = localStorage.getItem(PARTY_STORAGE_KEY)
  if (!raw) {
    const seed = SEED_EVENTS.map((ev, idx) => ({ id: `event_${idx}`, ...ev }))
    savePartyEvents(seed)
    return seed
  }
  const parsed = safeParse(raw, [])
  if (!Array.isArray(parsed) || parsed.length === 0) {
    const seed = SEED_EVENTS.map((ev, idx) => ({ id: `event_${idx}`, ...ev }))
    savePartyEvents(seed)
    return seed
  }
  return parsed.map((ev) => ({ ...ev, personId: ev.personId || 'p1' }))
}

export function savePartyEvents(events) {
  localStorage.setItem(PARTY_STORAGE_KEY, JSON.stringify(events))
}

/* ══════════════════════════════════════════════
   SHARE / IMPORT SYSTEM
   ══════════════════════════════════════════════ */

export function exportCollection(person, cards) {
  const payload = {
    v: 1,
    person: { name: person.name, petType: person.petType || 'puppy' },
    cards: cards.map((c) => ({
      title: c.title,
      group: c.group,
      link: c.link || '',
      image: c.image || '',
    })),
    exportedAt: new Date().toISOString(),
  }
  return payload
}

export function encodeShareData(payload) {
  try {
    const json = JSON.stringify(payload)
    return btoa(unescape(encodeURIComponent(json)))
  } catch {
    return ''
  }
}

export function decodeShareData(encoded) {
  try {
    const json = decodeURIComponent(escape(atob(encoded)))
    return JSON.parse(json)
  } catch {
    return null
  }
}

export function generateShareURL(payload) {
  const compactPayload = {
    ...payload,
    cards: payload.cards.map((c) => ({
      title: c.title,
      group: c.group,
      link: c.link || '',
    })),
  }
  const encoded = encodeShareData(compactPayload)
  return `${window.location.origin}${window.location.pathname}#import=${encoded}`
}

export function parseURLImport() {
  const hash = window.location.hash
  if (!hash.startsWith('#import=')) return null
  const encoded = hash.slice('#import='.length)
  return decodeShareData(encoded)
}

export function validateImportPayload(data) {
  if (!data || typeof data !== 'object') return false
  if (data.v !== 1) return false
  if (!data.person?.name) return false
  if (!Array.isArray(data.cards) || data.cards.length === 0) return false
  return data.cards.every((c) => typeof c.title === 'string' && c.title.trim())
}
