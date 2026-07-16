import { App } from "@slack/bolt";

const app = new App({
    token: process.env.SLACK_TOKEN,
    appToken: process.env.SLACK_APP_TOKEN,
    socketMode: true,
});

//const TARGET_USER = "U08261FLK2M";

const games = new Map();

function generateBoard(board: string[][]) {
    return board
        .map(row => ` ${row[0]} | ${row[1]} | ${row[2]} `)
        .join("\n----+----+----\n");
}

function generateButtons() {
    const buttons = [];
    let number = 1;
    for (let row = 0; row < 3; row++) {
        const elements = [];
        for (let col = 0; col < 3; col++) {
            elements.push({
                type: "button",
                text: {
                    type: "plain_text",
                    text: String(number)
                },
                action_id: `tic_move_${row}_${col}`,
                value: `${row},${col}`
            });
            number++;
        }
        buttons.push({
            type: "actions",
            elements
        });
    }
    return buttons;
}

type Game = {
    board: string[][];
    turn: string;
    playerSymbol: string;
    botSymbol: string;
    over: boolean;
    winner: string;
};

function botMove(game: Game) {
    const emptySpaces = [];
    for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
            if (game.board[row]?.[col] === "  ") {
                emptySpaces.push({ row, col });
            }
        }
    }
    if (emptySpaces.length === 0) {
        return;
    }
    const randomMove = emptySpaces[Math.floor(Math.random() * emptySpaces.length)];
    if (!randomMove) return;
    game.board[randomMove.row]![randomMove.col] = game.botSymbol;
}

function checkWin(board: string[][], symbol: string) {
    const wins: [number, number][][] = [
    [[0,0],[0,1],[0,2]],
    [[1,0],[1,1],[1,2]],
    [[2,0],[2,1],[2,2]],

    [[0,0],[1,0],[2,0]],
    [[0,1],[1,1],[2,1]],
    [[0,2],[1,2],[2,2]],

    [[0,0],[1,1],[2,2]],
    [[0,2],[1,1],[2,0]]
    ];
    return wins.some(line =>
        line.every(([r,c]) => board[r]?.[c] === symbol)
    );
}

function checkDraw(board: string[][]) {
    return board.every(row =>
        row.every(cell => cell !== "  ")
    );
}

app.message(async (event) => {
    if (event.payload.subtype) return;
    const message = event.payload;
    const text = message.text ?? "";
    const game = games.get(message.thread_ts);
    if (text.toLowerCase().includes("tic tac toe") && ((text.includes("elslieslacker")) || (text.includes("<@U0BGUQPV3QF>") || text.includes("elslie")))) {
        const newBoard = [
            ["  ", "  ", "  "],
            ["  ", "  ", "  "],
            ["  ", "  ", "  "]
        ];
        const gameID = message.thread_ts ?? message.ts;
        games.set(gameID, {
            board: newBoard,
            turn: "player",
            playerSymbol: ":3",
            botSymbol: "XP",
            over: false,
            winner: ""
        });
        await event.say({
            text: "would u like to go first or second",
            blocks: [
                {
                    type: "section",
                    text: {
                        type: "mrkdwn",
                        text: "would u like to go first or second"
                    }
                },
                {
                    type: "actions",
                    elements: [
                        {
                            type: "button",
                            text: {
                                type: "plain_text",
                                text: "first"
                            },
                            action_id: "first"
                        },
                        {
                            type: "button",
                            text: {
                                type: "plain_text",
                                text: "second"
                            },
                            action_id: "second"
                        }
                    ]
                }
            ],
            thread_ts: message.thread_ts ?? message.ts
        });
    }
    if (text.toLowerCase().includes("hi") && ((text.includes("elslieslacker")) || (text.includes("<@U0BGUQPV3QF>") || text.includes("elslie")))) {
        await event.say({
        text: "hi:colon3:",
        thread_ts: message.ts,
        });
    }
    if (text.toLowerCase().includes("are you ai") && ((text.includes("elslieslacker")) || (text.includes("<@U0BGUQPV3QF>") || text.includes("elslie")))) {
        await event.say({
        text: "im not ai:colon3:",
        thread_ts: message.ts,
        });
    }
    if (text.toLowerCase().includes("who made you") && ((text.includes("elslieslacker")) || (text.includes("<@U0BGUQPV3QF>") || text.includes("elslie")))) {
        await event.say({
        text: "<@U08261FLK2M>:colon3:",
        thread_ts: message.ts,
        });
    }
    if (text.toLowerCase().includes("meow") && ((text.includes("elslieslacker")) || (text.includes("<@U0BGUQPV3QF>") || text.includes("elslie")))) {
        await event.say({
        text: "mrrrp:colon3:",
        thread_ts: message.ts,
        });
    }
});

