import { useState, useEffect } from 'react'
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'
import { sampleBoard, defaultMembers } from './data'
import CardModal, { LABELS } from './CardModal'
import NewBoardModal from './NewBoardModal'
import './App.css'

// Today's date as YYYY-MM-DD, to check for overdue cards
const today = new Date().toLocaleDateString('en-CA')

// Add an entry to a card's activity history (newest first)
function withActivity(card, text) {
  const entry = { id: Date.now().toString() + Math.random(), text, date: new Date().toLocaleString('en-AU') }
  return { ...card, activity: [entry, ...(card.activity || [])] }
}

function initials(name) {
  return name.slice(0, 2).toUpperCase()
}

function formatDate(date) {
  return new Date(date + 'T00:00').toLocaleDateString('en-AU', { day: 'numeric', month: 'short' })
}

function App() {
  const [board, setBoard] = useState(() => {
    const saved = localStorage.getItem('board')
    return saved ? JSON.parse(saved) : sampleBoard
  })
  const [openCard, setOpenCard] = useState(null) // { listId, cardId } of the open card
  const [activeTab, setActiveTab] = useState(0) // which list shows on a phone
  const [showNewBoard, setShowNewBoard] = useState(false)
  const [search, setSearch] = useState('')

  const [loaded, setLoaded] = useState(false) // true once we've tried loading from the API

  // On start: load the board from the API (database).
  // If the API isn't running, keep the copy saved in the browser.
  useEffect(() => {
    fetch('/api/board')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.lists)) setBoard(data)
      })
      .catch(() => {})
      .finally(() => setLoaded(true))
  }, [])

  // Every change: save in the browser, and send to the API
  useEffect(() => {
    localStorage.setItem('board', JSON.stringify(board))
    if (!loaded) return
    fetch('/api/board', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(board),
    }).catch(() => {})
  }, [board, loaded])

  function addCard(listId) {
    const title = window.prompt('Card title')
    if (!title) return
    setBoard({
      ...board,
      lists: board.lists.map((list) =>
        list.id === listId
          ? { ...list, cards: [...list.cards, withActivity({ id: Date.now().toString(), title }, `Created in ${list.title}`)] }
          : list
      ),
    })
  }

  function updateCard(listId, updated) {
    setBoard({
      ...board,
      lists: board.lists.map((list) =>
        list.id === listId
          ? { ...list, cards: list.cards.map((c) => (c.id === updated.id ? updated : c)) }
          : list
      ),
    })
  }

  function deleteCard(listId, cardId) {
    setBoard({
      ...board,
      lists: board.lists.map((list) =>
        list.id === listId
          ? { ...list, cards: list.cards.filter((c) => c.id !== cardId) }
          : list
      ),
    })
  }

  // Phone: move a card to the end of another list
  function moveCard(fromListId, cardId, toListId) {
    if (fromListId === toListId) return
    const fromList = board.lists.find((l) => l.id === fromListId)
    const toList = board.lists.find((l) => l.id === toListId)
    const card = withActivity(
      fromList.cards.find((c) => c.id === cardId),
      `Moved from ${fromList.title} to ${toList.title}`
    )
    setBoard({
      ...board,
      lists: board.lists.map((list) => {
        if (list.id === fromListId) return { ...list, cards: list.cards.filter((c) => c.id !== cardId) }
        if (list.id === toListId) return { ...list, cards: [...list.cards, card] }
        return list
      }),
    })
  }

  function renameList(listId) {
    const list = board.lists.find((l) => l.id === listId)
    const title = window.prompt('Rename list', list.title)
    if (!title) return
    setBoard({ ...board, lists: board.lists.map((l) => (l.id === listId ? { ...l, title } : l)) })
  }

  function deleteList(listId) {
    const list = board.lists.find((l) => l.id === listId)
    if (!window.confirm(`Delete "${list.title}" and its ${list.cards.length} cards?`)) return
    setBoard({ ...board, lists: board.lists.filter((l) => l.id !== listId) })
    setActiveTab(0)
  }

  // Search: does a card match the text typed? (title or label names)
  function matches(card) {
    const q = search.trim().toLowerCase()
    if (!q) return true
    const names = (card.assignees || []).map((id) => members.find((m) => m.id === id)?.name.toLowerCase() || '')
    return (
      card.title.toLowerCase().includes(q) ||
      (card.labels || []).some((l) => l.includes(q)) ||
      names.some((n) => n.includes(q))
    )
  }

  function addList() {
    const title = window.prompt('List name')
    if (!title) return
    setBoard({
      ...board,
      lists: [...board.lists, { id: Date.now().toString(), title, cards: [] }],
    })
  }

  function onDragEnd(result) {
    const { source, destination } = result
    if (!destination) return

    const lists = board.lists.map((l) => ({ ...l, cards: [...l.cards] }))
    const fromList = lists.find((l) => l.id === source.droppableId)
    const toList = lists.find((l) => l.id === destination.droppableId)

    let [moved] = fromList.cards.splice(source.index, 1)
    if (fromList.id !== toList.id) moved = withActivity(moved, `Moved from ${fromList.title} to ${toList.title}`)
    toList.cards.splice(destination.index, 0, moved)

    setBoard({ ...board, lists })
  }

  const members = board.members || defaultMembers

  // Find the card that is open in the pop-up, if any
  const openList = openCard && board.lists.find((l) => l.id === openCard.listId)
  const selected = openList && openList.cards.find((c) => c.id === openCard.cardId)

  return (
    <div className="app">
      <header className="topbar">
        <span className="logo">TaskBoard</span>
        <span className="board-title">
          {board.title}
          {board.endDate && <small className="ends">ends {formatDate(board.endDate)}</small>}
        </span>
        <input
          className="search"
          type="search"
          placeholder="Search cards or people"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="new-board" onClick={() => setShowNewBoard(true)}>+ New board</button>
      </header>

      {/* Phone only: one tab per list */}
      <nav className="tabs">
        {board.lists.map((list, i) => (
          <button
            key={list.id}
            className={'tab' + (i === activeTab ? ' active' : '')}
            onClick={() => setActiveTab(i)}
          >
            {list.title} {list.cards.length}
          </button>
        ))}
      </nav>

      <DragDropContext onDragEnd={onDragEnd}>
        <main className="board">
          {board.lists.map((list, listIndex) => (
            <section className={'list' + (listIndex === activeTab ? ' active' : '')} key={list.id}>
              <h2 className="list-title">
                <button className="list-name" title="Rename list" onClick={() => renameList(list.id)}>
                  {list.title}
                </button>
                <span className="count">{list.cards.length}</span>
                <button className="delete" title="Delete list" onClick={() => deleteList(list.id)}>×</button>
              </h2>

              <Droppable droppableId={list.id}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={'cards' + (snapshot.isDraggingOver ? ' over' : '')}
                  >
                    {list.cards.map((card, index) => {
                      const checklist = card.checklist || []
                      const done = checklist.filter((i) => i.done).length
                      return (
                        <Draggable key={card.id} draggableId={card.id} index={index}>
                          {(provided) => (
                            <div
                              className={'card' + (matches(card) ? '' : ' faded')}
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              onClick={() => setOpenCard({ listId: list.id, cardId: card.id })}
                            >
                              {card.labels?.length > 0 && (
                                <div className="labels">
                                  {card.labels.map((l) => (
                                    <span key={l} className="label" style={{ background: LABELS[l] }} />
                                  ))}
                                </div>
                              )}
                              <div className="card-row">
                                <span>{card.title}</span>
                                {/* Phone only: move menu, since you can't drag to a hidden list */}
                                <select
                                  className="move"
                                  value=""
                                  onClick={(e) => e.stopPropagation()}
                                  onChange={(e) => moveCard(list.id, card.id, e.target.value)}
                                >
                                  <option value="" disabled>Move</option>
                                  {board.lists
                                    .filter((l) => l.id !== list.id)
                                    .map((l) => (
                                      <option key={l.id} value={l.id}>{l.title}</option>
                                    ))}
                                </select>
                                <button
                                  className="delete"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    deleteCard(list.id, card.id)
                                  }}
                                >
                                  ×
                                </button>
                              </div>
                              <div className="meta">
                                {card.due && (
                                  <span className={'chip' + (card.due < today ? ' overdue' : '')}>
                                    {formatDate(card.due)}
                                  </span>
                                )}
                                {checklist.length > 0 && (
                                  <span className="chip">{done}/{checklist.length}</span>
                                )}
                                {card.comments?.length > 0 && (
                                  <span className="chip">{card.comments.length} comments</span>
                                )}
                                {(card.assignees || []).map((id) => {
                                  const m = members.find((x) => x.id === id)
                                  return m ? (
                                    <span key={id} className="avatar" title={m.name}>{initials(m.name)}</span>
                                  ) : null
                                })}
                              </div>
                            </div>
                          )}
                        </Draggable>
                      )
                    })}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>

              <button className="add-card" onClick={() => addCard(list.id)}>+ Add a card</button>
            </section>
          ))}

          <button className="add-list" onClick={addList}>+ Add list</button>
        </main>
      </DragDropContext>

      {selected && (
        <CardModal
          card={selected}
          listTitle={openList.title}
          members={members}
          onClose={() => setOpenCard(null)}
          onSave={(updated) => {
            updateCard(openList.id, withActivity(updated, 'Details updated'))
            setOpenCard(null)
          }}
          onDelete={() => {
            deleteCard(openList.id, selected.id)
            setOpenCard(null)
          }}
        />
      )}

      {showNewBoard && (
        <NewBoardModal
          onClose={() => setShowNewBoard(false)}
          onCreate={(newBoard) => {
            setBoard(newBoard)
            setActiveTab(0)
            setShowNewBoard(false)
          }}
        />
      )}
    </div>
  )
}

export default App
