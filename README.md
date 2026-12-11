# Sales Demo Coach

A Tampermonkey userscript for Storable Edge (`https://www.storedgefms.com/*`).
A sales rep picks what the prospect needs and how long the meeting is. The coach builds an ordered demo plan, then guides the rep through it with highlights on the real Edge screens, talk tracks and discovery questions.

The coach is a **side panel on the right**. When it is open, Edge shrinks to fit the space beside it, so nothing in Edge is covered.

## How the side panel works

Browsers do not let a userscript resize the page, so the coach does this instead: it puts Edge inside a frame that fills the left side of the tab and puts the panel on the right. Edge sees a genuinely smaller screen. Its left menu, top bar, Task List and pop-up dialogs all stay inside the frame.

## Facility level and Corporate level

The coach works on both Edge sites: the facility site (`www.storedgefms.com`) and the Corporate site (`enterprise.storedge.com`, where Settings, Users and Roles and the Activity Log live). The script runs on both.

- When a rep clicks **Corporate** (or a facility name in the Corporate list), the coach moves with them. The panel appears on the other site, the plan and progress carry over, and the next step is already showing.
- Steps that only apply to one site are skipped automatically. For example "Click Corporate" is ticked off for you when you are already at Corporate.
- Corporate blocks are marked "Corporate level" and are kept together in the plan, so the rep crosses over once. They follow the "Many facilities, one view" block when it is in the plan, and otherwise close the demo.
- If a block needs the other site, the coach says so: "This step is at the Corporate level. Click Corporate at the top first."
- Corporate blocks included: Users, roles and API; Facility groups and features; Delinquency schedules; Tiered pricing and promotions; Billing setup (fees, tax, retail items, refunds); Lead setup; Letters, emails and text templates; Online move-ins and tenant portal; Activity log.

### What the script does when the coach is off

Nothing to Edge or Corporate pages. The only thing it adds is the small **Solutions Playbook** tab at the top center. It does not read the page, run timers or change layout until a rep switches the coach on for that browser tab. If you ever suspect the script, use Exit, or turn it off in Tampermonkey.

### Safety net

If the side-by-side view ever fails to draw (for example a white screen), the coach notices after about 8 seconds, turns itself off for that tab, reloads plain Edge and shows a note. Pages that cannot be shown beside the coach are handled the same way.

The coach is **off by default**. A rep's Edge is plain until they click the **Solutions Playbook** tab at the top center and the tab reloads with the panel. That choice lasts for that browser tab only.

## Block library and your own blocks

A **block** is one demo moment or practice topic: a title, minutes, talk track, a question for the prospect, and optional on-screen steps. A demo is a list of blocks.

- **Library tab:** browse every block, search them, filter by Facility, Corporate or Mine, or by the prospect need they answer. **Add to plan** or **Remove from plan** from any card. **Details** shows the steps and talk track.
- **Plan tab:** blocks you add land at the end of the plan. Reorder, remove or add more there. **Save** keeps a named demo you can **Load** later, for example "Regional operator intro".
- **New block** (Library tab): a rep writes their own block, either a topic to talk through or a walk-through with on-screen steps.
  - Pick the **needs** it answers, so it is suggested in plans for those prospects. A block with no needs is only added by hand.
  - For each step, choose what to highlight. The easy way is **Pick on screen**: open the Edge page first, click Pick on screen, then click the item in Edge. The coach captures a stable target for it. **Find it** flashes the target to check it.
  - A block with no steps shows as a topic in the Run tab.
- **Make my copy** on any shared block gives a rep an editable version without changing the shared one.
- **Edit this block** appears in the Run tab for a rep's own blocks.
- **Share:** open a block's Details, click **Copy block**, and send the text to a colleague. They click **Import** in the Library tab and paste it. **Copy my blocks** shares all of them at once.
- **Promote a good block to everyone:** a rep sends the copied text to sales enablement, who add it to the `BLOCKS` list in the script and push. Until then, blocks are private to that rep's browser.
- Custom blocks and saved demos are stored only in that rep's Tampermonkey storage. They are not sent anywhere, and they move between the facility and Corporate sites automatically. An unfinished block survives a page reload.
- Pasted blocks are checked before they are kept. Text is trimmed, only known needs and highlight types are accepted, and anything that is not a usable highlight is dropped while the step text stays.

## Agents (Glean)

The **Agents** tab gives each rep their own Glean agents, without any shared server.

