import random

class Game:
    pass


class TicTacToe:
    def __init__(self, initPlayer=0, initState=None):
        self.playerNum = 2

        if initState == None:
            self.boardRow = 3
            self.boardCol = 3
            initState = [
                [0 for _ in range(self.boardCol)] for _ in range(self.boardRow)
            ]
        self.boardRow = len(initState)
        self.boardCol = len(initState[0])

        self.curState = initState
        self.curPlayer = initPlayer
        self.histories = [list(self.curState)]

    def check_action(self, action: dict, state=None) -> bool:
        if state == None:
            state = self.curState

        if action["row"] < 0 or action["row"] > self.boardRow - 1:
            print("invalid row")
            return False
        if action["col"] < 0 or action["col"] > self.boardCol - 1:
            print("invalid column")
            return False
        if action["player_num"] < 0 or action["player_num"] > self.playerNum - 1:
            print("invalid player")
            return False

        if state[action["row"]][action["col"]] != 0:
            print("invalid move. Already filled cell")
            return False
        return True

    def result(self, action, state=None):
        """Return the state obtainer after applying the given action

        Args:
            action (_type_): _description_
            state (_type_, optional): _description_. Defaults to None.
        """
        if state == None:
            state = self.curState
        
        if not self.check_action(action, state):
            raise Exception("invalid action")

        new_state = self.copy_2d_arr(state)
        new_state[action["row"]][action["col"]] = self.player_num_to_sym(
            action["player_num"])
        return new_state

    def move(self, action: dict) -> bool:
        # Check input
        if not self.check_action(action):
            return False
        if self.terminal(self.curState):
            return False

        # Update Game
        self.curState[action["row"]][action["col"]] = self.player_num_to_sym(
            action["player_num"])
        self.curPlayer = (self.curPlayer + 1) % self.playerNum
        self.histories.append(self.copy_2d_arr(self.curState))
        # self.curState[action.row][action.col] = self.curPlayer

        return True

    def actions(self, state=None) -> list[tuple[int]]:
        """Return list of valid actions

        Returns:
            list[tuple[int]]: _description_
        """
        if state == None:
            state = self.curState

        avail_actions = []
        for i in range(self.boardRow):
            for j in range(self.boardCol):
                if state[i][j] == 0:
                    avail_actions.append((i, j))
        return avail_actions

    def terminal(self, state=None) -> bool:
        if state == None:
            state = self.curState
        win, _, _ = self.winner(state)
        if win == 0 or win == 1:  # if Draw or winner exist
            # print("winner", win, state)
            return True
        else:
            return False

    def winner(self, state=None) -> tuple[int, int, list[tuple[int, int], tuple[int, int]]]:
        """Return the winner player

        Returns
        int:
            - 0 : Draw
            - 1: winner detected
            - -1 : No winner is detected
        """

        if state == None:
            state = self.curState

        # Check Row
        res, player_num, win_strip = self.check_row(state=state)
        if res:
            return 1, player_num, win_strip

        # Check Column
        res, player_num, win_strip = self.check_col(state=state)
        if res:
            return 1, player_num, win_strip

        # Check Diagonal
        res, player_num, win_strip = self.check_diagonal(state=state)
        if res:
            return 1, player_num, win_strip
        
        # Check Draw
        if self.isDraw(state):
            return 0, None, None
        
        # No winner exist
        return -1, None, None

    def copy_2d_arr(self, arr):
        return [
            list(ar) for ar in arr
        ]


    def copy_state(self, src):
        """Copy game state from `src`

        Args:
            src (TicTacToe): another TicTacToe class to copy game state from
        """
        self.playerNum = src.playerNum
        self.curState = self.copy_2d_arr(src.curState)
        self.boardCol = src.boardCol
        self.boardRow = src.boardRow
        self.curPlayer = src.curPlayer
        self.histories = [
            self.copy_2d_arr(state) for state in src.histories
        ]

    def check_diagonal(self, state=None) -> tuple[bool, int, tuple[tuple[int, int], tuple[int, int]]]:
        """Check winner exist on board diagonals

        Returns:
            bool: winner exist
            int: winner player number
            tuple: winning diagonal ((startRow, startCol), (endRow, endCol))
        """
        if state == None:
            state = self.curState

        # Primary Diagonal
        sym = state[0][0]
        for i in range(self.boardRow):
            if state[i][i] == 0:
                break
            if state[i][i] != sym:
                break
            if i == self.boardRow - 1:   # winner detected
                return True, self.player_sym_to_num(sym), ((0, 0), (self.boardRow - 1, self.boardRow - 1))

        # Secondary Diagonal
        sym = state[0][self.boardCol - 1]
        for i in range(self.boardRow):
            if state[i][i] == 0:
                break
            if state[i][i] != sym:
                break
            if i == self.boardRow - 1:  # winner detected
                return True, self.player_sym_to_num(sym), ((0, self.boardCol - 1), (self.boardRow - 1, 0))

        return False, None, None

    def check_row(self, state=None) -> tuple[bool, int, tuple[(int, int), (int, int)]]:
        if state == None:
            state = self.curState

        for i in range(self.boardRow):
            mark = state[i][0]
            for j in range(self.boardCol):
                if state[i][j] == 0:  # cell is mark empty
                    break
                if state[i][j] != mark:
                    # if one of the cell is mark differently
                    break
                if j == self.boardCol - 1:
                    return True, self.player_sym_to_num(mark), [(i, 0), (i, self.boardCol - 1)]
        # No winner case
        return False, None, None

    def check_col(self, state=None) -> tuple[bool, tuple[(int, int), (int, int)]]:
        if state == None:
            state = self.curState

        for i in range(self.boardCol):
            mark = state[0][i]
            for j in range(self.boardRow):
                if state[j][i] == 0:
                    # cell is mark empty
                    break
                if state[j][i] != mark:
                    # if one of the cell is mark differently
                    break
                if j == self.boardRow - 1:
                    return True, self.player_sym_to_num(mark), [(0, i), (self.boardRow - 1, i)]
        # No winner case
        return False, None, None

    def isDraw(self, state=None) -> bool:
        """Check if there is draw condition on state
        * it only check wether all the cells are filled or not 
        """
        if state == None:
            state = self.curState

        for i in range(self.boardRow):
            for j in range(self.boardCol):
                if state[i][j] == 0:
                    return False
        return True

    def utility_fn(self, state=None) -> int:
        if state == None:
            state = self.curState

        if not self.terminal(state):
            # print("return from here 1")
            return None

        win_res, win_player, _ = self.winner(state)
        if win_res == 0:
            return 0
        elif win_res == 1:
            return 1 if win_player == 1 else -1
        else:
            # print("return from here 2, win_res: ", win_res)
            return None

    def player_sym_to_num(self, sym: int) -> int:
        if sym == -1:
            return 0
        elif sym == 1:
            return 1
        else:
            raise Exception("invalid player symbol")

    def player_num_to_sym(self, player_num: int) -> int:
        if player_num == 0:
            return -1
        elif player_num == 1:
            return 1
        else:
            raise Exception("invalid player number")

    def player_symbol(self, player_num):
        return 'O' if player_num == 0 else 'X'

    def print_board(self, state=None):
        if state == None:
            state = self.curState

        for row in state:
            for elm in row:
                if elm == 0:    # Empty cell
                    print("_", end=" ")
                else:
                    player_num = self.player_sym_to_num(elm)
                    print(f"{self.player_symbol(player_num)}", end=" ")
            print()
        

