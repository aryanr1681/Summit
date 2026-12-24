# Summit

A personal work board: plan your day, time-block it, get reminders, focus, and track what you actually finish. Think Jira, but for one person and fast.

**Live:** https://aryanr1681.github.io/Summit/

For everyday use, install it as an app: in Chrome or Edge use the install icon in the address bar; on iPhone use Share → Add to Home Screen. It then opens in its own window, works offline, and can send reminders.

## Views

- **My Day** (`1`): today's plan. Overdue and in-progress work, today's tasks, suggestions for what to pull in next, and an hour-by-hour **schedule**. Drag a task onto the schedule to time-block it, or click an empty slot to add one there.
- **Board** (`2`): a Jira-style board. Slim cards show the title, a project tag, the task key, the due date and a Jira-style priority arrow. Drag cards between columns and reorder them. Filter by project, priority or text.
  - **Inline create:** hover a column and click **+ Create** (or use the column's ⋯ menu). Type and press Enter; the box stays open for the next one. Quick-add shortcuts work here too. Esc closes it.
  - **Columns are yours:** click a column name to rename it, use its ⋯ menu to move or hide it, or open **Configure columns** to add statuses such as Planning or In Review, drag columns into order, and drop them on *Hidden statuses*. Each status counts as *to do*, *in progress* or *done*, and My Day, reminders and reports follow that.
  - **Flags:** right-click a card (or use the task's Flag button) to flag it; flagged cards turn yellow.
- **Week** (`3`): seven day columns. Drag tasks between days, or from *Not scheduled* onto a day to plan it.
- **All tasks** (`4`): a sortable list of everything (Open / Done / All).
- **Reports** (`5`): done in the last 7 days vs. the week before, streak, focus time, on-time rate, 14-day chart, 12-week activity map, and breakdowns by status and project.

## Stay on it: rituals, nudges, habits

- **Plan my day** (`P`): on your first visit each day Summit opens a short planner. It shows what carried over, what's already on today and your list to pick from. Tick what you'll actually finish, add anything new, and press *Start my day*.
- **Daily review** (`R`): in the evening, go through what's still open (Done / Tomorrow / Later), see what you finished, and close the day. If you haven't finished anything yet, it warns you that your streak ends tonight.
- **Nudges**: task reminders before start time; a “Did you finish it?” check-in when a time block ends (Done / Tomorrow); a prompt at your planning time and at your review time. You also get toasts for milestones: halfway through the day, streaks of 3, 7, 14, 30… days, and a celebration when everything planned is done.
- **Habits**: make any task repeat (every day, weekday, week or month). Finishing it creates the next one, and Reports shows each habit's streak and last 14 days. Quick add understands `daily`, `weekdays`, `weekly`, `monthly`.
- The tab title and the installed app's icon badge show how many tasks are left today.

## Calendar

Open **Calendar & nudges** (sidebar, or the button on My Day):

- **Daily rituals in your calendar**: add *Plan my day* and *Daily review* as daily repeating events, either straight into Google Calendar or as an `.ics` file for Apple Calendar / Outlook. Your calendar then nudges you even when Summit is closed.
- **Tasks in your calendar**: download every scheduled task from today on as an `.ics` file, with reminders and repeats. Import it into a separate “Summit” calendar so you can clear it and import again when plans change.
- **One task**: open it and choose *Add to calendar* (Google Calendar, or `.ics` for Apple / Outlook).

Google Calendar uses your own default notification settings for imported events; Apple Calendar keeps the reminders in the file. Calendar exports are snapshots: there is no live sync, because Summit keeps your data in your browser and has no server.

## Look

Pick a background in **Settings → Background** (dark theme): **Deep space**, an animated **Black hole**, or **Just stars**. The black hole is drawn live on your graphics card: light bends around it, the glowing accretion disk turns slowly (inner parts faster), its far side is lensed over the top, a thin photon ring hugs the shadow, and the side turning towards you is brighter. The light paths are traced once at your screen's full resolution (a few seconds, in the background), then each frame only spins a detailed texture of the gas, so it stays sharp and light to run. Older browsers without WebGL2 get a lower-resolution version. In Deep space, Summit sits in deep space: a navy sky with soft nebulae, a faint Milky Way, distant spiral galaxies, thousands of stars and the glowing edge of an Earth-like planet in the corner, drifting very slowly while a layer of stars twinkles gently. It all sits behind frosted-glass panels, and a large quote fades in and out in the background every 40 seconds. My Day opens with a quote of the day (press shuffle for another). Quotes live in `js/quotes.js`. Turn the motion off in Settings → *Background motion & quotes* (it also stays still if your system asks for reduced motion).

- **Now dock:** a floating bar at the bottom of every screen shows the one thing to do right now (the task scheduled now, what's up next, or your top priority) with **Focus** and **Done** buttons. Minimize it to a small orb. Press `F` to start focusing on it.
- **Pace meter:** the pill in the top bar shows how much of your workday (planning time → review time) is left and whether you're ahead, on pace or behind. The thin bar under it compares time gone with work done.
- **Deep work:** in the focus timer, press ⤢ to go full screen with just the task, a big countdown, its subtasks and a quote. Esc leaves.
- Cards light up softly under your cursor, and finishing a task floats a small “+1”.

## Tasks

Each task has a key (like `WRK-12`), status, priority, project, date, start time and duration, reminder, labels, description, subtasks, and an activity log you can add notes to. Click any task to open its details. Right-click a task for quick actions.

**Quick add** understands shortcuts:

| Type | Meaning |
| --- | --- |
| `today`, `tomorrow`, `fri`, `next week`, `2027-01-15` | date |
| `3pm`, `9:30am`, `15:00` | start time |
| `30m`, `1.5h` | duration |
| `!urgent` `!high` `!med` `!low` (or `!1`–`!4`) | priority |
| `#work` | project (by name or key) |
| `+client` | label |
| `backlog` | put it in the backlog |
| `daily`, `weekdays`, `weekly`, `monthly` | repeat (habit) |

Example: `Send report tomorrow 3pm 45m !high #work +client`

## Reminders and focus

- Tasks with a start time remind you before they start (default 10 minutes; change it per task or in Settings). Turn on **desktop notifications** in Settings to get them while Summit is in the background. Reminders only fire while Summit is open in a tab or installed as an app.
- **Focus** starts a 15/25/45/60-minute timer on a task. It moves the task to In Progress, shows the countdown in the tab title, and logs the time to the task and to Reports.

## Keyboard

`C` create · `N` quick add · `P` plan my day · `R` daily review · `⌘K` / `/` search and commands · `1`–`5` switch views · in a task: `D` done, `F` focus · `Esc` close

## Run it locally

```sh
cd ~/summit
python3 -m http.server 8849
# open http://localhost:8849
```

To try it with sample data without touching your own, open `http://localhost:8849/?demo` (add `&theme=light` for the light theme).

## Focus music

Focus music plays from **your own YouTube Music account** (Premium: no ads, your private playlists, your likes). YouTube Music doesn't allow other sites to embed or control it, so Summit opens your pick in YouTube Music itself, in a small window beside Summit, and you pause or skip with your keyboard's ⏯ ⏭ keys or in YouTube Music.

Open **Focus music** (sidebar, the ♫ button on the dock, the focus timer or Deep work):

- **Your music:** *Your Liked music* is built in. Add any playlist (private ones too), album, song or mix: in YouTube Music use ⋮ or Share → Copy link, paste it, and press Add. Your links sync across devices.
- **Plays inside Summit:** *Cornfield Chase* (Hans Zimmer, Interstellar) streams on repeat right in Summit through YouTube's official embedded player, from the soundtrack label's own upload. It plays and pauses with focus; if you're signed in to YouTube in the same browser, Premium keeps it ad-free. YouTube's rules keep that player visible while it plays.
- **Focus picks:** a few long Lofi Girl mixes and a compilations playlist (opened in YouTube Music), plus quick searches (Deep focus, Lofi beats, Peaceful piano…) to find more.
- **Built-in focus sounds:** *Event Horizon*, an original generative piece (slow cinematic organ chords, a low drone and sparse bells in a large hall reverb, never the same twice), plus brown, pink and white noise. They play inside Summit, no internet needed.

With **Play with focus** on, starting a focus session opens your pick in YouTube Music (once per visit, so windows don't pile up); built-in sounds also pause and resume with the session. Stay signed in to music.youtube.com in the browser you use Summit in, and allow pop-ups for Summit if the browser asks. If you installed YouTube Music as an app, the browser may open it there instead.

## GitHub progress

Open **GitHub progress** and enter every username you commit from (for example a personal and a school account). Summit then shows:

- On **My Day**: commits today per repo with the latest message, today's pull requests and issues, your coding streak, and a chip in the progress card.
- In **Reports**: today, the last 7 days against the week before, current and longest streak, and a year-long contribution calendar.

Summit counts commits in your own repos directly, so work shows up even when GitHub's profile graph doesn't count it (for example, commits made with an email linked to a different account). With Sync turned on, it reuses that token to add GitHub's full contribution calendar, pull requests and issues; without it, you can add a token in GitHub settings or use public data only. It refreshes every 15 minutes and when you come back to Summit.

## Sync across devices

Summit can keep the same tasks on every browser and device through a secret gist on your GitHub account. No server is involved.

1. Click **Sync devices** (sidebar, or the cloud icon on a phone).
2. Click **Create token on GitHub**. Keep only `gist` ticked, choose *No expiration*, generate, and copy the token.
3. Paste it and press **Connect**. The first device creates the gist; every other device finds it and merges its tasks in.

Changes save within a second. Other devices pick them up when you open Summit or come back to it, when you're back online, and every minute while it's open. Tasks merge one by one (the newest edit wins), deletions carry across, and board columns, projects and settings follow the newest change. Notifications and the dock stay per device. The token is stored only in that browser and never in the synced data. Revoke it any time on GitHub under Settings → Developer settings → Tokens.

## Your data

Everything is saved in your browser's `localStorage` (key `summit:v2`). Nothing is sent to a server. Each browser keeps its own copy, so use **Settings → Export / Import** to back up or move your tasks.

Safety nets:
- At the start of each day, before your first change, Summit keeps a snapshot of how things stood. **Settings → Restore** brings it back.
- If the saved data ever can't be read, Summit sets it aside (it is never overwritten) and restores the latest snapshot.
- Summit asks the browser to keep its storage persistent, warns you if a save fails, and reminds you once a week to export a backup.
- `?demo` shows sample data with a banner, and never touches your own data.

Tasks from the old version of Summit are brought over automatically the first time you open this one.

## Layout

```
index.html            page shell, sidebar, overlays
css/style.css         design system, dark + light themes
js/quotes.js          the quote library
js/app.js             everything else: data, views, drag and drop, reminders, rituals, calendar export, focus timer
sw.js                 offline cache + notification clicks
images/icons/         app icons
```