- Pick an agent from the list (for example "Ask a Solutions Architect") and click **Open in Glean**. The agent opens in a new browser tab at `app.glean.com`, signed in as that rep. The same tab is reused next time, so repeated clicks do not pile up tabs. The coach never sees the questions or answers. Nothing is sent to any server by this script.
- Reps can add their own agents under **Add your own agent** by pasting an agent link from Glean. They appear in the same dropdown and are saved only in that rep's own browser. A rep's own agent shows a **Remove this agent** button when it is selected.
- The shared list of agents is the `GLEAN_AGENTS` list at the top of the script. Edit it, raise `@version`, and push.

Why Glean opens in a separate tab and not inside the panel: Glean's web app tells the browser not to show it inside any other page (`X-Frame-Options: DENY`), so it cannot be placed in the panel as it is. Inside the panel is possible only through Glean's own embedding feature. That needs a Glean admin to allow `www.storedgefms.com` and `enterprise.storedge.com` as sites that may embed Glean, and each rep would sign in once through a Glean pop-up. Facility-level Edge also limits which scripts a page may load, so that route needs a check before it is promised. Treat it as a follow-up if a separate tab is not enough.

On a client call, do not share the whole browser window, because the tab strip would show the Glean tab. Share only the Edge tab, the same as for the coach.

## Practice call (AI plays the customer)

The **Practice** tab writes a role-play prompt that a rep pastes into their own Glean (the default), Claude or Gemini voice chat. In Glean, use the main Glean Assistant and its waveform button: Glean voice does not work with a specific agent, and an admin can turn voice off or charge by usage, so check with your Glean admin first. The AI then plays a prospect on a call while the rep runs the demo in Edge. The script sends nothing anywhere: the rep copies the prompt, so no server, API key or admin setup is needed.

The prompt is built from what the rep has set up:

- **The plan:** always every block in the Plan tab, in order, including blocks the rep imported or wrote. There are no separate settings for this: to practise something different, change the Plan tab. For each block it includes why it matters, the on-screen steps, the talk track, the question the rep should ask, and the "watch out" mistakes the AI should react to.
- **Priorities:** the needs picked on the Plan tab, in order. The AI cares about them but does not list them.
- **Who and how:** the role (owner of one facility, owner of a group, regional manager, facility manager, controller), the manner (friendly, neutral, skeptical), and an optional situation typed by the rep, for example "8 sites in Texas, on another system today".
- **Scenario:** full demo, discovery first, objection handling, switching from another system, or a ten-minute pitch.
- **Meeting length** from the Plan tab, used for pacing.
- **Feedback:** when the rep says "end call", the AI steps out of character and scores the call against the block notes. This can be turned off.
- **Prospect name:** left out unless the rep ticks the box.

The text can be edited before copying. Changing any option above it, or the plan, writes a new prompt.

Click **Copy prompt**, then **Open Glean** (or Claude or Gemini, whichever is picked; it opens in a new browser tab, reused next time), paste it as the first message and start voice mode. Use headphones so the AI voice does not echo into Zoom. This is for practice only, not for live client calls.

Sales enablement can edit the roles, manners, scenarios and apps in `PRACTICE_ROLES`, `PRACTICE_MOODS`, `PRACTICE_SCENARIOS` and `VOICE_APPS` near the top of the script.

Limits: the AI cannot see Edge, so it relies on what the rep says. Whether voice mode is available, and how it handles a long first message, depends on each person's Claude or Gemini plan and app. The prompt for a full plan is long (about 9,000 characters for seven blocks), so for a quick drill, build a short plan (one or two blocks) on the Plan tab.

## Set up (repo owner, once)

1. The repo is `andrewsmalley-code/sales-demo-coach`, with `sales-demo-coach.user.js` on the `main` branch.
2. The `@namespace`, `@updateURL` and `@downloadURL` lines in the script header point at that repo. If the repo is ever moved or renamed, update those three lines.
3. If the repo is private, reps cannot fetch the raw file anonymously. Use a public repo for the script and keep customer-specific notes out of it, or host the raw file somewhere your team can reach.

## Install (each rep)

1. Install the Tampermonkey extension in Chrome.
2. Open the raw URL of `sales-demo-coach.user.js` on GitHub. Tampermonkey offers to install it. Click Install.
3. Open the Edge demo facility and click the **Solutions Playbook** tab at the top center. The page reloads with the panel on the right.

Resizing: drag the divider between Edge and the panel left or right. Double-click it to reset to the default width. With the divider selected (click it or Tab to it), the left and right arrow keys widen or narrow the panel in small steps. The width is remembered and used on both Edge sites. It stays between 340 and 720 pixels, and always leaves room for Edge.