# import abc
# abc.ABCMeta


class ComputerMove:
    def __init__(self, game: TicTacToe):
        self.game = game
        self.MIN_PLAYER_NUM = 0
        self.MAX_PLAYER_NUM = 1
        

    def set_min_max_player(self, min_player_num, max_player_num):
        self.MAX_PLAYER_NUM = max_player_num
        self.MIN_PLAYER_NUM = min_player_num

    def min_max_move(self, state: list, player_num: int) -> dict:

        cur_state = self.game.copy_2d_arr(state)
        b_v, b_action = self.min_max(cur_state, player_num)
        return b_action
        # return {
        #     "row": b_action[0], "col": b_action[1], "player_num": player_num
        # }

    def compare(self, num0, num1, comaparer) -> int:
        """Function to compare value, with None value

        Args:
            num0 (int): _description_
            num1 (int): _description_
            comaparer (lambda (int, int) -> bool): _description_

        Returns:
            bool: return the result of comparer apply on num0 and num1
        """
        # print("compare: ", num0, num1)
        if num0 == None:
            return num1
        # elif num0 == num1:
        #     return num0 if random.randint(0, 1) else num1
        else:
            return num1 if comaparer(num0, num1) else num0

    def min_max(self, state: list,  player: int) -> tuple[int, dict]:
        state = self.game.copy_2d_arr(state)
        # self.game.print_board(state)
        # print(state)
        if self.game.terminal(state=state):
            # print("Util: ", self.game.utility_fn(state=state))
            # print("util: ", self.game.utility_fn(state=state), state)
            return self.game.utility_fn(state=state), None

        v, v_action = None, None
        nv = None
        np = (player + 1) % self.game.playerNum

        for a_row, a_col in self.game.actions(state=state):
            action = {"player_num": player, "row": a_row, "col": a_col}
            ns = self.game.result(action, state=state)
        
            if player == self.MAX_PLAYER_NUM:
                nv = self.compare(v, self.min_max(state=ns, player=np)[0], lambda x, y: x < y)
            else:
                nv = self.compare(v, self.min_max(state=ns, player=np)[0], lambda x, y: x > y)
            if v != nv:
                v = nv
                v_action = action
        return v, v_action

    """
	def minMax(s, p):
		if s is terminal:
			return utilFn(s)
		v = None, v_action = None
		np = nextPlayer(p)
		nv = None
		for action in actions(s, p):
			ns = result(s, action)
			if p == maxPlayer:
				nv = max(v, minMax(ns, np))
			else:
				nv = min(v, minMax(ns, np))
			if v != nv:
				v = nv
				v_action = action
		return v, v_action

	"""

    def alpha_beta(self, state: list, player_num: int) -> dict:
        # TODO: implement aplha beta prunning algorithm
        # Improve State Space Search
        # Used state space search caching
        pass


