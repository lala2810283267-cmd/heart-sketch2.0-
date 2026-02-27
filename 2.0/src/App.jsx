import { useCallback, useEffect, useMemo, useState } from 'react'
import './App.css'
import { HandTrackerProvider } from './components/HandTracker'
import SceneTransitionOverlay from './components/SceneTransitionOverlay'
import CardDeckScene from './scenes/CardDeckScene'
import HomeScene from './scenes/HomeScene'
import SurpriseBoxScene from './scenes/SurpriseBoxScene'
import PartyScene from './scenes/PartyScene'
import ImportPreviewModal from './components/ImportPreviewModal'
import {
  DEFAULT_GROUPS,
  TOTAL_SLOTS,
  createId,
  formatUnlockDate,
  loadCards,
  loadMemoryLogs,
  loadSurprises,
  loadPartyEvents,
  loadGameState,
  loadPersons,
  loadCurrentPersonId,
  normalizeCard,
  normalizeGroupName,
  saveCards,
  saveMemoryLogs,
  saveSurprises,
  savePartyEvents,
  saveGameState,
  savePersons,
  saveCurrentPersonId,
  performDailyLogin,
  performFlip,
  performSurpriseOpen,
  resetPityCounter,
  checkAchievements,
  exportCollection,
  encodeShareData,
  generateShareURL,
  parseURLImport,
  validateImportPayload,
  GAME_CONFIG,
  repairOrphanCards,
} from './services/storage'

const SCENES = {
  home: 'home',
  cardDeck: 'cardDeck',
  surprise: 'surprise',
  party: 'party',
}