Panel buttons:

- **Pop out** opens the coach in its own window and gives Edge the full width back. Use it on client calls (see below).
- **Hide** collapses the panel so Edge gets the full width. Click the Solutions Playbook tab to bring it back.
- **Exit** turns the coach off and returns the tab to plain Edge.

## Push an update

1. Edit the content section at the top of the script (blocks, steps, talk tracks, questions).
2. Raise `@version`, for example `0.12.2` to `0.12.3`.
3. Commit to `main`. Tampermonkey checks `@updateURL` on its own schedule (once a day by default) and installs the new version. A rep can also click Check for userscript updates.

Without a version bump, nobody gets the change.

## Using it on a client call (Zoom)

The side panel is part of the Edge browser tab. **If you share that tab, the client sees the panel.**

- **Best:** press **Pop out**. The panel moves to its own window and Edge goes full width. Share only the **Edge tab** or the **Edge browser window** in Zoom, never Entire Screen. Keep the coach window on a second monitor.
- **Quick:** press **Hide** or **Alt + Shift + H**. The panel and the highlight ring disappear and Edge fills the tab. Press again to bring them back.
- Turn off **Highlights on the Edge page** before presenting. The highlight ring is drawn on the Edge page, so the client would see it. The setting is remembered separately for the side panel and the pop-out window, and the pop-out defaults to off.

## Every step shows you where to click

Every step in every shared block lights up the next thing to click or look at in Edge, so a new rep learns the navigation by following the highlight and not by reading directions. The steps are written as click-by-click paths. For example, Autopay goes Billing tab, Autopay tab, Run Payments, Failed filter, a tenant, Payment Methods. Where a click takes you to a new page, there is a step that lights up the way back, such as the Settings icon in the Corporate left rail.

- Click the highlighted item and the coach ticks the step and lights up the next one.
- Steps that say "point to" are for talking, not clicking. Press **Done, next step** (or tick the box) to move on.
- Steps that only apply to one site are skipped on the other. If an item is not on screen, the coach says so and says which level it belongs to.
- Pop-up menus: the "..." menu at the top holds Retail, Move-Out, Transfer and Close Day. For Retail, hover over RETAIL so its Purchase item shows, then choose it.

All highlight targets for the shared blocks were checked against the live Edge demo facility and the Corporate site on the date of this version. If Edge renames a button or tab, the coach will say it can't see that item on screen, and the target in the script needs updating.

## How the highlights find things

Each step can point at a left-menu item (`{n:"PAST DUE"}`), a CSS selector (`{s:".payment-button"}`), a button by its text (`{b:"Save"}`) or any element by its exact text (`{t:"Tiered Pricing"}`). Add `g:"th"` (or `a`, `h2` and so on) to limit the match to one kind of element, and `u:2` to highlight the whole card or section around it, going up that many levels. A step can also list several alternatives in square brackets, and the first one found on screen is used. When a rep clicks the highlighted element, the step is ticked and the coach moves on, even with highlights off. If Edge changes a button, update the target in the script. A step with no target still shows its text.

## Known limits of this version

- **Links to other sites.** Facility and Corporate are handled (see above). Any other site, such as the sign-in page or the Website Builder, may refuse to appear inside a frame. When a rep clicks a link to one of those, the coach opens it as a normal page and turns itself off for that tab, with a note. Click Solutions Playbook to turn it back on. The same happens if Edge's session expires and it redirects to sign-in.
- **Pop-out and Corporate.** The pop-out coach window does not follow a rep across to the other site. After switching, press Pop out again.
- **Corporate blocks are written from the Corporate settings pages as they appear today** (menu and tile names). Highlights use those names, so if a tile is renamed, update the block.
- **Edge loads twice when the coach is switched on.** The coach waits for the page to finish loading, then rebuilds the tab as the side-by-side view, so the page appears, then reloads inside the frame. Leftover page scripts from the first load can keep running in the background of the tab.
- **Edge is framed.** Edge runs inside a frame, so anything in Edge that checks whether it is the top window may behave differently. Tested only against a mock page so far. Check these on the live demo facility before rolling out: sign-in and sign-out, card reader and payment pop-ups, document signing, file uploads, and printing.
- Plan and progress are saved per browser through Tampermonkey. They are not shared between reps.
- The coach window (Pop out) needs pop-ups allowed for Edge.
- Talk tracks and click paths are drafts written from the Edge Resource Center guide titles. Sales enablement should check each block against the current product.
- Highlights depend on Edge's page markup and menu labels.