def main():
    # Set Up Game
    # Game Logic
    """    set up game
    players = [p1, p2]
    while game_not_over():
        for i in players:
            if i == user:
                take user input
                check user input, update board
            else:
                make computer_move, update board
                check winner
    """

    tic = TicTacToe()
    ai = ComputerMove(tic)
    players = [0, 1]
    # random.shuffle(players)
    user = 0
    computer = 1
    while not tic.terminal():
        tic.print_board()
        for i in players:
            if i == user:
                # handle input
                r, c = int(input("row: ")), int(input("col: "))
                valid_move = tic.move({"row": r, "col": c, "player_num": i})
                while not valid_move:
                    print(f"invalid move\nPlayer{i} please enter again")
                    r, c = int(input("row: ")), int(input("col: "))
                    # handle input
                    valid_move = tic.move({"row": r, "col": c, "player_num": i})
                    
            else:  # ComputerMove
                ai_action = ai.min_max_move(tic.curState, i)
                print(
                    f"AI move: row: {ai_action['row']}, col: {ai_action['col']}")
                tic.move(ai_action)

            # Check Winner, Draw
            win_res, win_player, win_stripe = tic.winner()
            if win_res == 0:
                print("Game Over!\nResult: DRAW")
                break
            elif win_res == 1:
                print(
                    f"Game Over!\nResult: WINNER PLAYER{win_player}, win_stripe: {win_stripe}")
                break

def test():
    tic = TicTacToe()
    players = [0, 1]

    b0 = [
        [0, 0, 0], [0, 0, 0], [0, 0, 0]
    ]
    b1 = [
        [1, 1, 1], [1, 1, 1], [1, 0, 0]
    ]
    b2 = [
        [-1, -1, -1], [-1, -1, -1], [-1, 0, 1]
    ]
    # res = tic.utility_fn(b1)
    # print(res)
    # print(tic.terminal(b1))
    # print(tic.winner(b1))
    ai = ComputerMove(tic)
    ai.min_max_move(tic.copy_2d_arr(b0), 0)

def test1():
    board1 = [
        [0, 1, -1],
        [-1, 1, 0], 
        [1, 0, -1]
    ]

    board = [
        [0, 0, 1],
        [0, 0, 1],
        [0, 0, 1],
    ]
    tic = TicTacToe(initState=[list(x) for x in board1])
    ai = ComputerMove(tic)

    # print(tic.check_col(state=board))
    r = ai.min_max_move(tic.copy_2d_arr(tic.curState), 0)
    print(r)



if __name__ == '__main__':
    main()
    # test1()


# TODO
# Find first, follow (Compiler) of given Grammar
# Ring Signature, Zero Knowledge Proof
# Spiking Neural Network
# Lagrange Equation
# Boltzman Machine
# Hopfield Network

"""
in p2p environment, how to establish trust between 2 or more peers
for eg: in game setting, how to verify that the move made by player1 is valid by player2 and vice versa
and how to prevent both of them from cheating

React to develop browser extension
"""
