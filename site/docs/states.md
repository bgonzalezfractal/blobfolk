# Show what it is doing

Set `activity` to what the agent is doing. The change is blended for you.

{{activities}}

| `activity` | When to use it |
|---|---|
| `idle` | Nothing to do |
| `listening` | The person is talking or typing |
| `thinking` | Waiting for the model, or reasoning |
| `speaking` | Text or voice is arriving |
| `working` | Running a tool |
| `waiting` | **It needs the person**: an approval or an answer |
| `done` | Finished |
| `failed` | Something went wrong |

## From your agent's status

`toActivity` understands the status words of most agent libraries and protocols. A word it does not know gives `idle`.

```js
import { toActivity } from 'blobfolk/agents'

toActivity('input_required')   // 'waiting'
toActivity('in_progress')      // 'thinking'
toActivity('completed')        // 'done'
```

For chat hooks with a status and message parts, like `useChat` in the AI SDK, `chatActivity` also looks at the tools. A tool waiting for approval wins over everything else.

```tsx
import { chatActivity } from 'blobfolk/agents'

const chat = useChat()

<Character is="gota" activity={chatActivity(chat)} size={64} label />
```

## Feelings

`feeling` is added on top of the activity, so an agent can be working and worried.

{{feelings}}

## Gestures

A gesture plays once: `nod`, `wave` or `celebrate`. Try them:

{{gestures}}

## Let the model express itself

`expressTool` is a tool definition in plain JSON Schema. Give it to the model, and pass its answer to the character. `parse` drops anything that is not valid.

```js
import { expressTool } from 'blobfolk/agents'

const { feeling, gesture } = expressTool.parse(toolCall.input)
if (feeling) agent.update({ feeling })
if (gesture) agent.gesture(gesture)
```

## Voice

While `speaking`, the mouth improvises. To follow real sound, pass `voice`: a loudness from 0 to 1, or a function that returns it.

```js
agent.update({ activity: 'speaking', voice: () => currentLoudness })
```
