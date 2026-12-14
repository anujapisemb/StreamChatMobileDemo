# How to write a screen prompt

For anyone who describes a screen and has Claude build it. You don't need to mention architecture, file names or
colours: Claude reads those rules from `CLAUDE.md` by itself.

## Before you start

1. Open this repository in Claude Code.
2. Skim "Which component do I need?" in [COMPONENTS.md](COMPONENTS.md). Using its names ("a `Card` for each order")
   gets you closer to what you want the first time.

## The prompt

Copy this and fill in what you know. **Leave a line as "not sure" instead of guessing**: Claude will ask about it.

```text
/create-screen

Screen: <name>
Purpose: <who uses it, and the one thing they do here>
How people get here: <from which screen or tab>
Where they go next: <after the main action, and on back>

On the screen, top to bottom:
1. <section: what it shows>
2. <section>

Buttons and links: <what each one does; which ones ask "are you sure?">
Data: <where it comes from, "no API yet, use mock data", or "not sure">
When it is loading / empty / failing: <what to show, or "the usual">
Text: <exact wording in English, and German if you have it>
On a tablet: <same layout, or what changes>
```

## Example

```text
/create-screen

Screen: Notifications
Purpose: a signed-in user reads recent notifications and clears them.
How people get here: a bell icon at the top of Home.
Where they go next: back to Home. Tapping a notification does nothing for now.

On the screen, top to bottom:
1. Title "Notifications"
2. A list. Each row: icon, title, one line of text, how long ago
3. "Clear all" at the bottom, only when the list is not empty

Buttons and links: "Clear all" asks for confirmation first.
Data: no API yet, use mock data. Each notification has a title, a message, a time and read/unread. Examples:
- "Appointment confirmed", "Tuesday at 10:00", 5 minutes ago, unread
- "Profile updated", "Your changes are saved", yesterday, read
When it is loading / empty / failing: the usual. Empty says "You're all caught up".
Text: as above. German: not sure.
On a tablet: same layout.
```

## Mock data

No API yet? Say "use mock data" and describe the fields, with two or three example rows. Claude keeps all of it in one
folder, `src/mocks/`, so developers can replace it with the real API later without changing your screen.

- **Make everything up.** Never paste real names, emails, patients or customers.
- **To see another state,** ask: "show me the empty state" or "show me the error state". Ask Claude to put it back after.

The Login, Register, Forgot password, Home and Settings screens are demos. Describe the one you need and Claude rebuilds
it in place.

## What happens next

1. **Claude asks questions** about anything missing, each with a recommended answer. Reply "yes to all" or correct it.
2. **Claude shows a table** of which existing component it will use for each part, and what would be new. Check this
   closely: it is the cheapest moment to change your mind.
3. **Claude builds and tests the screen**, then tells you what it did and what it could not check.

To change the result, say what is wrong and where: "More space between the title and the list" works better than "make
it nicer".

## After your first screen

Fill in [designer-feedback.md](designer-feedback.md). It is how the skills get better.