function App() {
  const [currentScene, setCurrentScene] = useState(SCENES.home)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [cards, setCards] = useState(() => loadCards())
  const [persons, setPersons] = useState(() => loadPersons())
  const [currentPersonId, setCurrentPersonId] = useState(() => loadCurrentPersonId())
  const [memoryLogs, setMemoryLogs] = useState(() => loadMemoryLogs())
  const [activeGroup, setActiveGroup] = useState('全部')
  const [isCuratorMode, setIsCuratorMode] = useState(false)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [isFiltering, setIsFiltering] = useState(false)
  const [deletingCardId, setDeletingCardId] = useState('')
  const [memoryCollapsed, setMemoryCollapsed] = useState(false)
  const [isArchiveOpen, setIsArchiveOpen] = useState(false)
  const [surprises, setSurprises] = useState(() => loadSurprises())
  const [partyEvents, setPartyEvents] = useState(() => loadPartyEvents())
  const [gameState, setGameState] = useState(() => loadGameState())
  const [loginReward, setLoginReward] = useState(null)
  const [newAchievement, setNewAchievement] = useState(null)
  const [isImportOpen, setIsImportOpen] = useState(false)
  const [urlImportData, setUrlImportData] = useState(null)

  useEffect(() => { saveCards(cards) }, [cards])
  useEffect(() => { saveMemoryLogs(memoryLogs) }, [memoryLogs])
  useEffect(() => { saveSurprises(surprises) }, [surprises])
  useEffect(() => { savePartyEvents(partyEvents) }, [partyEvents])
  useEffect(() => { saveGameState(gameState) }, [gameState])
  useEffect(() => { savePersons(persons) }, [persons])
  useEffect(() => { saveCurrentPersonId(currentPersonId) }, [currentPersonId])

  useEffect(() => {
    const result = performDailyLogin(gameState)
    if (result.isNew) {
      setGameState(result.state)
      setLoginReward(result.reward)
      window.setTimeout(() => setLoginReward(null), 4000)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const personExists = persons.some((p) => p.id === currentPersonId)
    if (!personExists && persons.length > 0) {
      setCurrentPersonId(persons[0].id)
      return
    }
    const myCards = cards.filter((c) => c.personId === currentPersonId)
    if (myCards.length === 0 && cards.length > 0) {
      const personWithCards = persons.find((p) => cards.some((c) => c.personId === p.id))
      if (personWithCards) {
        setCurrentPersonId(personWithCards.id)
      }
    }
  }, [persons, currentPersonId, cards])

  useEffect(() => {
    const repaired = repairOrphanCards(cards, persons, currentPersonId)
    if (repaired) {
      setCards(repaired)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const data = parseURLImport()
    if (data && validateImportPayload(data)) {
      setUrlImportData(data)
      setIsImportOpen(true)
      window.history.replaceState(null, '', window.location.pathname)
    }
  }, [])

  const updateGameAndCheckAchievements = useCallback((newState) => {
    const { state: checked, newAchievements } = checkAchievements(newState)
    setGameState(checked)
    if (newAchievements.length > 0) {
      setNewAchievement(newAchievements[0])
      window.setTimeout(() => setNewAchievement(null), 3500)
    }
  }, [])

  const currentPerson = useMemo(() => persons.find((p) => p.id === currentPersonId) || persons[0], [persons, currentPersonId])

  const navigateScene = (targetScene) => {
    if (!targetScene || targetScene === currentScene || isTransitioning) return
    setIsTransitioning(true)
    setIsArchiveOpen(false)
    setIsDrawerOpen(false)
    window.setTimeout(() => {
      setCurrentScene(targetScene)
      setIsTransitioning(false)
    }, 620)
  }

  const goHome = () => navigateScene(SCENES.home)

  const appendMemory = useCallback((text) => {
    setMemoryLogs((prev) => {
      const next = [{ id: createId(), text, time: new Date().toISOString() }, ...prev]
      return next.slice(0, 30)
    })
  }, [])

  const personCards = useMemo(() =>
    cards.filter((c) => c.personId === currentPersonId),
  [cards, currentPersonId])

  const groups = useMemo(() => {
    const known = ['全部', ...DEFAULT_GROUPS]
    const dynamic = Array.from(new Set(personCards.map((c) => normalizeGroupName(c.group)).filter(Boolean)))
    dynamic.forEach((g) => { if (!known.includes(g)) known.push(g) })
    return known
  }, [personCards])

  const effectiveActiveGroup = groups.includes(activeGroup) ? activeGroup : '全部'

  const filteredCards = useMemo(() => {
    const visible = personCards.filter(
      (c) => effectiveActiveGroup === '全部' || normalizeGroupName(c.group) === effectiveActiveGroup,
    )
    return visible.slice(0, TOTAL_SLOTS)
  }, [personCards, effectiveActiveGroup])

  const handleGroupSwitch = (nextGroup) => {
    if (nextGroup === effectiveActiveGroup) return
    setIsFiltering(true)
    window.setTimeout(() => {
      setActiveGroup(nextGroup)
      setIsFiltering(false)
      appendMemory(`切换分组：${nextGroup}`)
    }, 180)
  }

  const handleFlip = (cardId) => {
    const result = performFlip(gameState)
    if (!result.success) return

    let flippedTitle = ''
    setCards((prev) =>
      prev.map((item) => {
        if (item.id !== cardId || item.status !== 'locked') return item
        flippedTitle = item.title
        return {
          ...item,
          status: 'redeemed',
          date: formatUnlockDate(new Date()),
          redeemDate: new Date().toISOString(),
        }
      }),
    )
    if (flippedTitle) {
      appendMemory(`翻开卡片：${flippedTitle} ${result.isFree ? '(免费)' : `(-${GAME_CONFIG.FLIP_COIN_COST}币)`} +${GAME_CONFIG.FLIP_COIN_REWARD}币`)
      updateGameAndCheckAchievements(result.state)
    }
  }

  const handleDelete = (cardId) => {
    const target = cards.find((c) => c.id === cardId)
    if (!target) return
    setDeletingCardId(cardId)
    window.setTimeout(() => {
      setCards((prev) => prev.filter((c) => c.id !== cardId))
      setDeletingCardId('')
      appendMemory(`删除卡片：${target.title}`)
    }, 260)
  }

  const handleToggleCurator = () => {
    setIsCuratorMode((prev) => {
      const next = !prev
      appendMemory(next ? '开启 Curator Mode' : '关闭 Curator Mode')
      if (!next) setIsDrawerOpen(false)
      return next
    })
  }

  const handleAddCards = (input) => {
    const batch = Array.isArray(input) ? input : [input]
    const newCards = batch.map((item, idx) => {
      const normalizedGroup = normalizeGroupName(item.group) || DEFAULT_GROUPS[0]
      return normalizeCard(
        { id: createId(), title: item.title, group: normalizedGroup, image: item.image, status: 'locked', date: '', redeemDate: '', link: item.link || '', personId: item.personId || currentPersonId },
        cards.length + idx,
      )
    })
    setCards((prev) => [...prev, ...newCards])
    setIsDrawerOpen(false)
    if (newCards.length === 1) {
      appendMemory(`新增卡片：${newCards[0].title}（${newCards[0].group}）`)
    } else {
      appendMemory(`批量新增 ${newCards.length} 张卡片（${newCards[0].group}）`)
    }
    const firstGroup = normalizeGroupName(newCards[0]?.group)
    if (firstGroup && effectiveActiveGroup !== '全部' && effectiveActiveGroup !== firstGroup) {
      setActiveGroup(firstGroup)
    }
  }

  const handleSwitchPerson = useCallback((personId) => {
    setCurrentPersonId(personId)
    setActiveGroup('全部')
  }, [])

  const handleAddPerson = useCallback((name, petType = 'puppy') => {
    const newPerson = { id: createId(), name, theme: 'camel', petType }
    setPersons((prev) => [...prev, newPerson])
    setCurrentPersonId(newPerson.id)
    setActiveGroup('全部')
    appendMemory(`新增人物：${name}（${petType}）`)
  }, [appendMemory])

  const handleChangePetType = useCallback((newPetType) => {
    setPersons((prev) => prev.map((p) =>
      p.id === currentPersonId ? { ...p, petType: newPetType } : p,
    ))
  }, [currentPersonId])

  const handleDeletePerson = useCallback((personId) => {
    if (persons.length <= 1) return
    setPersons((prev) => prev.filter((p) => p.id !== personId))
    setCards((prev) => prev.filter((c) => c.personId !== personId))
    if (currentPersonId === personId) {
      const remaining = persons.filter((p) => p.id !== personId)
      setCurrentPersonId(remaining[0]?.id || 'p1')
    }
    setActiveGroup('全部')
  }, [persons, currentPersonId])

  const handleExportCollection = useCallback(() => {
    const person = persons.find((p) => p.id === currentPersonId)
    if (!person) return null
    const pCards = cards.filter((c) => c.personId === currentPersonId)
    if (pCards.length === 0) return null
    const payload = exportCollection(person, pCards)
    return { payload, shareURL: generateShareURL(payload), shareCode: encodeShareData(payload) }
  }, [persons, currentPersonId, cards])

  const handleImportCollection = useCallback((data) => {
    const newPersonId = createId()
    const newPerson = {
      id: newPersonId,
      name: data.person.name,
      theme: 'camel',
      petType: data.person.petType || 'puppy',
    }

    const newCards = data.cards.map((c, idx) => normalizeCard({
      id: createId(),
      title: c.title,
      group: normalizeGroupName(c.group) || DEFAULT_GROUPS[0],
      image: c.image || '',
      link: c.link || '',
      status: 'locked',
      date: '',
      redeemDate: '',
      personId: newPersonId,
    }, idx))

    setPersons((prev) => [...prev, newPerson])
    setCards((prev) => [...prev, ...newCards])
    setCurrentPersonId(newPersonId)
    setActiveGroup('全部')
    setIsImportOpen(false)
    setUrlImportData(null)

    navigateScene(SCENES.cardDeck)
    appendMemory(`导入卡牌集合：${newPerson.name}（${newCards.length} 张）`)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appendMemory])

  const handleSurpriseOpen = useCallback((item) => {
    const result = performSurpriseOpen(gameState)
    if (!result.success) return null

    let newState = result.state
    if (item.rarity === 'legendary') {
      newState = resetPityCounter(newState)
    }
    updateGameAndCheckAchievements(newState)
    return item
  }, [gameState, updateGameAndCheckAchievements])

  const handleSurpriseCollect = useCallback((item) => {
    setSurprises((prev) => [item, ...prev])
    appendMemory(`获得惊喜：${item.name}（${item.rarity}）`)
  }, [appendMemory])

  return (
    <HandTrackerProvider>
    <div className="app-shell">
      {loginReward && (
        <div className="toast-notification login-toast">
          <span className="toast-emoji">🎉</span>
          <div className="toast-content">
            <strong>每日签到成功！</strong>
            <span>+{loginReward} 金币 · 连续 {gameState.streak} 天</span>
          </div>
        </div>
      )}

      {newAchievement && (
        <div className="toast-notification achievement-toast">
          <span className="toast-emoji">{newAchievement.emoji}</span>
          <div className="toast-content">
            <strong>成就解锁：{newAchievement.name}</strong>
            <span>{newAchievement.desc}</span>
          </div>
        </div>
      )}

      <HomeScene
        active={currentScene === SCENES.home}
        onNavigate={navigateScene}
        currentPerson={currentPerson}
        persons={persons}
        onChangePetType={handleChangePetType}
      />

      <CardDeckScene
        active={currentScene === SCENES.cardDeck}
        groups={groups}
        activeGroup={effectiveActiveGroup}
        isCuratorMode={isCuratorMode}
        isFiltering={isFiltering}
        deletingCardId={deletingCardId}
        memoryLogs={memoryLogs}
        memoryCollapsed={memoryCollapsed}
        isArchiveOpen={isArchiveOpen}
        isDrawerOpen={isDrawerOpen}
        filteredCards={filteredCards}
        onBackHome={goHome}
        onToggleArchive={() => setIsArchiveOpen((prev) => !prev)}
        onToggleCurator={handleToggleCurator}
        onGroupSwitch={handleGroupSwitch}
        onFlipCard={handleFlip}
        onDeleteCard={handleDelete}
        onToggleMemory={() => setMemoryCollapsed((prev) => !prev)}
        onOpenDrawer={() => setIsDrawerOpen(true)}
        onCloseDrawer={() => setIsDrawerOpen(false)}
        onSaveCard={handleAddCards}
        onCloseArchive={() => setIsArchiveOpen(false)}
        cards={personCards}
        persons={persons}
        currentPersonId={currentPersonId}
        onSwitchPerson={handleSwitchPerson}
        onAddPerson={handleAddPerson}
        onDeletePerson={handleDeletePerson}
        onExport={handleExportCollection}
        onOpenImport={() => setIsImportOpen(true)}
      />

      <SurpriseBoxScene
        active={currentScene === SCENES.surprise}
        onBackHome={goHome}
        surprises={surprises}
        onSurpriseOpen={handleSurpriseOpen}
        onSurpriseCollect={handleSurpriseCollect}
        gameState={gameState}
      />

      <PartyScene
        active={currentScene === SCENES.party}
        onBackHome={goHome}
        events={partyEvents}
        onUpdateEvents={setPartyEvents}
        persons={persons}
        currentPersonId={currentPersonId}
        onSwitchPerson={handleSwitchPerson}
        onAddPerson={handleAddPerson}
        onDeletePerson={handleDeletePerson}
      />

      <SceneTransitionOverlay active={isTransitioning} />

      {isImportOpen && (
        <ImportPreviewModal
          initialData={urlImportData}
          onClose={() => { setIsImportOpen(false); setUrlImportData(null) }}
          onImport={handleImportCollection}
        />
      )}
    </div>
    </HandTrackerProvider>
  )
}

export default App
