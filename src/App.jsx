import { useState, useEffect } from 'react'
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'
import { sampleBoard } from './data'
import './App.css'

function App() {
  const [board, setBoard] = useState(() => {
    const saved = localStorage.getItem('board')
    return saved ? JSON.parse(saved) : sampleBoard
  })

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

  // Runs when a card is dropped
  function onDragEnd(result) {
    const { source, destination } = result
    if (!destination) return // dropped outside a list

    const lists = board.lists.map((l) => ({ ...l, cards: [...l.cards] }))
    const fromList = lists.find((l) => l.id === source.droppableId)
    const toList = lists.find((l) => l.id === destination.droppableId)

    const [moved] = fromList.cards.splice(source.index, 1) // take card out
    toList.cards.splice(destination.index, 0, moved) // put it in new spot

    setBoard({ ...board, lists })
  }

  return (
    <div className="app">
      <header className="topbar">
        <span className="logo">TaskBoard</span>
        <span className="board-title">{board.title}</span>
      </header>

      <DragDropContext onDragEnd={onDragEnd}>
        <main className="board">
          {board.lists.map((list) => (
            <section className="list" key={list.id}>
              <h2 className="list-title">
                {list.title} <span className="count">{list.cards.length}</span>
              </h2>

              <Droppable droppableId={list.id}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={'cards' + (snapshot.isDraggingOver ? ' over' : '')}
                  >
                    {list.cards.map((card, index) => (
                      <Draggable key={card.id} draggableId={card.id} index={index}>
                        {(provided) => (
                          <div
                            className="card"
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                          >
                            {card.title}
                            <button className="delete" onClick={() => deleteCard(list.id, card.id)}>×</button>
                          </div>
                        )}
                      </Draggable>
                    ))}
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
    </div>
  )
}

export default App