app.action("first", async ({ ack, client, body }) => {
    await ack();
    if (!("message" in body) || !body.message || !body.channel) return;
    const game = games.get(body.message.thread_ts ?? body.message.ts);
    await client.chat.update({
        text: "would u like to go first or second\naight ur going first then",
        channel: body.channel.id,
        ts: body.message.ts,
        blocks: [
            {
                type: "section",
                text: {
                    type: "mrkdwn",
                    text: "would u like to go first or second"
                }
            },
            {
                type: "section",
                text: {
                    type: "mrkdwn",
                    text: "aight ur going first then"
                }
            },
        ],
    })
    const boardMessage = await client.chat.postMessage({
        text: "oki ur turn",
        channel: body.channel.id,
        thread_ts: body.message.ts,
        blocks: [
            {
            type: "section",
                text: {
                    type: "mrkdwn",
                    text: "oki ur turn"
                }
            },
            {
                type: "section",
                text: {
                    type: "mrkdwn",
                    text: `\`\`\`${(generateBoard(game.board))}\`\`\``
                }
            },
            ...generateButtons()
        ],
    });
    games.set(boardMessage.ts, {
        board: game.board,
        turn: "player",
        playerSymbol: ":3",
        botSymbol: "XP"
    });
});

app.action("second", async ({ ack, client, body }) => {
    await ack();

    if (!("message" in body) || !body.message || !body.channel) return;

    const game = games.get(body.message.thread_ts ?? body.message.ts);

    botMove(game);

    await client.chat.update({
        text: "would u like to go first or second\naight ill go first then",
        channel: body.channel.id,
        ts: body.message.ts,
        blocks: [
            {
                type: "section",
                text: {
                    type: "mrkdwn",
                    text: "would u like to go first or second"
                }
            },
            {
                type: "section",
                text: {
                    type: "mrkdwn",
                    text: "aight ill go first then"
                }
            },
        ],
    });

    const boardMessage = await client.chat.postMessage({
        text: "oki ur turn",
        channel: body.channel.id,
        thread_ts: body.message.ts,
        blocks: [
            {
                type: "section",
                text: {
                    type: "mrkdwn",
                    text: "oki ur turn"
                }
            },
            {
                type: "section",
                text: {
                    type: "mrkdwn",
                    text: `\`\`\`${generateBoard(game.board)}\`\`\``
                }
            },
            ...generateButtons()
        ],
    });

    games.set(boardMessage.ts, {
        board: game.board,
        turn: "player",
        playerSymbol: ":3",
        botSymbol: "XP",
        over: false,
        winner: ""
    });
});

app.action(/^tic_move_/, async ({ ack, action, body, client }) => {
    await ack();
    if (!("value" in action) || !action.value) return;
    const [row, col] = action.value.split(",").map(Number);
    if (row === undefined || col === undefined) return;
    if (!("message" in body) || !body.message) return;
    const game = games.get(body.message.ts);
    if (game.turn !== "player") {
        return;
    }
    if (game.over) {
        return;
    }
    if (game.board[row][col] !== "  ") {
        return;
    }
    game.board[row][col] = game.playerSymbol;
    if (checkWin(game.board, game.playerSymbol)) {
        game.over = true;
        game.winner = "player";
        await client.chat.update({
            channel: body.channel!.id,
            ts: body.message.ts,
            blocks: [
                {
                    type: "section",
                    text: {
                        type: "mrkdwn",
                        text: `\`\`\`${generateBoard(game.board)}\`\`\`\nggs u win :3`
                    }
                }
            ]
        });
        return;
    }
    game.turn = "bot";
    botMove(game);
    if (checkWin(game.board, game.botSymbol)) {
        game.over = true;
        game.winner = "bot";
    }
    if (checkDraw(game.board)) {
        game.over = true;
        game.winner = "draw";
    }
    game.turn = "player";
    let result = "";
    if (game.winner === "bot") {
        result = "\nhaha i win XP";
    } else if (game.winner === "draw") {
        result = "\nits a draw lets have a rematch :3";
    }
    await client.chat.update({
        channel: body.channel!.id,
        ts: body.message.ts,
        blocks: [
            {
                type: "section",
                text: {
                    type: "mrkdwn",
                    text: `\`\`\`${generateBoard(game.board)}\`\`\`${result}`
                }
            },
            ...(game.over ? [] : generateButtons())
        ]
    });
});

await app.start();
console.log("successfully connected");