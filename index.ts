import { App } from "@slack/bolt";

const app = new App({
    token: process.env.SLACK_TOKEN,
    appToken: process.env.SLACK_APP_TOKEN,
    socketMode: true,
});

const TARGET_USER = "U08261FLK2M";

app.message(async (event) => {
    if (event.payload.subtype) return;

    const message = event.payload;
    const text = message.text ?? "";

    if (message.user !== TARGET_USER) return;

    const board = [
        ["  ", "  ", "  "],
        ["  ", "  ", "  "],
        ["  ", "  ", "  "]
    ];

    const output = board
        .map(row => ` ${row[0]} | ${row[1]} | ${row[2]} `)
        .join("\n----+----+----\n");

    if (text.toLowerCase().includes("tic tac toe") && (text.includes("<@U0BGUQPV3QF>"))) {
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

    if (text.toLowerCase().includes("hi")) {
        await event.say("hi");
    }
});

app.action("first", async ({ ack, client, body }) => {
    await ack();

    if (!("message" in body) || !body.message || !body.channel) return;

    await client.chat.postMessage({
        channel: body.channel.id,
        text: "ok u go first",
        thread_ts: body.message.ts
    });
});

app.action("second", async ({ ack, client, body }) => {
    await ack();

    if (!("message" in body) || !body.message || !body.channel) return;

    await client.chat.postMessage({
        channel: body.channel.id,
        text: "ok ill go first",
        thread_ts: body.message.ts
    });
});

// text: `\`\`\`${output}\`\`\``, board
/*                 
    {
    type: "section",
    text: {
        type: "mrkdwn",
        text: `\`\`\`${output}\`\`\``
    }
}
thread_ts: message.thread_ts ?? message.ts
*/
await app.start();

console.log("successfully connected");