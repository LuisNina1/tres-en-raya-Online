import express from 'express'
import { Server } from 'socket.io'
import { createServer } from 'node:http'

const app = express()

const server = createServer(app)
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:5173'
  }
})

const WINNER_COMBOS = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6]
]

const checkWinner = (boardToCheck) => {
  for (const combo of WINNER_COMBOS) {
    const [a, b, c] = combo
    if (
      boardToCheck[a] &&
      boardToCheck[a] === boardToCheck[b] &&
      boardToCheck[a] === boardToCheck[c]
    ) {
      return boardToCheck[a]
    }
  }

  return null
}

const checkEndGame = (newBoard) => {
  return newBoard.every((square) => square !== null)
}

const TURNS = {
  X: 'x',
  O: 'o'
}

const board = Array(9).fill(null)
let turn = TURNS.X
const winner = null

io.on('connection', socket => {
  console.log('Client connected')
  socket.on('makeMove', (index) => {
    // Logica hacer movimiento en tablero
    console.log('Se realizo moviento en indice: ', index)

    board[index] = turn
    // cambio de turno
    turn = turn === TURNS.X ? TURNS.O : TURNS.X
    io.emit('moveMade', { board, turn, winner })
    // setBoard(newBoard)
    // setTurn(newTurn)

    const newWinner = checkWinner(board)
    if (newWinner) {
      // enviar gaanador
      io.emit('checkWinner', { board, turn, winner })
    } else if (checkEndGame(board)) {
      // enviar empate
      io.emit('checkWinner', { board, turn, winner })
    }
    // socket.broadcast.emit('moveMade', winner)
  })
})

const PORT = process.env.PORT ?? 1234

server.listen(PORT, () => {
  console.log(`server listening on port http://localhost:${PORT}`)
})
