import { useState, useEffect } from 'react'
import { sampleBoard } from './data'
import './App.css'

function App() {
  // Load the saved board from the browser, or use the sample board
  const [board, setBoard] = useState(() => {
    const saved = localStorage.getItem('board')
    return saved ? JSON.parse(saved) : sampleBoard
  })

  // Save the board every time it changes
  useEffect(() => {
    localStorage.setItem('board', JSON.stringify(board))
  }, [board])

  function addCard(listId) {
    const title = window.prompt('Card title')
    if (!title) return
    setBoard({
      ...board,
      lists: board.lists.map((list) =>
        list.id === listId
          ? { ...list, cards: [...list.cards, { id: Date.now().toString(), title }] }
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

  function addList() {
    const title = window.prompt('List name')
    if (!title) return
    setBoard({
      ...board,
      lists: [...board.lists, { id: Date.now().toString(), title, cards: [] }],
    })
  }

  return (
    <div className="app">
      <header className="topbar">
        <span className="logo">TaskBoard</span>
        <span className="board-title">{board.title}</span>
      </header>

      <main className="board">
        {board.lists.map((list) => (
          <section className="list" key={list.id}>
            <h2 className="list-title">
              {list.title} <span className="count">{list.cards.length}</span>
            </h2>

            {list.cards.map((card) => (
              <div className="card" key={card.id}>
                {card.title}
                <button className="delete" onClick={() => deleteCard(list.id, card.id)}>×</button>
              </div>
            ))}

            <button className="add-card" onClick={() => addCard(list.id)}>+ Add a card</button>
          </section>
        ))}

        <button className="add-list" onClick={addList}>+ Add list</button>
      </main>
    </div>
  )
}

export default App