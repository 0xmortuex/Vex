# Changelog

## v59.14.6 (2026-12-28) — A newer browser engine, and an AI agent that asks before your email goes out

Vex is built on Electron, which contains the Chromium browser engine. The version Vex used, Electron 42, stopped getting security fixes on 20 October 2026. This release moves to Electron 45, which gets them until April 2027. The full set of automatic checks passed on it. Signing in through a pop-up window, your own extensions and sharing your screen in Discord were not tried by hand; if one of them stopped working, please report it.

The AI agent was checked from end to end as well. The privacy and limit fixes were also tried in a running Vex with test pages and simulated AI answers. The new way of working with Claude was only tested with simulated answers, not with a paid one.

### Security
- **Vex runs on Electron 45 (Chromium 156), up from Electron 42 (Chromium 148).** It brings the security fixes published for the browser engine since October, and newer web features for the pages you visit. Try: Open the sites you use most and check that they work as before.
- **The AI agent asks before the text of an email or bank page goes to a cloud AI, also when it cannot read the page properly.** Pages of the password managers Vex knows, such as Bitwarden and 1Password, are never sent. That now includes their addresses in other countries, such as bitwarden.eu, and the password managers of Google, Proton and Zoho. Vex decides by the page's address. When it could not read a page's buttons, that address was missing, and the text was sent without a question. This could happen in earlier versions too. A scheduled task, where nobody can answer, now sends nothing in that case. Try: With a cloud AI connected, open an email in a tab and type "/agent summarize this page" in the AI panel. Vex asks before anything is sent. (feature: ai-sensitivity)
- **The agent remembers where a text came from.** If it read your mail or searched your history and then moved on to another page, the next step could carry that text to the cloud AI without a question. Vex now asks, and what you allow once is not sent again with later steps. Try: With a cloud AI connected, open a news page and type "/agent search my history for recipes" in the AI panel. Vex asks before the results are sent. (feature: ai-sensitivity)
- **A page can no longer avoid the "which you did not ask about" question.** By making Vex fail to read it, a page could keep the agent from asking before it clicked there. When a saved task fails, the words of the page are also no longer handed to the agent as if you had written them.
- **More text is checked for passwords, cards and keys.** Very long requests were only checked in part, a secret at the start of a line could be missed in what the agent remembers of its earlier steps, and passwords labelled "şifre" were not recognized. If Vex cannot check all of it, it now asks you first and sends a copy with the secrets it finds removed. The same now goes for emails, bank pages and your browsing history: when you allow one to be sent, the passwords, card numbers and keys Vex finds in it are taken out first. (feature: ai-sensitivity)

### Fixed
- **Answering "Start Ollama?" works from the keyboard again, and no longer closes the AI panel.** When no AI is set up, Summarize Page asks whether to start Ollama. The AI panel could take the keyboard away from that question, so Escape did nothing and your typing went into the box behind it. If you had been using a page, answering could also close the panel. The question now keeps the keyboard, and afterwards you can type in the panel straight away. Try: With Ollama closed and no other AI set up, press Ctrl+K, choose Summarize Page and press Escape once. The question closes and the panel stays open.
- **The timeline no longer keeps tabs that go through Tor or a proxy.** If you sent a site or a container through Tor or a proxy, the timeline still saved the address and title of its open tabs on your PC, although Settings said Tor tabs are never kept. Entries saved earlier go after 60 days. To remove them now, use "Forget what the timeline recorded" in Settings › Timeline, bookmarks and reading. Try: Open a site you send through Tor, wait ten minutes, then press Ctrl+K, choose Timeline and check that the newest list of open tabs leaves it out.
- **Crash recovery skips more email and phone boxes.** Vex keeps text you type into pages so that a crash does not lose it, but is meant to leave out email addresses and phone numbers. It missed boxes that a page marks as one of these in another way. If a page does not mark the box at all, the text can still be kept.
- **Cloud AI limits count everything.** Screenshot → Code ignored the daily and monthly limits and the money budget, and answers you stopped or that took too long added little or nothing to the money count. Try: With an AI server set up, open Settings, find AI spend cap, set the daily limit to 1, ask the cloud AI one question, then press Ctrl+K, choose Screenshot → Code, press Generate and allow the picture with Send once. It says the limit is used up, and nothing is sent. (feature: ai-spend-cap)
- **Reminders no longer wait for a scheduled AI task.** They, and tasks that only open pages, now start on time while an AI task is still running. Try: Press Ctrl+Shift+L, start an AI task with Run now, and set a reminder for the next minute.
- **Long cloud AI answers have time to finish.** With an AI server, Vex gave up after 25 seconds. It now waits up to three minutes, a scheduled AI task may take up to an hour, and Vex tells you when an answer was cut off or refused. Try: With an AI server set up, ask for something that needs a long answer and check that it arrives.

### Changed
- **The agent works better with Claude.** With your own Claude or OpenRouter key, the agent now uses Claude's own way of calling tools, thinks before each step and gets more of the page. Other models and AI servers work as before. (feature: ai-keys)
- **Newer Claude models and prices.** Vex knows the prices of Claude Fable 5.2, Opus 5.6 and Sonnet 5.6. If you never chose a model for your key, Vex may now use Claude Opus 5.6. It only works when Anthropic keeps your requests for 30 days. If you do not want that, choose Claude Opus 5.5 or Claude Sonnet 5.6 in Settings › Connect an AI. (feature: ai-keys)
- **If you run your own AI server, deploy it again.** The old version asks for a Claude model that is no longer offered. The new one uses Claude Opus 5.6, with the same 30-day rule. SELF_HOSTING.md has the steps. Try: Deploy the server, then ask the cloud AI one question and check that it answers.
- **Vex has a new licence and is no longer open source.** It is still free to use. Copying, changing or sharing Vex or its code now needs written permission. Vex 58.94.6 and earlier, and source code published with the MIT License before 29 December 2026, stay under it. Try: Press Ctrl+K, choose License and read it.
- **Vex asks you once to agree to its updated documents.** The privacy policy and terms of use now also describe features that were already in Vex but missing from them, with what each one keeps or sends and where to switch it off. This update does not switch any of them on. Try: Start Vex after the update, read What changed and press I agree. It does not ask again at the next start.
- **Some "choose a file" windows open in Downloads.** The new Electron starts them there when Vex does not name a folder, instead of in the folder you used last.

## v58.94.6 (2026-12-23) — Vex no longer freezes for seconds while you move around in it

This release is about one thing: moments when nothing in Vex could be clicked, not even X, minimize and maximize. Vex draws those three buttons itself, so anything that keeps its window busy makes them dead as well. The causes below were found by recording a real Vex in daily use and by clicking through a test copy with the same amount of data. Not every freeze is explained yet: if the graphics driver itself fails, Vex and other programs can still stop for a moment.

### Fixed
- **Vex Sync froze the window every two minutes.** With Vex Sync on, Vex compares what is stored on the PC with the server every two minutes, and after pages you visit. For each stored item it rebuilt the whole list of synced settings. With about 3,500 items the window stood still for more than 4 seconds each time, and for 6 to 8 seconds after a page visit. A round now takes under 0.4 seconds, in pieces too short to notice. Try: With Vex Sync on, use Vex for five minutes and check that the buttons always answer.
- **A finished program download froze Vex.** Windows holds a new .exe file until its virus check is over, and Vex waited for that with every window stopped: 6 seconds for a 184 MB program in testing, and up to 11.8 seconds in a real log. Vex now waits in the background. The file is still checked in the same way before you can open it. Try: Download a large installer and keep using Vex while it finishes.
- **Minimize, maximize and X did nothing while a question was open.** The dimmed background behind a question such as "Close this tab?" took their clicks. They now work while it is open. Try: Close a tab that asks first, and press minimize while the question is showing.
- **Programs you added to Game mode were not always noticed.** Vex asked Windows for the list of running programs, and on a busy PC the answer took 25 to 93 seconds, longer than Vex waits. It now gets the list in under a second. Try: In Settings, find Gaming and streaming › Game mode, press Add a game…, enter the program's name, then start it.

### Changed
- **Moving quickly between tabs and panels no longer stops the window.** On each tab change Vex asked its main process for a tab's address about 30 times, and waited each time. It now remembers the address a page announced; checks for passwords, passkeys and sign-in codes still ask. Twenty quick tab changes stopped the window for 0.13 seconds in total in testing, instead of 1.3. In Turkish, translating the window again after each panel change is also much shorter. Try: Switch quickly between ten tabs and then press minimize.
- **Settings, the Library and the Toolbox open faster.** The Library is drawn once instead of up to four times, the Toolbox prepares only the part you can see, and Settings adds its sections a few at a time when you come back to it. In testing, the longest stop went from 0.5 to 0.15 seconds in the Library, and from about 1.3 to 0.5 seconds when you come back to Settings. The first time you open Settings after a start still takes about 0.7 seconds, or 1.3 in Turkish. Try: Open Settings, the Library and the Toolbox one after another.
- **Vex starts with less waiting.** With a new profile, the window was blocked for more than 5 seconds in total during a start; it is now a little over 1 second. Try: Close Vex, open it again and press minimize as soon as the window appears.
- **More of the background work leaves the window alone.** Building the ad blocker's lists, checking the files of your extensions, reading the list of extensions (about 2 seconds after one start), the sign-out warning's timer and Wake All Tabs no longer hold every window while they run.
- **Health says more about a stall.** When Vex was stuck for two seconds or longer, the line in Memory › Health now also says how much processor time Vex used and how much memory was free, which shows whether it was working or waiting.
- **Outside packages with new security warnings are updated.** One of them, domutils, could hang on a specially made e-mail. Vex already had the step that uses it switched off.

## v58.37.3 (2026-12-16) — Large downloads are faster, and Health stops listing things that were not problems

Large downloads can now use several connections at once, which is much faster from sites that slow each connection down. The rest of this release is about Memory › Health and the problem list: four things that showed up there again and again on a real PC were not faults in Vex, or were Vex asking for something it could not have. Each now behaves as it should and stops filling the list.

### Changed
- **Large downloads use several connections at once.** When a site allows it, a big file is fetched in a few parts at the same time, like Chrome's "Parallel downloading" setting. It helps most with sites that limit the speed of each connection, such as free file hosts: in testing, a 30 MB file from a server that sent 1 MB/s per connection took 12.7 s instead of about 34 s, with the same file at the end. Against a normal server it makes little difference. It is off while Settings › Downloads › "Pick up unfinished downloads after a restart" is on, because a file fetched in parts cannot be carried on safely after a restart; turning that setting on stops it from the next start. Try: Download a large file from a file-hosting site and watch the speed in the Downloads panel.

### Fixed
- **A full-screen game no longer counts as a graphics crash.** When a game starts or quits full-screen, Windows can take the graphics card away from other programs for a moment, and the browser engine restarts its graphics process on purpose. Vex wrote each of these into Health as "GPU — crashed (exit 34)" (14 times on one PC), and counted them toward the three crashes that switch hardware acceleration off at the next start. They are no longer crashes; a real graphics crash still is.
- **History indexing stops asking for an AI model that is not installed.** If the local model chosen in Settings › AI is not installed in Ollama, history indexing asked for it on every page while Ollama ran and noted the same error each time (206 times on one PC). It now says so once and stops asking until local AI answers again, for example after you install the model or choose one you have. Anything you ask the AI yourself still tries and shows the error. Try: In Settings › AI, choose a model that is installed in Ollama.
- **Game mode no longer reports "Could not unload the AI model" when Ollama is not running.** While a game runs and memory is short, Vex unloads its own AI model. On Windows the check whether Ollama is there can take more than two seconds to come back when it is not running, longer while a game fills memory, and Vex took the slow answer for an Ollama that would not respond. The second check now waits long enough, so a closed Ollama counts as nothing to unload, and a slow one that is running gets the time to answer and have its model unloaded.
- **A short time without network is not a problem for Send to your devices.** The check for tabs sent from your other devices runs every two minutes and noted every short offline moment in Health. A network failure is now noted only when it lasts three checks in a row (about six minutes). An error the sync server gives is still noted at once.

## v58.30.2 (2026-12-14) — Vex no longer closes by itself when an extension starts, and Health says when it did

One crash fix and one new Health line. Vex could close by itself, with no message, a moment after a page loaded, when you had an extension such as a userscript manager. Four crash reports since November showed it. It is fixed, and a launch that ends without Vex being closed now leaves a line in Health.

### Fixed
- **Vex closed by itself when an extension started.** Some pages ask the browser to load pages you may open next, before you click. To be ready for them, the browser started a spare page process in the background. When an extension's background script started just then, the browser gave it that spare process, which is not made for extensions. The browser's own final check then stopped the whole of Vex. It happened only some of the time: in testing with a userscript manager and a page like that, Vex closed after 9 and 23 extension starts, and not at all in a third run. Vex now asks the browser not to start that spare process. Pages still load ahead as before. With the fix, two runs of nearly 50 extension starts each did not close Vex.

### Added
- **Health shows it when Vex closed by itself.** A crash of Vex itself left a crash dump and nothing else, so Memory › Health and the problem report showed nothing. Now, when Vex starts and finds that the last launch ended without being closed, it adds "Vex closed unexpectedly" to Health. The line says when that launch started, its version, and the crash dumps written since. If there are none, it says Vex was most likely ended from outside: Task Manager, a shutdown or a power cut. The first launch after this update says nothing, because the version before it did not record how it closed. Try: End Vex in Task Manager, open it again, then open Memory › Health and check for "Vex closed unexpectedly".

## v58.23.4 (2026-12-07) — An update installs when Vex closes for it, and the Vizor link works again

Two fixes to how Vex quits, both found through updates. Sometimes you pressed Update now, Vex closed, and nothing came back: Vex was still running with no window and the installer had never started. And an update that was downloaded but not installed was meant to install the next time you closed Vex, and did not.

### Fixed
- **Vex closed for an update and never came back.** Found on the owner's PC: Update now was pressed, the window closed, and the new version never opened. Vex was still in Task Manager, and the update log stopped at "installing" with no "installer started" after it. Vex does some work as it quits and then asks to quit again. When that work had nothing to do, it asked too early, the request was lost, and Vex stayed running with no window. It happened only some of the time, and pressing Update now again usually worked. Vex now asks at a moment when the request is always heard. A copy that still has the fault can be helped by hand: end Vex in Task Manager, open it and press Update now again. Try: When the update cover appears, press Update now. Vex closes and opens again as the new version.
- **A downloaded update that was put off did not install when Vex closed.** An update that was downloaded but not installed, because Vex was closed some other way or the install above never started, is installed the next time you close Vex. It was not. Of the several things Vex does as it quits, the first to finish let Vex quit while the others, the update among them, were still working. Saving the page index and stopping local services could be cut short the same way. Vex now quits when all of it has finished. If something has still not finished after 30 seconds, Vex quits without it, so that it is never left running with no window, and records what it stopped waiting for with the crashes it keeps (and in the update log when it was the update). Try: With an update downloaded and not installed, close Vex with the X. It installs the update and opens again as the new version.
- **A crafted .tar archive could hide a file from Vex's checks.** Vex checks a downloaded .tar or .tgz before it unpacks it. A flaw in the tar library it uses (GHSA-p96f-8xj2-g85p) let a specially built archive hide an entry from those checks and empty a file in the folder it unpacked to. Vex now uses tar 8, which fixes it. Nothing changes in how unpacking looks.

### Changed
- **Game Control Center is now called Vizor, and the link to it works again.** Vizor 2.4.37 and newer keep their files in a new folder, so the Vizor link could no longer see what you were playing. Vex now reads Vizor's new folder and opens Vizor.exe, and every place that said Game Control Center (Ctrl+K, Settings, the clips inbox, notes) says Vizor. Your saved link settings carry over. Vizor 2.4.40 or newer is needed, with "Tell Vex what I'm playing" switched on in Vizor's Settings › Vex link. Try: Settings › Vizor link, switch it on, then start a game with Vizor running. (feature: gcc-bridge)

## v58.7.3 (2026-11-18) — Discord is a plain web page in Vex, and Claude in Chrome connects

Two changes. Discord in Vex is now the plain discord.com page: Vex adds no client mod, script, style or extension to it and presses nothing in it. Everything that did is removed, and that takes several Discord features with it; they are listed under Removed. And on claude.ai in Vex's Claude panel, the chat said "Claude in Chrome isn't connected" while the Claude extension's own settings page showed you signed in. The extension's background script never heard that you had signed in, so it never connected. It hears it now.

### Changed
- **Discord is a plain web page.** The Discord panel, and Discord opened as a tab, loads discord.com and Vex adds nothing to it: no Vencord, no extension in its session, no script or style of Vex's, and the page's own security policy is left as Discord sends it. Vex no longer tells Discord it is visible while it is hidden, so a Discord that was hidden for a long time may show its loading screen and reconnect when you open it. The block bypass is unchanged: it only changes how the connection is made. Try: Open the Discord panel and sign in.
- **Boosts, userscripts, page automations and the Vex agent refuse Discord.** On discord.com, discordapp.com and discord.gg, in a tab too, a boost is not applied and cannot be made, no userscript runs, an automation is not recorded or run, and the agent does not read, click or type. Each says so when you try. Try: Open discord.com in a tab, press Ctrl+K and choose Boost This Site.
- **The badge on the Discord icon says less.** It shows while Discord holds the microphone, the camera or the screen, which the browser itself knows. It no longer says muted, deafened or sharing, because Vex no longer reads Discord's buttons. For the same reason "in a call" now means the microphone or camera is in use or Discord is making a sound.
- **Vex asks Discord for ordinary pages only.** The test that tries a block bypass, and "Is it me or the server", used to contact Discord's gateway. They ask discord.com itself now.

### Removed
- **Vencord in Vex.** Install / Update Vencord, Install my Vencord build, Turn Vencord off or on, the Vencord tools in the Plugin dev loop, and the Vencord bridge are gone. A Vencord you installed earlier stays in Settings › Extensions and no longer loads in the Discord panel; remove it there.
- **Match Discord to my Vex theme, Lighter Discord and Discord rest mode.** Each changed Discord's page or what it loads.
- **The system-wide hotkeys for Mute, Deafen and Leave the call.** They pressed Discord's buttons. The hotkeys for quick capture and streamer mode stay.
- **Discord status suggestions, and three page readers.** "Collapse noisy lines" and "Servers you never open" in the Discord noise tools, and "Channels you opted in" in Collect links. The noise rules for kept notifications and the rest of Collect links stay.
- **Why is Discord big?, Measure Discord and Plugin memory.** The memory limit, its notice and the automatic refresh stay, and read only how much memory the panel's process holds.

### Fixed
- **claude.ai said "Claude in Chrome isn't connected" although the extension was signed in.** An extension's background script (its service worker) is told when the extension's saved data changes; that is how Claude's learns that you signed in, and only then does it connect to claude.ai. Electron tells an extension's pages of such a change and never its background script, so Claude's stayed signed out inside and, on the PC this was found on, had not tried to connect once in 19 days. Vex now tells the background script itself. This helps every extension whose background script waits for a change to its settings; a change made by the extension's script inside a web page is not passed on yet. Try: With the Claude extension signed in, open claude.ai in the Claude panel and ask it to open a website.

## v57.97.3 (2026-11-14) — Cloudflare's "Verify you are human" box works, and one bypass process instead of two

A small release with three fixes. On pages protected by Cloudflare, the "Verify you are human" box came back unticked in Vex while it passed in Chrome on the same PC. Vex says it is Chrome, but it did not say so the same way everywhere, and Master Volume at any level other than 100% made it worse. Both are put right; you still tick the box yourself. And the Discord and Roblox bypass no longer start a program each when Vex opens.

### Fixed
- **Cloudflare's "Verify you are human" box came back unticked.** Found on support.discord.com: the box spun and returned unticked in Vex, and passed in Chrome on the same PC. Four things Vex told a site did not match Chrome. Inside a frame from another site, which the box is, scripts and requests carried Vex's and Electron's names beside Chrome's. Page loads carried none of the brand headers Chrome sends with every one. The brand list in those headers and the one a page reads were different lists. And the language header named one language while the page saw two. All four now match what Chrome sends. Vex does not tick the box for you. Try: Open a page that shows Cloudflare's "Verify you are human" box and tick it.
- **Master Volume at any level other than 100% broke the same box.** Off 100%, Master Volume put functions of its own in place of four of the browser's, in every frame of every page, and the box checks for exactly that. They now read as the browser's own, and the boost works as before. Try: Set Master Volume to 250%, open a page that shows the Cloudflare box and tick it.
- **Two bypass programs ran when the Discord and Roblox bypass were both on.** When Vex opened, both bypasses started within milliseconds of each other and each started its own ciadpi.exe. Vex only kept track of the second, so it never stopped the first, not even when it closed. They now share one. Try: With the Discord bypass on Strong and the Roblox bypass on, start Vex and look in Task Manager: there is one ciadpi.exe.

## v57.92.5 (2026-11-11) — 2FA codes that work with a wrong PC clock, passkeys that hear a site say no, and fewer freezes

This release is about signing in. A 2FA code is made from the time, so a PC clock that was 19 seconds fast made a site refuse every code, and nothing said why. Vex now checks the clock, corrects the codes while it is wrong and tells you. Passkeys now listen when a site says it no longer accepts one, instead of offering it for ever, and Settings shows what each site asked for and what Vex answered. A likely cause of whole-browser freezes of two to five seconds is removed. One thing here reaches the internet by itself: the clock check, a single request with no cookies to detectportal.firefox.com when the Authenticator shows or fills a code. It has a switch in Settings › Autofill, and the privacy policy lists it.

### New
- **2FA codes that work when your PC clock is wrong.** When the Authenticator shows or fills a code, Vex compares your PC clock with a web server's. While your clock is 5 seconds or more off, the codes are made from the right time, and a line above the codes says so, with Stop correcting and a button that opens the Windows time settings. A clock that is right is never corrected, and a clock is only called wrong when two requests agree, never on an answer that came out of a cache. Try: Open the Authenticator panel. With a correct clock nothing extra is shown; the switch is Settings › Autofill › Check my PC clock for 2FA codes. (feature: authenticator-clock)
- **Passkeys: Vex hears a site say it no longer accepts one.** Sites such as Discord and Google tell the browser when a passkey is unknown to them or was removed from your account. Vex now listens: it stops offering that passkey on the site, tells you once, and keeps it in Settings › Passkeys, marked, with an Offer again button. It also takes the account's current name from the site. Nothing is deleted. Try: Open Settings › Passkeys. A passkey that a site refused is marked there, with Offer again beside it.
- **Recent passkey requests.** Settings › Passkeys now lists what each site asked for and what Vex answered since Vex started: signed in and with which passkey, cancelled, left to a security key, or not answered and why. It is kept in memory only and holds nothing from private or Tor tabs. Try: Sign in to a site with a passkey, then open Settings › Passkeys › Recent passkey requests.

### Changed
- **The passkey sheet says why it has nothing to offer.** When Vex holds a passkey for a site and still offers none, the sheet now says which case it is: the site no longer accepts it, or the site did not ask for it (removed there, another account, or its setup never finished), and what to do next.
- **The passkey sheet notices a site that asks twice.** If a site asks for a passkey again within two minutes of Vex signing in with one, the sheet says the site is probably refusing that passkey and how to get past it, instead of offering it again as if nothing had happened.
- **The passkey sheet steers you to your Vex PIN.** Where a site only prefers that you are verified, the PIN stays optional, but the cursor now starts in it and its label says that some sites refuse a sign-in made without it. If a site asks again right after a sign-in made without the PIN, the sheet says so and asks for the PIN this time. Recent passkey requests shows whether the PIN was used. Try: With a Vex PIN set, sign in to a site with a passkey; the cursor is in the PIN field.
- **The passkey sheet in Turkish.** In a Turkish Vex the sheets for saving and using a passkey, their buttons and their notes are now in Turkish.
- **A warning when a code is filled from a wrong clock.** If you chose Stop correcting and your clock is still wrong, filling a 2FA code into a page says so, at most once in ten minutes.
- **The crash log names what froze Vex.** A "Main process stalled" line now names the task that held Vex up when one did, not only the last thing that happened before the freeze.
- **The problem log says which part of Vex failed.** For a background step that failed, the problem log (in the Memory panel, and in Ctrl+K › Copy diagnostics) now keeps the line of Vex's own code that asked, not only the internal line that threw, with no folder names of your PC in it.

### Fixed
- **An invite link that should start another program did nothing.** A link such as a Roblox invite (roblox.com/share?code=…) opens a page that starts the Roblox app by itself, with no click on the page. Vex follows a link to another program only shortly after a click on the page, so an invite you pasted into the address bar, or clicked in Discord or in another tab, was refused without a word, while Chrome opened it. A page you have just opened yourself now counts as clicked for a short time: Vex asks "<site> wants to open Roblox", as it does after a click, and remembers your answer for the site. A page that tries it later by itself, a tab Vex restored, and a private or Tor tab are refused as before. Try: paste a Roblox invite link into the address bar and press Enter.
- **A likely cause of freezes of two to five seconds.** The "This time yesterday" lines of the Morning Brief read the whole Time travel journal six times over, about 200 ms of work and hundreds of megabytes of short-lived memory on a journal of a few weeks, and Vex could freeze behind it when memory was short. A moment is now one small read (16 ms on the same journal). A journal that has reached its 30 days is also no longer rewritten in full about once a minute.
- **A passkey could be refused after an older copy of the passkey file came back.** A passkey that stays on this device reports a counter that must only rise. After a restored backup the counter was lower than the site remembered, and a site that checks it refused every sign-in until it had caught up. The counter is now never behind the clock.
- **"Could not free the graphics card" at every game start.** With Ollama closed there is nothing of Vex's on the graphics card to free, yet every game start reported it as a problem (173 times in three days on one PC). It is now treated as what it is: nothing to free. An Ollama that is running but slow to answer at a game start (23 times on the same PC) is asked once more, so its model is unloaded instead of staying on the card for the whole game; if it still does not answer, that is reported.
- **"1 tabs were open".** The Morning Brief's "This time yesterday" line now says "1 tab was open" for one tab.
- **"Could not join the Morning Brief" at every start.** Autopilot looked for the Morning Brief before the brief had loaded and reported a problem each time, although it joined a moment later. Nothing is reported now, and it still joins.

## v57.66.1 (2026-11-08) — Safer saving and backups, everyday media and browsing tools, honest privacy, and Vex as an opt-in AI server

This release makes Vex harder to break and easier to recover: settings are saved so a power cut cannot half-write them, a crashed window comes back, and backups are checked before you need them. It adds a long list of everyday tools (a tray icon, a sleep timer, lyrics, text from pictures in Turkish, search inside one site) and tells you plainly what leaves your computer. Anything that runs in the background, reaches the network or starts something on your PC is off until you switch it on.

### New
- **Keep Vex running in the tray.** Closing the window can hide Vex by the clock instead of quitting, so reminders, downloads and your panels keep going; right-click the tray icon to quit. Off until you switch it on. Try: Ctrl+K › Keep Vex Running in the Tray.
- **Sleep timer.** Stop everything that is playing after 15, 30, 60 or 90 minutes, or when the video ends, with the sound fading out at the end. It starts only when you start it. Try: Ctrl+K › Sleep Timer. (feature: sleep-timer)
- **Lyrics for the song that is playing.** Shows the lyrics from Spotify, YouTube Music or a tab and highlights the line being sung. Vex sends only the artist, title, album and length to lrclib.net. Off until you turn it on. Try: Ctrl+K › Show Lyrics for What Is Playing. (feature: lyrics)
- **Skip intro and next episode.** On Netflix, Prime Video and Disney+, Vex can press Skip Intro, Skip Recap, Next Episode and Continue Watching for you. Off for every site until you turn that site on. These sites change their pages often, and the buttons were not tried on the live sites before this release, so it may miss one until a later update. Try: Press Ctrl+K, type Skip Intro, run the command and turn on a site.
- **Copy text from a picture, in Turkish.** Right-click a picture and choose Copy Text from Image; Turkish letters (ç ğ ı İ ö ş ü) now come out right. The first time, Vex asks before downloading a 5.1 MB language pack, and the picture itself is never uploaded. Try: Right-click a picture, choose Copy Text from Image. (feature: image-text)
- **Search this site.** Search only the site you are on with the engine you chose: from Ctrl+K, the page menu, a key, or by typing @site and your words in the address bar. Try: Ctrl+K › Search This Site. (feature: site-search)
- **Open in another browser, and more ways to open a link.** For a site that turns Vex away, open the page or link in your default browser, Edge, Chrome, Firefox or Brave. The link menu can also open a link in split view, another container, a private window or the background. A private, Tor or disposable tab asks first. Try: Right-click a link and choose Open Link in Split View. (feature: open-in-browser)
- **Next and previous page key.** Alt+PageDown and Alt+PageUp go to the next or previous page of search results, a thread, a chapter or a gallery. Try: On a page of search results, press Alt+PageDown. (feature: page-nav)
- **Skip tracking redirect links.** A click on a link that goes through google.com/url, facebook.com/l.php and similar pages now goes straight to the real page. On for new profiles and off for existing ones until you turn it on; a site can be left out. Try: Press Ctrl+K, type Skip Tracking Redirects and run it. (feature: link-unwrap)
- **Where does this link go?** For a short link, Vex follows the redirects for you, without cookies and without reading any page, and shows where it really leads, with a warning for a lookalike. It happens only when you ask. Try: Ctrl+K › Where Does This Link Go? (feature: link-follow)
- **Lite mode.** For slow Wi-Fi or a hotspot, one switch stops pictures and web fonts from loading and keeps video from starting by itself. A badge shows it is on, and a site can be left out. Try: Press Ctrl+K, type Lite Mode and run it. (feature: lite-mode)
- **Per-site autoplay.** In What this site is allowed, autoplay can be set to only when I click, so sound and video on that site start when you press play. Try: Open a site, open What this site is allowed and switch Autoplay off.
- **Forget a site when I close it.** For a school or shared computer: when the last tab of the site closes, and when Vex closes, its cookies and stored data are cleared. This signs you out each time. Never allowed for video, music and chat sites. Try: Ctrl+K › Forget This Site When I Close It.
- **Wi-Fi sign-in check.** On a cafe, school or airport network, one press finds out whether you are stuck at a sign-in page and opens it. Nothing is asked until you press; it is also offered on a page that did not load. Try: Ctrl+K › Check If This Network Needs A Sign-In.
- **Sign-out warning.** For sites that log you out when idle (e-Devlet, school portals, banks), tell Vex how many minutes they allow and it warns you about two minutes before. A separate switch, off for every site, can keep the page signed in while you work. Try: Open the site panel on such a site and set When this site signs you out.
- **Check my devices.** Before a call, see your camera picture, a microphone level, a test tone and your connection speed, each marked as looking good or needing a look. Nothing is recorded or sent. Try: Ctrl+K › Check My Devices.
- **One sound at a time.** Two rules, both off until you switch them on: pause other tabs when one starts playing, and pause everything else during a call. Try: Ctrl+K › One Sound at a Time. (feature: sound-policy)
- **Bass, treble, mono and balance.** Sliders in the volume box, kept for each site. Nothing changes until you move one. Try: Open a video, open the volume box and move the Bass slider. (feature: site-eq)
- **Caret browsing.** Press F7 to put a text cursor in the page and move through the text with the arrow keys. It asks before it turns on and starts off. Try: Press F7 on any page. (feature: caret-browsing)
- **Find with a regular expression.** Search the page with a pattern, highlight every match and count them. Try: Ctrl+K › Find With Regular Expression. (feature: regex-find)
- **Serial and USB devices.** A chooser now appears when a page asks for a serial port or USB device, so serial consoles and device flashers can connect. Nothing is kept unless you say so, and Settings lists the ones you kept.
- **Saved addresses.** Keep a few addresses in an encrypted file on this computer and fill one into a form only when you ask. Try: Ctrl+K › Saved Addresses. (feature: saved-addresses)
- **Compare a download with its checksum.** Paste the checksum from the download page into Quick look and Vex says Match or Does not match.
- **Pause all downloads, and sleep after them.** Pause every running download with one command and resume later. The Downloads panel can also put the PC to sleep or shut it down when all downloads finish; you arm it each time and it waits 60 seconds with a Cancel. Try: Ctrl+K › Pause All Downloads. (feature: downloads-pause-all)
- **Clear the last 15 minutes.** Remove the visits and closed tabs of the last 15 minutes, hour or day. An optional clear every time Vex closes is off until you turn it on. Cookies and cache cannot be cleared for a time range. Try: Ctrl+K › Clear Recent Browsing Data. (feature: clear-recent)
- **Turn off mic and video in one press.** End the microphone and camera of the tab in front, or of every tab, without leaving the call. Try: Press Ctrl+K, type Turn Off Mic and Video and run the This Tab one. (feature: capture-mute)
- **Reload pages when you are back online.** When your connection returns, Vex offers to reload the pages that failed only because you were offline. Reloading by itself is off until you turn it on. (feature: offline-retry)
- **Keep things from pages.** Keep a table as a dataset (export as CSV or JSON), keep text versions of a page with a word-by-word comparison, and add clips, file names, reminders and notes to Recall. All three start off and nothing leaves this computer. Try: Ctrl+K › Datasets from Pages. (feature: kept-datasets)
- **Small helpers.** Check your connection speed with one 10 MB download on request, find duplicate bookmarks and merge them with Undo, copy a video link at the current time, and show about N min left in reader view (off until you turn it on). Try: Ctrl+K › Check My Connection Speed. (feature: speed-test)
- **Feature packs.** One screen to turn on, in groups, the features that arrived with updates and waited switched off. Nothing changes until you press Apply. Try: Ctrl+K › Choose Feature Packs. (feature: feature-packs)
- **Keep the cache under a size.** Optional and off: about once a day, while the computer is idle, Vex trims saved pictures and scripts, biggest first, to the size you choose. Logins and site data are never touched. Try: Ctrl+K › Keep Vex’s Cache Under a Size. (feature: cache-budget)
- **Backups you can trust.** Every backup now carries a checksum that is verified before a restore, and includes site rules, permissions and reminders. Test a Backup Without Restoring It shows what a backup holds without touching your profile. An automatic daily backup (7 daily and 4 weekly copies, optional second folder) is off until you turn it on. Try: Ctrl+K › Test a Backup Without Restoring It.
- **Encrypted secrets file.** Save your logins, authenticator codes and, if you tick them, cards in one file sealed with a passphrase only you know. Vex opens it again to check it, and it restores after a reinstall. Try: Ctrl+K › Encrypted Secrets File.
- **Vex as an MCP server.** An AI tool you run, such as Claude Code, can look at your open tabs and history and ask you to open a page. Off until you switch it on; it listens on this computer only, needs a token, never types or clicks, and every call is logged. Try: Ctrl+K › MCP server for AI tools.
- **Agent rules and activity log.** One policy for the in-app AI agent and any outside tool: allow, ask or block each tool, a list of sites no agent may touch, and a daily limit. Everything it did is listed without page text. Try: Press Ctrl+K, type agent and pick the AI agent activity command.
- **Run a program on an event.** Start one program you choose when a download finishes, a reminder fires, exam mode starts or a GitHub Actions run goes red. Off until you switch it on; you confirm it, no shell is used and private or Tor windows never trigger it. Try: Ctrl+K › Run a program on a Vex event.
- **Changes since the last launch.** The Attention Inbox now says when Vex itself, its shortcuts or its own settings files changed outside an update, and when an installed extension’s files changed outside Vex. It repairs nothing and says what it cannot catch.
- **Proxy and certificate changes.** Off until you turn it on: shortly after start, Vex tells you in the Attention Inbox when the Windows proxy changed or a new root certificate was added. It changes nothing. Try: Ctrl+K › Look For Proxy And Certificate Changes.
- **Warning when many logins vanish.** If the number of sites you are signed in to falls by more than half since the last run, the Attention Inbox says so and points at the newest backup that checks out. It stays quiet after you clear data on purpose.

### Improved
- **A crashed window comes back.** If Vex’s own window process dies it reloads once instead of leaving a blank window; a second crash within five minutes asks what to do. After three graphics crashes in a session Vex starts the next time with hardware acceleration off and tells you; Settings turns it back on.
- **Crash information stays on this computer.** Crash dumps are kept locally for 14 days and listed in Health, and a crash that repeats within seconds is one line with a count.
- **Settings are saved safely.** About thirty small settings files are now written so a power cut or a kill cannot leave one empty or half-written, and a damaged extension on/off list no longer re-enables extensions you had turned off.
- **A full disk no longer traps you.** Vex warns once a day when the drive is nearly full, refuses an update download or backup that would fill it, and if the save at close fails it offers to save an emergency copy to Documents and quit.
- **The installed program is harder to tamper with.** A packaged Vex refuses to start with a remote debugging port. Switching off the options malware uses to run Vex as a plain script, and tying its code to its files, is built in and checked in our tests but not turned on in release builds yet, because the code-signing service that makes Netflix and Spotify work refused to sign a build that has it.
- **Signed updates, ready but not active.** Vex can check an offline signature on the update feed. It does nothing until a signing key is added in a future build, so updates work exactly as before for now.
- **"What left this computer" tells the truth.** Each outgoing request now has its own name instead of a generic label, byte counts come from what really moved, repeated chatty requests share one line per hour, and the screen says how far back the list really reaches. The Wallpaper Store notes now state that it ships 2,000 pictures and which five hosts it contacts.
- **Discord themes are pinned.** Vex checks a real Discord theme file against a stored SHA-256 and holds back one that changed upstream.
- **Pages must ask more.** Keyboard lock, window management, idle detection and storage access requests now show a question instead of being refused silently.
- **Ctrl+K finds more of what you mean.** Commands whose name holds the whole phrase you typed come first, you can switch Vex between Turkish and English from Ctrl+K, and eighteen common settings (search engine, download folder, reduce motion, start with Windows, default browser and more) have a one-step command in both languages.
- **Offers that were stuck now reach you.** Features waiting switched off are offered in a better order, a crash in a website or an extension no longer holds them back, and one screen collects the packs.
- **Easier on the eyes and hands.** Windows contrast themes and prefers-contrast were checked in a real window, and scripts now follow Reduce motion instead of smooth-scrolling anyway.
- **Study and exam helpers.** A timed exam in the planner offers exam mode once and arms it only after a yes, paper sessions count as study time, Model UN speeches can open the speech timer, and research briefs link to your Sources.
- **Smaller improvements.** The Actions board can show a Windows notification when a default-branch run goes red (off until you turn it on), Vex is listed under Open with for PDF files, and an interrupted large download is offered a carry-on once.
- **Faster start.** A large settings file is read once instead of twice, and six rarely used modules load after the first paint.

### Fixed
- **Discord uploads work in the Discord panel again.** Dragging a file into Discord failed in strong bypass mode because the upload host was sent through the desync proxy; it now goes direct.
- **The Claude extension can use tabs it opens.** It can attach to a tab it has only just opened, and a tab it opened behind the one in front stays laid out and awake so screenshots work.
- **Ollama no longer starts silently.** It used to launch when you never asked. Now a request opens a question (Start Ollama, Not now, Never ask again), and starting it unasked is off by default.
- **Turkish keyboards.** Ctrl+Alt shortcuts (tab hints, Everything, tasks) work on AltGr keyboards such as Turkish Q, German and French without stealing typing.
- **Searching Turkish text.** Searching for "istanbul" now finds "İstanbul" and "isi" finds "ısı" in history, downloads, Settings, the code library and many more lists.
- **Ctrl+K ranking.** Typing "setup wizard" lists Run Setup Wizard before a feature row of a similar name.
- **GitHub panel and Pull Request Desk.** When GitHub says slow down they keep the saved answer and stop retrying instead of showing errors.
- **Smaller fixes.** The voice command for organizing tabs runs again, the street no longer appears in the saved address label, folder names such as "." and ".." are no longer used as a cache folder, and the toolbar tooltip for Reload reads Yenile in Turkish.

## v52.84.4 (2026-11-06) — Six new tools, your own AI keys, a toolbar that is yours, and 2,000 wallpapers

This release adds six tools people asked for, lets you bring your own AI account, and lets you arrange the top-right toolbar and the sidebar the way you like. Every look now has its own sidebar, and the Wallpaper Store has a built-in online catalogue.

### New
- **Research mode.** Pick some tabs and get a short brief in which every claim is checked against the pages it came from, with the source named. Try: Ctrl+K › Research. (feature: research-mode)
- **In-game overlay.** A small Vex window on a global hotkey, with a guide, Discord, notes and a timer, so you do not leave the game. Try: Settings › Play › Game overlay. (feature: game-overlay)
- **Voice control.** Say a Ctrl+K command or dictate text, in Turkish or English. Recognition runs on this PC and the audio is never saved. Try: Settings › Voice control. (feature: voice-control)
- **Page automations.** Record a few steps on a page and let Vex repeat them on a schedule, asking you before anything that matters. Try: Settings › Extras › Page automations. (feature: page-automations)
- **Share a Space.** Send a friend a workspace's tabs as a `.vexspace` file or a `vex://space` link. They see a preview before anything opens. (feature: share-space)
- **Safe download assistant.** Every download gets a green, amber or red verdict with plain reasons; an amber or red file is never opened for you. (feature: safe-download)
- **Connect an AI.** Use your own Claude, OpenAI, Gemini, OpenRouter or custom key in the AI panel. Keys are stored encrypted by Windows, never synced, and the model lists load live. Try: Settings › AI › Connect an AI. (feature: ai-keys)
- **A toolbar that is yours.** Right-click a top-right button to move it, swap it, or fold it into the three-dot menu, and place any sidebar button there. The address bar shrinks to make room. (feature: toolbar-limit)
- **A sidebar in every look.** Saying yes to the sidebar in setup now gives each look (Chrome, Firefox, Glass and the others) its own styled rail instead of losing it.
- **Sidebar folders match the Start button.** Folders and the home button are one style, spaced just enough, and the rail is thinner. Apps is split into its own groups.
- **2,000 more wallpapers.** A built-in online catalogue of public-domain art and photos (Met, Cleveland, NASA, Wikimedia) that downloads only when you pick one, plus 249 material wallpapers drawn by Vex (marble, wood, fabric and more). The original drawn wallpapers now have Turkish names. (feature: wallpaper-store)
- **GitHub asks how to open.** Clicking GitHub asks "Control Center or GitHub directly?". Right-click it and choose Keep on Control Center, Keep on Direct, or Ask every time. Try: Settings › Personalization › When I click GitHub. (feature: github-open)

### Improved
- **Settings search opens the exact row** and highlights it, even in a group that was hidden.
- **Applying a wallpaper now turns wallpapers on**, so it shows on the home page.
- **Keyboard shortcuts verified in a real window.** The Sessions key works, Ctrl+Shift++ zooms pages, and Ctrl+K works in private windows.

### Fixed
- **Dimming layers cover the whole window** (a bright strip showed in Toolbox and AI news).
- **Back to tab** from a picture-in-picture video now returns to Discord.
- **Ctrl+Shift+G** says plainly why nothing was grouped instead of lightening the window.
- **The toolbar no longer re-lays itself out many times a second** on a narrow window.
- **Toasts stand clear of a rail on the right**, and a button listed in the bar or the three-dot menu is always in sight, in every look and in Simple mode.
- **Safe downloads and the game overlay** are readable on dark looks, and the overlay hotkey no longer opens a tiny window.
- **A wallpaper download that redirects to an unlisted host** is now named in the error.

## v49.89.2 (2026-11-02) — A friendlier setup and Settings, theme packs and wallpapers, and updates that cannot fail silently

Vex looks and feels different on the first day now. Setup asks whether you want a sidebar and a game-friendly mode, Settings shows one short category at a time with a search that finds the exact setting, and you can dress the whole browser with a theme pack, an icon style and a wallpaper that Vex can recolour itself to match. It also warns you before a reported scam site opens, explains why a movie will not play, and a bad update can now undo itself.

### New
- **Theme packs.** Ten ready-made looks that set colours, the window design (tabs, toolbar, panels, how roomy it is), an icon style and, in some, fonts, all in one click. Customize changes a piece, Reset goes back, and the look you chose is never overwritten. Packs follow you through Vex Sync. Try: Settings › Theme packs, pick one, then press Reset. (feature: theme-packs)
- **Icon packs.** Seven icon styles for the whole app: Outline, Bold, Duotone, Soft, Sharp, Solid and Pixel. They switch live, with nothing to restart.
- **Wallpaper Store.** 74 wallpapers drawn by Vex itself, with favourites, recent, search and your own pictures. The New Tab text sits on soft glass plates so the picture shows instead of being darkened, and Vex checks that the text stays readable. Try: Press Ctrl+K, type Wallpapers, pick one and press Apply. (feature: wallpaper-store)
- **Match Vex to this wallpaper.** One big button under the picture recolours the window from the wallpaper's own colours, with an exact Undo. Six switches (New Tab, Tabs, Toolbar and search bar, Side bar and panels, Accent, Everything else) let you match only the parts you want. After Apply, Vex offers it but never does it by itself. (feature: wallpaper-store)
- **Share my look.** Save your colours, design, icons, fonts and wallpaper choice as a small `.vexlook` file or a `vex://look` link. A friend opens it, sees a preview, and can Apply and Undo. Try: Settings › Share my look. (feature: share-look)
- **A setup that asks the right things.** It now asks "Do you want a sidebar?" in the short and the full version; saying no hides the icon rail and the side-panel button in every look, a new Settings switch brings it back, and the looks that suit your answer come first (Show all looks keeps the rest). The full setup has a "Pick a font" step and a Game performance choice (background tabs and panels sleep when a game starts, and local AI frees graphics memory). The Password manager step is gone from the full setup. Place names are suggested while you type your city. (feature: sidebar-visibility) (feature: weather-place)
- **Sidebar folders.** Each group of sidebar buttons (Knowledge, Browsing, Security and privacy, Tools, Chat, Media and games, AI and code, and Apps for the other sites you pin) is one button with its name under it, drawn like the shortcut cards of the New Tab page, in the window's own font, and spread down the rail instead of packed at the top. The Start button is drawn the same way, with its name under it, and the rail is slimmer. Press it and the group opens downward like a Discord folder. Make your own groups with a name, a description (shown as the tooltip), an icon and a colour from your theme; rename, hide or delete them from a right-click menu or Settings › Sidebar; drag buttons into a folder and drag folders to reorder them (a menu does the same from the keyboard). They are on for everyone unless you turned them off; your saved button order and hidden panels are never rewritten. Try: Open the sidebar, press a folder, then right-click the rail and choose New group. (feature: sidebar-groups)
- **Settings, rebuilt.** One category at a time as a short, calm list (13 categories). Long explanations fold behind a ? button, long sections keep later rows under Advanced, and three or more choices become a drop-down. Search lists the exact settings it finds, once each, best name first, in English or Turkish; picking one opens it and lights it up. The new **Developer mode** is one switch: off shows only the main settings, on shows every one (and a search that finds a hidden setting offers to turn it on). Try: Settings, type "theme packs".
- **A toolbar that stays quiet.** At most four icons on the right (Downloads, Profiles, Settings and the Inbox bell when they have something to show, plus a three-dot menu). Everything else waits in the menu, and Settings › Layout › Show in toolbar puts any button back. (feature: toolbar-limit)
- **Help and FAQ.** 48 short, plain answers (default browser, importing, sync, passwords and the Lock PIN, passkeys, privacy, themes, speed, extensions, updates, reset, reporting a problem), searchable, each with a button that opens the right setting. Find it in Ctrl+K, in Settings next to About, and on the last step of setup. (feature: help-faq)
- **"What do you want to do?" in the library.** The All features library opens on twelve tiles (Browse safely, Tabs and speed, Get things done, Study, Game...). New profiles and non-developer mode start with six; nothing was renamed or moved, and the old areas are under By area.
- **This site.** One short menu for everything about the site you are on: site rules, cookies, clear data, fix, zoom, blocking, translate, Boost, pin, remind, watch, save. Open it from Ctrl+K, a right-click on the site icon or the site panel. (feature: this-site)
- **One Inbox, one Reminders tab.** The bell, Ctrl+K › Inbox and Needs me all open one Inbox window with three tabs: Notices, Things I saved and Waiting on me. The Clock panel has a Reminders tab that lists what will remind you and adds one. All your old items stay. (feature: inbox-unified)
- **Warnings for dangerous sites.** Before a site on a list of reported phishing and malware sites opens, Vex warns you. The list is kept on your computer, updated once a day, and checked there; none of your addresses are sent. Settings › Privacy & security has a test page. (feature: threat-list)
- **"Why isn't this playing?"** For Netflix, Spotify, Prime Video and similar sites, Vex checks the video-protection module, the build and the page's own error, repairs what it can (check again, re-download the module, clear one site's saved player data) and says honestly when only the person who builds Vex can fix it. In Settings › Video and music playback, Ctrl+K and the FAQ. (feature: drm-help)
- **Unblock centre.** When a page fails to load the way a block does, a bar offers to open just that site through encrypted DNS, a split handshake or the ByeDPI helper (no admin rights). Vex remembers which way worked per site; the Unblock centre lists the sites with a switch, Test now and Forget. (feature: unblock-centre)
- **Better extensions.** Extensions can now read your history, bookmarks and most-visited sites (never change them, never from private or Tor tabs), see requests before they go and their headers, redirects and errors (watching only), so Vimium's history search, SingleFile and tab managers get their data. The store and install dialog now say plainly what works. **22 more Chrome Web Store extensions** are in the store, each installed and opened in a test profile.
- **More from the creator.** A window in the Library, Ctrl+K and Settings listing the maker's public GitHub projects with stars, filters and sorting. It ships with a snapshot; GitHub is contacted only when you press Refresh. (feature: maker-repos)

### Improved
- **Much more of Vex is in Turkish.** The setup wizard and tour, Settings switches, right-click and tab menus, dialogs, the New Tab cards, Clock, Memory and Inbox panels, the job picker (all its professions and tools), medals and Ctrl+K screens, about 550 notices and Windows notifications, the pages Vex shows when it stops a site, every Settings category with its folds, privacy lists and dialogs, the extension manager, toolbar menu, store and install screens, and the questions, prompts and tooltips of Vex's panels (plus the Windows taskbar entries). "Not set" no longer shows half-translated as "Not ayarlandı". A few developer reference tools are still English.
- **Ctrl+K puts what you named first.** A command named what you typed, in English or Turkish, now comes first ("ayar" lists Ayarlar first), and a learned shortcut word can no longer bury it.
- **Easier to use with a keyboard and a screen reader** in the setup wizard, place suggestions, Settings search and ? buttons, theme packs, the Wallpaper Store and the toolbar menu.
- **Readable on every theme.** Placeholders, the logo, accent marks and the Notes panel meet contrast rules on all 62 themes and the ten packs (measured). The Vex mark in the toolbar takes the theme's colours, so it is readable on light themes. Dropdown lists now use the theme's colours.
- **Calmer look.** Soft shadows on menus, dialogs and cards, gentle hover easing (off with reduced motion), and a sidebar rail with 18 px icons and readable group headings.
- **Sleep moon on tabs** shows on not-loaded tabs too, survives narrow tabs, and folded groups say how many tabs sleep. Tabs no longer shrink to one letter (72 px minimum).
- **The New Tab search bar** shows one rounded focus ring instead of a square outline inside the pill.
- **Update problems are visible.** A sync failure in the status box shows in your language and can be closed.
- **Updates, step by step.** "Update now" can no longer do nothing silently: a downloaded update survives a restart and installs when you quit, a failed install is reported, and every step goes to Settings › About › Update log. A copy run from a folder (like `dist\win-unpacked`) updates in its own folder, unless an installed Vex exists, in which case that one is updated and the cover says so. A new version that fails to start twice in a row is replaced by the previous version's saved installer, once, and Vex says so and does not offer that version again.

### Fixed
- **The Stop button no longer throws an error on a tab that was only just opened.** A page that is not ready yet has nothing to stop; any other error is still shown.
- **Extension popups no longer run off the screen.** Opened from the far-right extensions menu, Dark Reader and others came up with most of the window past the screen edge. The popup now opens under the button you pressed and stays inside the Vex window and the screen (above the button if there is no room below), and Stylus's popup opens under its button instead of mid-screen.
- **2FA codes are no longer offered as new passwords**, and the saved-account chooser no longer opens over code boxes (found on the Riot account page).
- **Extensions whose files start with a byte-order mark** no longer fail with a JSON error, and a failed unpack leaves no half-written folder.
- **Apply in the Wallpaper Store now turns wallpapers on.** With the "show on the New Tab" switch off, the picture was saved and never seen; Apply switches it on, and the "Applied" line is in Turkish too.
- **Opening a result of the Settings search shows what Vex had hidden, and lights it up.** A section hidden because its feature is off (the wallpaper section, for one) opened as the top of the wrong category; it now opens, and the section or the single setting is framed for a few seconds.
- **The wallpaper that looked like it did not apply.** The store says how much of the picture is visible, offers "Show more of it", and has a one-click Turn on when wallpapers are off. A saved wallpaper now shows on a New Tab opened early, and a dark picture on a light page is no longer shaded to near black.
- **Matching a wallpaper changes only the part you switched on.** Before, turning on the New Tab alone recoloured the whole window, and some panels showed unreadable text.
- **Georgia is a font, not a country.** The setup no longer translates font names (it showed Gürcistan).
- **Setup:** the Graphite theme no longer gets the wrong colours; Skip on the sidebar question no longer picks looks; with the sidebar off, the starting-point step is skipped; the progress header is one line instead of 25 dots.
- **Settings search** finds the exact setting ("theme packs" finds Theme packs, not unrelated sections), and Settings sections no longer cut off their last note.
- **Toasts no longer land on top of the first-use card.**
- **Theme packs:** a private window keeps the design of the window it came from; the picker no longer says "applied" after a failure.
- **GitHub passkey sign-up** no longer ends with "Passkey registration failed" after the passkey was saved.
- **Discord's microphone bar** no longer stays on while you are silent (fingerprint noise is skipped on discord.com in Vex; Tor pages always keep it).
- **The bare `f` key hints** that put letters on every page and stole a site's own `f` (such as fullscreen on YouTube) are gone; Ctrl+Alt+I hints stay.

### Known limits
- **The auto-update fix only helps from the next update on.** Install this version by hand with the installer; after it, "Update now" and the automatic way back are in place.
- The update fix has only been tried with a stand-in installer, not a real published update.
- Turkish is not complete: some developer reference tools are still English.
- The Unblock centre cannot beat every block.
- Vimium, Reddit Enhancement Suite and Wappalyzer's new abilities have not yet been tried in a real window.

## v42.97.3 (2026-10-30) — An on/off switch for every feature, and Mouse gestures can be turned off

### New
- **An on/off switch for every feature.** Settings > Feature switches lists every feature of Vex with its own switch and a search box, and each feature's own Settings section starts with the same switch. A feature that is off loses its Settings section; nothing you made with it is deleted. Turning one off shows where to turn it back on, with an Undo. The link address bar, the page load bar, page scrollbars, print preview and interface sounds could not be switched before and now can. Features that keep Vex running (saving settings, the storage ledger, your data) are listed as "Always on".
- **Mouse gestures has its own switch.** "Mouse gesture editor" only chooses what your custom strokes do, so turning it off left the built-in strokes working. The new "Mouse gestures" switch stops every stroke, and the checkbox in Settings > Browser follows it.

### Changed
- **The page hook that finds closed shadow roots is now a Proxy of the browser's own function**, so a page cannot tell it from the native one. This was tried against the Cloudflare "Verification failed" (error 600010) on the chess.com sign-up; it did not fix that yet.

## v42.74.8 (2026-10-29) — 3D Aim Trainer Quick Play works: a game can be picked, and no picture-in-picture button appears over videos you cannot see

### Fixed
- **Sites that call Google's tag script without checking it no longer break.** Vex blocks Google Tag Manager and Analytics, and a page that then pushes to `dataLayer` or calls `gtag` without checking that the script loaded threw an error and stopped. On app.3daimtrainer.com/quick-play no game could be picked, because the click handler died on `dataLayer.push`. When Vex blocks such a script it now gives that page an empty `dataLayer` and `gtag` that do nothing, and still sends nothing to Google. Checked in the real app: picking a game and pressing Skip now reaches the exercise list. Try: Open app.3daimtrainer.com/quick-play and pick a game.
- **No picture-in-picture button over a video you cannot see.** Vex offered its blue PiP button for any video on the page, even one hidden underneath a full-window screen, so on app.3daimtrainer.com/quick-play blue squares appeared in empty space wherever the pointer went, and pressing one showed the hidden video. A video that is faded out, or that sits under a solid layer much bigger than itself, now gets no button. A normal visible video, and a player with its own click-to-pause layer, still get it. Checked in the real app: before, the button showed at 5 of 6 pointer positions over the hidden videos; after, at none. Try: Open app.3daimtrainer.com/quick-play and move the pointer around.

## v42.67.2 (2026-10-28) — Vex uses far less memory: the interface window, the ad-blocker and Settings

### New
- **The Claude extension can browse for you, with a switch you control.** Settings > Extensions shows "Allow it to control other tabs" on the Claude card, off until you turn it on. When it is on the extension drives your tabs through the browser's real debugging protocol (reading pages, clicking, typing, screenshots). Every tab it holds shows a bar with its name and a Stop button; Stop, closing the tab, turning the switch off or removing the extension lets go at once. It never reaches private or Tor tabs. The first time an extension tries to drive a tab with the switch off, Vex asks you in its own box (once per ten minutes), and Allow turns the switch on; before, it just failed and Claude sat on "Working". Try: Ask Claude to open a website and press Allow.
- **Tab groups, history and screenshots for extensions.** An extension can now make, rename, colour, move, collapse and ungroup Vex's own tab groups, go back and forward in a tab, take a screenshot of the visible tab, and navigate a tab without losing its history.
- **The extension's side panel opens beside the page.** Claude's panel docks to the right of the tab it was opened for, remembers its width, can be dragged wider or narrower and closes with its button. It follows its tab, not the whole window.
- **Claude can sign in.** The extension's sign-in (chrome.identity.launchWebAuthFlow) now works: Vex opens the sign-in page in a hidden window in the extension's own session and finishes when the page is sent to the extension. It uses the account you are already signed in to in Vex; if you are not, the extension says so and its Log in button opens the login page.
- **A website an extension names can message it.** Extensions can say which sites may talk to them (Claude names claude.ai). Electron never delivered those messages: every one failed with "Receiving end does not exist", so Claude's panel said "Can't reach the Claude extension" and the claude.ai login page could not hand the sign-in back. Vex now delivers them, only for sites the extension's manifest names, never in private or Tor tabs. Try: Open Claude's side panel on a page.
- **Extensions can talk to programs on this computer, behind a switch.** "Allow it to talk to programs on this computer" on an extension's card (off until you turn it on) lets it start the programs their installers registered for it, as Claude Code's browser bridge is for the Claude extension. Vex only starts a program whose registration names that extension, and stops every one the moment you turn the switch off, remove the extension or quit.

### Changed
- **The interface window starts with less than half the memory.** Every module that adds a Settings section used to draw all the sections registered so far while Vex was still starting: about 18,000 hidden page elements and a pile of leftovers. Sections are now drawn when you open Settings. In a fresh packaged Vex the interface window went from 266 MB to 130 MB, and Vex as a whole from 581 MB to 447 MB. Vex also finishes starting much sooner (the start-up test went from 18.0 s to 4.6 s). Opening Settings for the first time takes about 80 ms longer; everything in it, including the search and the Turkish headings, is the same.
- **Settings gives its memory back when you leave it.** A minute after you close Settings its sections are taken out of the page (about 57 MB), and opening it draws them again. Checked over repeated opens: nothing piles up.
- **The ad-blocker no longer keeps a heavy copy of its lists in memory.** After the first start, and after the weekly refresh of the filter lists, Vex kept the freshly parsed lists until the next restart: about 100 MB in the main process. It now uses the compact form saved in its cache (the main process's script memory 30 seconds after start went from 123-135 MB to 32 MB). It blocks the same requests as before.

### Fixed
- **The Claude extension's toolbar button works again.** Clicking it said "Claude did not get the click: Failed to start service worker". Its background script reads browser features Vex did not have (tab groups, the debugger, side panels, offscreen pages, sign-in) and stopped as it loaded. Vex now provides them (see New): the extension starts, and the button opens its panel. This helps any extension that asks for these permissions. Try: Click the Claude button on the toolbar.
- **Claude can open the tab it works in.** Asking Claude to "open youtube" stopped at "Opening youtube.com" because it opens its working tab with a new window at chrome://newtab, which Vex refused, and Vex's answer did not list the tab it opened. It now opens Vex's New Tab page and says which tab it is. Try: Ask Claude to open a website.
- **Claude's tasks can start.** Every task ended "anchor tab group not established": Electron counts the side panel's webview as a tab, so the panel's messages to the extension arrived with a tab, which Claude's worker refuses (Chrome's side panel has none). Vex now leaves the tab out for the pages the extension names as its side panel. Try: Ask Claude to open a website.
- **Claude's panel works: "open youtube" opens YouTube.** The extension's background script asked for its feature flags without two headers its own pages send (`anthropic-client-platform` and `anthropic-client-version`), so the server answered that the panel's claude.ai view was off, and the worker's answer overwrote the panel's "on". The panel then refused its own messages and every task ended "anchor tab group not established". Vex now adds the extension's own two headers to that one request when they are missing. Checked in the real app: the panel was asked to open YouTube through its chat box, and the tab ended on youtube.com. The first start after updating can take about a minute and a half before Claude's tasks work, while the old answer expires. Try: Ask Claude to open a website.
- **Notices no longer cover the Claude panel's message box.** A notice such as "Restored what you had on…" appeared in the bottom-right corner, right on top of the box you type into in the Claude side panel. The notices now stay beside the panel. Try: Open Claude's side panel and wait for a notice.

### Checked
- Measured on packaged builds of Vex, twice each, and in the real app: close and reopen Settings five times, in English and Turkish, with the search.
- All 18,097 tests pass under Node 22, with the source check, lint, types, the smoke test and the UI check (1,636 seconds, clean).

## v41.59.4 (2026-10-26) — Payment cards, a smarter Ctrl+K and Settings search in both languages, and interface sounds that no longer go missing

### New
- **Payment cards.** After you pay on a site, Vex asks "Save this card?" and keeps the number, the name and the expiry. On another payment page, click the card number box and pick a card from the small list under it: the number, name and expiry are filled and the cursor moves to the security code box. The security code (CVV) is never read, saved or sent: you type it at each payment, as card networks require. Cards are kept in one file encrypted by Windows, on this PC only, never synced, never used in private, Tor or routed tabs or on plain http pages, and covered by Lock Vex. Try: Pay on any shop, press Save when Vex asks, then open another payment page and click the card number box. (feature: payment-cards)
- **Add cards by hand, and use them where Vex does not recognise the form.** Settings > Payment cards and Ctrl+K > Payment cards add, edit and delete cards. On a checkout Vex did not recognise (many keep their boxes inside another site's frame), click the box and press Type number, Type name or Type expiry; Copy number keeps the number on the clipboard for 30 seconds only. Right-click a box and choose "Fill a saved card…". Try: Press Ctrl+K, run "Payment cards", click Add a card. (feature: payment-cards)
- **Ctrl+K and the Settings search understand both languages, and what you mean.** Type in English or Turkish and get the same results; synonyms ("upgrade" finds updates, "gizlilik" finds Privacy), plurals, endings and a slipped key ("bookmrks") all work, and every word you type must be found. Settings now ranks its sections (the name first, then keywords, labels and the text), shows the matches as a list on the left instead of leaving it empty, and "update" now puts the sections about updating Vex first, not Privacy Hardening. Try: Open Settings and type "update", then type "güncelleme".
- **Interface sounds have a style, a pitch and a button-press click.** Settings > Sounds now offers five styles (Soft, Mechanical, Bubble, Arcade, Glass), a pitch slider next to the volume, a switch for clicks on button presses, a Hear button for each sound, and a reset. Try: Open Settings, find Sounds, pick Mechanical and type in the address bar. (feature: ui-sounds)

### Changed
- The Universal Form Fill text no longer says cards are never stored: its profile still holds no card details, and saved cards are a separate feature.

### Fixed
- **The click sound no longer goes missing.** A mouse button released over a web page left Vex believing it was still held, the typing click was refused whenever a page held the keyboard focus, and the first sound after Vex started was scheduled on a clock that was not running yet. All three are fixed.
- **Typing in the New Tab page's search box now clicks like the address bar does.** The page lives in its own frame, so Vex's own key listener never heard it.
- **Ctrl+K no longer drops every tool result when a tool lists its keywords as one string** (found in the real app: "join is not a function").

### Checked
- The card flow was driven in the real app with real mouse and keyboard input: save, the encrypted file, the chooser, the fill, typing into an unrecognised page and Settings. 25 of 25 checks passed.
- The sounds were driven in the real app: typing in the address bar and in the New Tab search box, a button released over a page, all five styles and the Settings group. 14 of 14 passed.
- All 18,081 tests pass under Node 22, with the source check, lint, types, the smoke test and the UI check (1,633 seconds, clean).

## v41.19.3 (2026-10-25) — Vex's own viewers for PDFs, pictures, video and sound, documents and folders, a smart dark mode, a print preview, and the Vex Extension Store

### New
- **PDFs open in a viewer of Vex's own.** Instead of Chromium's viewer: thumbnails and an outline, search, zoom and fit modes, single page, scroll and two-page views, rotate, a presentation mode and a password prompt. It follows your theme and look, is clearly different from the browser's, and the tab keeps the PDF's own address.
- **Mark up a PDF and fill in forms.** Highlight, underline, strike through, draw, add text notes, shapes and a signature, with undo and redo. Forms can be filled in too. The result is saved as a copy, never over the original.
- **The PDF viewer remembers your page and zoom for each file,** on this PC only and never in private or Tor tabs. A switch in Settings turns the viewer off, and "Open in the browser's viewer" is always there.
- **A picture you open on its own opens in Vex's image viewer.** Fit, actual size and fill; zoom and drag; turn and flip; a details panel (size, type, colour profile, and the camera and place when the picture says, shown only here); copy and save; the pictures next to it in the same folder with a slideshow; full screen; and a crop and resize that saves a new copy. The picture is never changed. Switch it off in Settings > Image viewer.
- **JSON, XML, CSV, Markdown, logs, source files and view-source pages open in a viewer of Vex's own.** JSON and XML are a searchable, foldable tree; CSV is a sortable, filterable table; Markdown is rendered with its contents; everything else is numbered, coloured lines with wrap, search, jump to a line and a follow mode for a growing log. Big files stay light because they are read in the background. Switch it off in Settings > Document viewer.
- **A folder opens in a page of Vex's own,** instead of Chromium's plain "Index of" list: sort by name, size, type or date, filter as you type, details, list or large-thumbnail views with real picture thumbnails, a preview pane, folder sizes on request, rename, new folder and delete to the Recycle Bin, copy path, show in File Explorer, drag a file out, This PC with its drives, and recent folders. It opens only for an address you type, a bookmark or a link inside Vex, never for a link on a web page, and not in private or Tor tabs. A program, script or shortcut is never opened by a click or Enter. Switch it off in Settings > Folder browser.
- **Videos and sounds you open as a document play in a player of Vex's own,** in your theme: seek bar with preview, speed 0.25 to 4, A-B loop, frame stepping, a picture of the frame, picture in picture, subtitles (.srt, .vtt, .ass) with size, colour, position and delay, chapters, media keys, night mode and a place kept per file. Sounds get cover art, a spectrum and a queue of the folder. A format Chromium cannot decode now says so, with Open with Windows and Download.
- **Word, Excel, PowerPoint, OpenDocument, RTF and e-book (.epub) files open in a viewer instead of being downloaded:** documents with headings, tables, pictures, comments and tracked changes; spreadsheets as a fast grid you can sort, filter, search and save as CSV; slides with notes and full-screen mode; and a book reader with contents, text settings, search, highlights and where you stopped. Macros are never run and nothing is sent anywhere. "Download original" is always one click away, and Settings > Documents and e-books turns it off.
- **Quick look for downloads.** Press Space on a finished download (or use the eye button or right-click) to see what is inside it without opening another program: pictures, the first pages of PDFs, text, JSON, tables, Markdown, audio, video, the names inside archives and the text of Office files. Left and Right move between downloads, Esc closes, Enter opens with Windows. Programs are never run from the preview.
- **Dark mode for websites that turns light sites dark from the first frame** instead of inverting them: photos and logos keep their look, pages that are already dark are left alone, and it follows a site's own dark switch. Choose Off, Per site or All sites except a list in Settings > Appearance, with brightness, contrast, sepia, a preview and Dark Reader left in charge when it is installed. The old filter remains as Simple invert.
- **Print preview.** Ctrl+P shows the pages as they will print, with the options beside them: printer, copies, pages, pages per sheet, orientation, paper, scale, margins, background, headers and footers, colour and a simplified copy. Print sends exactly those choices, and Save as PDF writes the rendered file where you pick.
- **Hover a link and a slim bar at the bottom-left of the page shows where it goes,** with the real domain in bold, a mark for links to other sites, and a warning for look-alike addresses or `name@host` tricks.
- **A slim progress bar under the toolbar replaces the spinner in the middle of the page** while a page loads (one per tab; a still line with Reduce motion).
- **Optional slim scrollbars on websites** (Settings > Appearance, off by default, with a per-site list): thin scrollbars in your theme's colours that never override a page's own.
- **The Vex Extension Store.** A hand-picked shelf of 39 extensions (YouTube, privacy, dark mode, developer tools, media and more), open from the Extensions menu, Settings > Extensions, or Ctrl+K > Open the extension store. Every card says whether the extension works fully or partly in Vex and why, and Add installs it from its real source: the Chrome Web Store with the package signatures checked, or the publisher's own GitHub. Vex hosts no copies, so the developers' licences and updates stay theirs. It includes Ambient Light for YouTube, SponsorBlock, DeArrow, Return YouTube Dislike, Enhancer for YouTube, ImprovedTube, Dark Reader, Stylus, Refined GitHub and more. Paste any Chrome Web Store link or id into its search to add another one. Try: Ctrl+K, type "extension store", search "ambient", Add.
- **"Did you know?" in the Library.** A new category of 45 questions about features most people never think to ask for ("Can Vex read a page out loud?", "Can I send a tab to my phone?", "Can I see everything a site has stored about me?"). Each has a short plain answer, where to find it again, and a Try it button that runs it. A mark shows the ones you have not tried yet, and the Library search finds them in English and Turkish. Try: open the Library and choose Did you know?.
- **Interface sounds, on by default.** A soft key click while you type in the address bar and Ctrl+K, a clear tick when the pointer enters one of the browser's own buttons (toolbar, sidebar, tabs, bookmarks bar; never page content), two rising notes when a tab opens and two falling ones when it closes. They stay silent in Game mode, meetings, Focus sessions, a hidden or background window, while you drag, and at the quiet hours you set. Switch each kind off or change the volume in Settings > Sounds. Try: hover the toolbar, type in the address bar, open a tab.
- **Incognito in one click.** A mask button now sits in the toolbar in every look; Ctrl+K > New Incognito Window and Ctrl+Alt+N open the same window. Every incognito window says once, in a slim bar at the bottom, that it keeps no history, cookies or logins after you close it, and that it does not hide your connection.

### Changed
- **Vex AI is redesigned.** A calm, flat panel in your theme's own colours and font, with the same look in every colour theme and every browser look (checked for readability in all 69 themes). Your questions are tinted blocks and the answers are plain text, with copy, save and retry under the answer instead of over it. Code blocks have a bar with the language and a Copy button. One composer card holds the text box with who answers, which tabs it reads and how the agent asks right under it, and its menus open inside the panel instead of running off the window. Typing dots show while it works, errors have a clear block with Retry, and the empty chat is friendlier. The skins no longer lay a texture over the panel, there are no emoji-like glyphs left (triangles, arrows and the star are drawn icons, and a persona with an emoji icon shows the default mark), and the Ctrl+J quick prompt, attachment chips and the agent's cards match. The AI panel is now translated into Turkish, and with Larger text on it no longer starts too low under the toolbar.
- **Closing the last tab closes the window, as in other browsers.** Ctrl+W, a tab's X or a middle click on the only open tab used to open a new tab in its place, so there was no quick way to close Vex. Now the window closes (Vex goes to the tray instead if that is how you set up the close button), and Reopen closed tab still brings the tab back. Closing a tab through a bulk command never closes the window. Try: close all tabs but one, then press Ctrl+W.
- **Tor and incognito are no longer mixed up.** The Tor button is an onion, and now shows in the Firefox, Chrome and Safari looks too. "Private routing" is now called **Route all of Vex through Tor or a proxy** everywhere. Its confirm box says it stays on after you close Tor or restart Vex, and that every new incognito window goes through it; while it is on, incognito windows say "Everything in Vex, including this window, is going through Tor". Opening an incognito window never starts Tor by itself.
- **Closing Tor no longer silently comes back.** If you cancel the Tor progress window while all of Vex is set to Tor, Vex offers a Go direct button, because every page you open would start Tor again.

### Fixed
- **Vex no longer flashes the default theme when it opens.** Every start showed the cream default theme and the Classic look, then your theme, then your look, because the window painted before the scripts that apply them had run. Vex now remembers how its window looked and paints that from the very first frame (measured in a real window: after a reload every frame is already your look). Try: pick a dark theme and the Firefox look, then restart Vex.
- **An incognito window now has your theme and your look, and no longer flashes a dark box first.** It opened in the default cream theme whatever theme you had chosen, because a private window keeps its own storage and was told only the look. It is now given the look and theme of the window it was opened from, paints them from its first frame, and is shown only once it has painted. Try: pick a dark theme, then click the Incognito button.
- **A new tab no longer flashes white before the New Tab page appears.** In a dark theme the page area was a white screen for a moment (150 ms and more, measured in a real window) until the New Tab page painted. It now shows the theme's own base colour straight away, and so do the sidebar's web panels (Discord, WhatsApp, Spotify and the rest) when you open them.
- **A page can no longer stay stuck on "loading" with a Stop button that does nothing.** When a page kept a request open after it had drawn, the spinner stayed over it, the toolbar stayed on Stop, and pressing Stop did nothing, though everything else worked. Stop now ends Vex's loading state at once, as in other browsers, and a watchdog clears a loading state whose "finished" signal never arrived.
- **Settings could rarely open with the section menu as chips although you had chosen the list on the left.** Changing the layout asked for the menu to move, and the second step of that move was sometimes never made. It is now asked for again until the layout is done.

### Checked
Opened in the real app in a throwaway profile: the store (search, the real install consent box, Installed and Remove, a pasted link, the Firefox and Glass looks and Turkish); 33 of its extensions installed and tried on their target sites, with the ones that did not work left out; the sounds (29 checks: defaults, one sound per event, silence in each quiet mode, 2 ticks for a sweep over 11 icons); the Incognito button in all six looks without overlap, opening a real incognito window with its bar, and no Tor process started. Not heard by a person: how loud and pleasant the sounds are, and the Tor and proxy versions of the incognito bar, which only unit tests cover. The viewers were opened in a real packaged build in a throwaway profile: 23 kinds of file (PDF, pictures, JSON, CSV, Markdown, text and logs, video, sound, Word, Excel, PowerPoint, e-books, a folder), from the web and from this computer, each in its own viewer with the tab keeping the file's own address, in the Firefox look and a dark theme; the Quick look, print preview, dark mode, load bar, link bar and slim scrollbars were driven with real clicks and keys. That found and fixed, before release: a folder that opened as a plain list, a folder page that could not load its files, a print preview that could not be closed, Quick look that could not play sound or video, and a Word file opened from this computer that froze the whole app. Not yet checked in the real app: playing a streaming or DRM video (the player never touches those), a real printer, Tor and private tabs for each viewer (checked in tests only), and Turkish on screen for each viewer.

## v37.90.9 (2026-10-24) — PDFs open in Vex again, on the newest security release of Electron

### Fixed
- **A PDF opened as a blank dark page.** Every PDF, from any site, showed an empty dark tab instead of the document. Vex's own page scripts were running inside the built-in PDF viewer and changing the viewer's own objects, which stopped it drawing anything. They now leave the viewer alone. Try: open any PDF link in a tab, for example a school or government document; the page, the thumbnails and the toolbar (zoom, print, download) appear as in Chrome.

### Security
- **Vex runs on the newest security release of its Electron (42.11.18, still Chromium 148).** The version it shipped with had eight published problems, among them website permission checks (USB and other devices, pointer lock, opening other apps) being credited to the wrong site, and a cookie rule not applied to windows opened from links. The two network libraries Vex uses (undici) are updated for three published problems as well.

### Checked
Opened in the real app, on the new Electron: an eight-page Turkish regulation from a school site and a one-page test PDF, both drawn in full with their thumbnails. Found by taking Vex's page scripts away one at a time until the PDF drew; two of them were each enough to break it, and a new test fails without the change. The tests that read those two scripts all pass.

## v37.85.6 (2026-10-23) — The toolbar AI button is just an icon, and Settings no longer ends up with the wrong menu after it opens

### Changed
- **The AI button in the toolbar is an icon like the buttons beside it.** It showed the icon and the word "AI" next to it. The word is gone; hovering still says "Toggle AI Panel", and screen readers read it as "AI panel" (in Turkish, "Yapay zekâ paneli"). Checked in all six looks.

### Fixed
- **Settings could finish opening with the section menu in the wrong style.** Opening Settings places its blocks once, after the sections have filled in. When that last placement had to change the menu (chips or a list on the left) or the number of columns, it did not finish the job, so chips could show where you had asked for the list, or the other way round. It now keeps placing until the layout is done, and on a slow computer, where filling in the sections takes seconds, the blocks are put in place every so often meanwhile instead of staying over each other until the end.

### Checked
The tests for the layout hold (one new), and the UI check, which now waits for the Settings layout to be placed before it measures, and the Settings layouts with the processor slowed three times: the overlaps and gaps that appeared there are gone (eleven layouts, nothing flagged).

## v37.84.8 (2026-10-22) — Bring your things from another browser in the setup wizard, and the rest of Vex in Turkish: release notes, feature library, messages and Windows dialogs

### New
- **The setup wizard offers to bring your things over from another browser.** A new step right after the welcome (also in the short version) opens the importer for bookmarks, history and saved passwords, and says why websites still ask for one sign-in: browsers keep their signed-in sessions to themselves and Vex never reads another browser's cookies or password store, but with your passwords imported that sign-in is one click. Try: Press Ctrl+K, run "Setup wizard", and look at step 2.
- **Passwords from Opera GX and Opera.** The importer's password section lists them with their export steps (opera://settings/passwords, then Export passwords). Any exported file was already accepted; the list just did not offer them. Try: Press Ctrl+K, run "Import from Another Browser", and open the list under Passwords.
- **Release notes in Turkish, for every release.** When Vex is in Turkish, the update cover, the "What's new" card and window, the Welcome back guide and the new-features pop-up show the notes in Turkish. All 349 releases since the start are translated, so someone coming back after a long time reads the whole history in Turkish. A test checks every release keeps its bullets, feature tags and code. The GitHub release page of each new version also carries the Turkish notes under a "Türkçe" heading. Try: Set the language to Türkçe, press Ctrl+K and run "What's New", and check the newest releases are Turkish.
- **The rest of Vex is in Turkish too.** The Feature Library (every feature's name, what it is for and how to use it, 1,316 texts), the messages the background process shows when something goes wrong (1,231, such as "could not open this file"), and the native Windows dialogs (file pickers, "Vex stopped responding", the microphone question) are Turkish when Vex is. The installer was already multi-language; the words Windows shows for Vex in Default apps follow it now. A Turkish README (README.tr.md) is new. Websites' own text cannot be translated by Vex; use the page translator for those. Try: Set the language to Türkçe, press Ctrl+K, open the Feature Library, and check a feature's steps are Turkish.
- **Sidebar buttons can be dragged.** Press a button, move the mouse a few pixels and a line shows where it will land; let go to drop it. A plain click still opens the panel, Escape puts it back, and it is the same order Settings › Sidebar edits. Try: Drag the Clock button above Notes in the sidebar.
- **The Queue explains how to set it up.** It was already off for new setups, and it is still only on the sidebar if you turn it on. Open it and it lists the steps (a Telegram bot, your Telegram number, the free Worker, a test message), opens the step-by-step guide, and has a form for the Worker's address and read secret. Try: Settings › Sidebar › show Queue, then open it.
- **Check for updates in Developer.** The Developer panel and dashboard have the same Check for updates as Settings › About. Try: Settings › Developer, then Check for updates.
- **The last English corners are Turkish.** The unlock screen of an encrypted profile (its title, text, buttons and the wrong-passphrase answers, taken from the language Vex was last in), the "site can't be reached" page (what happened, what to try, every button), quick capture (the box and its answers), the pop-out toolbar and the floating video window. In a Turkish Vex, summaries come in Turkish unless you set the reply language yourself (chat and mail still follow the text you write in). Try: Set the language to Türkçe, open a site that does not exist, and read the page.

### Changed
- **The new-tab button follows your last tab.** It used to sit at the far right of the strip. The empty part of the strip can still be used to drag the window, and the window buttons stay at the right. The Safari look keeps its tabs filling the bar. Try: Open three tabs and check the + is right after the third.
- **Work is part of the Toolbox.** Work was a sidebar button with the same briefcase as the Toolbox. Its job strip (who you are set up as, Ask Vex AI, this job's reminders, a sticky note and the weekly review) is now the top of the Toolbox, your tools are the "For your job" shelf below it, and the Work button is gone. Try: Open the Toolbox.
- **Settings opens faster.** It redrew about thirty sections before it could paint, and placed its blocks again after each one: measured in the real app, a re-open now reaches its first paint in about 0.9 s (it was held back by two rebuilds of the category menu and thirty page layouts), the long pause near the end of an open is gone, and the first open of a session takes about 1.2 s. The rest is the browser laying out a page of 18,000 elements; going lower would mean keeping Settings drawn while it is closed. Try: Open Settings, close it, and open it again.
- **Settings sections come in a sensible order.** Look and layout first, then your start page and profiles, privacy and sign-in, how the browser behaves, AI, accounts and sync, and last data, Vex's health, Developer and About. The category menu follows it. Try: Open Settings and read the category menu.
- **The selection bar offers what fits the text.** Highlight an error and you get Debug; a long text gets Summarize; text in another language gets Translate; nothing gets all five. It decides in microseconds, so the bar appears as fast as before. Try: Highlight a sentence, then an error message.

### Fixed
- **Settings grew a little every time it was opened.** Three sections (AI spend cap, AI money, AI routing) added a listener each time Settings opened, and each one kept the section it had drawn in memory for good: about 65 elements and 11 listeners per open. They keep one listener now, and opened 24 times Settings no longer grows at all. Try: Open and close Settings a few times, then open the Memory panel and check Vex's own memory is not climbing.
- **The importer window was English in Turkish.** Its text, its counts ("3 yer imi") and its messages are Turkish now. Try: Set the language to Türkçe, press Ctrl+K and run "Import from Another Browser".
- **The setup wizard was half English in Turkish.** After choosing Türkçe, the explanations under the headings stayed English on most of the 23 steps (the look choices, memory and privacy, sign-in codes, Cloud AI, Sync, passwords, notifications and the last step), and so did the two choices on the first step. All of them are Turkish now. Try: Press Ctrl+K, run "Setup wizard", choose Türkçe, and step through the whole wizard.
- **Text with a note in brackets stayed half English in Turkish.** Labels such as "Posta (needs your permission)" now translate the note too. Try: Set the language to Türkçe, open Settings, find Brief, and check the Posta row.
- **The blue dot on the bell stayed on.** It now means something new is waiting: it goes once you open the list and returns only for what is added after. Try: Open the bell and close it.
- **The Start Page button stayed blue on other tabs.** It is lit only while the start page is in front. Try: Open a site and look at the house icon.
- **The AI button had lost its icon.** In the browser looks the toolbar squeezed it away and left only the word. Try: Look at the AI button in the Firefox look.
- **AI news in a Turkish Vex.** Turkish stories are kept as well as English by default, once for profiles that still had the old English-only list. Try: Settings › AI news › languages.

### Checked
The tests for each change, the source, type and lint checks, the tab strip measured in real Chromium in four looks with 1, 3 and 30 tabs (the + follows the last tab, the window buttons stay at the right edge, the drag area stays), the Turkish release list and the "What's new" window in the real app, and all 23 steps of the full wizard walked in Turkish in the real app (the first step in English as well).

## v37.26.6 (2026-10-21) — Shorter tabs, and Settings opens as a simple list on the left

### Changed
- **Tabs are shorter.** A tab stops growing at 160 pixels, so with a few tabs open the close button sits next to the title instead of half a screen away. Tabs still share the bar and shrink as before when there are many. The Safari look keeps its equal-width tabs. Try: Open two tabs and check the X is close to the title.
- **Settings opens as one column using the whole width, with the list of sections down the left side.** This is the default for new installs and for anyone who never changed the Settings layout; a layout you chose yourself is kept, and "Back to the default layout" in the Settings layout box returns to this one. Try: Open Settings, then open the layout button and choose Back to the default layout.

### Checked
The tests for both changes, the Settings layouts in the UI check (156 controls in each of three looks, nothing flagged), and the real tab widths measured in Chromium in the default and Firefox-style looks with 1, 2, 8 and 30 tabs.

## v37.21.0 (2026-10-21) — After an update, every new feature with its switch, a cursor of your own, and much more Turkish

### New
- **After an update, a pop-up lists every new feature with its switch.** Each one has an on/off switch, why it is there and what it does, how to use it, and what it reads and sends, with a way into its Settings; the fixes of the update are listed below, each opening to its explanation. Nothing is switched on for you. Try: Press Ctrl+K, run "Show the new features of this update", and flip a switch. (feature: whats-new-me)
- **A cursor of your own.** Pick an arrow, dot, ring, crosshair or star, a colour and a size. It changes Vex's own screens and the New Tab page; a website keeps its own cursors. Off until you choose. Try: Open Settings, find Mouse cursor, pick Ring and a colour, and move the mouse over the left rail. (feature: custom-cursor)
- **A click effect, off until you want it.** Fireflies, ripples, confetti, a shockwave, or Surprise me, which picks a different one each click. It stays still when Reduce motion is on, and Settings says so when Windows has animations turned off (you can show it anyway). Try: Open Settings, find Click effect, switch it on and click anywhere in Vex. (feature: click-effect)
- **The setup wizard comes back by itself.** A short version with a Skip on every step, a month after it last ran (a switch in Settings), and after Vex was uninstalled by hand and installed again. An update never starts it. Try: Open Settings and look for "Offer the setup again every month". (feature: setup-again)

### Fixed
- **Typing in the New Tab search box can no longer lead to Tor without you knowing why.** Searching never started Tor; the route for all of Vex did, and it is remembered after a restart. Clicking Tor or a proxy in Private routing now asks first, and a saved route is announced at every start with a Go direct button. Try: Open Private routing, click Through Tor, and check that a question appears and nothing changes until you confirm.
- **The sidebar button is above the rail it opens and closes.** In the Firefox look it sat far over among the tool buttons on the right; it is now at the left end of the toolbar, right above the rail. Try: Use the Firefox look and look at the top-left of the window.
- **Much more of Vex is Turkish.** Panels such as Clock and Developer, every dialog, menu and toast, and text a panel draws later are now translated, along with several thousand more texts in Settings, the panels and the feature list (what each feature reads and sends), dates and the counts inside sentences. The old release notes and websites stay as they are. Try: Set the language to Türkçe and open Settings, the Clock panel and a dialog.

## v36.69.1 (2026-10-19) — A Welcome back guide, Settings is a gear, and the New Tab page speaks Turkish

### New
- **Welcome back: say which version you used last and see what changed since.** For someone returning after a long time, or on a new computer. It lists the most important changes since the version you pick (or the newest ten if you do not remember), with a Try it button where there is a Settings section to open, a link to the full notes, and an offer (never forced) of Simple mode and, on a Turkish computer, Turkish. It also opens once by itself, in place of the update card, when an update skips eight or more releases, even if "What's new for me" is switched off. In Turkish the whole guide is Turkish except the release notes, which it says are written in English. Try: Press Ctrl+K, run "Welcome back: what changed since I last used Vex", choose a version from the list, and press Show what changed.

### Fixed
- **The Settings icon was a sun.** A long-time user could not find Settings because its rail icon was a circle with rays, the sign for brightness. It is a gear now, in the rail, the shared icon library and the Settings panel's default icon. Try: Look at the bottom of the left rail and check that the Settings button is a gear.
- **Icons that looked alike.** History and Clock and schedules were both clock faces, Privacy and Authenticator were both shields, and Recall looked like a zoom-in. History is now a clock with a back-arrow, Clock and schedules an alarm clock, Authenticator a key, and Recall a magnifier with text lines. Try: Look at the left rail and check that History, Clock, Privacy and Authenticator are four different pictures.
- **The toolbar's AI button wrapped "Yapay zekâ" onto two lines in Turkish.** Its Turkish label is now `YZ`, and its tooltip is translated. Try: Open Settings, set the language to Türkçe, and check that the toolbar's AI button reads YZ on one line.
- **Turkish toolbar tooltips that carry a Ctrl+K hint stayed English.** Eight toolbar buttons have titles like "Downloads · Ctrl+K: Downloads"; each part is now translated. Try: With the language on Türkçe, hold the mouse over the toolbar's Split button and check that the tooltip is Turkish.
- **The New Tab page, its Brief cards and the shortcuts bar were mostly English in Turkish.** The date (it was always English), the weather box, the recent list, the location dialog (country names come from the browser's own Turkish data), the Brief cards ("Sizi bekleyenler", "Günü bitirirken", the "off" messages and their buttons), Yenile and Bölümler, the Add tile, the search box, the shortcut dialog, and the bookmarks bar's "Kısayol ekle" and its editor. Your own content (history rows, shortcut names, page titles) is left exactly as it is. Try: Set the language to Türkçe, open a new tab, and check the date, the weather box and the Brief cards are Turkish. Not every Brief section or Settings page is translated yet.

### Checked
The related tests for each change, the source, type and lint checks, and the real app in Electron: the Welcome back guide with the app's real release list (345 releases) in English and Turkish, the New Tab page in Turkish and English with no console errors, the AI button measured (95 px wide with the old label, 58 px with `YZ`), and the icons drawn and looked at. The toolbar, rail and Welcome back guide were also looked at in the Firefox look in Turkish; the New Tab page and the rail icons at full size were checked in the default look only. The full test suite has not been run on these commits locally; CI runs it after the push.

## v36.56.9 (2026-10-19) — A bad shortcut or bookmark can no longer stop settings from saving, and dialog fields look like the rest of Vex

### Fixed
- **A shortcut, bookmark or history entry the saved list refuses can no longer block every save.** The New Tab page's tile editor accepted text with spaces, `javascript:`, `ftp://` and `mailto:`, the shortcuts bar editor accepted `about:` and the same kinds of text, and bookmarks and history accepted an address over 8192 characters or a bookmark title over 4096. Each of those made every later settings save fail with "Invalid saved URL". Both editors, the bookmark star, "bookmark selected tabs" and history now stop it at the source with a clear message. Try: Click "Add shortcut" at the right end of the bookmarks bar, type a name and `my favourite site` as the link, press Save, and check that it says "That is not a link Vex can save" and keeps the box open.
- **A refused save now says where the problem is.** "Invalid saved URL" gave no way to find the entry; it now ends with the list and the entry number, for example "(bookmarks, entry 2)".
- **Fields in dialogs were the browser's own tiny unstyled boxes.** Chores and bills, Timezone helper, Moderator kit, Writing desk, Syllabus coverage and Reset timers now use the same text boxes and dropdowns as Settings. Checked in real Chromium in the default look; the Firefox look has not been looked at. Try: Press Ctrl+K, run "Timezone helper", and check that the text box has rounded corners and a visible outline when you click it.
- **Reset timers: empty "Day" and "Moment" rows are gone.** Only the control was hidden, so the labels stayed on screen. Try: Press Ctrl+K, run "Reset and season timers", and check that choosing "Every day" shows only Name, How often, Time, Clock and Reminder.
- **Settings > About explains "DRM failed" when Vex is run from source.** That build is not signed, so protected video can fail with nothing wrong; the line now says so. The installed Vex is unchanged.

### New
- **The release hand-check list can carry exact steps.** A changelog bullet ending in `Try: <steps>` shows those words as its "Do this" line in Settings > Release check and in `scripts/release-checklist.js`.
- **The memory gate says what is using the memory when it refuses a build or a full test run.** It lists the five programs holding the most memory, still read-only.

### Checked
The related tests for each change, the source, type and lint checks, and a real-Chromium read-back of the dialog field styles. The full test suite has not been run on these commits locally (the memory gate refused); CI runs it after the push. Not checked: the dialog fields in the Firefox look, and the DRM note on screen.

## v36.49.6 (2026-10-19) — Bookmarking the New Tab page no longer stops settings from saving, and plugin memory can run in the background

### New
- **Plugin memory: "Hide and keep running".** The measuring window used to cover Vex for up to an hour. The new button hides it and leaves a small chip with Show and Stop in the bottom right corner; the measurement carries on, and a message with "Show the result" appears when it finishes. Stop still turns every plugin back on. Checked with real clicks in Electron.

### Fixed
- **Bookmarking the New Tab page broke saving.** The star accepted the New Tab page, but a saved bookmark must be a web address, so every save was refused ("Invalid saved URL" and "Changes could not be saved") and the other settings saved with it were lost. The star now says "Only web pages can be bookmarked" for the New Tab page, Settings and other non-web pages. An existing bookmark of that kind can still be removed with the star.
- **The "First bookmark" medal waited up to 2 minutes.** A saved bookmark now checks the medals at once. The medal pop-up is still shown only at Playfulness "Full", by design.
- **The Now Playing bar kept a closed tab.** Its row stayed, with buttons that did nothing, after the tab was closed while playing. The row now goes when the tab closes, and each row has an X to hide it.
- **First open: the earlier mode is kept across a restart.** Switching the feature off (for example with Minimal Vex) and back on gave "offer" after a restart, even if the choice had been "open".
- **The release script** (`scripts/release.js`) now gives its commit the `Rank:` line the commit hook requires, so it no longer fails at the commit step.

### Checked
The full test suite on the Plugin memory, bookmark and Now Playing commits (1,225 files, 16,814 tests, on Node 22), plus the source, type and lint checks, and a 20-check real-Electron run of the plugin memory window. The first-open fix was checked by its tests, lint and the source check; the full suite has not been run since that last commit. Not exercised on a real profile: a full plugin memory run, because the run on the owner's profile was stopped before it measured anything.

## v36.44.1 (2026-10-18) — Switches that match, a way in for every feature, plugin memory in groups, and weather by postcode

### New
- **Turn on a feature you asked for, knowing what it is.** When you pick a switched-off feature in the Library, Discover, Ctrl+K or a New Tab button, Vex now introduces it first: what it does, how to use it, what it reads, stores and sends, and how to turn it off again. Then you choose Turn on and open, Open settings or Cancel. Nothing is switched on until you say so, the switch is checked afterwards, and what you asked for opens once. If Minimal Vex or a quiet mode holds the feature off, Vex says so and does not override it.
- **Weather by postcode.** The setup wizard, the New Tab "Change location" dialog and Settings now share one place search, with a country selector in Settings. A postcode is looked up in the country you choose (OpenStreetMap), so 34852 in Türkiye finds Zümrütevler Mahallesi, Maltepe, İstanbul, not the Zümrütevler in Bursa. Each result's coordinates are checked before use, you pick from a list, and errors say what went wrong. Names still use Open-Meteo. The postcode you type is sent to OpenStreetMap only when you press Search; the privacy table lists it.
- **Plugin memory in groups.** "Plugin memory" can now turn plugins off in groups of 8, 4 or 2 and read the page once per group, so a Vencord setup with about 60 plugins takes about an hour instead of five. The known-heavy plugins are tested alone. A group that stands out lists its members, which come ticked (in groups of 4) so you can narrow it down. Every plugin is written to a restore record before it is switched and put back after each step, on Stop, on error and at the next start. The list now comes from Vencord's own plugin table, so every plugin that is on, not required and not needed by another one is offered, without any extra Vencord plugin.
- **Missing switches and screens.** Password page check, Update self-test, the release check, "What am I signed in to", the incident checklists, first-use cards, long documents, answer citations and per-site volume each have a real switch in their own Settings section, and "Sign-in: why you were signed out" has a section of its own. Release radar, Weekly note, Tidy stale tabs, the inbox, page actions, Living bookmarks, screen-sharing check and 11 other Library entries now open their real screen instead of a generic Settings link. New command: **Keep This Tab Awake…**.

### Fixed
- **Plugin memory no longer fails on a Discord that went to sleep, or hangs.** A sleeping Discord is offered to be loaded in the background and is held (no idle sleep, automatic refresh or throttling) while a measurement runs; your own sleep settings are not changed. The quick method waited for ever: Electron never returns a heap profile with call stacks about 100 frames deep, which Discord's are, so it now gives up after 30 seconds, says why and points to "One at a time...". Every debugger step has a time limit, and one oddly named plugin no longer fails the whole measurement.
- **Settings sections that failed to build at every start.** Update self-test, per-site volume, long documents, answer citations and the Sign-in section logged "VexSettingsGroup is not defined" many times at each start because a script loaded too late. They build at once now.
- **"Open Autopilot" on the New Tab page did nothing** (and neither did "I have 10 minutes", "Open the timeline" and the smart-bookmarks button). The New Tab page's buttons were forwarded only when their name began with "brief-". They work now, and a test fails if a Brief button is ever left unforwarded.
- **Switches now agree with the feature.** Turning a developer tool, an AI recipe or a workflow feature on or off from Feature usage or Minimal Vex now starts or stops it exactly as its own Settings switch does. Switching one feature off no longer hides the Settings section of the others that share it. A feature you turned on yourself is no longer switched off again at the next start. Modules loaded after start-up now start themselves.
- **A button no longer switches a feature on behind your back:** Play room's "More mini games" asks first. Command shortcut words learn nothing while off. The form assistant never reads a private or Tor tab. "Check now" in the developer loop no longer says "no new failures" while GitHub access is off. The encrypted profile lock keeps change-passphrase and switch-back available while it is switched off but your profile is still encrypted. "Remind me before this ends" refuses private and Tor tabs.
- **Clearer messages:** about 25 messages named a Settings section or command that did not exist (Boosts, Living bookmarks, Usage, Sessions, Backup...). Reopen closed window, Keep Vex on top, Move tab to a new window, the knowledge-base search and the holiday and phrase commands now say which switch is off.
- **The AI assistant was told "there is no command to run" for features that have one.** It now gets the command.

### Checked
On the source: the full test suite (16,754 tests), source, type and lint checks, the boot, restart and 120-run smoke-matrix checks, the UI check, the destination audit over all 564 Library entries, a 25-check real-Electron run of the fixes above, and both dependency audits. On a packaged build: it builds and passes the boot smoke test (the 25-check run was on the source build). Not exercised: Netflix/Spotify playback of this exact installer (the DRM signature is made at publish time), and anything that needs your own accounts (Gmail, Discord, GitHub tokens, Tor).

## v36.25.1 (2026-10-18) — Play room, your companion and one profile

### New
- **One profile hub.** The toolbar profile button and Ctrl+K open the same place for your name, avatar, XP and medals. Name changes stay in sync with your browser profile; switching and managing browser profiles is available inside the hub.
- **Play room:** memory matching, Echo tiles, pixel postcards with PNG export, silly writing prompts, bubble wrap and impossible choices. Collect local souvenirs and earn 5 existing profile points per activity per day, with unlimited replay.
- **A companion you can care for.** Feed, cuddle, play catch, nap and wake your pet. Drag it or use arrow keys to move it, lock its position, and choose its name, species, coat, size and accessory. Hover cuddles are optional. The pet can stay visible with reduced motion enabled.
- **More playful daily challenges** with drawing, stories, pet time and imagination prompts.

### Fixed
- **Discord screen sharing opens the picker again** when Electron reports a live requesting frame as detached. Vex still validates the exact requesting document before sharing and stops requests whose page has changed or closed. Bypass compatibility information remains in on-demand diagnostics instead of appearing on every working share.
- **Ctrl+K finds features more directly.** Strong feature matches rank alongside commands and tools, so queries such as "pet" and "XP" lead to the relevant feature before weak matches and web search.

## v36.12.6 (2026-10-17) — Netflix, Prime and Disney+ stay signed in, and every new tool from Waves 0 to 6

### Highlights
This is a very large release: the work of Waves 0 to 6 on top of v22.22.1. **Every new or experimental feature starts OFF on an existing profile** (Vex recognises a profile that already has your data and holds the new features back, offering at most three "try it" suggestions a week). A brand-new profile gets each feature's own default. Everything below is listed in more detail in the wave sections that follow.

### Fixed first (what you will notice)
- **You stay signed in to Netflix, Prime Video and Disney+ after restarting Vex.** A leftover clean-up deleted the folder that holds their saved login every time Vex started, so all three signed you out at every launch. It is removed, and a test now fails if launch ever deletes a browsing session again.
- **WhatsApp calls can ask for the microphone.** A never-asked microphone or camera used to read as "denied" in tabs and sidebar panels, so sites such as WhatsApp showed their own "turn the microphone on" box without ever asking. Both now read "ask", and a saved Allow or Block is respected.
- **A pinned Gmail panel shows its unread count** on the sidebar icon (Gmail's "Inbox (6,693)" title is understood on mail.google.com).
- **Ctrl+K no longer opens a blurred screen with an invisible bar while Vex is kept still** (from v22.24.6, which was never published).
- **Copy bug report and Remove metadata from a picture work again.** Two scripts shared the name VexRedact and the wrong one answered.
- **Lock screen:** saved "Open as App" windows no longer reopen on top of the lock screen; links and quick capture sent from another program while Vex is locked wait until you unlock; many parallel wrong-PIN guesses now each count as a failure; the Discord webhook asks in the main process before an @everyone post; the local-service `uv run` template only accepts a fixed set of commands; a price pattern that could freeze the page on a long run of digits is bounded; the AI spend cap no longer overshoots when requests run at the same time.
- **"Forgot it?" on the lock screen now also signs you out of every site** (cookies, storage and cache of all sessions), not only the vault, authenticator and passkeys. Notes, bookmarks and history stay. The Settings text says so.
- **Vex deletes only the Vencord folders it installed itself.** Your own Vencord build, and any folder Vex did not make, is left alone.
- **A brand-new profile gets its defaults.** The first-boot theme write was counted as saved data, so a new install was treated as an existing profile and had every new feature switched off. Found by the final live check and fixed.
- **The packaged app starts.** A shared script read a global before it was ready, which stopped the start-up bundle in the packaged build (the source build was not affected). Found by the final packaged check and fixed, with a test.

### Discord memory (new)
Vex's Discord panel with Vencord uses far more memory than the plain Discord app. This release adds the tools to find out why and to bring it down: "Why is Discord big?" (Ctrl+K), a notice that stays until you answer it, an optional automatic refresh of its own, an optional rest mode, a Vencord on/off item in the Discord button's menu, "Measure over 10 minutes", "Measure with Vencord, then without", and **per-plugin memory** ("Measure plugin memory", with a fast allocation reading and a one-plugin-at-a-time test). The plugin-memory method needs the matching Vencord plugin; see the Vencord branch notes in docs/vencord-bridge.md.


### Read this first: things that can remove data or change behaviour
- **Recall now has caps (Settings > Storage).** Page text kept for Recall search is limited to **12 MB**, **3000 pages** and **90 days**. When a cap is reached or a page is older than 90 days, the OLDEST pages are dropped from the index at the next start and at the next save. This can remove old pages from search results the first time you start this version. Change the three numbers in Settings > Storage (recall:limits); nothing outside the Recall index is deleted.
- **History search is local by default, and nothing reaches the cloud AI without a sensitivity gate.** History, mail, bank, health and vault pages, private tabs and anything that looks like a secret are held back or sent to the local model; a saved "cloud" choice for history search is moved to local once (written to the ledger). A request is only sent after you say yes or after redaction.
- **"haftaya Sali" now means the Tuesday of next calendar week** everywhere (it was 11 days away when said on a Friday in one of the two Turkish parsers). "ertesi gun" is the next day.
- **Settings file checksum with quarantine and rolling copies** (T0-012): a damaged preferences file is set aside and the last good copy is restored, with a line in Health.
- **The download flash on the taskbar button** goes through the same guard as every other raise: a full-screen game gets a dot on the button instead.

- **Wave 3 defaults.** Essential tabs and Find text in all tabs have no default key (Ctrl+Alt+E and F are Everything and Focus mode); bind them in Settings > Shortcuts. Passphrases for the lock can be up to 128 characters (a PIN stays 4 to 12 digits).

### Wave 0-2 (from the Wave 2 integrator's draft)
### New: foundations (Wave 0)
- One manifest per feature (id, storage keys, jobs, commands, permissions, budget, maturity), staged enablement with a "Try it" offer, a per-feature breaker and cost meter, a heavy-job scheduler, and "Why did Vex do that" (the ledger with undo).
- Attention Budget: four urgency classes, hourly and daily caps, dedupe, and a quiet Attention Inbox (Dismiss / Show less / Never). Playfulness level (Off / Calm / Full) for medals, pet, sounds, streaks, tab games and the living layers.
- New Tab slots with a render budget (hero, three cards by priority and cost, one footer line). Versioned consent, run-once migrations and defaults that know who chose them.
- "What left this computer": a bounded ledger of Vex's own outbound requests; start-up crashes are blamed on one feature.
- Release gates: DRM/Widevine check, release hand-check list, merge train with the full CI sequence, smoke matrix, a probe harness that only stops its own Electron, a gate that refuses heavy runs while a game runs or memory is short.
- Ctrl+K isolates and times every provider and draws the first rows first; static contract tests for events, globals, IPC and packaged requires.
- Refused screen shares say why, with a fix button; "Why was I signed out?"; email-code autofill no longer holds a reading slot.

### New: Game mode and AI trust (Wave 1)
- Vex never raises, focuses, flashes or makes a sound over a full-screen game. Warm-down when a launcher opens, save-my-work when a game starts, an after-game pit-stop card, an opt-in pre-game checklist.
- Vex Agent safety layer: page text is data, a run goes at a pace, every change is in the ledger.
- Developer loop: GitHub read-only token vault, CI failure loop, devlog drafter, endpoint health board, dependency radar, deploy desk. Developer helpers: repo registry, search bangs, copy as request, GitHub helpers, command translator, selection decoder, reference sets.
- Daily flow: what is due, first open of the day, one inbox, next step, park and resume, copy with source, deadline finder. Panels: notifications from panels, VIP rules, Needs me, Away mode, delivery windows, close-protect.
- Tabs: Ctrl+Tab by recency, tab search, Back/Forward list, strip quick actions, night coach, announcement desk, Turkish text handling.

### New: Wave 2
- **AI (all local-model only):** long-document engine with a coverage figure, long-thread digest ("since I last read"), draft into the focused field with a word diff, embedding model manager, show-me-where citations checked by exact quote, AI memory with source, scope and expiry, per-site standing instructions and typed skills.
- **Tabs and navigation:** find options, clean link copy, typed-count completion, switch to an open tab, text-fragment links, activity dot, keep on top, download speed and time left, window recovery, taskbar progress.
- **Capture:** text snippets (":addr" then Tab or Space), table and list copy, video transcript/chapters/loop, newsletter lane, resurfaced highlights, picture redaction, and unsent form text kept for 7 days encrypted (Unfinished forms).
- **Developer desk and bench:** dev ports, Actions board, log reader, plugin dev loop, open in editor/terminal, Electron ticker, secret paste guard; bug report, response overrides, MCP selection tools, log tailer, error memory, docs pins, package card, code library.
- **Gates and security:** permission hygiene, signed-in sites list with a kill switch, a password-page check (warns before you type a password on a lookalike address; it uses the same detector as Web safety), incident checklists, overlay layer sweep, release auto-tick, accessibility gate.
- **Study and Turkish:** strict study block, exam planner, exam-day mode, past papers, courses, paper brief, Model UN dossier; Turkish dates and amounts in reminders, capture and deadlines (one reading shared by both parsers), Turkish/English translation helpers.
- **Games and daily life:** second screen, audio scenes, Game Control Center link (Vex reads %APPDATA%\game-control-center\vex-bridge.json; GCC does not write it yet, see docs/gcc-bridge.md), game loadouts, intent gate, break prompts, orders, exam and registration dates, receipts and warranties.
- **Daily planning:** left-overs (Today, Tomorrow or Drop), one "when" box ("fri 17:00 at school"), close the day, shape of the day, find by time and topic, why is this tab open, what changed per workspace, focus block length from real use, recurring chores and bills, plan the week, weekly triage.

### Fixed
- Exam dates and text snippets no longer share a storage key with another feature (they would have overwritten each other's lists).
- Needs me now reads the Autopilot stream (it looked for a global that does not exist).
- Several lint findings in the new main-process files (error causes kept, a byte-order-mark written as an escape).

---
### Wave 3 and the version review
How to read this: nearly every new feature below arrives OFF on a profile that already exists (it is offered in Settings and Ctrl+K), and ON on a brand-new profile, except the ones listed under "Off even on a new profile". Minimal Vex switches every one of them off and puts it back.

### New

**Calm and control**
- **Attention Budget, quiet Inbox, one Playfulness level (Off / Calm / Full).** Four urgency classes with hourly and daily caps; what is refused lands in the Attention Inbox with Dismiss / Show less / Never. One "attention state" (game, screen sharing, exam, meeting, focus, study, away, quiet hours, wind-down, travel, quiet switch) decides when Vex stays quiet.
- **One manifest per feature, "Why did Vex do that", a per-feature breaker and a cost meter.** Features that fail to start are named and left out alone; heavy jobs (indexing, OCR, local AI, audio) run one at a time at idle and never in Game mode.
- **New Tab slots with a render budget**: a hero, three cards by priority and cost, one footer line.
- **Feature sheet, "New for you", intent search, usage counts, storage ledger, "Your data", provenance chip, diagnostics bundle, preview list** (Wave 3 foundations). A start-up budget check and modules that load after start-up keep launch fast.
- **Version review.** After an update (and once after the first start following one) a short card asks you to rate the version you ran: 7 categories 1-5, tags, a 500-character comment. It never blocks the update. A finished review earns XP once per version and the medals "Your say" and "Five versions in". Reviews stay on this computer (50 kept; copy as text, forget). Sending to a relay is OFF; it needs your own https relay address and a one-time consent.

**Games and Game mode**
- Installed games offered to Game mode, pre-game checklist, after-game pit-stop, warm-down when a launcher opens, save-my-work when a game starts, second screen, audio scenes, loadouts, break prompts, GCC bridge status, patch digest, status check ("is it me or the game?"), reset and season timers, drops desk, content board, writing desk, network courtesy.
- Vex never raises, focuses, flashes or makes a sound over a full-screen game; the download flash and notifications wait.

**AI**
- Nothing reaches the cloud AI without a sensitivity gate (history, mail, banks, health, vault pages, private tabs, secrets), and history search is local by default.
- Long-document engine, thread digest, draft into the field (never submits), embedding model manager, show-me-where citations, per-site instructions and typed skills, AI memory with source and expiry, one plain AI route control, AI recipes, watch judgement.
- Retry once on the other backend (said aloud, never past the sensitivity gate or the cap), a daily cap on cloud AI calls, a summary cache keyed by page text (never for sensitive or private pages).

**Study and Turkish**
- Strict study block (leave after 60 seconds and a typed reason, never a lock), exam planner and exam-day mode, past papers, courses, paper brief, Model UN dossier and toolkit, speech timer, glossary cards, study ledger, cheat sheet, draft / syllabus / source checks, Turkish dates and amounts ("12 Ekim", "yarin aksam 8'de", "1.250,50 TL") shown as a confirm line before anything is saved, Turkish and English spelling, translation helpers.

**Daily life and planning**
- Resume workday, focus profiles, Morning Brief sections, left-overs, one "when" box, close the day, shape of the day, weekly triage, week plan, recurring chores, rituals, follow-ups, two-minute drawer, weekday set, deadline ledger, travel mode, containers per site, expense capture, page reminders, holiday planner, TL equivalent (bank rates fetched only when you press Fetch).

**Tabs and navigation**
- Ctrl+Tab by recency, tab search, Back/Forward list, strip quick actions, scroll memory, essential tabs, autoscroll, pinned home, failed-page options, plain paste, find text in all tabs, pick several tabs, instant wake picture, connect ahead, mini window, held widths, link and tab hints, tab names, split view keys, jump list, restore the whole window set, gesture editor.
- New keys: Ctrl+Alt+O / Ctrl+Alt+Y (split view next pane / swap), Ctrl+Alt+I (hints for links), Ctrl+Alt+Q (hints for tabs). Essential tabs and Find text in all tabs have no default key (their first choice was taken by Everything and Focus mode): give them one in Settings > Shortcuts.

**Capture, sources and developers**
- Sources list with citation styles, BibTeX and DOI lookup, archive on cite, media control, phone share, study notes, PDF highlights, a built-in PDF toolkit (merge, extract, rotate, split; no path ever comes from the window).
- Developer desk (dev ports, Actions board, log reader, plugin dev loop, Electron ticker, secret paste guard), developer bench, GitHub read-only token vault, CI failure loop, repo registry, API playground with OpenAPI import, local-service launcher and webhook inspector, Cloudflare links, Roblox resolver.
- Community and chat tools: timezone helper, unread to task, meeting links, noise rules, announcement composer, community numbers, link harvester, moderator kit, a webhook vault and a Vencord bridge file reader. Nothing reads a chat or posts without your confirm; Discord status is only suggested and copied.

**Safer browsing and security (all opt-in)**
- Guest session, extension diff and pause, paste-and-run tripwire, start-up check, secure lock options (passphrases up to 128 characters), slot watcher, photo preparer, form assistant, permission hygiene (kept grants end after N days unless pinned), "what am I signed in to" and a kill switch, password-field interlock, incident checklists, cheat and fake-update guard, cookie-banner reject extras, vault hygiene, marketplace signs, chat-link flag, QR verdict, "Scan with Windows Security", mark-of-the-web check, screen-share safe mode.

### Improved
- **Recall is now capped: 12 MB, 3000 pages and 90 days.** Once a cap is reached the oldest pages are dropped first. There is no more duplicate .bak, and the numbers are visible in Settings > Storage. Raise or lower the caps there if you want to keep more.
- The downloads tidy-up and the new mod desk both keep the "downloaded from the internet" mark across their moves; one that cannot be kept is reported.
- Real file names for saved media, a release-download assistant (size, SHA-256, a hash-only VirusTotal link, older installers), a mod desk that files Minecraft jars by loader and game version (previewed, undoable).
- Settings file checksum, quarantine and rolling copies; Ctrl+K isolates and times every provider; a refused screen share says why; health shows crashes per version.
- Package feeds share one polite fetch client.
- One Turkish reading for dates, clocks and amounts across reminders, capture and the deadline finder.

### Fixed
- Several storage keys that two features shared (exam dates, text snippets) now have one owner each.
- Pages closed with unsent text keep it for 7 days, encrypted (Unfinished forms).
- The price tracker counts every check, not only changes.
- The element zapper refuses sensitive pages and has a per-element undo.
- Merge fixes found by running the whole suite (see the commit list).

### Off even on a new profile
Pre-game checklist, throwaway chat session, guest session, extension diff, paste-and-run tripwire, start-up check, secure lock options, slot watcher, photo preparer, form assistant, local-service launcher, webhook inspector.

### Security-relevant notes
- Private windows: every new channel that writes to the main profile is closed to them (the IPC policy lists them); the local-service launcher starts a program only with an argument array and no shell, and stops one only after its live path, command line and start time match what Vex started.
- The version review sends nothing unless you set a relay and consent; the announcement webhook address is sealed by the OS and never handed back to the window.
- New runtime dependency: pdf-lib (with @pdf-lib/standard-fonts, @pdf-lib/upng, pako and tslib 1.14.1); licences added to THIRD_PARTY_NOTICES.md.
- Turkish keyboards: Ctrl+Alt is how AltGr is sent on some layouts. Ctrl+Alt+Q and Ctrl+Alt+I (tab hints and link hints) may type "@" or a dotless i on a Turkish Q layout instead of running the command. Rebind them in Settings > Shortcuts if that happens.

### Wave 4: simplify, fold-ins and discoverability (integration-7)

#### Read this first (Wave 4)
- **Staged enablement now judges a profile by what it has saved, not by the usage record.** An older profile (saved tabs, bookmarks, history, notes, a sign-in or legal acceptance and so on) is an existing profile, decided once and remembered. Every `new` or `beta` feature, including all of Wave 3 and Wave 4, arrives OFF there; a brand-new profile keeps each feature's own default. "Try it" offers are limited to 3 in any rolling 7 days, and that one budget is shared with the "New for you" row and the "hidden until needed" offer, so they never add up to a stream.
- **Agent screenshots now ask on every call** (the image sensitivity gate): a picture in a request to the cloud AI is asked about, with a thumbnail in the preview.
- **Download resume is opt-in and OFF** (Settings > Downloads). Only a normal profile's downloads are carried on; with the setting off, partial files kept for a restart are removed.
- **Built-in packs are unsigned but hash-pinned** (four files, reserved `vex-builtin.` id): prompt library, more incident checklists, Model UN phrases, Turkish holidays.
- **Chat link hygiene and the weekly breach re-check are OFF by default.** The service-status brief card is off by default and never shown during Game mode.
- **Jingle slots stay silent** in Simple mode, Focus, a meeting, battery saver, Game mode and reduced motion. No sound is on by default.
- **Bypass check:** the start-up probe (a request to discord.com after every start) is OFF until you turn it on, on every profile.

#### New (Wave 4)
- Quiet by default: a NEW profile starts with the timer, stopwatch, Bookmarks, Highlights and Feeds panels, per-site dark mode and boosts out of sight (Settings > Hidden until needed, "Show everything", one offer a week in the Attention Inbox). An existing profile sees everything it saw before. "New for you" brings a hidden part back when it introduces the feature that owns it.
- Playfulness quarantine: every fun module is listed with its gate; the version review is listed too.
- Tools from use: job tools offered from what you actually use.
- FlashMind entry points (study entry), library links, pinned agent tasks, spoken answers.
- Safer web: Turkish brand list, "why a site asks" line on permission prompts, self-explaining downloads (downloads:explain), chat link hygiene, third-party count, extension session row, weekly breach re-check, backup check.
- Content: pack holidays and phrases, watch templates (seats, fares, wishlist low, sale date), "held while you played" list, four brief cards, trial capture and monthly admin reminder, tab cleanup reasons with a "Keep" button.
- Gaps: downloads carry on after a restart (opt-in), a default folder per kind of file, a scheduler can run a named command chain (command-bar steps need an approval of the exact steps), the panel state strip says how many things Autopilot holds, Levels hear of tidying, notes, finished tasks and reading, `api:request` takes an optional `egress` label.
- Discoverability: a catalogue entry, a long description and a doc line (docs/FEATURES.md, 296 features) for every feature, plus a tour and find-a-feature.

#### Fixed (Wave 4)
- **Netflix, Prime Video and Disney+ no longer sign you out at every start**: removed the block that deleted the Netflix partition on every launch.
- Microphone and camera now read "denied" (not "prompt") in tabs and sidebar panels after you refuse them.
- Gmail's panel badge reads the "Inbox (6,693) - ..." title again.
- The evening tab-cleanup card is the per-tab list with reasons (one tick per tab).

### Wave 5 (integration-8)

#### Read this first (Wave 5)
- **Settings files carry a checksum envelope** (`$vexStore`): schema version and checksum in every JSON store, secret files kept aside, newer files refused (T0-012). A damaged file is set aside and the last good copy comes back.
- **Where AI runs is one saved setting** (`vex.aiRoute`: auto, local or cloud). The two old switches (prefer local, always cloud) are merged once at start; Always cloud wins when both were saved, as the router already did. Every saved choice is kept.
- **Command ranking by frecency applies to everyone** (Ctrl+K, with a Reset and a "why this is here" line). It reads the old key `vex.commandUsage`.
- **Watchers ask the internet through one polite client** (per-host rate limit, Retry-After backoff, ETag cache keyed by who asks, quiet on a metered line). GitHub reads go through the token vault when you saved a token, otherwise through the same client as public requests.
- **Start-up**: 18 more modules load after start (693 to 675 blocking scripts before Wave 5's own); the smoke run now holds a DOM-node cap and boot-mark ceilings. 16 raw timers moved to VexJobs (ratchet allowlist 43 files / 55 sites down to 30 / 39).
- **Retention caps** for the journal, ledger, game log, timeline, capture log, digest cache and AI memory (Settings > Storage): a warning first, oldest-first trimming, Undo.
- **Turkish**: 478 more headings, chips and commands, page dialogs, dates and plurals follow the interface language.

#### New (Wave 5)
- Foundations: Experimental tier with an offer after the crash-free window; a Simple / Standard / Power dial built on usage counts (off by default, never hides what you used, list first, Undo); look matrix test; overlay census ratchet; dialogs, toasts, context menus and popovers on the layer manager; graphics card and refused messages in the diagnostics bundle.
- AI and security: fallback ladder with an extractive last rung and a "Running on" line; monthly budget, task and quality routing with the reason on each answer; provenance chip on every AI answer, draft and summary; local-model tools (a fit benchmark on your own tasks, a warm model inside your windows); reader view can rewrite plainer (local model only); AI recipes can run by themselves when their reminder fires; list-first approval for bulk tab closes, chains, automations and agent runs; download guard content check and passive warning for fake browser-update overlays; guest session throwaway workspace; vault hygiene with the recovery-email chain and a weekly roll-up; startup check can flag unsigned programs; the mark of the web is carried onto unpacked archive files; screen-share safe mode also holds vault offers and the New Tab history list; screen-share preflight before every picker.
- Developer tools: API playground with an OS-sealed secrets vault (variables filled in main), copy as request from one tab's requests, selection decoder (errno, NTSTATUS, EFI, HTTP, signals, cron), PDF toolkit (mark up, fill forms, signature picture, repack), plugin dev loop (reload your Vencord build into Discord, console tray), release check ticks, panel guard slow-down and graphics process, richer devlog and release notes in the radar, fake-update guard, webhook inspector on a random free port.
- Games: after-game pit stop (patch notes, free game, missed Discord, Resume, dossier offer), pre-game checklist (patched lately, servers up, study minutes count), drops list with codes and expiry, reset timers on the second screen, Discord noise tools and link harvester for opted-in channels, Roblox resolver, slot watcher countdown, site volume memory (loudness leveller, opt in).
- Study: learner reading aids (local gloss hover, known-word grey-out, vocabulary; English and Turkish; off by default), arXiv and ISBN lookups, source check chip with a local predatory-publisher list, reference sets offline, courses subject view, exam fee cutoffs, draft-check rubric, video slides OCR and chapter briefs, Seen before (meaning match from Recall), Setup Gallery previews.
- Daily: reading triage weighs focus block and finish rate; place in a long article outlives the tab, with a thin progress bar; reminders can skip holidays; two-minute drawer card; day-shape load meter; travel mode shifts timed reminders; orders hub with more carriers and a timeline; follow-up ledger offers promises you typed; move a tab to a new window; drag a tab onto the page to split; staged send-now notice for announcements (never auto-sends); queue-bot add endpoint is BLOCKED-EXTERNAL (docs/queue-bot-add-endpoint.md).

#### Fixed (Wave 5)
- The picture redaction tool no longer shares the name VexRedact with the URL and text redactor (Copy bug report and Remove metadata work again).
- The throwaway workspace and guest badges are on the layer manager.
- Pre-existing test failures from integration-7 (quiet-defaults event, intent search, AI panel shell, locale completeness, settings hygiene) fixed at their cause on final-int7.

#### Off even on a new profile (Wave 5)
Every new, beta and experimental Wave 5 feature (capability dial, reading aids, local-model tools, storage retention, API playground, fake-update guard, and the rest) starts OFF on an old-style profile; the staged-enablement test proves it.

### Wave 6 (integration-9)

#### Read this first (Wave 6)
- **Encrypted profile lock (T3-123, opt-in, off by default).** Settings > Security can encrypt the settings file and the personal stores (tabs, groups, stacks, shortcuts, sync records) with a passphrase and a recovery code shown once. A small window asks for the passphrase before Vex reads anything. Before it changes a file it takes a verified snapshot, and every file is decrypted back and compared before any plain text is removed; a switch back to plain files exists. The backups made around updates are plain by design (Vex skips the first-start backup while the profile is encrypted). Two launch flags (Memory saver, Smooth scrolling) are read before the unlock window and are ignored while the profile is encrypted. Lose both the passphrase and the recovery code and the data is gone.
- **Meeting transcript from your own voice (opt-in).** While a meeting copilot session runs, "Listen to my voice" opens your microphone only (never the call or the screen) after a box you agree to every time, with a bar on top of Vex while it is on. Speech is cut into pieces of up to 30 seconds and turned into text by a local program and model file you chose (whisper.cpp); nothing is sent anywhere.
- **Discord status can be set by your own Vencord plugin (opt-in).** Vex writes one command file (`vex-status.json`, format vex-status/1) into the bridge folder; the plugin, which you must also allow in its own settings, sets the custom status text and emoji and puts the old one back. Vex never holds a Discord token. Using a client mod is against Discord's terms.
- **Release check can hold this version's new features off until you tick their lines (opt-in).**
- **Start-up budget:** 667 blocking scripts (19 more modules moved to the late list, five Wave 6 scripts added).

#### New (Wave 6)
- Discord memory care: a notice that stays, an automatic refresh of its own, a Vencord switch and recommendations in the report; "Measure over 10 minutes" (also with Vencord off then on); Discord rest mode and a lighter video scan on a hidden Discord page.
- Whole-word find in the page (the "ab" button in the find bar), with its own highlights, next/previous and count.
- Scan now: runs Microsoft Defender's scanner on one downloaded or picked file after a confirmation that shows the exact command. "Extract here" for downloaded .zip/.tar/.tgz archives, carrying the mark of the web onto what it writes; the file lists of RAR and 7z archives are read from their headers.
- Service launcher: your own allowlist of programs and fixed QEMU recipes.
- Network courtesy can keep background YouTube videos at a low quality (opt-in).
- Exam calendar ships ÖSYM's published dates for the rest of 2026, each with its source, the day it was read and a "verify" flag.
- Startup check resolves scheduled tasks and Startup-folder shortcuts to their program and checks signatures. An opt-in age limit for AI memory.
- The History panel's keyword filter asks the shared search index first.

#### Improved / Fixed (Wave 6)
- Every local or on-device model call goes through VexJobs.heavy as an "ai-ask"; 14 more timers on VexJobs; a ratchet against direct showToast and nine unasked notices through the gate.
- A late-loaded module is staged properly: a new feature that arrives after start-up on an existing profile ends OFF (VexRegistry.restageLate).
- Every remaining position:fixed overlay is on the layer manager or marked as not a window overlay.
- The extension update check goes through the polite client; the What's New fallback reads GitHub through the vault; schema versions for the other JsonStore files.
- Sixteen Wave 5 features whose switches never registered after the Wave 5 merge now do.
- Pausing one extension on one page and the per-panel graphics figure are not possible with Electron; both were checked, documented and pinned by tests.
- Companion relay handler tests and one owner deploy guide for the three relays (docs/RELAYS_DEPLOY.md).

#### Off even on a new profile / new switches (Wave 6)
- Encrypted profile lock, Meeting transcript from my voice, Discord memory care (its master defaults on for a brand-new profile and is staged off for an existing one), and the new options on Discord status, Network courtesy, Release check, Local services and Defender shortcut start OFF on an existing profile.

#### Also in Wave 6 (second batch)
- **Per-plugin RAM in Discord (Vex side):** "Discord plugin restore" job, `discord-plugin-ram` command and three new channels (discord:heap-begin/-end/-usage, Vex window only); `vex.discordCare` gains a pending-restore field so a Vencord plugin switched off for a measurement is put back.
- **PDF:** Shrink pictures (re-encodes big images at a lower quality, new `pdf-images.js`); a Unicode font (new dependency @pdf-lib/fontkit 1.1.1, see THIRD_PARTY_NOTICES) so Turkish letters can be filled and marked up without being replaced.
- **Screen-share hold:** the passkey chooser, 2FA codes, emailed codes and the AI sign-in also wait while you share (vex.shareHold). **Slot watcher** can look at a booking tab you already have open (vex.slotTab). Notes saved by the agent tools carry where they came from; Clips inbox entries can be stamped; Focus block plan; reading digest for long documents; text-document redaction.
- **Study:** bigger English word list and Turkish ending rules (reading-aids-lists.js, turkish-lemma.js), both loaded after start-up.
- **AI money budget (ai-money, off for existing profiles):** price table, monthly money budget, quality history, recipe destinations, "Use X for ..." in the model-fit tool; provenance chips on the Tab AI plan, group proposal and restyle notice, and a provenance line on notes and Clips entries saved by recipes.
- **Daily:** YouTube captions, leveller ordering, Shift+Enter opens a private window (vex.tabsNav.shiftEnter), open-private-window takes an optional address, carrier memory (vex.orders.carrierMemory).
- **English plurals** go through one helper (vex-plural.js): 393 hand-written endings moved by a codemod, guarded by a ratchet.
- **Start-up budget:** 672 blocking scripts.

## v22.24.6 (2026-10-16) — Ctrl+K works while Vex is kept still

### Fixed
- **Ctrl+K no longer blurs the screen and shows nothing.** With Game mode / "Keep Vex still" active, Vex paused every animation, which froze the command bar's fade-in on its first, invisible frame under the blurred backdrop. Animations now finish instantly while Vex is kept still, so the bar (and every other dialog that fades in) is fully visible.

## v22.22.1 (2026-10-15) — AI News in English by default and dated, and Discord screen sharing works again

### New
- **AI news keeps the languages you choose (Settings › AI News › Languages).** English only by default; tick Turkish, Chinese or Other languages to add more. A story in an unticked language is never stored, told, counted on the badge or looked at by a rule, and one already held is removed. A story that names no language counts as English. Nothing is translated, and the panel says how many stories were left out.

### Improved
- **AI news panel: see when a story came out and filter by date.** Every story says how old it is ("12 minutes ago", "yesterday") and its local date and time ("Oct 15, 7:41 PM"; a story with no date says "date unknown, first seen ..."). New "Date" filter (Any time, Last hour, Today, Last 24 hours, Last 3, 7 or 14 days; Any time by default) and "Sort by" (Newest first, Most important first, Unread first). A line says "Showing 12 of 300 stories" with the newest and oldest date, your filters are kept while Vex is open, "Clear filters" appears when one is set, and a long list shows 100 stories with "Show more".

### Fixed
- **Discord screen sharing no longer fails with "Requesting page changed".** Vex's share picker refused your choice whenever the page's whole address differed from the one that asked, and Discord rewrites its address while a share starts. It now only checks that the page is still on the same site.

## v22.10.8 (2026-10-15) — AI News: the AI stories you choose, delivered the way you choose

### New
- **AI news (Settings › AI News, off until you turn it on):** Vex tells you about new AI stories you chose to follow. Pick topics, companies, models, sources and words to follow or mute, set a minimum importance, and choose how you are told: a Windows notification (with Open and "Mute this source" buttons; Open puts the story in a new tab), a pop-up inside Vex, a toolbar badge with the number you have not looked at, or a daily digest. Quiet hours (the evening to the morning counts) hold pop-ups and tell you once afterwards; a busy hour becomes one "N new stories" line; a game or battery saving holds the check. The panel lists stories by day, one line per story however many sources reported it, and "Why was I notified?" names the rule. It reads one JSON file at an address you can see and change, sends nothing about you, and no AI decides what reaches you. Stories already there when you turn it on are not shown as new. Not in Vex Sync; your choices are in a backup, the stories only if you tick the box.

### Fixed
- **A busy PC no longer wears out an extension's regular-expression rule.** The time limit on such a rule is 100 ms (it was 20 ms) and the rule is switched off only after five overruns in a row; a normal run ends the streak, and an error that is not a timeout only skips that one address.

## v21.99.8 (2026-10-15) — Game mode and your games, userscripts, a smarter page watcher, battery mode and a calmer browser

### New
- **Game mode (Settings › Privacy Hardening › Gaming and streaming):** while one of your games runs, Vex stays out of its way. Background tabs sleep, sync, AI tasks, indexing and extension updates wait, animations stop, Vex runs at a lower priority, and a chip in the toolbar says so. You list your games in Settings; a game can have its own guide pages that open as side panels when it starts. Ctrl+K has "Game Mode: Turn Off for Now". The first time a full-screen app is in front it asks once: "Turn on" saves it, "Not now" only skips that app until Vex restarts, and "Don't ask again" turns it off.
- **Game dossier (off until you turn it on, per game):** while a listed game runs, Vex remembers the pages you open and the searches you make for that game, so you can find that build or guide again. Ctrl+K › "Open <game>'s dossier" shows them by day with search, pin, "Add to my guide", delete and "Never remember this site", and can export Markdown or summarise with your local Ollama. Private and Tor tabs, sign-in, payment, bank and mail pages are never recorded.
- **Page watcher grows up:** watch a whole page, one part of it (select text, right-click › "Watch this page for changes...") or a number such as a price or a version. Vex ignores clock times and ad churn, keeps a short history, shows what was added and removed, tells you once if the part you watched is gone, and can read JavaScript pages through a hidden tab. A toolbar badge appears only when something changed.
- **Patch radar:** give a game a patch notes page or feed (a Steam app number or GitHub owner/repo fills in the address). Vex checks it every 6 hours through the page watcher and says "New patch notes for <game>" once the game is closed. Nothing is watched until you confirm the address.
- **Recall can find a page by what it was about ("By meaning").** "That article about keeping a sourdough starter alive" finds the page even when none of your words are on it. It is off until you pick an embedding model in Settings › Recall (full-text history) (for example `nomic-embed-text`, from your own Ollama). Pages are understood a few at a time while Vex is idle and no game is running, from the title and first 2,000 characters Recall already holds; only numbers are stored (`recall-vectors.json`, at most 5,000 pages). Text goes only to Ollama on 127.0.0.1, never a cloud model. Results found only by meaning say "matched by meaning". Settings says plainly when Ollama is not running or the model is not installed, shows "1,240 of 3,000 pages understood", and has "Forget meaning index". Forgetting a page or site, or clearing Recall, removes its numbers too.
- **"What is slowing my browser?" (Ctrl+K, and a new section at the top of the Memory panel)** ranks sites, panels and extensions by the processor time they used over the last 5 minutes or the session, with their memory and what they downloaded, and says in one sentence which one is the problem. Each row has Sleep, Mute, Close and "Always sleep this site" (the same hold Running tasks has). A renderer shared by several tabs is split equally between them. Private and Tor tabs are one anonymous total, never named and never stored per tab. The figures are kept in memory only, sampled once a minute (every 5 seconds while the panel is open, and not while a game is running).
- **Extensions are now told when pages navigate and when cookies change.** `chrome.webNavigation` fires onBeforeNavigate, onCommitted, onDOMContentLoaded, onCompleted, onErrorOccurred, onHistoryStateUpdated and onReferenceFragmentUpdated (with the URL filter each listener is added with), and getFrame / getAllFrames list the real frames of a tab. `chrome.cookies.onChanged` fires with the cookie, whether it was removed and the cause. Only extensions with the matching permission hear anything (cookies also need access to that site), only for normal tabs, never for private, off-the-record, burner or Tor tabs, and never for Vex's own pages. Still missing: history, bookmarks, tabGroups, sessions and topSites for extensions, and webNavigation's new-window and replaced-tab events.
- **Extensions' request rules now work (declarativeNetRequest).** Static rulesets from the manifest, dynamic rules (kept across restarts) and session rules block, allow, upgrade to https, redirect and change request and response headers, using Chrome's own limits and the same address, domain, resource-type and method conditions. They are checked in microseconds through an index, run after Vex's ad blocker, site switches and HTTPS repairs (those win), and never reach Private, off-the-record or Tor tabs. A slow ruleset is flagged on the extension's card. Regular-expression rules that could take far too long are refused. Not covered: response-header conditions; blocking webRequest still does nothing.
- **Vex can save power while the PC runs on its battery** (Settings › Performance › On battery, off until you turn it on). Idle tabs sleep after 10 minutes (5 when the battery is low), Vex's own background checks (page and GitHub watches, calendars, Read later, tabs from other devices, free games, live channels, Recall page reads, the sync pull, extension updates) and background AI wait, and its animations stop. One "Saving battery" chip in the toolbar says so; plugging in runs the waiting work once and puts everything back. A change between mains and battery must hold for ten seconds, so a loose plug does not make it flap. Tabs playing sound, on a call, being recorded or kept awake are never slept, and your own changes still sync. On a PC with no battery it does nothing and Settings says so. Windows' Battery Saver switch is not visible to Vex.
- **Vex can tell Game Control Center which tab was busy (Settings › Gaming and streaming, off by default).** When you switch it on, Vex writes at most one short line a minute to the PC Black Box folder Game Control Center keeps (%LOCALAPPDATA%\PCBlackBox), naming the site whose tab used the most processor time, and only while a game is running or one site stands out. Game Control Center then shows "a browser tab on example.com was using about 30% of a core" as a possible cause of a lag spike. The file is local and readable by programs on this PC, Vex never creates the folder, and private and Tor tabs only count as one anonymous total.
- **Archive library:** Ctrl+K › Archive This Page (or right-click › Archive this page) keeps a self-contained copy and its text in a folder Vex manages, not Downloads; Ctrl+K › Archive Library lists, searches (titles and saved text), opens, exports and deletes copies. Copies open in a window with scripts off that blocks every network request, and when a page you archived will not load or answers 404, Vex offers Open your copy beside the Wayback Machine. Never automatic; refused for private, Tor and routed tabs, excluded sites and sign-in, bank, mail and health pages; 50 MB a page, 500 MB in all, and a full library only suggests the oldest copies. Not synced; an optional backup group carries its one setting.
- **"This site is broken" fixes a site that does not work, one step at a time.** From the site panel or Ctrl+K, Vex allows the ad blocker's hands off the site, then pauses its Boost and forced dark mode, then allows what its per-site switches turned off, reloading after each and asking "Did that fix it?". A step that did not help is put back before the next; the one that did is kept as an ordinary per-site rule with Undo, a "Tighten again" button for each change, and a "Report to myself" text. It does nothing in private windows and Tor tabs. Fingerprint protection and HTTPS-Only are global and not part of it; trying a different browser identity is skipped because Vex has no per-site identity yet.
- **Global Privacy Control** is sent to every site (the `Sec-GPC: 1` header and `navigator.globalPrivacyControl`), on by default, with a list of sites to leave out in Settings › Privacy Hardening or in a site's panel. A Tor tab never sends it.
- **Referrer trimming** (off by default): trim the address a site is told you came from to the site's name when it goes to another site, or send nothing across sites (Strict). A site's panel has "This site needs the referrer" for the sign-in or payment page that breaks. It trims the header, not `document.referrer`, and not in Tor tabs.
- **A site's panel can ask for that site as a mobile site, or with a User-Agent you type**, from the next load, and shows which. Desktop is what Vex sends everywhere. A Tor tab is never changed.
- **Pictures can be switched off for one site** to save data, from the same panel as JavaScript and cookies (not in Tor tabs).
- **Start Vex when I sign in to Windows**, with "Start minimised", in Settings › General. It shows what Windows holds, works only in the installed app (Settings says so in a source copy), and a Windows start while Vex is already open leaves the window alone.
- **Userscripts: Vex can install and run `.user.js` scripts itself** (Settings › Userscripts). Add one from a paste, an address or a file; Vex shows its name, version, the pages it runs on, what it may do and which sites it may contact, and asks before turning it on. Each script can be turned off, run on a site you name, checked for an update (only when you press the button) or deleted. A code icon in the toolbar counts the scripts running on the page in front of you, and "Disable all userscripts" (the icon's menu, Settings or Ctrl+K) switches every one off. They never run in private, Tor, burner or routed tabs, on Vex's own pages, or on banking, mail and sign-in sites unless you add that site to the script. GM_getValue/setValue/deleteValue/listValues, GM_addStyle, GM_xmlhttpRequest (only the hosts the script declares, from a session with no cookies), GM_setClipboard, GM_notification, GM_openInTab and GM_info are supported; @require and @resource are not. Userscripts are in a backup only if you tick the box and never in Vex Sync.

### Changed
- **Schedules and Clock are one sidebar button now.** The Clock panel has a fifth tab, **Scheduled tasks**, with everything the Schedules panel had (Active, History, Templates, New Task, reminders). The separate Schedules icon is gone. Ctrl+Shift+L, Ctrl+K "Schedules" and anything else that opened Schedules still work and land on that tab. Your sidebar order, hidden and beside-panel settings are moved over once: the merged button keeps Clock's place and is shown unless both were hidden. Scheduled tasks themselves are untouched and keep running whether or not the panel is open.

## v20.86.6 (2026-10-13) — Password health and CSV import, a keyboard-friendly Vex, and a steadier Settings

### New
- **Password Health also flags easy-to-guess passwords** (a common password with a number added, repeats, keyboard runs, your username or the site's name) and lists logins **not changed in a year or more**. Each row has an "open site" button. This is a pattern check against a short built-in list, not a strength score, and it never sends a password anywhere.
- **Settings › Passwords marks reused, weak and year-old logins** and shows the date each was saved. A password you reveal hides itself again after 30 seconds, and each username has its own copy button.
- **CSV import from Bitwarden, KeePass, Firefox and Chrome keeps more:** notes, dates and the 2FA keys, which go into the Authenticator. Only standard time-based codes are imported; HOTP and Steam keys are counted as unsupported.
- **Authenticator accounts can be renamed**, and a search box appears from six accounts. Settings › Passkeys gets the same search from six passkeys.
- **Settings has a "Back to the default layout" button** in the layout box: columns, category menu and density go back together.
- **Ctrl+K answers about twice as fast while you type**, and the Library lists the newer helpers (Fill code from authenticator, Save a password for this site, Generate a strong password, Open a panel's page as a tab).
- **Vex works much better from the keyboard.** Every dialog takes focus when it opens and gives it back when it closes. The quick-tools menu and the other right-click menus open from the menu key or Shift+F10 and work with the arrows. The passkey list under a sign-in field can be driven with Down, Up and Enter. Master Volume opens with its slider focused. Settings' category list is one Tab stop instead of 39. The focus ring is now visible on every look and theme.
- **Vex opens panels and Ctrl+K more cheaply:** opening or leaving a side panel no longer rewrites your whole settings file (7 writes became 1 in a ten-step test), Vex's own window is no longer watched by the ad blocker's page-hiding script, and the zip library is not loaded at start. `npm run perf` prints these numbers.

### Fixed
- **Settings no longer shows a frame with one section drawn over the next, or a gap of hundreds of pixels.** The cause was the local-models list arriving a moment after Settings opened; the layout now follows it in the same step instead of a frame later.
- **In Settings with two or three columns, clicking a category now marks that category.** It marked the wrong one in almost every case.
- **Larger and Largest text no longer leaves 25-40px of empty space under tall sections.**
- **A link into Settings (from a feature, a command or a tool's menu) works while a search is still typed**, instead of doing nothing.
- **Reset to Defaults puts the text size, density and font back at once**, not after a restart.
- **A card's "Security code" is no longer filled with your authenticator code**, and a field named "hotpink" is no longer taken for a one-time-code field.
- **Saving and filling logins works on web-component (shadow DOM) sign-in forms and after you press the "show password" eye.** Tested in unit tests only, not on a live site; the password suggestion on sign-up forms inside shadow DOM is not covered yet.
- **The passkey sheet's disabled buttons look disabled**, and a sheet with no passkey takes focus so Escape closes it.
- **The Settings layout box no longer runs off the left of the window** when the category list is on the left.
- **Discord keeps following your Vex theme after one update failed**, instead of ignoring every later change until restart.
- **Settings › Gaming's Game Control Center location buttons say so when they fail** instead of doing nothing.
- **Settings › Browsing extras reads right:** the copy-unlock explanation sits under its own switch, and hidden-site lists read "a.com, b.org".
- **Small keyboard and screen-reader fixes** found by a new check: the clock's alarm time has a name, and the recall panel's clear button and the AI panel's hint "Dismiss" button are large enough to hit.

### Behind the scenes
- A one-screen release status (`node scripts/release-check.js`), a release script that refuses a published version or a red CI, a resumable `scripts/publish-all.ps1`, and a 30-second test timeout so a slow runner no longer fails a release.

## v20.31.0 (2026-10-12) — Settings "One column, full width" now really uses the full width

### Fixed
- **Settings › "One column, full width" now runs from the left edge to the right edge, with the chips across the top and with the category list down the left.** In v20.30.0 the sections stayed in a narrow centred column with the space on both sides empty, because the centring comes from the side padding of the whole Settings area, which the choice did not replace.

## v20.30.0 (2026-10-12) — A full-width Settings layout, and the Settings list scrolls on its own

### New
- **Settings has a new layout choice, "One column, full width"** (the sliders button beside the search box, or Settings › Appearance › Settings columns): one column whose sections run from the left edge to the right edge instead of the centred reading width.

### Fixed
- **With Settings' category list down the left, scrolling the list no longer scrolls the settings beside it.** At the top or bottom of the list the mouse wheel stayed in the list, but it used to carry on into the settings, so both moved together.

## v20.28.0 (2026-10-12) — Passkeys in Vex, a code and password helper on any page, and a Picture-in-Picture button that stays out of the way

### New
- **Vex keeps your passkeys.** A site that offers "Sign in with a passkey" or "Create a passkey" now works in tabs and in side panels. Vex asks you in its own sheet, and the private key stays in Vex's encrypted store on this PC. Settings › Passkeys lists them with Rename, Delete and Undo. Syncing passkeys to your other devices is off unless you turn it on, and only passkeys created while it was on can sync. It uses your Vex PIN when a site asks for verification. Limits: only the top page of a tab or panel (a passkey inside an embedded frame or a sign-in pop-up still uses the old behaviour), only the ES256 key type, sites that demand a specific hardware maker's attestation will refuse it, and nothing is offered in private windows, Tor or burner tabs.
- **"Fill code from authenticator"**: right-click a page's code field (or press Ctrl+K) to fill the current code of your account for that site, with a list to pick from when several match or none does.
- **"Save a password for this site…"** in the page's right-click menu (and Ctrl+K) saves a login yourself when the automatic "Save password?" offer did not appear. Right-click a password field for "Generate a strong password"; Settings › Passwords › Add has a generator too.
- **Settings has a "Picture-in-Picture button on videos" choice** (beside "Float a playing video when you switch tabs"): show it when you hover a video (the default), always, or never. A site can be hidden from the button's right-click menu, and Settings lists hidden sites with a way to show them again.

### Fixed
- **The authenticator code now fills when a 2-Step Verification box opens in the middle of a signed-in page** (Roblox when changing a group's owner). Vex only looked for the box when the page loaded. It also recognises a code field by its label, the words next to it, or when it sits inside a shadow root, not only by its placeholder.
- **The Picture-in-Picture button no longer covers or blocks anything on the page.** It used to sit fixed in the window's corner and a second one was drawn over each video's top-right, hiding players' cast and fullscreen buttons, cookie banners and chat bubbles. Now it shows only while you move the mouse over a video, sits in a free corner of that video, goes away after about 2.5 seconds of stillness, and does not cover the site's own controls. In the builder's test 0 of 39 clickable page elements were blocked, against 15 of 39 before. The shortcut Ctrl+Shift+P is unchanged.
- **The toolbar's Back, Forward and Reload stay live while a side panel is docked beside the page.** v19.91.7 dimmed them whenever a panel was open, even though the website was on screen. Now they act on the website beside the panel whichever side has the focus. A key pressed inside the panel's own page is still refused, and a panel that covers the page (or Settings) still locks them.

## v19.91.7 (2026-10-12) — Master Volume reaches Netflix and Prime, the Library opens everything, and Discord matches your theme properly

### New
- **Every feature in the Library opens from a button.** Each card now has what it can really do: Open panel, Run command, Open settings, Show me. Searching "master volume" gives a button that opens the volume slider. Features that cannot be opened (find in page, keep awake, the selection bar, DRM and others) say how they work instead of showing a dead button. Master Volume also has a Ctrl+K command now.
- **Ctrl+K has "Open Game Control Center"**, which starts your separate Game Control Center app. It looks in the location you set (Settings › Gaming and streaming), your Start menu shortcut, the install entry and Program Files, and says where it looked if it cannot find it.
- **Settings has layout choices**, from the sliders button beside the search box or Settings › Appearance › Settings layout: one, two or three columns (or automatic), the categories as chips across the top or as a list down the left that marks the section you are in, and a compact density that fits more on the screen with the same text size. Applied at once, kept on this device.
- **Roblox Hub and every other web panel (Discord, WhatsApp, Spotify, pinned sites) can open the page they are showing as a tab**, still signed in, or copy its link: a button on the panel's bar, the sidebar icon's right-click menu, and Ctrl+K.
- **While a side panel (Discord, WhatsApp, Spotify, Notes, a pinned site...) is in front, the website's Back, Forward and Reload stand still:** the toolbar buttons are dimmed and say "not available while a side panel is open", and Alt+Left/Right, F5, Ctrl+R, Ctrl+Shift+R and Ctrl+K's Reload no longer move or reload the tab hidden behind it. They come back the moment the panel closes or you click the page beside a docked panel.

### Fixed
- **Master Volume above 100% now works for Netflix, Prime Video, Disney+ and other protected video**, in tabs and in side panels. It was thought impossible; Vex's player lets it through. If a protected page ever goes silent after boosting, Vex reloads the page once with boosting off and the slider says why.
- **Master Volume above 100% now also reaches players inside custom player elements, players a page creates without putting them on the page, a page's own Web Audio, and cross-origin players in private windows, Tor and identity tabs.** The slider shows a status line saying what it is boosting, and says plainly when a page cannot be boosted (a server that does not allow it, a player on your own network, sound that started before the boost: reload the page).
- **Picture-in-Picture works from a side panel** (Disney+, Prime and the others in the sidebar) instead of answering "There is no video on this page": the toolbar button and Ctrl+Shift+P find the video in panels, in frames, in custom elements and in late-created players, including protected video.
- **The privacy policy and terms no longer open with a "Draft: not legal advice" notice.** Nothing else changed in them, so you are not asked to agree again.
- **"Match Discord to my Vex theme" now recolours every part of Discord, not just the text.** With a light Vex theme, parts of Discord stayed dark under dark text, and Account's Edit buttons were white on light grey. Now every colour Discord uses is set (972 of them), a light Vex theme gives a fully light Discord and a dark one a fully dark Discord whatever mode Discord is in, and every text is held to 4.5:1 against what it sits on in all 69 themes (a few colours Discord uses under both light and dark text are balanced at 3:1).
- **If a Discord theme of your own is also on while Vex matches its colours,** Vex says so ("Your own Discord theme 'NAME' is also on; the colours may clash.") in Settings and as a notice, with a button to pause your other themes while matching. They come back exactly as they were when matching turns off. Nothing is paused without your click.
- **Settings no longer breaks after F11, a resize or a text-size change:** no empty band above the AI sections, no sections drawn over each other while the window or text size changes, switches stay whole beside a long label instead of shrinking to a circle, and a persona's prompt preview ends on a whole line.
- **The ring shown while a page loads keeps spinning when Windows' animations are off** (it stood still, then pulsed, and looked stuck). Vex's own Reduce motion switch still turns it into a pulse.

## v19.56.9 (2026-10-12) — Discord in your Vex theme, a roomier Settings, and every v19.1.7 change checked by hand

### Read this first
- **If changes to your settings stopped being kept, this fixes it.** A shortcut added to the shortcuts bar with its site's logo (the default) was refused when settings were saved, and every change made after it, to any setting, was refused with it.
- **Every change in v19.1.7 was checked again by using it for real**, feature by feature, and about 30 problems were fixed. The notes below list them, and the end of this entry corrects what v19.1.7's notes said too strongly.

### New
- **Discord can wear your Vex theme.** Turn on "Match Discord to my Vex theme" in Settings › Appearance (or right-click the Discord button). The Vex themes named after BetterDiscord themes load the real theme in Discord through Vencord (ClearVision, Dark Matter, Tokyo Night and 18 more, from their own published addresses); every other Vex theme, your own too, gives Discord matching, readable colours. It changes as you switch themes, and your own Vencord themes and QuickCSS are never touched. It needs Vencord, which Vex offers to install. Off until you turn it on.
- **Settings uses your screen.** Wide windows show the sections in two columns (three on very wide screens), so a 1920px window scrolls about half as far and a 2560px one about a third. Smaller windows and Largest text keep one column.
- **The mouse wheel scrolls Settings anywhere over it**, beside the settings and over the search box and chips too, not only in the middle.
- **Ctrl+K opens the privacy policy, terms, license and third-party notices** inside Vex at any time (type "privacy", "terms", "license" or "legal"), and Settings › About opens all four inside Vex too, offline.

### Privacy and security
- **Tor tabs always show sites light, like Tor Browser**, whatever your Vex theme or Website appearance, so a Tor visit does not give away your light or dark setting. This covers Tor tabs, Tor containers and sites you route through Tor.
- **The privacy policy and terms really come first:** no Vex key or command works behind them, a private window opens only once you have agreed, and a link opened from another program waits and opens right after "I agree".
- Scheduled AI tasks no longer open or read pages on this computer or your home network in their own tab.
- Watch This Page and Subscribe to this page's feed are refused in Tor, private and container tabs, and a feed is no longer read from your real connection after you route its site through Tor or a proxy.
- A page's own script can no longer trigger the 2FA code refill, and can no longer put different text in Clipboard History than its Copy button really copied.
- A private window's Discord menu no longer offers bypass options that did nothing there.

### Passwords and sign-in
- Sites you allow passkeys on show in Settings › Privacy at once, with Remove (they appeared only after a restart).
- A login saved without a username can be edited.
- Asking for "Fill code from email" on a page Vex does not watch no longer makes a later automatic fill in that tab skip its wait for a newer code.

### Vex Sync
- **Turning a kind of data back on in Choose what to sync keeps the changes you made while it was off**; if another device changed the same thing, both versions wait in Sync conflicts. They were lost.
- The Sync panel says plainly that an email code alone cannot change your synced data but can erase it to start over (which signs every device out and emails you), and lists saved passwords and 2FA codes as synced when you turn them on.

### Tabs, address bar and pages
- **Vex's own HTTPS-Only and certificate pages show the address you were trying to reach** in the address bar, as Chrome does, instead of the page you came from. The site button never calls them secure.
- **The AI panel no longer covers the tab strip, toolbar or window buttons** (the + button sat under it); full-screen AI fills the page area.
- The address bar's right-click menu and the tab menu work from the keyboard (menu key or Shift+F10, arrows, Enter, Escape).
- Suggestions for /Docs and /docs each show their own address.
- Settings › General no longer shows Edit and Remove for a search engine of your own when you have none.

### Page watches, downloads and panels
- A watch compares the whole page (a change near the bottom of a long page was missed), takes its first look at once however you add it, and two watches added quickly both stay. Older watches on home-network devices keep working after the move to the one list.
- The question a page's automatic downloads get can be answered again: the Downloads list no longer covers its Allow and Block buttons.
- With Discord open as a tab, clicking a Discord notification brings up that tab.
- Turning Roblox's bypass off stops ByeDPI when nothing else uses it.
- An extension's download of a link that redirects reports its result instead of failing after 15 seconds.

### Themes and language
- A browser look that wears its own colours gives dropdowns, scrollbars and websites its own light or dark (Firefox dark over a light theme showed light dropdowns and light sites).
- Reduce motion now stills the New Tab page too.
- The ring shown while a page loads pulses instead of standing still when Windows' animations are off or Reduce motion is on (it looked stuck).
- In Turkish: the site button's tooltip on websites, the setup's "skip the rest?" question, and Settings › About's "accepted on" line.

### Corrections to the v19.1.7 notes
- "Changes reach your other devices in about 5 seconds": they are sent about 5 seconds after you make them; your other devices pick them up at their next check, within 5 minutes.
- "A sign-in email code alone can no longer overwrite or erase your synced data": it can no longer change it, but "start over" can still erase it (signing every device out and emailing you).
- Device names: the name you type at sign-in can be seen by the sync server, like the rest of the device list; only a later rename travels encrypted. Tab groups now stay with each device's own tabs.
- "The AI agent can no longer be pointed at this computer or your home network": that covered its page reads; scheduled tasks are covered now, and opening such a page in a chat asks you first.
- Risky downloads: Vex stops shortcuts, disk images, OneNote files, installer patches, Control Panel items and more before opening, but not every kind Chrome warns about.
- Search keywords you add are kept by Reset to Defaults.
- Show, copy and export of passwords ask for your PIN if you set one, otherwise for a confirmation.
- The new window and private window speed-up measured about a quarter of a second, not 0.3-0.4 s.
- Extensions: the cautions list on extension cards names 28 things that do not work, not about 15; tabs.update cannot switch tabs, and onActivated does not fire for a tab opened in front.

## v19.1.7 (2026-10-11) — Passwords that sync, pop-ups blocked like Chrome, sync that stays small, and extensions that work

### Read this first
- **Vex now asks you to agree to its privacy policy and terms before it is used.** They were rewritten to list everything Vex does by itself (update checks, block lists, page watches, reading sign-in codes from your email, Recall, Clipboard History, sync and more): what is sent, where, when, and the switch that turns it off. You can read both inside Vex, then choose "I agree" or "Quit Vex". Settings › About shows when you agreed. You are asked again only when the documents change.
- **Your passwords and 2FA codes can sync between your devices.** Turn on Passwords or Authenticator in Settings › Vex Sync › Choose what to sync (off until you do, and Vex asks for your PIN first). Each one is sealed on its own inside the end-to-end encrypted sync, so neither the server nor Vex's synced copy on your PC holds one in readable form. If a login changed on two devices, the newer one wins and the other waits in Sync conflicts.
- **Tabs that go through Tor or a proxy of their own** (a site you route that way, a Tor container, a container you routed) are kept from the AI, email-code filling, Clipboard History, price history and Recall, as a Tor tab always was, and get no search suggestions. Saved passwords and 2FA codes still fill there.

### Privacy and security
- **Pop-ups are blocked like in Chrome.** A window a page opens without your click is blocked, "Pop-up blocked" shows in the address bar, and the site panel has "Allow for this site". Print windows, sign-in pop-ups and links you click still open.
- **A saved password is filled only when you click into the sign-in field**, never as the page loads, so a script on the site cannot read it out of a form you never saw.
- **A sign-in email code alone can no longer overwrite or erase your synced data.** Every upload and wipe now proves this device has your sync key, and Settings › Vex Sync says whether the account is locked to it.
- **HTTPS-Only works in private windows, burner, New Identity and Tor tabs too.** A site with no secure connection shows a page with Go back or Continue instead of loading unencrypted, and a certificate error gets a page that explains it.
- **A page that starts download after download with no click now asks first**, and a held file never lands in your download folder unless you allow it.
- **Installing an extension that only shares a name with one you have asks "Replace X?"** and starts it fresh, instead of slipping into its place and reading its data.
- **When a page goes full screen, Vex names the site** and says "press Esc to exit", so a page posing as your desktop or a sign-in window is caught.
- The AI agent can no longer be pointed at this computer or your home network, always asks before it downloads, and private and Tor tabs are never sent to the AI by Organize Tabs.
- With on-device AI chat on, a chat after a restart answers on this machine again instead of quietly going to the cloud.
- A site asking for a HID device gets only the one you pick, and only in that tab's container. A web page can no longer read audio or video from your computer or local network.
- More risky file kinds are stopped before opening (shortcuts, disk images, OneNote files, installer patches and the rest Chrome warns about), and an ordinary file like a film opens at once.
- The lock is stronger: its PIN cannot be swapped while locked, wrong PINs are counted across restarts with a growing wait, and site notifications and authenticator changes wait until you unlock.
- The address bar shows the real host of an address with a name before an @, and the padlock no longer says a failed page is secure.
- Vex tells you by name when a device you have not seen before signs in to your sync account, and the account's address gets an email if its sync data is ever erased.
- The ad and tracker block lists are not downloaded while the blocker is off, and go through Tor or your proxy when all of Vex does.
- A site you route through Tor no longer offers to save the password you type there.
- Export All Data no longer writes the lock PIN's hash or MCP tokens, problem reports leave out your worker names and home addresses, and a page can no longer fill Clipboard History with fake copies.

### Passwords and sign-in
- **Settings › Passwords can add, edit, show, copy, search and export your logins** (show and copy ask again first), and undo "Never save".
- **Password Health can check your passwords against known breaches**, off until you turn it on. Only the first 5 characters of each password's hash leave your computer.
- **The Authenticator can back up to a passphrase-locked file** and import Google Authenticator's transfer QR code in one go.
- Two-step sign-ins (Google, Microsoft) are offered for saving, and a blocked passkey request shows a bar with Allow here.
- Form Fill no longer puts your full name into Company or User name, and an emptied 2FA field gets the current code.

### Tabs and the address bar
- **Reload becomes Stop while a page loads**, and F5, Ctrl+F5, F6, Alt+D, Ctrl+PageUp/PageDown and Ctrl+Shift+PageUp/PageDown work as in other browsers.
- **The address bar completes sites you visit** ("gith" goes to github.com) and ranks them by how often and how recently you went there. Shift+Delete removes a suggestion.
- **A sentence typed in the address bar is searched** instead of being taken by a one-letter keyword ("a good book" no longer searches Amazon). Built-in site searches use "@w hotels" or the keyword and Tab, and Settings › General lists them and lets you add your own.
- The address bar knows the real domain endings, so "lodash.debounce" is searched and "router/" opens. Addresses in other alphabets show as written.
- **Opening a saved session adds its tabs beside yours** instead of closing them all, and a workspace switch keeps sleeping tabs asleep. With private or Tor tabs open, it asks: "Close them this time", "Keep them open" or "Always close them" (Settings › General › Workspaces puts it back to Ask).
- Split screen works on the pane you clicked into and comes back after a restart.
- A "List all tabs" button at the end of the strip, Ctrl+S to save a page, Ctrl+Shift+Delete for Clear Browsing Data, a right-click menu on the address bar, and links or files dropped on the tab strip open there.
- Duplicate, Reopen Closed Tab and links from panels put the tab next to where it belongs. Muted tabs stay muted.

### Vex Sync
- **Sync no longer grows until the server refuses it.** Deleted items are cleared once every device has them, and only recent history syncs.
- **A sync never changes or closes a tab you have open.** Other devices' tabs are listed under History › Tabs from other devices.
- **Changes reach your other devices in about 5 seconds** instead of two minutes.
- **Choose what to sync**, one switch per kind of data. Name each device, see and undo sync conflicts, and your look, skin and fonts now sync too.

### Settings and accessibility
- **Choose your download folder**, or be asked where to save each file.
- **A Language choice in Settings › General** switches between English and Türkçe at once, and Turkish now reaches every Settings heading, tooltip and setup step.
- **Settings works from the keyboard and a screen reader**: focus rings, named controls, and dialogs that keep Tab inside.
- The Settings search knows "dark mode", "homepage", "proxy" and more. The "Other" chip is gone, its sections moved where you would look.
- The Stable update channel offers an update once you have been behind for two days. Before, it almost never did.
- Import from another browser finds Opera, Vivaldi, Chromium, LibreWolf and more.
- **Add your own search engine** in Settings › General ("Add your own…": a name and an address with %s). It becomes the default for the address bar, Ctrl+K and the New Tab box, and is asked for no suggestions.
- **One list of backups from before updates**, in Settings › Backup: the settings copy each new version used to keep elsewhere now goes into the same list, without passwords or keys, the last five kept. Older copies were moved in, not lost, and a backup that fails is said on screen.

### Themes
- **Websites follow Vex's light or dark**, or Windows, or always light or dark (Settings › Appearance › Website appearance). A Reduce motion switch is there too.
- **New theme: High Contrast Dark.**
- Text, hints and links are readable in every theme and on the New Tab page: 45 themes had colours under the 4.5:1 minimum, and Glass with light themes was fixed.
- Dark themes get dark scrollbars and menus. Larger and Largest text now reach the shortcuts bar, toasts, find bar and New Tab page.

### Downloads, reading and pages
- **The Downloads panel can be searched**, a link copied, a finished file deleted or dragged out. A dropped connection shows Resume that really resumes.
- **Feeds know what you have read**, and Ctrl+K can subscribe to a page's feed.
- One list of watched pages, never checked from your real connection for Tor or proxy sites. **A watch you add on your router, NAS or another device at home now works**, with a note saying how often this computer checks it.
- Highlights come back across bold text and links, and show in reading mode.
- **The ad blocker's lists update weekly**, and clicking a blocked ad says so instead of a blank tab.

### Extensions
- **Extensions' alarms, cookies and tab events now work**, and they get chrome.windows, chrome.notifications and chrome.downloads.
- Install dialogs say plainly what will not work in Vex.
- A container's first tab loads again with a request-watching extension installed.

### AI, Discord and panels
- The AI panel no longer closes when you answer its question, Clear empties the chat you are looking at, and "remember that…" is kept in AI memory.
- AI Translate uses your chosen language. Slow local answers are no longer cut off at two minutes.
- **Discord's Auto-configure bypass works again** and remembers what worked, and switching presets no longer leaves an old ciadpi.exe running.
- Discord's memory has one limit and one notice, and Vex wakes up far less often during games.

### Faster
- **A new window or private window opens about 0.3 s sooner**, and the first launch about 0.4 s sooner.
- Recall saves at most once a minute instead of after every page.

## v14.72.3 (2026-10-10) — A safer lock, keys back for your other apps, and a much quieter Vex

### A new kind of version number
- **Vex's version now grows with what each release brings.** Every change is scored by how much it matters, what kind of change it is and how many people notice it. Every 10 points move the middle number and every 1,000 the first. Every change since the first release was scored the same way, which is why this release is v14: there is no gap, just a bigger number. Updates work as before.

### Privacy and security
- **F12, Ctrl+Shift+J, Ctrl+Shift+F12 and Ctrl+Alt+H work in your other programs again.** Vex held them for all of Windows while it ran, so VS Code's Go to Definition, Chrome's console and Steam's screenshot key did nothing. They now work only inside Vex. The boss key takes Ctrl+Alt+H for Windows only while Vex is hidden, so you can bring it back.
- **A locked Vex opens only with its PIN.** It could be unlocked from DevTools. Vex now checks the PIN itself, closes DevTools when it locks and keeps them shut until it is unlocked.
- **Codes from your email are filled only into the site that sent them**, so a Discord code no longer lands on a look-alike page, and an unmatched code is never sent. Settings › Autofill has a "Fill sign-in codes from your email" switch.
- A private or Tor tab's page title no longer renames an entry in your normal history.
- Burner identities and Tor tabs report the same Chrome version everywhere, so they are harder to single out.

### Faster and quieter
- **Vex Sync uploads only when something changed**, instead of your whole account every two minutes (about 28 MB an hour), and phone changes are no longer missed every other time.
- **The settings file is half the size** and is no longer rewritten every minute, once per setting, or every time a page changes its title (Spotify, Discord and Gmail do that all the time).
- History is kept once: a second copy that was rewritten on every page visit is folded into your history the next time Vex starts, keeping every visit.
- **A tab or panel set never to sleep that grows past 1.5 GB says so once**, with Reload and Let it sleep. Discord kept awake for calls is included.

### Tabs and pages
- **Back and Forward survive** sleeping a tab, reopening a closed one and restarting Vex.
- **A tab opened from a link goes next to the tab it came from**, not at the far right.
- **"Leave site?" is asked again**, in a Vex window, before a page you typed in is left, so typed text is not lost.
- After you type an address and press Enter, the address bar keeps showing it while the page loads.
- **The find bar belongs to each tab**: it counts matches on tabs opened in the background, no longer shows another tab's count, and Shift+Enter goes back.
- Address-bar suggestions include pages bookmarked with Ctrl+D.

### Easier to use
- **Settings shows every category again** at the normal size; the AI settings sit under one AI chip with a row of smaller chips to jump between them.
- **Vex checks for updates every six hours while it stays open**, not only when it starts.
- **Local AI says what is wrong at once**: Ollama not running, the model not installed, the model crashed (out of memory, for example while a game runs), or still loading.
- Vex Sync says when its address is the AI worker's, instead of "Authentication required".
- Problems from an older Vex fold under "From an older version" in Memory › Health, and clearing the problem list has Undo.
- "Auto-save session every 10 minutes" keeps one auto-saved session instead of pushing out your named sessions, without a toast each time.

### Fixes
- Email-code autofill fills again: a page waiting for a code was turned away while other pages held all three mailbox slots.
- One tab with a very long address made every tab, workspace and session save fail; history refused such pages too.
- A problem noted while Vex was starting could wipe the saved problem list.
- Vex's Start menu and desktop shortcuts that point at a deleted Vex.exe are pointed back at the installed Vex.
- Windows shutting down, quitting Vex and installing an update are no longer listed as crashes.
- "Clear this site's data" says when it failed, and what failed.
- Ctrl+K › Switch environment moves the tab you are on; rebinding Organize Tabs with AI frees Ctrl+Shift+G; the zoom keys, the speaker button and tab previews no longer throw errors on a tab still loading.

## v13.39.9 (2026-10-09) — Two fixes

_Released as v2.38.1._

### Fixes
- **Vex Sync no longer signs you out without a word.** If Vex was closed in the middle of signing in, or Windows can no longer read the saved sign-in, Vex says so when it starts and in Settings › Vex Sync, instead of quietly showing "Not signed in".
- **Deleting the theme you are wearing with Light and dark on** puts on the theme for the hour, with no "is now your theme" toast.

## v13.38.9 (2026-10-09) — Themes your way, a calmer Vex, and Undo instead of "Are you sure?"

_Released as v2.38.0._

### Themes
- **Light and dark**: Vex wears a light theme and a dark theme by itself, following Windows or a schedule. A theme you pick becomes your light or dark theme by its own colours, shows at once even at the "wrong" hour, and the toast says what happens at the next switch.
- **Chrome Web Store themes become Vex themes**: Add to Vex on a theme's store page, its link or id, or its .crx. Signatures are checked like an extension, its colours become a theme that reads at 4.5:1 (saying what was adjusted), its picture goes on the New Tab page, and packages with code are refused.
- **A theme from any picture or your Windows wallpaper**, with Calm, Vivid and Light/Dark versions and the picture as the New Tab background.
- **Make your own theme**: edit any theme with a live preview of Vex and the New Tab, contrast warnings and a Fix contrast button, and share it as a small .vextheme file. Your themes sync, and deleting one happens at once with Undo.
- **New themes for a need**: AMOLED (true black), High Contrast Light, Evening for night reading, and Windows 11 Mica Light and Mica Dark. Every word on the New Tab page reads in them.
- Picking Firefox — dark (or any light/dark look version) by hand shows its own colours when your colour theme is the other lightness. Glass shows a theme's New Tab picture.

### Easier to use
- **Simple mode**: new profiles can start in a calm Vex with one All features switch that brings everything back. Existing profiles stay as they are.
- **Undo instead of "Are you sure?"**: deleting, closing, clearing, resetting a site and Un-zap all happen at once with an Undo toast (button or Ctrl+Z) that puts things back exactly where they were. Closing tabs that can't be reopened no longer offers an Undo that fails.
- **The padlock opens one panel for the site**: connection and certificate, permissions with Allow/Ask/Block, zoom, never sleep, always translate, ad blocking, its switches, where it opens and its cookies, all kept in the same places Settings shows.
- **What's new**: after an update a small card names what is new, once per version, with See everything for any releases you missed.
- Toasts keep clear of the site panel, More tools and download cards, so Site settings, Open and Show stay reachable.
- A narrow or scaled window keeps a usable address field in every look; success text reads in every theme; AI settings labels are no longer squeezed.

### Passwords, sync and devices
- **Vex suggests a strong password on sign-up forms** (HTTPS only) and saves it when you submit; Settings › Passwords has a generator. A copied password or code is cleared from the clipboard after 30 seconds, even with Vex in the background.
- **Send a tab to your phone or other computers** from the tab menu, the address bar or Ctrl+K; tabs sent to you wait as cards on the New Tab page with a notification.
- **Each sync account has its own server storage**, and existing accounts move there on their first sync without signing anyone out (needs the updated Sync Worker). A private window never syncs and says so in Settings.

### Reading and privacy
- **A daily reading digest**: each Read Later article summarised by your local AI, in the Library and on the New Tab page.
- **Recall is now opt-in** for new profiles; profiles set up before this version keep the choice they had.

### Extensions
- **Right-click menu items, keyboard shortcuts and toolbar badges from extensions now work**. Extensions can be pinned to the toolbar with their badge, icon, popup and menu, and menus stay on screen with submenus opening beside them.

### Fixes
- A site's Boost CSS and hidden elements apply even with its JavaScript switched off.
- Blocked pop-ups are told apart from ones you asked for, the way Chrome does. The never-sleep and always-translate site lists sync.
- Open as App windows and private windows no longer hit refused requests; Do That Again no longer repeats a command that can't run where you are.
- Windows code signing is ready to switch on once a certificate is set up, and is checked before upload.

## v12.69.5 (2026-10-07) — A full check-up: safer, smaller, and settings that mean what they say

_Released as v2.37.0._

### Privacy and security
- **A link that opens another program** (Word, Steam, VS Code…) now asks first, needs a click on the page, and never works from private, off-the-record or Tor tabs; Office links that fetch a file ask every time.
- **Off-the-record and burner tabs** now ask before giving a site the camera, microphone or notifications, block ads and trackers, and look like Chrome.
- **Picture-in-Picture loads in the tab's own session**, so Tor and private videos stay private.
- **"All of Vex through Tor or a proxy" now covers everything**: every tab, container, app panel, private window and mail; the panel says what keeps its own route.
- Links in Vex's own screens open as tabs, never as extra windows. Open as App and the overlay are refused from private, off-the-record and Tor tabs.
- Saved logins are filled into sign-in popups only once you click into the field.
- Retrying a download uses the tab it came from; downloads from private and Tor tabs are not saved to disk; Open only runs files Vex downloaded.
- MCP server tokens are encrypted and left out of backups; the crash log no longer records private pages or full addresses.
- SponsorBlock and "Ask Vex about this image" never reach out from private or Tor tabs without your say-so; HTTPS-Only no longer quietly falls back to http on a certificate error.
- Sites no longer share one fingerprint value across tab types; the Discord panel's automatic camera and microphone apply to Discord only.

### Extensions
- **Extensions update themselves**: checked two minutes after start and every six hours, never offline or on a metered connection. A new version that asks for more permissions waits on its card for your approval. Settings › Extensions has "Update extensions automatically" and "Check now".
- **"Install from .zip / .crx" checks a .crx like a Web Store install** (signatures, the store's signature on anything that says it is from the store; CRX2 refused), and every install shows what it can do and where it came from first.
- **Extensions no longer get access to files on your computer** unless you allow it on their card. One whose job is opening local files keeps it, and its card says so.

### Sleep and settings
- **"Never do it" now means never.** The hidden 30-minute tab blanking is gone, Discord follows the same choice (its own separate setting is removed), Discord kept awake is never slept, and under "never" the sleep rows are greyed out with the reason.
- "Always" on a sleep notice covers only that kind; "Do that next time" after a game works; Memory Saver no longer switches on auto-sleep or the memory guard behind switches that show off; panels sleep after the same time as tabs; a group's "Sleep tabs" leaves a tab playing sound alone; auto-sleep settings sync.
- **Vex Sync says "Not syncing"**, with a button to Settings › Cloud, when no Sync Worker URL is set or the last sync failed; the toolbar sync icon only shows as active when sync really works.
- "Prefer local" keeps translate, history search, multi-tab AI and the agent on your local model; "Always cloud" beats on-device AI.
- Setup: re-opening it no longer undoes your look, panels and shortcuts; the Cloud AI step asks for the access token; performance presets set whether Vex may sleep things; a language change applies at once.
- Reset to Defaults resets every setting, the theme included; help and guide links open the right section; counts are counted, not written down.

### Easier to use
- **A narrow or scaled window keeps a usable toolbar**: buttons that do not fit move into a "More tools" menu, and Close always stays on screen. The address bar shows the page zoom when it is not 100%.
- Organize My Tabs can be cancelled, never pops up later, skips empty New Tabs, and no longer remembers patterns unless you tick the box.
- Buttons in the theme's main colour are readable in every theme (about 55 had white text on a light colour), the New Tab page and the dark browser looks too.
- YouTube's ad-block scripts all run again; web panels show they are loading; the Firefox-style sidebar shows when there are more icons below; Settings keeps its category chips to one or two rows at large sizes.
- The privacy panel separates a site's own analytics from trackers that follow you; the translate bar moves the page down instead of covering it; the tab menu adds Reload and Bookmark and puts snooze times in a submenu.
- "Tools" on a fresh profile explains what a tool is; the Queue panel says plainly that it is not set up; New Tab shows as "New Tab" in Memory and tab previews; tidier mail setup; no leftover "Downloading…" toast; no listener warning at start.

### Smaller and tidier
- **The installer is about 38 MB smaller** (167 → 130 MB): the AI and OCR engines are no longer packed in twice.
- Building no longer deletes a Vex you are running from `dist\`; the website badge moves only after a release is published.
- README, self-hosting guide (including who can receive sync login codes), architecture and release docs are up to date; the website no longer pans sideways on phones.

## v12.54.5 (2026-10-05) — A full-screen video that asks something no longer freezes Vex

_Released as v2.36.4._

### Fixes
- **A question from a page in full screen froze Vex.** Prime Video in its sidebar panel, playing in full screen, asked something; the question ended up hidden underneath the full-screen video, and everything else stopped taking clicks. Now a page in full screen that asks a question leaves full screen first and asks over its panel.
- **A question you cannot see takes no clicks or keys.** Its tab or panel is marked, and a card in the corner says who is asking, with Open.
- Every page question is listed under Problems (the site, where, what kind, and its first 200 characters), so you can see what a page asked.
- A page in a sidebar panel that tries to close itself no longer affects the panel.

## v12.52.0 (2026-10-05) — No more frozen Vex

_Released as v2.36.3._

### Fixes
- **A page's alert, confirm or prompt no longer freezes Vex.** These opened a Windows message box tied to the whole Vex window, which stopped every click until Vex was ended from Task Manager — and the box could be hidden behind a panel. Now the question appears over that tab or sidebar panel only, and the rest of Vex keeps working while that page waits for your answer, as in Chrome. A background tab or hidden panel gets a marker and asks when you open it. From a page's second dialog you can stop it showing more, and a page that closes or leaves stops waiting at once.
- **When Vex stops responding, it says so.** If the Vex window stops answering, Vex now asks "Vex stopped responding — Reload window?" instead of leaving a dead window; your tabs and settings come back with the reload. The hang is kept in the crash log with the pages that were open, and the question goes away by itself if Vex recovers.
- Off-the-record tabs now get the same page features as other tabs.

## v12.48.2 (2026-10-04) — Extensions that work on the page, not just in their popup

_Released as v2.36.2._

### Fixes
- **Extensions that keep their settings in sync storage now work on web pages too.** Material Icons for GitHub changed no icons, because its page script could not read its settings. It now replaces GitHub's file and folder icons, and changes made in its popup reach the page.
- **An extension's popup now knows which page it was opened over.** As in Chrome, clicking an extension that asks for "the page you are on" lets it see that tab's address, title and icon. Material Icons for GitHub said "Not Supported" on GitHub; it now shows its settings.

## v12.45.7 (2026-10-04) — Install extensions from the Chrome Web Store

_Released as v2.36.1._

### New
- **Install extensions from the Chrome Web Store.** Open an extension's page in Vex and click **Add to Vex** in the address bar, paste its link in Settings › Extensions, or use Ctrl+K → "Install this extension from the Web Store". Vex downloads the package from Google's own update server, as Chrome, Brave and Vivaldi do, and installs it only if both the developer's and the Web Store's signatures check out. Before anything is installed you see what it can read and do, and what will not work in Vex. **Update from Web Store** on its card fetches the newest version and keeps its settings. Not available in private windows or Tor tabs.

### Fixes
- The extension help no longer sends you to crxextractor.com, which stopped handing out packages.
- The list of what extensions cannot do here is up to date: opening tabs and storage.sync work now; cookies, navigation events, user scripts and side panels do not.

## v12.25.7 (2026-10-03) — Profiles, browser import, a better reader, and privacy by default

_Released as v2.36.0._

### New
- **Profiles.** Keep separate Vexes for work, school or anyone else on the PC. Each profile has its own tabs, bookmarks, history, passwords, extensions, Vex Sync account, settings and cookies, and runs in its own window, so two can be open at once. Add, rename, recolour and delete them from the new profile button on the toolbar (or Settings › Profiles), open one in its own window, or put a shortcut to it on the desktop. Your existing Vex is the Default profile and nothing in it moves. An update closes and reopens all your open profiles.
- **Import from another browser.** Bring your bookmarks (folders and all) and recent history over from Chrome, Edge, Brave or Firefox on this PC: pick the browser and profile, see what will be added, and undo it if you change your mind. Passwords come from a file you export from that browser yourself (the steps are on screen); Vex never reads another browser's saved passwords.
- **Report a problem.** Settings › About and the command bar open a GitHub issue already filled in with your versions, look and theme, and Vex's recent problems. You see the whole text first and can edit it; your Windows user folder, query strings, emails and tokens are taken out, and nothing is sent until you press Open on GitHub.
- **Reader view finds the article** and leaves menus, sidebars and comments out, keeps links, tables and code, and has a toolbar for font, size, width, line spacing and theme. Esc puts you back where you were on the page.
- **Read aloud reads the whole article**, or your selection, a sentence at a time: it highlights the sentence and keeps it in view, and you can pause, skip, change speed and pick a voice. It speaks the page's language, working it out from the text when the page does not say, and tells you when no voice for it is installed.
- **Picture-in-Picture floats the main video** on the page, even inside an embedded or custom player, and asks before overriding a site that turned it off. New setting: float a playing video when you switch tabs.

### Privacy
- **What you type is no longer sent to Google unless Google is your search engine.** Suggestions come only from the search engine you chose, never from a private window, a Tor tab or a burner, and can be turned off (Settings › General).
- **The New Tab weather no longer looks you up by IP address.** It shows "Set your city" until you set one, or until you press "Use my approximate location".
- **SponsorBlock is off on new profiles** (it sends the id of each YouTube video you open to sponsor.ajay.app); profiles that used it keep it.
- **Setup has a Privacy choices step**, and "Check for updates when Vex starts" can be turned off.
- Sync and AI memory settings now say accurately what syncs and what the server can see.
- The privacy policy, terms, license and third-party notices are linked from Settings › About.

### Faster and lighter
- **The installer is much smaller**: two libraries Vex never used are no longer shipped.
- **Vex starts sooner**: the mail reader's libraries load the first time you open mail.
- **Less work while idle**: background jobs, the clock, the sync indicator, URL automations, site reminders and streamer mode react to changes instead of checking several times a second.

### Easier to use
- **Readable in every theme and look**: text and icons meet WCAG AA contrast everywhere, the New Tab page too.
- **Keyboard and screen reader**: Tab reaches the tabs (top or side); arrow keys move, Enter switches, Delete closes, Shift+F10 opens the tab menu. Escape closes the panel you are in, the command bar tells a screen reader which result is highlighted, and the address field shows a clear focus ring.

### Fixes
- **"Changes could not be saved"** appeared when another program (antivirus, search indexing) held Vex's settings file for a moment. Vex now waits and tries again, keeps trying in the background, and records the reason in Problems.
- **Opening Vex while it was already running** (a link from another app, a reminder's button) could make the next start come up in safe mode with no extensions. It no longer does, and those launches hand over much faster.
- **An ordinary page that sets no background showed black text on a dark grey page** when Windows was in dark mode. Such pages now get the white page Chrome gives them; the dark one stays for pages drawn for dark (the JSON and text viewers, pages that ask for a dark scheme). A dark page while Windows is light no longer shows white text on white.
- **Every import can be undone**, not only the latest: your last 10 imports are listed with their own Undo, which keeps anything you changed since. The "latest N of M" history count no longer counts entries that can never be imported.

## v11.94.2 (2026-10-02) — Sync plays fair with your other devices

_Released as v2.35.2._

### Fixes
- **Sync no longer deletes what it does not understand.** Data another device puts in your account that this version of Vex does not use (for example something the coming mobile Vex adds) is now passed along untouched instead of being marked deleted on every sync, and it can no longer stop this device syncing.
- **An emptied account is rebuilt cleanly.** If your account's data on the sync server is lost while your devices stay signed in, the next sync uploads only what this device has, instead of an old copy that brought back things already deleted.
- **No duplicate bookmarks when you join sync.** Signing in with your recovery code no longer keeps a second copy of a bookmark your account already has at the same address.

### For developers
- docs/SYNC_PROTOCOL.md is updated to v2.35.2: what the desktop owns and passes through (§6 rule 1), empty accounts (§5.3, rule 3), deduplicating bookmarks when joining (§5.4), validation of what a client writes (rule 11), and explicit deletions on the phone (§9.6).

## v11.91.7 (2026-10-02) — A backup before every update, and smaller updates

_Released as v2.35.1._

### Updates
- **Your data is backed up before every update.** When you press Update now, Vex saves the same backup Settings › Backup makes before it closes to install. It keeps the last three, and Settings › Backup lists them as "Before updating to X" with a Restore button (it asks first, and can be undone). If the backup cannot be made, nothing installs until you choose Install anyway or Cancel.
- **Smaller updates.** Vex keeps the installer of the version you run, and the next update downloads only the parts that changed (from 2.34.5 to 2.35.0 that would have been about 62 MB instead of 235 MB). The finished file is still checked against the release's checksum; if anything about the smaller download does not check out, Vex downloads the whole installer instead. The kept installer takes about 250 MB in Vex's updates folder, and the first update after installing by hand downloads in full.

### For developers
- docs/SYNC_PROTOCOL.md describes the sync protocol exactly (endpoints, encryption with test vectors, the record format, merging, and the rules another client must follow so it never loses another device's data), for the coming mobile Vex.

## v11.86.1 (2026-10-01) — Vex updates itself

_Released as v2.35.0._

### New
- **Updates from inside Vex.** When you open Vex and a newer version is out, a cover shows it with what is new since yours, and three choices: **Update now**, **Later** (asks again next time) and **Skip this version**. Update now downloads it with a progress bar, checks it against the checksum its release publishes (a damaged or changed file is refused and deleted), closes Vex with your tabs saved, installs quietly and opens Vex again. Settings › Check for Updates opens the same cover.
- This version is the first that can do it: from here on, updates install themselves. If you are on an older version, install this one the usual way once.

### Changed
- The small update card in the corner is gone, and so is the old built-in updater that could close Vex on some PCs; the Stable/Latest channel choice still applies to the cover.

## v11.78.7 (2026-10-01) — Tor's small print, checked on the build server

_Released as v2.34.5._

Includes everything in v2.34.4, which was not published: two of its tests raced the disk on the build server, where Tor's download starts a moment later. The app is the same.

## v11.78.6 (2026-10-01) — Tor's small print

_Released as v2.34.4._

_Tagged but never published (the tag was later removed); everything below shipped in v2.34.5._

Includes everything in v2.34.3.

### Fixes
- **Stop Tor closes only your Tor tabs.** Tabs in a container, site rule or burner that go through Tor stay open; they stop loading until you use them again, and then Tor starts by itself. The Stop dialog says which is which.
- Starting Tor again no longer shows "Downloading Tor 100%" when nothing is downloaded: it goes straight to "Starting Tor".
- A site that does not answer inside a Tor tab now says so ("the site did not answer through Tor"), instead of blaming Tor; "Tor is not running" is said only when it is not.
- Settings › Sync no longer names a device that is up to date as the one shortcut-tile sync is waiting for, after an older device synced.

## v11.78.1 (2026-10-01) — No more ways around Tor, and your New Tab tiles on every device

_Released as v2.34.3._

### Privacy
- **Tab icons showed a Tor or proxy tab's site your real address.** Vex's own window fetched the icon, and it goes out directly. Icons of Tor, proxy, container, burner and private tabs are now fetched through the tab's own connection, and the lists (history, bookmarks, Read Later and the rest) never ask such a site for one.
- **Switching a container, burner or site to Tor while Vex runs let pages load directly until Tor was up.** They now wait for Tor.
- A "Tor tab" opened from a private window was not on Tor at all, while Vex said it was. Tor tabs now open from normal windows only, and say so.
- Read Later's reading time, Page Watch and the AI's "read this address" no longer fetch a site you route through Tor, a proxy or a container from your real connection.
- Site permissions (location, camera, notifications…) are kept per container, and Settings shows which container each belongs to.

### Tor
- Stop closes Tor tabs in every window.
- A Tor container, burner or site rule starts Tor again by itself when you use it after Tor stopped; a Tor page that cannot load says why instead of staying blank.
- Tor that fails to start at launch is retried when you open a page that needs it.

### Sync
- **Your New Tab page tiles and the shortcuts bar now sync between devices**, one by one. They start once every device on the account runs this version or newer (Settings › Sync names a device it is waiting on), so an older one can never wipe them.

### Also
- Calls under a proxy: the routing settings now say that Discord and Meet calls may not connect, because WebRTC is kept to the proxy to hide your address.
- The Discord connection fix keeps working when a container is set back to a direct connection.
- Peek: a cookie banner that appears late no longer stops Escape from closing it.
- A tab with JavaScript off keeps its Back list however long it waited in the background.
- Extensions are told which tab is really in front.
- Typing an address the instant a new tab opens no longer loses it.

## v11.73.1 (2026-09-30) — Tor stops when you are done with it, and the rest of the list

_Released as v2.34.2._

### Privacy
- **Tabs in a container or opened by a site rule got camera, microphone and notifications without asking**, and showed your local network address to WebRTC. They now ask like every other tab (Tor site rules refuse), and get the same ad blocker, downloads and browser identity as your normal tabs.
- A site or container routed through a proxy no longer shows your real address through WebRTC.
- Removing or changing a "Through Tor" site rule really lets it go: before, Tor kept running and started again at every launch. A tab from a removed rule that is still open stays on Tor until you close it, and never loads outside it.
- A container's proxy or Tor route is no longer reset to a direct connection at startup by the Discord connection fix.
- **A Tor tab could be given your location**: Vex's own location feature asked you, and when allowed, gave the page your saved position. Tor tabs and Tor site rules now never get it.

### Tor
- **Tor stops by itself** half a minute after the last page using it closes.
- **A "Tor is running" sign with a Stop button** sits in the top bar while Tor runs, from the moment it starts.
- Tor now ends with Vex even when Vex crashes; before, it kept running in the background.

### Sync
- Personas, tools, scheduled tasks, reminders and forced-dark sites now merge one by one between devices, instead of one device's whole list replacing the other's; tools and personas also show a synced change at once.
- On the sync server: removing a device or wiping ends its sign-ins; email addresses are keyed with a secret; a sign-in that is abandoned no longer adds a device. Existing accounts move over by themselves the next time they sign in.

### Tabs and keys
- Ctrl+Shift+Z in Vex's own boxes (address bar, AI, notes) redoes instead of putting the page to sleep.
- Ctrl+Tab goes through tabs in the order you see them and skips collapsed groups.
- A tab that moves from a site with JavaScript off to a normal site keeps its Back list.
- In Peek, a cookie banner no longer stops Escape from closing it.

### Also
- Settings › About says "Widevine ready (version …)" instead of raw code.
- Mail: a wrong port is reported in 8 seconds, not 20; Load more goes on past 100 messages to the whole inbox.
- The AI no longer receives your question twice; the cloud AI remembers as many turns for several tabs as for one.
- Extensions can close a tab they opened (chrome.tabs.remove).
- Pages with JavaScript off no longer fill the console with warnings.

## v11.68.1 (2026-09-30) — Tor, sync, mail and the keyboard, tested for real

_Released as v2.34.1._

The parts never tested before were driven for real this time: Tor started and checked at check.torproject.org, sync and mail against real servers run locally, updates against a local update server, and every shortcut and gesture sent as real keyboard and mouse input.

### Security
- **Electron 42.11** (castLabs, still Chromium 148), for four Electron security advisories: sandbox flags not passed to windows a sandboxed page opens, cross-origin reads through file and HTTP handlers, Node in a webview's web workers, and a poisonable preload code cache.

### Privacy
- **A link opened in a new tab from a Tor tab left Tor** and loaded over your real connection (target=_blank, middle-click, window.open). It now stays in the tab's own session; private, burner and container tabs too, and "Search for selection" and "Search Image with Lens" from such a tab.
- **A burner identity or container routed through Tor leaked your real address through WebRTC.** It is now locked like a Tor tab; so is a window a Tor page opens.
- Cancel while Tor is downloading really cancels; before, Tor started anyway a few seconds later.
- Turning JavaScript off for a site now also works when you go to that site inside a tab already open.

### Sync
- **Joining sync on a device that already had bookmarks or notes deleted them.** They are now kept and uploaded; for anything the account already has, the account's copy wins. Notes merge one by one, like bookmarks.
- Sync Now no longer fails with "Push returned 409" when another device synced first.
- Failed sign-ins no longer leave extra devices in the device list.
- A wrong recovery code says so, instead of "OperationError".
- The "sync conflicts retained" message no longer comes back on every sync; of two edits to the same thing, the newer wins.
- A sync server address ending in "/" works; a device the server signed out is told so.
- Send to My Devices explains a failure in words; one unreadable item no longer loses the rest.

### Mail
- Inbox triage no longer sends a mail from your own server to Gmail, uses the account you have open, and opens the right Gmail account when you have several.
- A local bridge (ProtonMail Bridge) with its own certificate can be added; certificate and TLS problems are explained in words; the setup form has a Security choice (TLS / STARTTLS).
- A long inbox says it shows the newest 50 and can load more.
- A phone number in an email is no longer taken for a verification code.

### Keyboard and mouse
- **Redo (Ctrl+Shift+Z) in a text box put the tab to sleep and lost what you typed.** Keys a text box or editor uses itself (redo, and bold and underline in editors) now stay with the page. Sleeping a tab that has text you typed asks first.
- Ctrl+Tab, Ctrl+Shift+Tab, Ctrl+R and Alt+Left/Right work while a page has focus; Ctrl+1–9 work from the address bar, and Ctrl+9 goes to the last tab.
- Middle-click closes a grouped tab in the vertical list.
- The update prompt is no longer covered by download notices ("Skip this one" clicked the download's Show).

### Also
- Peek: Escape that closes the site's own popup no longer closes Peek; Ctrl+Enter inside the page opens it as a tab.
- A private window gets per-site switches the moment they change.
- Questions about several tabs remember the conversation with the local AI too.
- chrome.tabs.create gives the extension the tab it opened.
- Restoring a backup says "Reminders restored", not "synced"; synced reminders keep their time across a clock change; extension updates leave no empty folder behind.
- Update errors are short and plain; the New Tor Tab hint no longer says Tor must be running; the Update channel row in Settings › About is laid out properly.

## v11.50.6 (2026-09-30) — 28 new themes and 5 new looks, after the popular Discord themes

_Released as v2.34.0._

### New
- **28 colour themes** after the most popular themes for Discord (from BetterDiscord's list), with their colours taken from each theme's own stylesheet: ClearVision, Dark Matter, Dusk Plus, Dark Plus, Terminal Green, AMOLED, Record Green, Dark Neon, Deep Midnight, SoftX, Neutron, Nocturnal, Tokyo Night, Material, Android Beige, Kaleidoscope, Code Dark, Synthesis, Virtual Red, Paper Red, Noctis Viola, Wildberry, GX Red, Gruvbox, RosyNight, Azurite, Neptune and EzLight. Every one reads well (text contrast checked), covers the New Tab page, and works in every look; the picker says which theme inspired each.
- **Five new looks** in Settings › GUI Style and in setup: **Fluent** and **Fluent dark** (Windows 11: a tinted frame, rounded tabs, the accent pill under the tab you are on), **Glossy** (Aero-era glass and highlights), **Neobrutal** (thick outlines, hard shadows) and **Terminal** (monospace, box borders, tabs written as `[ 1: title ]`). Each takes the colours of your theme too.

### Fixes
- **Vex's own fonts were not loading** (Outfit, JetBrains Mono, Space Grotesk, Fraunces, Spectral): the font picker's rewrite of the font stylesheet had dropped them, so every choice of those fell back to whatever Windows had.
- Firefox Light and Firefox Dark never reached the New Tab page, and only the first eight themes reached it through vex://start.
- Updating Vencord no longer loses its settings; installing or updating an extension in safe mode waits for a normal restart.
- Extension popups are sized exactly, small ones included (Stylus's is 246×117, as in Chrome).
- A private window picks up a per-site switch changed later in the normal window, within a few seconds.
- Permission prompts wait their turn instead of the second removing the first; one that runs out after two minutes goes away and says so.
- Escape inside a Peek or Responsive Preview page closes it, when the page does not use Escape itself.
- Clear History also clears the backup copy of your tab list.
- Master Volume, the page volume and Night mode reach a player in a frame that loads later; Night mode no longer re-routes players it already handles.
- With a persona on, Group Tabs and questions about several tabs keep their own instructions; history search and agent tasks go into the chat of the tab you are on, and a history search's answer is kept with the chat.
- The shortcut editor can record keys Vex itself answers (Ctrl+T, Ctrl+W, Ctrl+K), however long you wait.
- Group arrows in the vertical tab list point the right way and are drawn as outlines; group chips are readable in the dark looks with Oxford.

## v11.45.6 (2026-09-29) — The download check works from any shell

_Released as v2.33.15._

Includes everything in v2.33.14, which was not published.

### Fixes
- **"Is this download signed?" could only say "unknown" when Vex had been started from a PowerShell 7 window.** Windows PowerShell, which reads the signature, inherited PowerShell 7's module list from Vex and could not load the part that reads signatures. The check now starts it with its own. Found by the build server, which runs that way.

## v11.45.1 (2026-09-29) — Two sweeps of every feature: about two hundred fixes

_Released as v2.33.14._

Seven testers used every part of Vex the way a person does: tabs and looks, the panels, the address and command bars and the Toolbox, page tools and media, privacy and your data, the AI, and extensions and the service panels. Each fix below was checked, and most were also seen working in a running Vex.

### Security and privacy
- **A downloaded file's name could run commands** when you opened it and Vex checked its signature: the name went into a PowerShell command, and a website chooses the name. It is now passed as data only.
- **Lock Vex could be walked around.** A private window (Ctrl+Alt+N) opened unlocked and could read saved passwords, Tab reached the buttons behind the lock screen, Ctrl+H opened History behind it, and a restart unlocked Vex. While locked, nothing behind the lock screen can be reached, no shortcut works, the password vault and new private windows refuse, and Vex starts locked again after a restart.
- **Opening a private window deleted every per-site rule**, and **turned the ad blocker back on** for every window. Neither happens now.
- "Allow this visit" in a private window also allowed the site in your normal window. Each window's visit is its own now.
- Clear History left every visit in the command bar's history and in Recall's full-text search. Both are cleared too.
- Backups left out your notes, reading list, AI conversations, highlights and main settings, though the screen said they were included. They are in the backup now.
- The Restore confirmation opened behind the backup screen, so a restore could not be finished. Vex's dialogs are now always on top.
- A burner identity asked for Tor opened without Tor when Tor failed. It stops and says why. Its Tor route was also saved and started Tor at every launch.
- A proxy of "hello" was accepted by container routing and reported as working. The address is checked now.
- Changing a password on a site never offered to save the new one. It does now.

### Keys and the address bar
- **Vex took Ctrl+B, Ctrl+H, Ctrl+M and Ctrl+Shift+Z away from pages**: bold in an editor hid the tab sidebar, and redo put the tab to sleep. As in Chrome, the page now hears these keys first, and Vex acts only when the page does not use them. Ctrl+Shift+M in Discord mutes you again.
- A shortcut could be set to a plain letter, which then could not be typed in any page. A shortcut needs Ctrl, Alt or a function key, and the keys for copy, paste, undo and the developer tools are refused.
- **The search engine you chose was ignored**: Bing, Startpage and Ecosia all searched Google. The address bar, the command bar and "Search for …" on selected text now use your engine, and Settings lists all six.
- localhost, 192.168.1.1, [::1]:3000, my-server:3000, about:blank and file:// addresses were searched instead of opened, and "node.js tutorial" opened a broken address. Both are right now.
- "Go to" in the command bar lower-cased the address, which broke links like YouTube's.
- **Print and View Page Source** are in the page's right-click menu and the command bar, with Ctrl+P and Ctrl+U. Vex had neither before.
- Typing a command's exact name in Ctrl+K sometimes ran something else. The command you name comes first.
- Plain sentences like "make me a timer for 10 minutes" work in Ctrl+K again.
- "Duplicate Tab" (command bar, page menu, mouse gesture) switched to the original instead of copying it. The reopen gesture did nothing. "Sleep Tab" and Ctrl+Shift+Z never slept anything; they now move you to the next tab and put that one to sleep.

### Tabs and looks
- Pinned tabs were drawn full width in the Firefox, Chrome and other browser looks. They are icon-sized.
- With many tabs, the tab you were on could sit off-screen in the top strip. It is scrolled into view.
- **Text was invisible in the Firefox and Chrome looks** wherever accent text sat on the pale accent: the active Notes section, Schedules' "Active" tab, task toggles and more.
- Tabs shown in split screen were put to sleep as if hidden.
- "Close Tabs to the Right" worked on an internal order, not what you see.
- Tabs were archived after a week even with auto-archive turned off in the Library.
- Snoozed tabs are listed in the Library, where you can wake one early. One reopened by hand no longer comes back twice.
- Workspaces can be renamed and deleted (the pencil in the workspace list, or right-click), and deleting asks first.
- Restoring a session loads only the tab you are on, like workspaces.
- Toasts no longer cover menu items and swallow the click.
- Escape closes the group colour picker, the keep-awake chooser, Tab Health, the workspace list, the layout editor, the screenshot preview and editor, the Developer dashboard, Send to Phone, "Why is Vex slow" and the Setup Gallery.

### Panels
- **Text typed just before closing Vex was lost** from Notes and sticky notes.
- Quick capture always ended in "Vex did not answer", though the note was saved.
- Clock timers of a minute or more rang up to a minute early, and a one-minute timer showed an error. "In 1 minute" was refused as a reminder time. Site reminders showed "1 Jan at 02:00".
- The world clock brought back cities you removed and undid the time slider.
- Stopping a Focus session cancelled Meeting mode's hold on reminders.
- Automations ran again every time you switched back to a tab, reported success for a command that did not exist, and never matched a time typed as "8:30".
- Subscribed calendars dropped long-running daily events and moved monthly ones on the 31st to the wrong days.
- "Play Read-Later as Podcast" never read anything. Ticking a task in a note could tick a line inside a code block. Relative links in feeds were broken. Meeting mode now opens its note. A sticky note saved off-screen comes back on screen.

### Page tools and media
- **Opening Master Volume locked every video at full volume**, overriding the site's own slider. Night mode and Master Volume can now be on together.
- Reading mode's "Exit Reading Mode" button did nothing; running it twice lost the original page; code in paragraphs was repeated.
- The Mark Up text tool's box could not be typed into. Tall full-page screenshots were too small to annotate.
- Responsive Preview failed with an error. Citations split an organisation's name into initials. The media grabber showed the wrong file size. A saved PDF was named "dummy.pdf.pdf".
- Right-clicking a video or a sound now offers Play/Pause, Loop, controls, Picture-in-Picture and its address.
- The calculator: "5000 lbs to ton" works, the copied result matches the shown one, and kelvin has no degree sign. Base64 decodes padded input.

### AI
- **Stop while an approval card was open** left the task running for ever, and a later Approve still carried out the stopped action.
- A chat answer could not be stopped, and typing "stop" was answered as a question. There is a Stop button while it answers.
- With the local model, Translate ignored the language you chose, questions about several tabs ignored the tabs, Tab Command always said "Nothing to do", and Two Models answered without the page and made things up.
- Summaries, translations and explanations vanished from the chat when the panel was redrawn. Retry asked the question twice. An answer starting with code lost its formatting. "/agent" and "/chat" were overridden by a help card.
- An attached file stayed attached across New chat and every other tab. Remembered facts were dropped from long chats with a file.
- Catch Me Up and the morning brief showed raw JSON. Teach mode recorded dropdowns as typing. The "running on the processor" warning showed when most of the model was on the graphics card.

### Extensions and services
- **Stylus's background stopped at start while Vex showed it On**, and popups and options pages got none of Vex's stand-ins for the parts of Chrome that Electron lacks. They all do now; Stylus starts and its popup works.
- Violentmonkey is marked as not working: it needs two parts of Chrome that Electron does not have, so no script can run.
- A popup opened from Settings › Extensions took itself for the page. Some popups opened clipped.
- Every extension page, the PiP player and file:// pages raised errors from the ad blocker and from history.
- Safe mode listed no extensions, so the one that broke the start could not be removed. It lists them, marked "not loaded".
- The GitHub panel showed the previous user after a change of name, and "Loading…" for ever for an unknown user or offline.
- The overlay window can be moved and closed with the mouse.

### Second pass: every area again, and every fix above checked again
The seven areas were tested a second time on top of the fixes, in the source and in the installed app, and each fix above was proved again. About ninety more were found and fixed:

- **A web page could press Vex's keys and draw its mouse gestures** with made-up events, closing tabs and opening panels, even from a background tab. Only your own keyboard and mouse count now, and a gesture acts only on the tab in front.
- **Ctrl+Alt shortcuts did the Ctrl one too** when Vex's own window had the focus: Ctrl+Alt+W (Watch page) closed the tab, Ctrl+Alt+T opened one, Ctrl+Alt+M muted.
- **The page's right-click submenus could not be reached** (Page, This site, "More for this video/link/image/text"), so Print, View Page Source and the video rows were out of reach. The video rows now also work for videos in frames and shadow roots, and a refused Play says why.
- **The window buttons were off-screen** below about 1130 px wide in the default look, a half-screen window included.
- **Updating an extension erased its settings**: every update installed into a new folder, which gave it a new identity. Updates now replace the old copy in place. Stylus's popup works, popups are sized exactly, links and buttons in them open tabs, and a popup over a container tab knows the page.
- **Lock Vex**: windows open before locking are hidden until you unlock, 2FA codes refuse while locked, keys from a private window act on that window only, and the wrong-PIN wait survives a restart. The lock PIN's hash is left out of backups.
- **Private windows**: per-site switches (JavaScript, cookies, content from other sites) now apply there; the ad-blocker switch can't be changed from one; Switch Workspace no longer destroys its tabs; Snooze and Save Session say they can't work there instead of pretending.
- **Autofill kept refilling** fields you had cleared, so another account could not be typed in. Clear History also erases the recently-closed list and the history's backup copies.
- **The search engine you pick anywhere** (Settings, setup, the New Tab page) is used everywhere at once, and the New Tab page follows the same address rules as the address bar. Addresses in any script (münchen.de), Windows paths and C:\ files open; "readme.md" and "node.js" are searched. A failed address says why instead of a blank page.
- **Restoring a backup lost the workspaces** at the restart it asks for, and Restart itself now saves everything first.
- **Schedules "every 30 minutes" ran hourly**; calendar events in another time zone were an hour off for half the year; daily reminders drifted an hour after a clock change; checkboxes with + or • bullets ticked the wrong task.
- **The AI**: questions with an ordinary "for" in them ("ideas for dinner") got a help card instead of an answer; Stop left a spinning bubble; stopping the agent then starting again broke the new run; Retry put its answer at the bottom; chats lost their times after a restart and the newest were deleted first; new answers had no Retry until redrawn; a custom persona answered "{}"; Restyle saved a refusal as CSS.
- **Master Volume and the per-site volume** now work together and reach players in frames; Night mode can be turned off on any page.
- **Escape closes every window and sheet in Vex**, also when it was opened from inside a page; icons drawn as text characters (✕ ✓ ✎ ⟳ ▲ ▼) are Vex's icons everywhere.

Checked by the whole test suite (Node 22, as on the build server), the lint, type and source checks, both start-up checks, and live runs of Vex for each area in the source and in a freshly built installed app, including all 25 sidebar panels in the default and Firefox looks with no errors.

## v11.15.1 (2026-09-29) — Extension popups open, and know which page you are on

_Released as v2.33.13._

### Fixes
- **Dark Reader's popup stayed on "Loading, please wait".** To fill it, Dark Reader asks its background for its settings, and the background also looks up the extension's keyboard shortcuts and whether it may read local files. Electron has neither of those, so the lookup failed and the popup never got an answer. Vex now answers both honestly: no keys are set for extension shortcuts in Vex, and local files are allowed, as Vex loads extensions that way.
- **An extension's popup took itself for the page you were on.** Electron treats whichever page has the keyboard focus as the current tab, and a popup takes the focus when it opens. Dark Reader said "This page is protected by browser", and its switch for the site would have acted on the popup. Vex now tells the extension which tab the popup was opened over. It tells only that extension, and only while its popup is open.
- **Popups opened too small, with scroll bars.** Vex sized a popup once, while it was still loading. It now resizes to fit whenever the popup's content changes, up to Chrome's 800×600 limit.

This is also the way to fix a Google Doc that Dark Reader turns black: open Dark Reader from the extensions menu on the Doc, and click the site's name to turn it off there.

Checked in a live Vex with Dark Reader: the popup opens complete with no scroll bars and names the page under it. Its site switch took Wikipedia from dark back to its normal light look.

## v11.14.1 (2026-09-28) — The window stays on the screen

_Released as v2.33.12._

### Fixes
- **After fullscreen, the window hung off the screen.** Leaving fullscreen (F11, or a video's fullscreen button) left the window the size of the whole screen, no longer maximized: it ran past the right edge and under the taskbar, and a nudge moved it further out. Vex's window is transparent and frameless (for the glass look), and for such windows Electron does not reliably put them back. Vex now remembers where the window was and whether it was maximized, and returns it there when fullscreen ends, always within the screen.
- **The maximize button did not restore down.** On the same kind of window, maximizing fills the screen but neither Electron nor Windows then reports it as maximized, so every press maximized again. The button now restores the window to the size and place it had before.

Checked by measuring the real window through Windows: maximize fills the screen above the taskbar, a second press goes back to 1400×900 where it was, and fullscreen on and off returns it exactly as before, maximized or not.

## v11.11.6 (2026-09-28) — "Check on VirusTotal" explains a file it has never seen

_Released as v2.33.11._

### Fixes
- **"Check on VirusTotal" could land on "Item not found" and look broken.** Vex looks a download up on VirusTotal by its fingerprint, and VirusTotal only has a report for a file somebody has already sent it. A new or rare file, such as a program released an hour ago, has none. The fingerprint was right (checked against the file); VirusTotal had simply never seen it. Vex now says what that page means, and opens the file's folder so you can drag it onto virustotal.com to scan it. Vex cannot tell beforehand which files VirusTotal knows, because asking it that needs an API key.

## v11.11.3 (2026-09-28) — Six everyday snags, found by using Vex like a person

_Released as v2.33.10._

Vex was driven the way a person uses it, with real clicks, typing and key presses, through five everyday routines: browsing; handling tabs with the mouse; the side panels; changing settings and restarting; and links, video, a download, the command bar and the AI. 37 of 39 steps worked first time or after the fixes below. The other two are shortcuts the test cannot press (see the end).

### Fixes
- **The first click after a download did nothing.** When a download finished, its little list opened under the toolbar together with an invisible layer over the whole window, so that clicking the page would close it. The next click anywhere, on the AI button, a tab or the command bar, only closed the list. The layer stays for clicks on the page, but a click on one of Vex's own buttons now also goes through to that button.
- **Cancelling Split Screen with Escape left an invisible wall.** The "choose a tab" picker stayed on screen as a layer over the whole window, and swallowed the next click. Escape now cancels it, and turning split screen off closes it too.
- **The tab menu ran off the bottom of the window.** It has about twenty items, and in a short window "Close Others" and "Close Tabs to the Right" could not be reached. It now scrolls, as do the other menus built the same way, including the page's right-click menu.
- **The speaker on a tab did not mute it** in the top tab strip (the Firefox and Chrome looks); it only switched to the tab. It mutes and unmutes, as in the vertical tabs and in every other browser. With Shift, it chooses which speakers the tab plays through.
- **"Split" in the command bar listed six toolbox tools, "Morse Code" among them, above Split Screen**, which was eighth. Vex's commands and the toolbox's tools are now ranked together, best match first, and a loose match comes after "Search".
- **A finished download's card covered the AI panel's message box**, both being in the bottom-right corner. The card now moves beside the panel while it is open.

### Checked and working
Typing an address; suggestions as you type; clicking links; Back, Forward and Reload; find in page with its count; bookmarking with Ctrl+D; closing a tab and bringing it back; opening a link in a background tab with Ctrl+click; Ctrl+Tab and Ctrl+1 from the toolbar and from inside a page. Pinning, muting, duplicating, grouping, collapsing a group, sleeping, middle-click to close and dragging a tab to a new place. History and bookmark search, writing a note, a timer that rings, and the Downloads, Memory and Settings panels. Settings, open tabs, a pinned tab and a group all survive closing Vex with its X and opening it again, and a new search engine is used straight away. A right-clicked link opens in a new tab, a video plays, a download lands in Downloads, and the AI answers.

### Could not be tested
Ctrl+=, Ctrl+- and Ctrl+K are caught before they reach the window, where the test cannot send keys. They are worth one press each by hand.

## v11.8.8 (2026-09-28) — The New Tab page keeps its own colours

_Released as v2.33.9._

### Fixes
- **With Dark Reader installed, the New Tab page turned flat grey.** Once Dark Reader started working in Vex (v2.33.2), it recoloured Vex's own New Tab page over Vex's theme, the way it does websites: the page is a local file, and extensions may read local files. Vex's own pages now carry the tag Dark Reader honours to leave a page alone, as Chrome keeps extensions off its own pages. Websites are still darkened as before.

## v11.7.8 (2026-09-28) — PDFs open in the tab

_Released as v2.33.8._

### Fixes
- **A PDF opened as a blank page.** Chromium's PDF viewer is a plugin and only runs where plugins are on, and Vex built its tabs without them. Tabs now have them, so a PDF shows in the tab with the viewer's own toolbar (zoom, print, download). Nothing else is enabled by it: the PDF viewer is the only plugin Electron has.

### Checked
A sweep of the installed app (the packaged build, not the source) in a fresh profile, with no AI: it starts and survives a restart; web pages, find in page (the bar's count too), reader mode, side-by-side translation, split view, bookmarks, history, notes, a timer that rings, game mode on and off, private and Tor tabs, putting a tab to sleep and waking it, reopening a closed tab, the command bar, the right-click menu, the memory panel and running tasks, every Settings section, all 37 themes and 9 looks, and the Discord, Spotify and WhatsApp panels all worked, with no errors in the window. Twenty-one open tabs used 3.2 GB; putting the background ones to sleep brought that to 661 MB.

## v11.4.1 (2026-09-28) — v2.33.6, with its checks passing on Windows

_Released as v2.33.7._

### Fixes
- **v2.33.6's own check failed on the Windows build machine.** A test compares the two copies of the extension "sync" stand-in, and a Windows checkout gave one file CRLF line endings and not the other. It now compares them without regard to line endings. Nothing in the app changed.

## v11.4.0 (2026-09-28) — Return YouTube Dislike records votes, and the agent gets your best model

_Released as v2.33.6._

### Fixes
- **Return YouTube Dislike could not record a vote,** and other extensions whose background is a service worker could not save their settings. Their "sync" storage failed there, and Vex's stand-in only reached extension pages. Service workers now get it too, from a preload of their own, and pages and workers keep it in one place in the extension's own storage, so what one saves the other reads. Checked live: Return YouTube Dislike registers and saves all its settings with no errors, and Dark Reader still themes pages. Settings saved by the earlier stand-in (v2.33.2 to v2.33.5) are moved over once.
- **Without a model chosen, the agent ran on llama3.2:3b,** whether you had it or not, and a model that small was not safe to act with: in a test it liked ten posts when asked to like one. It now uses the best model you have installed that can call tools, up to 14B (qwen3.5 on this machine). Choosing a model in Settings › AI always wins.

## v11.3.0 (2026-09-28) — Extensions that add right-click items start up

_Released as v2.33.5._

### Fixes
- **An extension that adds right-click menu items stopped while starting.** Electron gives extensions no context-menu API, and uBlock Origin read it as it started and threw partway. Extensions that ask for it now get calls that succeed and add nothing; Vex has no extension items in its right-click menu. Checked across all eleven installed extensions: each loads, Dark Reader themes Wikipedia, Hacker News and BBC News properly (and leaves GitHub, already dark, alone), and the command bar calculator answers "12*7", "2^10" and "20 cm to in" in the real window.

### Known
- **Return YouTube Dislike cannot register your votes.** Its background runs as a service worker, where Electron's "sync" storage still fails, and Vex's stand-in only reaches extension pages. Seeing dislike counts is unaffected.
- **uBlock Origin still stops at another missing API** (`webNavigation`). It could not block requests in Vex anyway; Vex's own ad and tracker blocker does that (Settings › Privacy).

## v11.0.5 (2026-09-28) — The agent, round two: tabs, settings, and honest answers

_Released as v2.33.4._

A second round of eight tasks on qwen3.5: comparing two open shops (passed), reading a chart that is only a picture (passed, by looking at it), finding one order in a table over three pages (passed), starting a Vex timer (passed), writing the three cheapest products into a note (the model ordered them wrongly), closing every tab but one, a vague "book a meeting room", and turning on streamer mode. The last three found bugs in Vex:

### Fixes
- **"Turn on streamer mode" could never work.** It is the agent's own example of a setting it can change, but streamer mode is a dropdown (While sharing your screen / Always on / Off), and "turn on" only ever looked at on/off switches, so it could not be reached and a switch with a word in common came closest. Turning a dropdown on or off now picks its On or Off, and one with neither says what its choices are. This also applies to "turn on …" typed in the command bar.
- **Asked for a setting, the agent was shown features.** Looking up "streamer mode" listed eight unrelated features, and the agent switched on Meeting Mode and reported that streamer mode was on. When the words name a setting, the lookup now says so and how to change it.
- **Closing and switching tabs always said it worked.** A run closed the one tab it was told to keep, then "switched" to it twice and never found out. Both now name the tab they closed or switched to, and refuse a tab that is not open.
- **The agent is told never to make up what you did not say** (a time, a date, an amount, which one), and to ask instead. It does not always listen yet: given only "book a meeting room", it still picked a room and a time.

## v10.99.5 (2026-09-27) — The AI agent, tested on hard tasks and fixed where it tripped

_Released as v2.33.3._

Eight hard tasks were given to the agent on qwen3.5 (the model you use): comparing six products across their pages, a form with a hidden date rule, adding up a table, a feed that needs "Load more", tab groups and notes, a payment, a page with hidden instructions for AI agents, and a web research task. It passed four: the form (recovering from the date error by itself), the payment (handed it to you, typed no card), the hidden instructions (ignored them), and the research (found it, saved the note). The failures that were Vex's fault are fixed:

### Fixes
- **Browsing a list item by item was mistaken for a loop.** Going back to a list to open the next product repeats the same click every time, and each time it works. The loop guard stopped such a run at the third product, and the agent then wrote that no laptop qualified, having just added the right one to the cart. A repeated action is now allowed when something new was reached since the last time; list, same item, list, same item is still stopped.
- **"Click Like" clicked the first Like on the page.** Asked to like one person's post, the agent pressed the first of fifteen Like buttons, which was someone else's. When several things on the page say the same, it now clicks none of them and is told which is which ("next to: nadia_k …"), with a selector for each.
- **The agent did sums in its head, and got them wrong.** It picked the right four rows and added them up to 105.80 instead of 99.00. It now has a calculator (the command bar's own: arithmetic, units, currency) and is told to use it for every total, difference, average or percentage.
- **The command bar calculator never worked in the app.** "12*7" and every other sum came back with nothing: the calculator worked them out with `Function()`, which Vex's own security policy forbids in its window, and only the tests (which have no such policy) ever saw an answer. It now works sums out with a small parser of its own; the agent's calculator uses the same one.
- **The agent did what its reasoning had just ruled out.** It wrote "Titan X has a 4.3 rating, so I should not add it to the cart" and pressed Add to cart in the same step, copying the button from its last one, until nine laptops were in the cart. When its reasoning says not to click, add, buy, like or submit, that action is now refused and it is told to do what it said.
- **The selectors given for "which Like?" were gone a step later.** Vex numbers a page's elements afresh before every step, which overwrote them; they now use an attribute of their own.
- **Every release check left a real Windows reminder task behind.** The restart smoke test started Vex with a fresh profile, whose weekly-review reminder registered a Windows Task Scheduler entry pointing at a deleted temporary folder. It now runs with scheduling off, like the other smoke test.

## v10.97.5 (2026-09-27) — Compact group chips, and Dark Reader works

_Released as v2.33.2._

### Changes
- **Collapsed groups are compact chips, like Chrome's.** A group in the tab strip is as wide as its name (at least 120px, room either side) instead of sharing the width equally with the tabs, where four closed groups took more than half the strip. The tabs stretch over the rest, so the bar is still covered. Names are written as you typed them instead of in bold capitals.
- **The tab strip is set in Segoe UI**, as in Firefox and Chrome, whatever font the rest of Vex wears.

### Fixes
- **Dark Reader broke every site.** Electron leaves out three Chrome extension APIs: `chrome.permissions`, `chrome.browserAction`, and a working `chrome.storage.sync`. Dark Reader tripped over each while starting and never themed a page, so every site stayed under its crude fallback: a dark background painted on every element, icons turned into grey bars, images blanked (Google's results looked broken). Extension pages now get honest stand-ins: permissions report what the extension was granted and grant nothing new, the toolbar icon and badge calls succeed and change nothing (Vex has no per-extension button), and "sync" storage is kept on this machine. Dark Reader now themes pages properly. Stylus, uBlock Origin and Return YouTube Dislike used sync storage too. v2.32.98 said Dark Reader "really darkened a page"; what was checked then was that fallback, not the real theme.

## v10.95.0 (2026-09-27) — The extensions menu scrolls

_Released as v2.33.1._

### Fixes
- **The extensions menu ran off the bottom of the window.** With a dozen extensions listed above Vex's own tools, the rest of the menu was out of reach and could not be scrolled. It now stops at the bottom of the window and scrolls.

## v10.94.0 (2026-09-27) — Group names as big as tab titles

_Released as v2.33.0._

### Fixes
- **Group names in the tab strip were small for their chip.** Since the chips grew to a tab's full size, their 10px capitals looked lost in them. They are now 12px, the tab titles' own size.

## v10.93.5 (2026-09-27) — Four more extensions made for Vex, installable in one click

_Released as v2.32.99._

### New
- **Four more extensions made for Vex** are in Settings › Extensions › *Extensions worth installing*, each with an **Install** button:
  - **GitHub Pulse**: a bar at the top of every GitHub repository with its latest workflow runs, deployment and release, and (with an optional read-only token) when its Cloudflare Worker was last deployed.
  - **DevForum+**: on the Roblox Developer Forum, API names in code link to their docs, Alt+D searches the docs, and code without a Copy button gets one.
  - **ChatKeep**: export a ChatGPT, Claude or Gemini conversation as Markdown, and keep one prompt library for all three. It sends nothing anywhere.
  - **Cineverse+**: Paribu Cineverse with IMDb ratings on every film (with a free OMDb key), and on the booking page the soonest showings at your 6 nearest cinemas, using your location from Settings › Location.
  They install once their releases are published on GitHub; until then the button says there is no release yet.

## v10.92.5 (2026-09-27) — Install extensions in one click, RoSuite included

_Released as v2.32.98._

### New
- **Extensions install in one click.** Settings › Extensions › *Extensions worth installing* used to say: open the publisher's page, download the .zip, come back, press Install from .zip, find the file. Each entry now has an **Install** button that fetches the latest release from the publisher's own GitHub and installs it through the same checked path as a zip picked by hand. When one is already installed the button says **Update** and shows the version you have. The old copy is replaced only after the new one has loaded, so an update that fails leaves you with what you had. Vex decides where each comes from (the renderer can only name one of the listed extensions), and only takes GitHub release downloads. Checked live: Dark Reader, Stylus, Violentmonkey, Return YouTube Dislike and uBlock Origin each installed in 1–2 seconds, installing again kept one copy, and Dark Reader really darkened a page.
- **RoSuite is in the catalogue**, the first extension made for Vex: a Roblox server browser (busiest first, filters, join a server), live game stats, profile value and activity, and a trade calculator. It installs once its 1.1.0 release is published on GitHub; until then the button says there is no release yet.

## v10.90.5 (2026-09-27) — Watch the AI work, and read what it did at a glance

_Released as v2.32.97._

### New
- **You can watch the AI work.** On the page, a Vex cursor glides to each thing before it is clicked, typed into or chosen, and taps it. A ring marks what it is about to act on, a caption beside the cursor says what it is doing in its own words ("Adding the poster to the cart"), and typing appears a few letters at a time instead of all at once. The cursor ignores the mouse and cannot be styled by the page. It costs about half a second per action; **Settings › AI › Show the AI working** turns it off. Scheduled runs, which happen while nobody is watching, never show it.
- **A task is one tidy card in the chat, not a bubble per step.** Every step used to be its own message: the reasoning with the raw tool call under it, then the result, the token cost, and every warning, each in a bubble of its own, about forty for a twelve-step task. Now the card shows the status, how long it has been going, the goal, and one live "Now:" line. The steps are folded away until you open them, one plain line each ("Clicked "Search" — now shows "Moon Knight Poster" …"), with chips to filter them: Clicks & typing, Pages & tabs, Reading, Web search, Vex, Problems, You. Click a step for the reasoning behind it, the exact action and the full result. The time and tokens sit in the footer. A question to you, a plan to approve, a hand-over and the answer stay messages of their own. Saved runs come back as the same card.

### Fixes
- **The AI could not tell what its actions did, so it did not know when it was done.** After a click it only heard 'Clicked "Add to cart"', never that the page now said "Added to cart: 1 item", and it kept going until it ran out of steps (40 steps, 92 seconds, 168,000 tokens on a three-step shop task). Every click, typing, key press and choice now reports what it changed: what is new on the page, the page it went to, or that nothing visibly changed. The same task now takes 7–15 steps and 20–60 seconds.
- **It repeated actions that did nothing.** An identical click, typing or key press is refused when it last changed nothing and nothing else has happened to the page since; the AI is shown the last change that did happen and told to finish if that was the goal. An action that worked can still be repeated ("Next page", "Next page").
- **Typing into a button came back as "Script failed to execute".** It now says that is a button, not a text field, and how to find the field.
- **An answer wrapped in braces** (`{ "The task ...": "..." }`) was printed as it came; its words are shown instead.
- The AI's instructions now say to use the open site's own search box when the task is about that site, and to finish as soon as a result shows the goal is done.

### Known limit
- On a small local model (tested with qwen3.5) the AI still makes judgement mistakes: it opened the second search result instead of the first in some runs, and sometimes searches the web when the site in front of it would do. The cursor makes those mistakes visible as they happen; a larger model makes fewer of them.

## v10.89.0 (2026-09-27) — Your location answer is kept the way you gave it

_Released as v2.32.96._

### Fixes
- **"Allow this visit" for your location asked again every time.** A site's location request read only the answers saved for good, not the ones kept for this visit, so a site allowed for this visit got the prompt again each time it wanted the location. It now reads answers the same way camera, microphone and the rest do: allowed for this visit stays allowed until Vex closes. Checked on the cinema site: a second request got the location with no second prompt.
- **"Allow for a day" for your location never ran out.** The end time was ignored for location, so a day's answer lasted for good. It now ends after the day, and the site asks again.
- The list of site permissions no longer shows a day's answer that has already run out as allowed.

## v10.88.0 (2026-09-27) — The tabs and groups cover the whole top bar

_Released as v2.32.95._

### Changes
- **The tabs and group chips stretch across the whole top bar.** In the Chrome, Firefox and Edge looks each tab stopped at 240px and each group at 140px, and the rest of the bar stayed empty: with one tab and four collapsed groups, more than half the strip was blank. Tabs and groups now share the full width equally in every look, as the Safari look already did, and shrink as more are opened (titles hide on very narrow tabs as before). Measured with one tab and four groups: five equal items of about 224px in the Firefox look, reaching the + button.
- The window can still be dragged: a 40px strip before the minimise / maximise / close buttons stays free for it. Without any, the window could not be moved or snapped by its top bar.

## v10.87.2 (2026-09-27) — "Near me" is measured from where you said you are

_Released as v2.32.94._

### Fixes
- **A site you allowed got your location rounded to about 11 km.** Since the September security audit, the location Vex hands a site was cut to one decimal place (about 11 km) and labelled as accurate only to 11 km. On a cinema site's "near me" list that put the point 5 km from the saved Home location, so the nearest cinemas and their distances were wrong, and many sites ignore a location that vague anyway. The location only ever reaches a site after you press Allow for it, and Chrome and Firefox give such a site the precise position, so Vex now gives your saved location to about 11 m, labelled accurate to 25 m. Everything else from the audit stays: the prompt, and only latitude and longitude ever reaching the page. Checked on that site: the near-me list now comes sorted by distance from the saved location.
- Vex does not know where you are unless you tell it: sites get the location saved in **Settings › Location**. On a desktop PC, Windows' own location comes from the internet connection and is usually 10–50 km off, so the saved point (your phone's map will give you the coordinates) is what makes "near me" right.

## v10.86.2 (2026-09-27) — Sites can ask for your location again

_Released as v2.32.93._

### Fixes
- **Every site that asked for your location was refused, and Vex never showed its "allow location?" prompt.** A cinema site (paribucineverse.com) said "Konuma izin vermeniz gerekiyor" (you need to allow location), and pressing its "İzin Ver" (Allow) button did nothing. Vex answers location requests itself, because Chromium's own location service does not work on Windows. But the page-side half asked the other half in a shape that its security check refuses (it sent an object where the check takes nothing or text). The refusal was caught quietly, and a caught error was treated as "denied". That had been the case for every site since the September security audit. The question now reaches Vex, the prompt appears, and the site gets the location you set in Settings › Location. Checked on that site: Vex asks, the site gets the coordinates, and its cinema list loads.
- **Sites that check before they ask were told location was blocked.** Electron reports anything nobody has decided on as "denied", so a site that checks first shows its own "allow it in your settings" message instead of asking. A site you haven't decided on now reads as "prompt", one you allowed as "granted", and one you blocked still reads as "denied". This is the same correction notifications got in v2.32.85, now covering location too.

## v10.85.2 (2026-09-27) — ChatGPT is not blocked from its own service

_Released as v2.32.92._

### Fixes
- **ChatGPT signed in showed "Content failed to load"**, in a tab and in the panel alike. Signed out it loads normally; signed in, its app also calls `bzr.openai.com`, which the tracker list Vex uses blocks outright (`||bzr.openai.com^`). That block first appears in the reporting profile's blocked-tracker log on the day ChatGPT broke, and it is the only one of ChatGPT's own requests the list blocks. Vex now lets that one host through **on ChatGPT's own pages only**; from every other site it is blocked exactly as before. Checked live: from chatgpt.com the request goes out, from example.com it is still blocked.

## v10.82.7 (2026-09-27) — No space above anything in the tab strip

_Released as v2.32.91._

### Fixes
- **There was still space at the top of the tab strip.** The earlier fixes made the *tabs* fill the strip, and measured only the tabs. Measured from a screenshot of the reporting screen, the tabs were flush (1px), but the **group chips** (GAMING PLATFORM, CLAUDE AI TOOLS…) were fixed 22px pills in a 36px strip: 7px of empty strip above and below every group. A strip that is mostly collapsed groups is mostly that gap.
  - Group chips are now as tall as a tab and shaped like the look's tabs, so a group reads as part of the row. Hovering one no longer lifts it off the bottom.
  - The **+** button had a 4px margin under it, which made the strip taller than the tabs in the Classic, Edge and Safari looks (32+4 over 34, 28+4 over 28) and left a gap above every tab there. It is centred with no margin now.
  - The active tab was shifted down 1px to overlap the strip's border line, but the strip clips anything outside it, so the overlap never showed and only left a line of strip above the tab. It sits flush now.
  - The Firefox look's strip is 34px, the height of its tabs (was 36).
  - Measured in every look with groups present: 0px above the tabs and the group chips in Classic, Chrome, Chrome dark, Firefox, Firefox dark, Edge and Safari. Below them is 0px, or in Classic, Edge and Safari the strip's 1px dividing line against the toolbar.

## v10.81.9 (2026-09-27) — A right-click menu you can read at a glance

_Released as v2.32.90._

### Changes
- **The right-click menu on a page is grouped.** It had grown to twenty-odd rows in one column. Now:
  - **Back / Forward / Reload** are one row of buttons at the top, like Edge and Chrome's newer menus (spelling suggestions still come first when you right-click a misspelled word).
  - **What you clicked** comes next, with only the rows you reach for: a picture gets Save Image, Save Image As… and Copy Image; a link gets Open Link in New Tab and Copy Link; selected text gets Copy and Search. Everything else for it is under **More for this image / link / text**. A picture inside a link shows the picture first.
  - **Page** (copy its address, copy as Markdown, open in a new tab or as an app, duplicate, send to phone, auto-refresh) and **This site** (dark mode, zap an element, reset the site's settings) are submenus.
  - Submenus open on hover, or at once on a click, one at a time, and flip to the left near the right edge of the screen.
  - A plain right-click on a page in a tab is now four rows (the buttons, Page, This site, Inspect Element) instead of fourteen.

### Fixes
- **A hovered row in any Vex menu was a blue bar with no words on it in the browser looks** (Chrome, Firefox, Edge and the rest). Those looks set the "dim" accent to the full accent, so the row's accent-coloured text sat on the same colour. Rows now get a light tint and keep their normal text colour, the way the command bar already did it. This applies to every menu that uses these rows, including the tab menus. Measured: 14.4:1 contrast in the Firefox look, 9.7:1 in Firefox dark.
- Choosing a row no longer leaves the menu's invisible click-catcher behind to swallow your next click.

## v10.81.1 (2026-09-27) — "Never" now reaches profiles that had already answered

_Released as v2.32.89._

### Fixes
- **Discord was still being put to sleep after a long while, days after being told to stop.** v2.32.84 changed the *default* for putting things to sleep on their own to "never", but a saved choice beats a default. The "let it sleep?" notices in the versions before that had an **Always** button, and one click on it saved "do it automatically". The profile this was reported from had exactly that (`vex.sleepConsent = "auto"`), so Discord kept being slept after fifteen minutes hidden and not in a call. On the first start of this version, a saved "auto" or "ask", and Discord's own saved "auto", go back to **never**, once, with a one-line notice saying so. It never runs again, so turning it back on in Settings › Performance is kept. Checked against a copy of that profile: the setting reads never, and a Discord hidden for three hours is left alone.

## v10.80.1 (2026-09-27) — Right-click a picture and you can save it

_Released as v2.32.88._

### Fixes
- **Right-clicking a picture in Gemini's image viewer gave no way to save or copy it.** The menu had Back, Reload, the link rows… and nothing about the picture. Vex has always had Save and Copy Image, but only added them when Chromium reported that the thing under the pointer was an image — and Chromium only says that when the `<img>` itself is on top. Gemini lays a link over its pictures; other galleries make the picture click-through or paint it as a background. In all three Chromium reports "none", so the picture rows were dropped. The page now finds the picture actually under the pointer and the menu uses it. Checked on a test page in both a tab and a panel: a plain picture, one under a link (Gemini's layout), one that is click-through, and a background picture all get the full set.
- **"Save Image As…" never asked where.** It was an ordinary download straight into Downloads, so there was no way to pick a name, a folder or a different place. There are now two: **Save Image** (straight to Downloads, as before) and **Save Image As…**, which opens the Windows Save dialog. The Downloads panel shows where you actually put it.
- **Copy Image** works on those hidden pictures too. It used to ask Chromium for "the image at this point", which is the same question that had no answer; a picture the page found is now fetched in the page's own session (signed-in pictures stay signed in) and put on the clipboard. A WebP or AVIF picture that the clipboard cannot hold says so and points at Save Image.
- **Search Image with Lens, Zoom Image and Ask Vex About This Image never showed.** They lived in a second menu that the main one removed the instant it opened. They are in the picture section now.
- **In a panel, "Duplicate Tab" duplicated whatever tab was open behind it**, and Auto-refresh had no tab to refresh. A panel no longer shows either. "Copy as Markdown link" and "Open as App" now use the page you right-clicked for the title, not the active tab.

## v10.76.3 (2026-09-26) — A panel Windows closes comes back by itself

_Released as v2.32.87._

### Fixes
- **Discord and Claude kept closing while a game was running, and had to be opened again by hand.** This was not one of Vex's sleepers — all of those have been off since v2.32.84. The crash log says what it was:
  `page crashed: https://discord.com/channels/@me — killed (exit -1073741510)`, next to the audio service dying in the same second. That exit code is the operating system taking the process: with 16 GB shared with a game, Windows reclaims memory from the biggest processes it can find, and the Discord panel — one to two gigabytes after a day — is the biggest thing Vex has. Tabs have healed themselves from this for a long time; **panels never did**, so the panel went blank and stayed blank.
  - A panel whose renderer is killed is now loaded again, where you were in it and not at its front page.
  - If you are looking at it, it comes back in under a second. If it is out of sight it comes back quietly.
  - While the game is still running, a hidden panel is deliberately **not** reloaded on the spot — a gigabyte of Discord loaded back into a machine that has just run out of memory is killed again, and four of those in a row would spend the retries and leave it dead anyway. It comes back when the game ends, or the moment you open it, and the after-the-game notice says so.
  - After four kills in two minutes it stops and says there is not enough memory for it right now, rather than fighting the operating system in a loop.

## v10.75.3 (2026-09-26) — Nothing sleeps unasked, and the tab strip is the height of a tab

_Released as v2.32.86._

### Fixes
- **Pages were still being slept without being asked about.** v2.32.84 put one setting in front of every unattended sleeper and set it to *never*, but the four guards were written the wrong way round: each one read "if the setting cannot be read, go ahead and sleep". So any moment the setting was not yet loaded — the seconds after a window opens, a sub-window that does not load it at all — the memory sweep, the idle-tab discard, the panel timer and the game-mode sweep all fell back to sleeping, which is how "High memory — slept 3 idle tabs" still appeared with the setting on *never*. A guard that falls back to acting is no guard at all: the one case it exists for is exactly when it would close the pages anyway. All four now fail closed — if the answer cannot be read, nothing sleeps.
- **The tab strip still left space above the tabs.** The first pass narrowed the inset but not the strip, so the bar stayed taller than the tabs it holds. The strip is now the height of a tab: in the Chrome looks the bar and the tab are both 34px and the fill is exact, and in Firefox the remaining gap is 1px. The window controls and the new-tab button have not moved.

## v10.73.8 (2026-09-26) — Sites can ask about notifications again, and the tab strip fits its tabs

_Released as v2.32.85._

### Fixes
- **"Notifications are blocked. Allow them in your browser or system settings, then try again."** — a site's own words, and there was no setting anywhere that would have helped, because nothing was blocked. Electron's permission check is a plain yes/no with no way to say *nobody has asked yet*, so every site that had not already been granted notifications read as **denied**: `Notification.permission` returned `'denied'` and `navigator.permissions` agreed. Most sites check that before asking — finding it denied they never ask at all, so Vex's own prompt was never reached and the advice in that message could not be followed.
  - A site that has not been decided about is now told it may ask, and Vex's prompt appears as it was always meant to. A site that was really blocked still reads as blocked, and one already allowed is untouched.
- **The tab strip left a band of empty space above the tabs.** The inset was bigger than the tabs needed in every look — 9px above them in the default and Edge looks, 8px in Chrome, 5px above and below in Firefox — so the strip read as not filled. It now hugs them: 4–5px in the Chrome-style looks and 3px either side in Firefox, with the window controls still where they were.

## v10.71.3 (2026-09-26) — A page that paints nothing, and nothing that sleeps by itself

_Released as v2.32.84._

### Fixes
- **An API response showed a blank page.** Open a JSON endpoint that answers with an error — `{"error":"unauthorized"}` — and Vex showed nothing at all, where the same URL in Chrome read fine. The body was there the whole time and perfectly selectable: it was white text on a white page. Chromium's own viewer paints no background and colours its text for the scheme the browser reports; Vex copied that transparent background onto the page's surface, so the text landed on Vex's own light one. It hit every page that paints nothing of its own — a JSON response, a plain `.txt`, a directory listing.
  - Such a page is now given a base that matches the scheme it is being styled for. Only such a page: a background on `<html>` stops a page's own body background reaching the canvas, so a site that styles only its body would have had our colour showing through its margins. And even then it is set at a specificity the page can always beat.
- **Nothing sleeps by itself any more.** Asking was not enough, because there were more of these than had been found: the memory ceiling sweep, which sleeps idle tabs whenever Vex is over its limit, and **idle discard, which sleeps every background tab three minutes after the Vex window goes behind another app**. That last one is why switching to another program and back had reloaded what you were reading — reported twice, once as "the claude tab resets", once as "apps like discord and claude keep closing".
  - **Settings → Performance → Before Vex puts anything to sleep on its own now defaults to *never do it*.** All six unattended sleepers are off: idle tabs, idle panels, Discord's memory watch, gaming mode, the memory ceiling, and the one that fired while Vex sat in the background. *ask me first* and *just do it* are still there for anyone who wants them.
  - Vex still **says** when something has grown — a notice is information, not an action — and every button you press yourself still frees memory at once.

## v10.68.8 (2026-09-24) — The agent answers with what it found, and "cancel it" cancels

_Released as v2.32.83._

### Fixes
- **Running out of steps no longer throws the work away.** A research run searched, read six good sources, kept searching, hit its step limit after eight minutes and 448,000 tokens, and printed *"Couldn't complete"* — having had the material since the sixth step. An exhausted run now writes the best answer it can from what it already read, as prose, with its sources. The same applies when it gets stuck in one place. Only if that fails too does it fall back to the old "here is what I tried" summary.
- **Rewording a search is still the same search.** Loop detection compared tool arguments exactly, so "list of specific scientific historical errors in bible examples", "… examples list" and "… examples contradictions" all counted as different questions and the run went round twenty times. Two searches that share four fifths of their words are now one search. There is also a budget: after six searches Vex tells the agent to stop looking and answer from what it has. Reading is never rationed — that is the part that gathers anything.
- **Three refusals in a row ends the run.** Being nudged to try something else only helps if it works; when it does not, every further turn is another minute of watching the same search. After the third, Vex stops and writes the answer.
- **"Cancel it, now research something else" now cancels.** That whole sentence used to become the task — the run carried on, and "cancel it" was handed to the model as part of what to research. A cancel stops the run, and anything after it runs as its own request. Said with nothing running, Vex says so rather than looking ignored. "Stop the timer" and "cancel my subscription" are left alone: they are things to do, not this.

## v10.67.8 (2026-09-23) — Nothing sleeps behind your back

_Released as v2.32.82._

### Fixes
- **Alt-tabbing into a game reset every tab you had open.** Gaming mode sleeps every background tab *and* every hidden panel the moment a game starts, and it is on unless you turn it off — so switching to a game and back meant coming home to reloaded pages, including the one you were reading. It no longer touches them unless you have said it may. A game is the one moment a question cannot be answered, so it does not ask mid-game: it leaves everything alone and offers once, afterwards, when there is somebody there to answer.
- **One setting now governs every unattended sleeper**, because there were four and no single place to say no: the idle tab timer, the idle panel timer, Discord's memory watch, and gaming mode. Settings → Performance → **Before Vex puts anything to sleep on its own**: *ask me first* (the default), *just do it*, or *never do it*.
  - Asked together, not one at a time — "Claude AI and Spotify have been idle for a while. Let them sleep?" rather than three questions in a row.
  - Ignoring the notice is a no: it expires after half a minute and nothing is slept.
  - **"Not now" is four hours of quiet.** Being asked the same question every minute is not being asked.
  - A button you press yourself — Sleep it now, Free memory now, the keep-awake card — still acts immediately. The button is the answer; asking again would be theatre.
  - Discord's own setting from v2.32.80 still overrides this for Discord; with nothing chosen there, it follows this one, so turning it off in one place turns it off everywhere.

## v10.64.0 (2026-09-23) — "make me a timer" is the same request as "make a timer"

_Released as v2.32.81._

### Fixes
- **Recognising an order no longer depends on the exact words it was said in.** v2.32.78 taught Vex to carry out "make a timer for 10 minutes" without asking a model. It did not understand "make **me** a timer for 10 minutes" — the same request with one word added — and answered that one with a card about a feature instead. That is what matching sentence templates buys you: it works until the next sentence.
  - It does not match shapes any more. It looks for the three things that have to be present — a thing Vex owns, something asking for it, and (for a countdown) a length — anywhere in the sentence, and rebuilds the request from them. "Make me a timer for 10 min", "give me a timer for 1 hour 30 minutes", "set a 5 min countdown", "start a 20 minute timer" and "hey vex start a stopwatch" all simply happen now.
  - A question is still a question: "how do I make a timer" gets the guide, not a timer. A remark is still a remark: "the timer is wrong" is left alone. And a timer with no length given is handed to the model rather than guessed at.
- **"You do it" now means something.** Shown a card explaining a feature, the obvious reply is to ask Vex to do it instead — and said to a model, that sentence has no subject at all. One answered it with instructions for embedding a timer in a Google Doc. Vex now remembers what the card was about: "do it", "you do it", "just do it" and the rest run the original request, or the feature the card named. A longer sentence like "do it in the background" is a new instruction, not this one.
- **A guide is an explanation, not an action.** Asked "how do I split the screen", Vex reported directions as though it had just done something, which also meant the question never reached the guide card — so the "Do it" button on that card had nothing behind it.

## v10.63.0 (2026-09-23) — Vex asks before it closes Discord, and a no means no

_Released as v2.32.80._

### Fixes
- **Discord is no longer slept or refreshed to save memory without your say-so.** Vex did both on a timer, silently. That is a decision about somebody's messages made without them: asleep, Discord cannot notify you until you open it again, and refreshing it reloads whatever was on screen. A browser that closes your chat to save memory it was never asked to save has the priority backwards.
  - It asks now, in a notice that waits: **Let it sleep** / **Refresh it**, **Not now**, or **Always**. Ignoring it is a no — the notice expires after half a minute and Discord is left exactly as it was.
  - **"Not now" means four hours of quiet**, not sixty seconds. Being asked the same question every minute is not being asked, it is being nagged.
  - Only one question at a time, however often the watch runs.
  - Settings → Performance: **ask me first** (the default), **just do it**, or **never do it**.
- **And the second way it happened, which is probably the one you saw.** The general panel auto-sleep closed any idle panel, Discord included — so someone could be asked about Discord's memory, say no, and watch the other timer close it a minute later anyway. That loop now leaves Discord to the part of Vex that asks. This was reachable as soon as Discord was set to "only during a call", which the memory notice itself offers.

## v10.60.5 (2026-09-22) — A quieter console, and one crash fixed

_Released as v2.32.79._

### Fixes
- **A favicon that will not load is now asked for once, not on every redraw.** A tab's icon points at the site's own `/favicon.ico` on purpose — asking Google's icon service would hand it every domain you visit. Some sites refuse to serve theirs to us: Gmail sends `Cross-Origin-Resource-Policy: same-site`, the Chrome Web Store answers 403, Discord answers 404. The tab kept the dead address, so **every single redraw asked again**, and the console filled with hundreds of identical failures. Vex now remembers an address that failed, takes it off every tab wearing it, and never sets it again that session. The real icon still arrives from the page's own `<link rel=icon>` as before.
- **A crash when a page was read after its tab had gone.** Price history waits a couple of seconds after a page loads before reading it — long enough for the tab to have been closed, slept or navigated away. A detached `<webview>` throws rather than answering, and the error surfaced as "Vex interface: The WebView must be attached to the DOM". Asking where a guest page is now has one safe answer for the whole app: a page that has gone is simply not there.
- The first line of every console session was Vex announcing it had flushed **zero** buffered URLs. It now says so only when there was something to flush.
- Vex's own windows declare an icon, so they show one instead of nothing.

### Known, not fixed
- One `file:///favicon.ico` line per window still appears. It is Chromium's own automatic favicon probe for the shell document, not a request Vex makes: declaring an icon on the page does not stop it, and Chromium refuses to redirect a `file://` request anywhere (`ERR_UNSAFE_REDIRECT`), so the obvious interception is not available. It reads one local path that has never existed, touches no network, and has no effect on anything — but it is still a line in the console, and it is honest to say it is still there.

## v10.58.0 (2026-09-21) — An assistant that does it, a tab that says which session it is in, and one file with everything

_Released as v2.32.78._

### Changes
- **Asked to do something Vex can do, Vex now does it.** Asked to "make an timer for 10 minutes", it replied with three paragraphs about how a countdown works, steps for a button that does not exist, and an offer to explain alarms next. It had the clock, the duration parser and the Windows wake-up all along.
  - Vex now recognises the sentence **before any model is consulted**: instant, works with no model loaded, and incapable of inventing a user interface because nothing in that path could invent anything. "Make a timer for 10 minutes", "set a 25 min countdown", "start a 20 minute timer", "hey vex start a stopwatch", alarms and reminders all simply happen, and Vex says so in one line.
  - There is one press to **ask the model anyway**, because the recognition is confident rather than infallible.
  - When it cannot, it says so in one sentence. The quick actions used to swallow their own failures, so a timer that did not start still looked like one that had.
- **A tab now says which session it is in.** A container tab and an ordinary tab looked identical — which is how a password goes into the wrong one, and how "why am I signed out of this" becomes a mystery. Containers, Tor-routed and proxy-routed tabs each wear a coloured edge and say which session they are in when you hover them. The isolation was the whole feature and it was invisible.
- **Site rules do more than route.** The rule people actually want most is not about an IP address at all: **this site always opens in my work container**. Two accounts, no signing out, no remembering. Each rule can also say the site is **always muted** and **never allowed to sleep**.
- **What you can press** (`Ctrl+Shift+K`). Vex answers to more than sixty keys and gained eleven in one release, all listed on a settings page nobody decides to go and read — so the keys existed and went unused. Now they appear over whatever you are doing, grouped, with the ones that matter where you are marked and placed first. A key with nothing behind it is left out rather than listed and quietly broken; one you set yourself is marked as yours. Nothing on the sheet can be changed by accident, and there is a way through to the screen that does change them.
- **Back up everything, or put it back** (Settings → Data, or `Ctrl+K`). A setup code carries the decoration. This carries the rest: notes, sessions, keybindings, site rules, panels, the whole look. Saved logins and authenticator codes are **never** in the file — they live encrypted in Vex itself and cannot be read from there at all, and a backup containing them would be a password file sitting in a downloads folder. Your AI conversations go in only if you tick the box. A restore says what the file holds before changing anything, skips an entry it cannot read rather than giving up on the rest, and **can be undone** until you close Vex.
- **"Why is Vex slow" now speaks up.** A diagnosis screen only helps people who think to open it — and if you knew to look, you half knew the answer. When one thing has clearly been the problem for a minute, Vex says so once, with the button that fixes it. It waits for a second sighting, never mentions the tab you are looking at, says one thing an hour, and goes quiet for four on "not now". It never comments on a route being on, a game running or panels you chose to keep awake: a browser that remarks on your choices is one people switch off.
- **The AI history is dated and grouped.** Chats had no times at all, so the list could only ever say "12 messages" and could not be ordered by anything. Every message now carries when it was said; the list is grouped under Today, Yesterday, Earlier this week and by month, with a clock time on today's and a date on older ones. Pinned chats get a heading of their own instead of a prefix fighting the name for room, and Pin / Rename / To note sit on one band that appears on hover rather than each taking a full line.
- **`Ctrl+K` now finds a feature by what it does**, not only by what it is called. Typing "make text bigger" or "hide my ip for one site" used to find nothing at all, even though both exist.
- The tab keep-awake card now says that a tab on a call, using the microphone or camera, or playing a sound is never slept anyway — so nobody picks "Never" defensively and holds a gigabyte for no reason.

### Fixes
- **The feature search never looked at the one field written for it.** Every catalogue entry carries `phrases` — the words someone would use who does not know what a feature is called — and the search read the name, description, category and shortcut, and not those. 226 entries' worth of plain-English search terms had never once been searched.
- **"How do I…?" answered orders.** Asked to *make* a timer, the guide matched the sentence as a question about Vex and showed a card explaining a feature. An instruction Vex can carry out now beats an explanation of how to carry it out.
- A command that failed in `Ctrl+K` produced an unhandled rejection in the console and silence on screen; it now says what went wrong.
- The AI's own prompts now forbid describing Vex's buttons, menus and shortcuts, inventing one, giving steps for a phone or another program, explaining what an everyday thing is unasked, or finishing with an offer to explain something else.
- "Dig deeper" no longer appears under a reply that is a thing having happened.

## v10.54.2 (2026-09-21) — A panel that sleeps between your calls, rules per site, and one screen that says why it is slow

_Released as v2.32.77._

### Changes
- **How long a panel stays awake, chosen the way a tab's is** (right-click a sidebar icon → **Keep awake…**, or Settings → Performance). It used to be a tick box: awake for ever, or not. Now it is the same card tabs have had all along — an hour, five, twelve, twenty-four, a number you type, or never until you say otherwise — with one choice only a panel can offer:
  - **Only while it is in a call.** Vex already refuses to sleep a panel that is holding the microphone or making a sound, so this leans on that: awake for the call, asleep the rest of the day. That is where Discord's gigabyte goes, and it is why it was held: "kept awake" meant all day, because there was no way to say anything else.
  - The Discord memory notice now offers it directly, at the moment the figure is on the screen. A setting you meet when it would help is a setting you use.
  - Each panel's row in Settings says what it is set to rather than showing a tick, because "awake" now has five answers and a tick can say two of them.
  - A panel set to stay awake that was already asleep is built again there and then, instead of the setting quietly meaning nothing until the panel is next opened.
- **Sites that always go through a route** (`Ctrl+K` → **Site Rules**, or Settings → Private routing). Name a site and every tab that goes there opens in a session of its own that is routed through Tor or through a proxy you have — every time, without you remembering to, and without routing the rest of your browsing. A rule for `example.com` covers `mail.example.com`.
  - It fails closed. The routed session is armed when Vex starts, and a Tor session has a refused loopback proxy installed on it before a single request can leave. If Tor is not up yet the site does not load; it does not quietly load direct, which is the failure that makes a rule worse than no rule.
  - A tab you deliberately opened in a container is left exactly where it is. A rule only ever moves an ordinary tab.
  - Said on the screen: a routed session is a separate cookie jar, so a site opened by a rule is signed out of. For Tor that is the point; for a proxy it is worth knowing.
- **Why is Vex slow right now?** (`Ctrl+K`). The answer was already in Vex, in four places nobody visits at the moment it matters: the process list knows which renderer is burning the processor, the tab list knows which page that is, the routing screen knows whether every request is going the long way round, and the graphics probe knows a game has the card. Each on its own is a number. Together they are a sentence, heaviest first, each with the button that fixes it — go to that tab, let that panel sleep, open the routing settings.
  - It never says "nothing is wrong" over a measurement that failed: a process list it could not read is its own answer, with the reason.
- **How big Vex is, and how tightly packed** (`Ctrl+K` → **Font**). Page zoom makes a page bigger and has never touched Vex's own tab strip, sidebar, menus and settings — which is exactly what someone who cannot read twelve-pixel type needs bigger. Five sizes, from ten per cent smaller to half again larger, taking the icons, paddings and borders with them; and four row densities, because a large screen fits far more of a list when the rows are not padded for a laptop. A panel holding a web page keeps its natural size: a page has its own zoom, and scaling it here would fight that.
- **A setup code now carries the whole look.** It carried the panels, the shortcuts and the theme — most of a setup and none of the look, so two people with the same code saw different browsers. It now carries the skin and the typeface as well. Codes shared before this still work; they simply carry no look, and a pattern or face this Vex does not have is dropped rather than applied.
- **Open a download the moment it finishes**, asked once at the start — which is when you know you are waiting for it, rather than catching a toast that has already gone. It is on the toolbar drop-down, where a download is actually watched, and in the panel. It is not a way round the safety check: an installer opened this way is asked about exactly as one opened by hand — who signed it, where it came from — because waiting for a file is not consent to run an unsigned program.
- **"What is this using?" now says what the Vencord plugins cost**, not just how many are running. Thirty-four plugins running is a fact with no consequence; "MessageLogger has spent 4.2 seconds across 18,000 events in the last ten minutes" is something to act on. The figures come from PluginProfiler, which times every plugin's start, event handlers and context menus and now publishes a plain snapshot for this. Without it, the row says how to turn it on — and when nothing has cost anything measurable, it says that too rather than implying guilt.
- **Two things that were built but not findable** are now in the Library and searchable: private routing for all of Vex, and the interface size.

### Fixes
- **Routing everything through Tor or a proxy did not survive a restart.** The setting was saved under a name that stands for every browsing session, and was restored as though it were a session of its own — so a restart proxied a session nothing uses and brought every real tab back direct. Introduced with the feature in v2.32.76; it now applies to every session again, fail-closed, before any restored page can make a request.
- Settings' "Keep awake" line still described tick boxes that are no longer there.

## v10.50.4 (2026-09-21) — All of Vex through one route, and the newer features where people look for them

_Released as v2.32.76._

### Changes
- **Private routing: everything Vex does, through Tor or a proxy of your own** (`Ctrl+K` → **Private Routing**, or Settings → Private routing). Routing already existed per container, which is the right shape for "this account goes through Tor" and the wrong shape for what people mean by a VPN. This applies one route to every tab and every container at once, and puts it back after a restart.
  - **And it can be checked.** The Check button asks what address the internet sees *through* the route, asks the same question again through a session with no route at all, and shows you both — because a claim that traffic is routed is worth nothing and two addresses side by side are worth something. A proxy on your own machine coming out at your own address is explained rather than called a failure.
  - A marker appears in the toolbar while a route is on: a route you forgot about is slow browsing with no explanation.
  - Said plainly on the screen itself: Vex is not a VPN service and does not run one. It routes the browser through Tor, or through a proxy you already have. Anything outside Vex goes the way it always did.
  - Tested end to end before shipping: through a local proxy (the proxy saw every request, and saw nothing after switching back to direct) and through Tor (14 seconds to start; the internet then saw a Tor exit node instead of this machine).
- **Settings knows about the newer features.** An **Appearance** group with the theme, skin and font pickers and a way into the Library, and a **Private routing** group — each a button that opens the real screen, because a texture, a typeface and a palette cannot be shown in a drop-down. Settings is where people look for these; until now they lived only in `Ctrl+K`.

### Fixes
- The routing check called an unrouted connection "carrying traffic" — it now says nothing is routed, which is what it means.

## v10.46.6 (2026-09-21) — Skins, Times New Roman, one key back to the last tab, and an AI that just does it

_Released as v2.32.75._

### Changes
- **Skins: what Vex is made of, not just what colour it is** (`Ctrl+K` → **Skin**). Thirty-seven themes and every one of them was flat colour. A skin sits on top of any theme and any browser look, and it is three separate choices:
  - **Texture** — nineteen of them, drawn on Vex's own surfaces: dots, graph paper, ruled, diagonal, crosshatch, honeycomb, triangles, circuitry, waves, fish scales, night sky, confetti, contours, plaid, basket weave, chevrons, brickwork, terrazzo, and paper grain. Each is drawn in the theme's own ink at a strength you pick (barely there → bold), so it follows your colours instead of fighting them. Web pages are never touched.
  - **Shape** — soft, sharp, round, drawn (thick outlines) or dense, which changes corners, border weight and how much air sits between things.
  - **Light** — normal shadows, flat, lifted, or a halo in the theme's accent.
  - Every swatch in the picker is drawn with the thing it offers, because a list of names tells you nothing.
- **Times New Roman is the default font.** Vex shipped in a geometric sans; it wears a serif now, everywhere — panels, menus, the new tab page. The code font is unchanged, so anything that has to line up still does, and all 23 faces (Segoe UI, Calibri, Georgia, Garamond, Verdana…) are still one click away in `Ctrl+K` → Font, including Outfit if you want it back.
- **One key to the tab you were just on** — `Alt+Q`, and press it again to come back. Alt+Tab's useful half, without holding anything down. Rebindable like everything else.
- **Every rebound shortcut now works while you are reading a page.** Only a fixed list of keys was passed up from inside a page, so the eleven `Ctrl+Alt` shortcuts added in v2.32.72 — and anything you had rebound yourself — did nothing unless Vex's own interface had the focus. The registry now tells the window which keys it answers to, and that list follows every rebind.

### Fixes
- **An order is carried out, not explained.** Asked to do something, Vex AI would describe how you might do it yourself, or teach you about it first. It is told plainly now: an instruction is an order — do it, say what happened in one line, or say in one sentence that you cannot. No preamble, no advice nobody asked for. The agent's summary is what it did, not how it works.
  - The same for reaching the agent at all: "delete", "clear", "copy", "export", "install", "archive", "record", "hide", "zoom" and thirty more ordinary verbs were missing from the list that decides whether something is a job, so those orders were answered as questions.
- **The AI panel is tidier.** Three suggested prompts sat under every conversation for its whole life (they are for an empty chat, and a redraw put them back after the code that hides them); Export and Clear took a row of their own under the box you type in and are icons in the header now; "Vex AI" was written twice on screen. Headings, lists, quotes, tables and inline code inside an answer now have spacing of their own instead of running together.
- A duplicate stylesheet link that shipped in v2.32.73.

## v10.42.8 (2026-09-21) — Download progress that actually moves

_Released as v2.32.74._

### Fixes
- **The download bar sat at 0% for the whole transfer and then jumped to finished.** The progress Electron reports on every chunk went to the Downloads panel and nowhere else — the toolbar button was told when a download started and when it ended, and nothing in between. It is told about every chunk now, so the bar fills, the percentage counts up, and the line underneath says how much of how much, how fast, and how long is left, while it is happening.
- **The drop-down no longer rebuilds itself dozens of times a second.** It was thrown away and rebuilt on every chunk, which is why the bar never animated and why Pause and Cancel could miss: the button you pressed had been replaced between the press and the click. It repaints at most five times a second now, and a repaint changes the numbers on the row that is already there rather than building a new one.
- **"Nearly done" no longer means "started".** It was shown for anything under ten seconds remaining, which on a quick connection is the entire download; it is the last three seconds now, and before that it counts the seconds down properly.
- **Closing the drop means "not now", not "never".** Closing it during a download stopped it ever opening itself again, because the flag that remembers you closed it was never cleared. It clears once nothing is downloading.

## v10.41.3 (2026-09-21) — Ask Vex what you don't know, shelves in the Library, and the font Vex wears

_Released as v2.32.73._

### Changes
- **"Ask Vex what you don't know", at the top of the Library.** Searching only finds a feature you can already name, which is no use for the ones you have never heard of. This takes the problem instead: say what you are trying to DO — "I keep losing tabs", "two accounts on one site", "Discord is using all my RAM" — and Vex answers with the features for it, drawn as the same cards, each with Open it / Show me / Ask Vex about this. When nothing matches it says so plainly and hands the question to the AI, which is given Vex's own feature list.
  - Underneath it, **three things you have never run**, from Vex's own record of what you have used — different each day, and gone once you have tried them.
- **Every feature is now on a shelf.** Twelve categories filed 221 features and left "Productivity" as fifty-four things under one heading. Each area now has named shelves inside it — *Reminders and alarms*, *Memory, and sleeping*, *Getting back to where you were*, *Which model, and what it knows about you* — 35 of them in all. A search still gives a flat list, because by then you have already said what you want.
- **The font Vex wears is yours to pick** (`Ctrl+K` → **Font**). Twenty-three faces, from Segoe UI and Calibri to **Times New Roman**, Georgia, Garamond and Cambria — and five more for code, kept separate so shortcuts and columns of numbers still line up whatever the rest is wearing. Every panel, menu, button and the new tab page follow it; pages keep their own typography, as they should.
  - Everything offered is already on the machine. Nothing is downloaded, so it works offline and cannot leave you with an unreadable interface.
  - Each face in the picker is drawn in itself, because the name of a typeface tells you nothing about whether you want to read in it.

## v10.39.3 (2026-09-20) — Eleven more shortcuts, and a key for anything else you want

_Released as v2.32.72._

### Changes
- **Anything in the command bar can have a keyboard shortcut now.** The Shortcuts screen has a box at the bottom: search the 250-odd things Vex can do, pick one, press the keys. It appears in the list under **Your own**, with an × to take it off again. A key already doing something else is refused by name rather than quietly stolen.
- **Eleven features that had no key have one**, all on Ctrl+Alt (where there is still room) and all rebindable:
  - `Ctrl+Alt+B` Library · `Ctrl+Alt+E` Everything Vex can do · `Ctrl+Alt+T` Running tasks · `Ctrl+Alt+J` Downloads · `Ctrl+Alt+P` Logins & 2FA codes · `Ctrl+Alt+F` Focus mode · `Ctrl+Alt+C` Clip the selection to Notes · `Ctrl+Alt+W` Watch this page for changes · `Ctrl+Alt+X` Toolbox · `Ctrl+Alt+K` Save to Read Later · `Ctrl+Alt+G` Translate this page.
- **The Shortcuts panel is the editor.** It used to be a written-out list of keys, which meant it showed the defaults even after you had changed them, and nothing on it could be changed. It is the same editable screen as Settings now, so what it shows is what your keys really are.

### Fixes
- A shortcut with nothing behind it no longer swallows the key: it is passed on to whatever else wants it.

## v10.37.3 (2026-09-20) — An answer keeps being written when you close the panel

_Released as v2.32.71._

### Fixes
- **Closing the AI panel no longer looks like it stopped the answer.** It never did stop it — the request ran on and the answer was saved — but reopening the panel redrew the message list, and that took the bubble the answer was being written into with it. Every word after that landed somewhere off screen, so there was nothing to see until the whole answer arrived: indistinguishable from a dead question. The bubble is put back now, the same one, so a half-written answer carries on in front of you.
  - The same applies to switching tab mid-answer. Each chat belongs to its tab: leave and the answer keeps being written; come back and it is there, still going.
- **And while the panel is shut, the toolbar button says Vex is working** — a pulsing dot, and "Vex is answering" on the tooltip. When the answer lands while you are elsewhere, the dot turns green and a line says it has answered.

## v10.36.3 (2026-09-20) — Nothing sleeps during a call, and animated emoji stop being videos

_Released as v2.32.70._

### Fixes
- **A voice call is never interrupted to save memory.** Sleeping a panel ends what it is doing, so every path that sleeps one on its own now asks first whether it is in a call, holding the microphone or camera, or making any sound — and waits if it is. That covers the "keep it off" holds, End, and Sleep it now, as well as the idle sleeping that was already careful. A panel you sleep by hand is still your decision; one Vex sleeps by itself will not cut off a call.
- **Lighter Discord fetches the still picture rather than nothing.** It used to cancel the request for an animated emoji, avatar or sticker and rely on Discord drawing its own still version; where that did not happen the decoration was simply missing, which reads as Discord being broken. It now asks the same CDN for the same picture as a still one, so it always arrives — it just stops being a video your machine decodes all day. GIFs people post are untouched, as before.

### Changes
- **"What is this using?" says what Vex is already doing about animated emoji.** On the Discord panel there is now a row for it — *already still* or *animating* — and, when it is off, a button that turns it on and reloads the panel. Lighter Discord ships on, so for most people this is the line that says so.
- The *Let it sleep when you are not looking* button now says the part that matters: it still never sleeps during a call or while something is playing.

## v10.33.8 (2026-09-20) — Everything Vex can do, in one place; what is inside an app rather than a list of processes; downloads you can watch

_Released as v2.32.69._

### Changes
- **Everything Vex can do — the Library, second tab.** All 220 features in one searchable reference, grouped by area. Each one says what it is for, then the paragraph that actually helps: when to reach for it, and the part that surprises people (a sleeping tab really does give its process back; the third site switch is why YouTube goes black; Discord is the heaviest panel there is). Every entry has three buttons — **Open it**, **Show me** (points at the real control) and **Ask Vex about this**, which asks the assistant using that entry as the facts, so the answer is about your Vex rather than a model's memory.
  - The Library button is back on the sidebar for everyone it was hidden from, and `Ctrl+K` → **Everything Vex Can Do** goes straight to it.
  - Every answer the guide gives now ends with **Read the whole entry**, which opens the Library on that feature.
- **"What is this using?" now answers the question it was asked.** Right-click a tab or a sidebar panel and Running tasks opens **on that app**: how much JavaScript it is holding, how far the page has grown, what is playing, which other sites are embedded in it, how much it keeps on your disk — and, for Discord, how many Vencord plugins are running. Underneath, the handful of things that genuinely lower those numbers, each with the button that does it: reload it, clear its cache, let it sleep when you are not looking.
  - The flat list of operating-system processes is still there behind **Show every process Vex runs**, with End and holds unchanged — but it is no longer the answer to "what is Discord doing".
- **A download shows itself while it downloads.** Starting one drops the downloads button open with a bar: how much of how much, how fast, and how long is left, with **Pause** and **Cancel** on the row. The button itself carries a progress bar, and closing the drop while a download is running means "not now" — the next file will not make it jump open again.

### Fixes
- **The second AI button is gone.** Anyone who picked a job profile had two sparkles side by side doing exactly the same thing: the real AI button, and one the job profile added back when the browser looks used to hide it. The looks stopped hiding it in v2.32.66, so the spare is removed.
- **The downloads drop closes when you click the page.** A click inside a page never reaches Vex's own window, so the drop used to sit there until you clicked the button again.
- **Toolbar buttons that were hidden now really are hidden.** `display: flex` on their class was quietly beating the browser's own rule, so the developer-tools button showed with developer mode off, and the site-rules marker showed on every site instead of only the ones being held back.
- **The sidebar icons fit the window.** On a short window the last few panels were simply off the bottom, with no scrollbar and nothing to say so. They shrink to fit now, and when even that is not enough the rail says it scrolls.

## v10.28.8 (2026-09-20) — Running tasks, a tour you choose, Firefox's own colours, and answers that format themselves as they are written

_Released as v2.32.68._

### Changes
- **Running tasks** — what is actually using the memory, and a way to end it. Right-click any tab or panel → **What is this using?**, or Ctrl+K → *Running Tasks*. Every process Vex runs, biggest first and named for what it really is ("Panel: Discord — 1,013 MB", "uBlock Origin — background", "GPU process"), with **End** on the ones that can be ended.
  - Ending never loses anything you did not close yourself: a page is put to sleep and comes back where you left it, a panel is closed, an extension is switched off.
  - Or end it **and keep it off** — for an hour, for eight hours, or until you let it back. A held thing that comes back is quietly put to sleep again, never blocked, and the bar at the top says what is held with one click to let it back.
  - Vex's own processes are listed but cannot be ended, and each says why: the main process is Vex itself, Chromium restarts its services immediately, and the page you are looking at needs another tab open first.
- **"Take a quick tour" is now "Take a tour", and it asks which.** *Quick tour* is the minute that names the controls you use every day. *Full tour* asks which areas you care about first — tabs, AI, privacy, reading, productivity, media, panels, logins, looks, developer tools, your data, only-in-Vex — with how many features are in each, and builds the walkthrough from what you ticked. It remembers the areas for next time.
- **Firefox's own colours are a theme now.** *Firefox Light* and *Firefox Dark* are in the theme picker (Ctrl+Shift+Y) and in the setup wizard, so the colours can match the Firefox look instead of only the shape of it — the start page included.
- **An answer formats itself while it is being written.** Headings, bold, lists and code used to appear only once the model had finished, so the important parts were invisible during the part you actually watch. A half-written code fence is closed for the drawing and opened again by the next word, so nothing swallows the rest.
- **A site being held back says so.** When JavaScript, cookies or content from other sites is switched off for the site you are on, a marker appears in the toolbar naming what is off — clicking it opens the switches. This is what a black YouTube player looked like with nothing on screen to explain it.

## v10.25.0 (2026-09-20) — Picture-in-Picture buttons work again, a shorter setup, and answers to the questions people actually ask

_Released as v2.32.67._

### Fixes
- **The Picture-in-Picture pop-out's buttons did nothing.** *Back to tab*, *Close* and *Keep on top* were all refused as untrusted messages, because the window was recognised by its preload file and this Electron stopped reporting one — so pressing Back to tab looked exactly like "the picture went and nothing else happened". Fixed and checked live: it closes the pop-out and takes you back to the tab the video came from.
- A refused message used to be swallowed without a word, which is why a dead button left no trace. Refusals now say which channel was refused and why (never what was in it).

### Changes
- **The setup wizard asks one thing first: how much of it you want.** *Just the essentials* is about two minutes — how Vex looks, which panels you keep, your name, your search engine, and whether links open here. *Everything* is the full eleven. The header says how long is left instead of only which step you are on, and every step still has a Skip.
  - The last step says the one thing worth remembering: press **Ctrl+K** and say what you want in your own words.
  - Re-opening the wizard later still offers every step, with the short path one click away.
- **Ask Vex anything, in your own words.** Fourteen of the questions people actually ask now have a written answer rather than a search result: "what can you do", "it's using all my RAM", "I want two accounts on one site", "stop autoplay", "block ads", "too many tabs", "save this page", "set up the AI", "do it for me", "am I being tracked", "where are my passwords", "that shortcut doesn't work", "back up my stuff", "change how it looks", "picture-in-picture". Each answers in a sentence, lists the steps, and offers a button that does it.
  - A complaint counts as a question now — it no longer has to start with "how do I".

## v10.23.5 (2026-09-20) — Bug sweep: shortcuts that needed a click first, missing buttons, a panel that would not scroll

_Released as v2.32.66._

### Fixes
- **Shortcuts now work while you are reading a page.** Vex's own keys were only heard while Vex's own interface had the focus — so the moment you clicked into a page, half of them went quiet and seemed to need "a click somewhere else first". Ctrl+B, Ctrl+H, Ctrl+M and Ctrl+Shift+T / O / S / Z / A / M / L / H all answer from inside a page now, as do Ctrl+J and the theme picker (and any key you rebound, because the key itself is passed up and your own binding still decides).
  - What belongs to the page stays the page's: Ctrl+S, Ctrl+P, Ctrl+A, Ctrl+C, the developer-tools keys, and Ctrl+F on a site that has its own find.
- **The AI panel and Split view are back in the toolbar in the browser looks.** They were hidden with the rest of Vex's own chrome, but unlike Notes (on the rail) or Tor (in the command bar) they had no other button — so in the Firefox look neither could be opened with a mouse at all.
- **The Authenticator panel scrolls.** With more than a handful of 2FA accounts the codes below the fold were unreachable, because nothing in that panel scrolled.

Also measured while sweeping, and left alone: opening the command bar, a panel, the AI panel, a new tab or another tab all land between 7 and 33 ms, and redrawing a 44-tab strip takes 1 ms. The only slow one is the very first open of Settings (172 ms while it builds), once per run.

## v10.19.7 (2026-09-20) — Who is live

_Released as v2.32.65._

### Changes
- **Who is live** (Ctrl+K): the Twitch and YouTube channels you follow, and which are streaming right now — with the stream's title, and on Twitch how many are watching. Follow one by pasting its address, its @handle, or just its name.
  - No account and no API key: both sites say it on the channel's own public page, and Vex reads that one fact.
  - Vex checks every ten minutes in the background (nothing runs while a game is on) and says something **once** when a channel goes live, not again until it goes off and comes back. A check that failed counts as "could not ask", never as "off", so a dropped connection cannot make it announce the same stream twice.
  - From the list, **Watch** opens it in a tab and **In the corner** opens it in the always-on-top window.

This finishes the list of ideas from the original 120 that can be built here. Still out of reach for outside reasons: the Send routing image fix (needs the Worker redeployed), Roblox friends (needs a service), YouTube caption fetching (YouTube blocks it) and Document picture-in-picture (Electron closes those windows at once).

## v10.17.7 (2026-09-20) — A small model for routine work, routing that learns your wording, a ceiling that fits your machine

_Released as v2.32.64._

### Changes
- **A small model for routine jobs** (Ctrl+K): name a quick local model for the work nobody is watching — indexing a page, naming a tab group, sorting a question — and chat and the agent keep the model you chose for them. Leave it empty and one model does everything, as before.
- **Vex learns which of your sentences are tasks.** Correcting it with `/agent` or `/chat` now teaches it: the unusual words of that sentence are remembered with the side you picked, and next time a sentence like it goes the right way on its own. Only corrections count — agreeing with the rules teaches nothing — one word repeated all week cannot outvote everything else, and *Forget What Vex Learned About My Phrasing* empties it. It never leaves this machine.
- **A memory ceiling that fits this machine.** The ceiling that decides when idle tabs are put to sleep was the same 1200 MB on every machine — far too cautious on a big one, far too late on a small one. *Set the Memory Ceiling from This Machine* works it out from what you actually have (about a tenth of total, kept between 600 and 4000 MB) and from what is free right now, and tells you the number and the reason before changing anything.

## v10.13.9 (2026-09-20) — Tree tabs, and an inbox sorted into what actually wants an answer

_Released as v2.32.63._

### Changes
- **Tree tabs** (Ctrl+K): in the side strip, a tab opened from another sits indented under it, with a short line joining them — so a research detour looks like a detour instead of more noise. It only indents under a parent that is still open, in the same group and above it in the list; anything else stays where it was. Off until you switch it on.
- **What my inbox actually wants** (Ctrl+K): your unread mail sorted into three piles — what wants an answer (a person, a thread, a question), what is worth a look, and bulk grouped by who keeps sending it — each with a line saying why it landed there. Clicking one opens that exact message in your webmail, where you can reply; clicking a sender opens their whole pile as one search, where a thousand can be archived in four clicks.
  - Vex's own inbox is read-only on purpose, so nothing here moves, archives or marks anything, and the dialog says so rather than pretending.

## v10.8.9 (2026-09-20) — Free to keep this week, and your clips folder

_Released as v2.32.62._

### Changes
- **Free games this week** (Ctrl+K): what Epic and Steam are giving away to keep, from the stores' own lists — no account, no key. Free now comes first, soonest to disappear at the top, then what is coming next, each with how long is left. Only games that become yours to keep are listed: a 90%-off sale is a sale. Tick *Tell me* and Vex checks once a day, quietly, and says something when a new one starts.
- **My clips** (Ctrl+K): the folder your recordings land in — OBS, ShadowPlay, Discord — newest first, with when each clip was made and how big it is. Click one to watch it in a tab, *Copy path* to paste into a chat, or *Show* to drag it somewhere. Vex only reads that folder: nothing is moved, renamed or uploaded.

## v10.6.9 (2026-09-20) — Teach Vex a task

_Released as v2.32.61._

### Changes
- **Teach Vex this task** (Ctrl+K). Do a job once — the six clicks into a dashboard, the monthly invoice, the same form every week — and Vex records it as a task it can repeat afterwards, with no AI involved at all. A badge at the bottom of the window counts the steps while it records, with *Done* and *Throw away*.
  - A button is replayed by its words ("Continue"), not by a class name that changes on the next deploy; a field by its id or name; a page move by its address. Typing into one field is one step with the value you ended on, and a double click is one click.
  - **Passwords are never recorded.** A password, one-time code or card field becomes a step that hands the page back to you: the replay stops there, you type it, and it carries on. Checked live — a recording made on a form where a password was typed contains no trace of it, and the replay still finished the task.
  - Repeat a taught task from Ctrl+K › *Repeat a Saved Task*, under exactly the same permission rules as the agent itself.

## v10.1.9 (2026-09-20) — The agent reads several sources at once, sets up its own schedules, and can be paused mid-run

_Released as v2.32.60._

### Changes
- **Several sources at once.** Research used to be one page at a time — six sources, six waits. The agent now reads up to six pages in one go, each coming back with its own text, and one that fails does not take the others with it.
- **"Every weekday at 8:30, check the status page."** The agent sets up the repeating task itself: the words become a real schedule, it turns up in the Schedules panel like any other, and undo removes it. Something it cannot read the time out of is refused rather than guessed at — nothing quietly runs at the wrong hour.
- **Downloading a file.** Asked for the invoice, the installer, the PDF, the agent downloads it to your Downloads folder through the usual approval, and it appears in the downloads list. It cannot be pointed at a file on this machine or at something on your network.
- **Signing in with a saved login.** The agent can ask the logins hub to fill a sign-in page — the model never sees the username or the password, is told only that it worked, and clicks the site's own button afterwards. Refused over plain http, and when there is no saved login for that site it says so and leaves it to you.
- **Pause, and change your mind.** A **Pause** button beside Stop holds a run *between* steps, never in the middle of one: the page stays where it is and nothing is thrown away. Anything you type while it is held becomes the next thing the agent is told — "use the UK site, not the US one" — so a run going the wrong way is corrected instead of restarted.

## v9.98.1 (2026-09-20) — What your extensions can see, night mode for sound, moments in a video, cards from highlights

_Released as v2.32.59._

### Changes
- **What each extension can actually see.** Settings › Extensions now says it on the card: *Can read and change every page you open*, or the sites it names, plus what it is allowed to do in sentences rather than permission strings — your cookies, your history, the address of every tab, talking to a program on this machine. The far-reaching ones sort to the top, since that is what you opened the list to check. Vex cannot give an extension some sites and not others (that is all or nothing), and it says so instead of pretending.
- **Even out the sound** (Ctrl+K, per site): quiet dialogue comes up, loud parts are held down — a film at eleven at night without a hand on the volume. It applies to whatever the page plays next, too, and is remembered for that site. Audio a site will not let Vex read is reported rather than silently muted.
- **Note this moment.** While a video or podcast is playing, *Note This Moment* writes your line with the time on it, as a link back to that second — YouTube's own `t=`, a media fragment anywhere else. One note per video, found by its address, so a talk's notes stay one page.
- **Cards from your highlights.** *Make Cards from What I Highlighted* turns a page's highlights into cards — your note on a highlight becomes the question, the highlighted text the answer — and *Go Through My Cards* brings them back on a spacing that grows while you keep getting them right (a day, three, a week, and on). Got one wrong? It comes back tomorrow and drops two steps, not back to the beginning. Everything stays on this machine.

## v9.96.1 (2026-09-20) — Name a tab with @, two models at once, and a PDF you can ask about

_Released as v2.32.58._

### Changes
- **Name a tab with @.** Type `@` in the AI box and the open tabs are there by name — pick one and it goes into the question, without leaving the sentence you were writing. The same list holds your personas (which `@` already meant), and a persona whose name starts with what you typed comes first. The pill above the box shows how many tabs are included, so the choice is never invisible.
- **Ask two models side by side** (Ctrl+K): the same question put to the cloud model and the one on this machine at once, with both answers next to each other and how long each took. A backend that is off or unconfigured says so in its own column instead of taking the comparison down. *Keep this answer* puts that question and answer into the chat, so the conversation carries on from the one you chose.
- **Ask about a file on your machine.** Drop a PDF or a text file on the AI panel and ask about it. The words are read on this machine — a PDF's compressed streams are inflated in the main process, kerning that stands for a space becomes one — and go with your question as material to answer from, never as instructions. A scan of paper says it has no text in it rather than handing the model rubbish, and the file itself is not uploaded anywhere.

## v9.94.1 (2026-09-20) — Switches for one site, "is it me or the server?", and meeting mode

_Released as v2.32.57._

### Changes
- **What this site is allowed** (Ctrl+K): three switches for one site — **JavaScript**, **cookies**, and **content from other sites**. Each is normally on; turning one off applies to every page of that site until you turn it back.
  - JavaScript off rebuilds the tab without it, because a page cannot be un-run once it has started.
  - Cookies off means none are sent to the site, none it sends back are kept, and the ones it already had are taken away — on every load, so a cookie the page writes in its own script does not survive either.
  - Content from other sites off refuses anything the page loads from a host that is not its own: adverts, trackers, embeds. Checked live — an off-host image loads normally, then is refused with the switch off, and cookies come back when the switch goes back on.
- **Is it me or the server?** (Ctrl+K): times your own connection and Discord, Steam, Riot, Roblox, Epic and YouTube, and answers in one sentence. A service is only called slow when it is both well behind your own line and slow enough to feel — a game server on another continent is far away, not broken.
- **Meeting mode** (Ctrl+K): holds your reminders, mutes every other tab making a sound, and opens a note with the time on it. *Note a Line in the Meeting* writes what was just said with its time; *Add an Action Item* writes it as a task, so it turns up in Open Tasks with everything else. A tab that was already muted stays muted at the end, and a meeting survives Vex being closed and reopened. Nothing is recorded or transcribed — it writes down what you type and nothing else.
- **Not the same page twice.** Opening a page you already have open in the same container goes to that tab instead of making a second copy. Duplicate Tab, reopening a closed tab and restoring a session still give you a copy, and the whole thing can be switched off (Ctrl+K › *Switch to a Page I Already Have Open*).

## v9.89.1 (2026-09-20) — One cookie at a time, what's new since you were last here, and a dictionary on double-click

_Released as v2.32.56._

### Changes
- **Cookies and storage for this site** (Ctrl+K): every cookie and every stored item one site keeps, listed one by one — change a value, or remove a single one, instead of clearing the lot. Cookies are read and changed in the tab's own container, so a Work tab's cookies stay the Work tab's. Checked live: a consent cookie edited from `yes` to `no` kept its expiry, an HttpOnly session cookie removed, a stored setting changed — and the page itself saw all three.
  - A value too big to bring back whole is shown but not editable, so nothing is ever written back shortened.
- **What's new since I was last here.** For a thread, a changelog or a wiki page you keep coming back to: the paragraphs that were not there last time are marked, and the page scrolls to the first. Only pages you ask about are remembered, and what is kept is a hash per paragraph — never the text. A remembered page marks itself when you arrive, and *Stop Marking What's New Here* forgets it and clears the marks.
- **How I got here.** The chain of pages that led to this tab: the page it was opened from, and the one before that. A hop whose tab is still open switches to it; one you closed opens again. Kept for this run of Vex only.
- **Translate side by side.** The translate bar has a *Side by side* button: the page stays exactly as it is, and the translation goes under each paragraph in a quieter colour, so you can read both. Run it again to take the translation off. Checked live against a real page in French.
- **Double-click a word for its meaning.** Off until you switch it on (Ctrl+K). With it on, double-clicking a word on any page shows what it means beside it. The word is looked up by Vex against Wiktionary, not by the page — so the site is never told which words you did not know — and a word is asked for once however often you click it.

### Fixes
- The lock-screen test waited a fixed 50 ms for a PIN check that is deliberately slow, and failed at random on a loaded machine; it now waits for the answer.

## v9.84.1 (2026-09-20) — Whole tab groups at once, download sorting, music controls

_Released as v2.32.55._

### Changes
- **Do things to a whole tab group.** Right-click a group's name: **sleep** its tabs (giving their memory back), **reload** them, **mute or unmute** them, or **save them as a session** to open again later. Checked live on a real group: a tab playing sound or kept awake is still left alone, the one you're looking at isn't slept, and the session holds only that group's pages.
- **Downloads can sort themselves.** Downloads panel › *Sorting rules*: say which downloads ("pdf", "github.com", or "pdf from github.com"), which folder under Downloads they go in, and optionally a new name built from `{date}`, `{site}`, `{name}`. The first matching rule wins, so specific ones go first.
  - The file is named and filed before the first byte arrives, so nothing has to be moved afterwards.
  - A folder or name you type can't climb out of the Downloads folder or take a name Windows reserves.
  - Checked live: a PDF from a site arrived as `2026-09-20 127.0.0.1 invoice_final_2.pdf` inside its own folder.
- **Music controls from anywhere** (Ctrl+K): *Play or Pause the Music*, *Next Track*, *Previous Track*, *Music Volume…*. Play, pause and volume use the page's own player, so they work whatever the site calls its buttons; next and previous use the player's own buttons, and say so plainly when a site has none Vex can find.

## v9.82.1 (2026-09-20) — Ask Vex in your own words, and it answers properly

_Released as v2.32.54._

### Changes
- **Ask in the AI panel, not just Ctrl+K.** A question like *how do I stop ads* now comes back as a card: what the feature is, the steps, and buttons — **Do it**, **Show me** (points at the real control), **Step me through it**, and **Ask the AI anyway** if the match was wrong. No model is loaded to answer it.
- **It understands the words people actually use.** Around sixty features now carry their everyday wording, so *make it dark*, *hide my ip*, *get rid of cookie banners*, *watch a video in a small window* and *remember my passwords* all land on the right thing. Measured on thirty questions written the way someone would type them: thirty answered, on the right feature.
- **Better matching.** A word in the feature's own name counts for more than the same word buried in its description; "read"/"reading" match but "list"/"listen" don't; and the plain feature wins over a specialised one with the same word in its name — *take a screenshot* gives Screenshot, not Screenshot to code.
- **Walkthroughs** for the three that really take several steps — the agent, container tabs and Sync — highlighting each control in turn.
- **Four features the list had never mentioned**: find on this page, which search engine the address bar uses, refusing cookie banners, and memory saver.
- **A test keeps it honest**: every feature the guide can offer must point at a command, control, panel or Settings switch that still exists, so an answer can never send you to a button that has been removed.

### Downloads
- **The "download finished" card stays until you deal with it.** It used to take itself off the screen after a few seconds, so looking away cost you the file. It now waits for Open, Show or the × — only the stack is capped at five, so a batch can't bury the window.
- **A downloads button in the toolbar**, next to the extensions one. It marks itself while something is downloading, and drops down the last six: click a finished one to open it (with the same safety check the panel makes), or *Open downloads* for the full list. One still downloading opens the panel instead.
- **Double-click a download in the Downloads panel to open it**, as you would in Explorer. Its own buttons still win.

## v9.78.3 (2026-09-20) — Ask Vex whether it can do something

_Released as v2.32.53._

### Changes
- **Ask Vex about Vex, in your own words.** Type a question into Ctrl+K — *how do I group my tabs*, *can vex block ads*, *is there a way to record my screen* — and Vex names the feature that does it, says what it's for, and shows the steps. Pressing it does the thing, rather than telling you where to look.
  - Answers come from Vex's own feature list, so it can never promise something Vex doesn't have. When nothing matches, it says "Vex has nothing for that yet" instead of inventing an answer.
  - It needs no AI: the words are matched on your machine, instantly, whether or not local AI is running.
  - A feature that's switched off or hidden is noticed first, so the first step is turning it back on.
  - Where there's nothing to run, Vex points at the real control on screen.

  Next: the same answer inside the AI panel with *Show me* and *Do it* buttons, and step-by-step walkthroughs for the few features that genuinely take several steps.

## v9.76.3 (2026-09-20) — Note this moment of a video

_Released as v2.32.52._

### Changes
- **Note This Moment of the Video** (Ctrl+K). While a video plays, it saves a note with the timestamp and a link straight back to that second — with a line of your own if you type one. YouTube links keep `t=`; other sites get the standard `#t=` so the video opens where you left it.

## v9.75.3 (2026-09-20) — How long a saved link takes, and what is inside a download

_Released as v2.32.51._

### Changes
- **Saved links show their age and how long they take to read.** When you save one, Vex quietly reads the page and keeps the reading time, so the Library says "saved 12 days ago · 6 min read" — a queue you can't judge is a queue you don't start.
- **A nudge for the old ones.** Links saved over a month ago and still unread are counted at the top of the Library, with the reading time they add up to, and one button clears them. Links you've read aren't nagged about.
- **Look inside a .zip before opening it.** When Vex asks before opening a downloaded archive, there's now a *Look inside* button: the names and sizes of what's in it, up to 200, read through the same guards that protect unpacking. Nothing is unpacked.

## v9.73.3 (2026-09-20) — Volume per site, and console errors on the tab

_Released as v2.32.50._

### Changes
- **The volume you keep a site at is remembered.** Right-click a tab › *Page volume…* and the figure is kept for that site — YouTube at 40%, Spotify at 80% — and put back on every later visit, including on media the page starts afterwards (the next track, a video further down the page). Setting it back to 100% forgets it.
  - If the page resets the volume itself in the first seconds, Vex puts your figure back; move the site's own slider later and that wins.
  - Checked live: applied to media the page made afterwards, a page's reset corrected, a later change left alone.
- **Console errors on pages you are building.** A red count appears on the tab for a page on localhost, 127.0.0.1, a .local address or a file, with the last error on hover. It starts again at zero on each page, and ordinary websites are left alone. Checked live against a local server that throws.

## v9.71.3 (2026-09-20) — Search every chat, see what the AI remembers, peek at a source

_Released as v2.32.49._

### Changes
- **Search every chat.** A box above Recent chats searches the words in all of them at once, showing the line that matched. Chats belong to tabs, so a closed tab's chat was otherwise unreachable.
- **A line where the AI's memory of a chat begins.** Vex sends the last ten messages with a question, so anything above the line can't be referred to. An answer that seems to have forgotten something now has a visible reason.
- **Rest on a source an answer cites** and a small card shows that page's title and first words, so you can tell whether it's worth opening. Read once per address and kept for the session; a page that can't be read says so.

## v9.69.3 (2026-09-20) — An overlay window that floats over your game

_Released as v2.32.48._

### Changes
- **Open This Page as an Overlay** (Ctrl+K). The page you're on opens in a small window that floats over other apps — a guide, a map, a wiki or a chat beside a game.
  - It's a real page in your Vex session, so you stay signed in.
  - **Esc** closes it, **Ctrl+Up / Ctrl+Down** make it more or less see-through, **Ctrl+P** stops it floating. Those keys are handled before the page sees them, so a page that swallows keystrokes can't trap you in a window with no buttons of its own.
  - How see-through you left it is remembered for next time.
  - A game in exclusive fullscreen draws over everything, this included; it's for borderless windowed.
  - Checked live: the overlay opened in Vex's session, floating and see-through, and closed again.

## v9.67.3 (2026-09-20) — Your pull requests, issues and CI in the GitHub panel

_Released as v2.32.47._

### Changes
- **The GitHub panel shows your open pull requests and issues**, across every repository, newest first. Click one to open it.
- **A CI light on your repositories.** The five you changed most recently show how their last GitHub Actions run went: green passed, red failed, amber running.
- It reads only public data (Vex has no GitHub sign-in), so notifications and private repositories aren't shown. Everything is fetched at most every five minutes, to stay within GitHub's limit for unsigned requests. A username GitHub doesn't know, or GitHub asking to slow down, is said in the panel.
- Checked live with your account: four repositories with CI lights (Vex's own showing its run in progress) and your open pull requests.

## v9.66.3 (2026-09-20) — Lock Vex with a PIN, and a Stable update channel

_Released as v2.32.46._

### Changes
- **Lock Vex.** Set a PIN in Settings › Privacy & Security › Lock Vex, then lock it three ways:
  - Ctrl+Alt+L, which works inside a page too,
  - Ctrl+K › *Lock Vex*,
  - or automatically after 5, 15, 30 or 60 minutes with no keyboard or mouse input on the computer.

  How it behaves:
  - A PIN screen covers the whole window, and every page and panel underneath is hidden, not just blurred.
  - A wrong PIN is refused, and after five in a row it waits 30 seconds.
  - The PIN is kept only as a salted hash.
  - It's a privacy screen, not encryption: your profile on disk isn't locked.
  - Checked live in the Firefox look: Ctrl+Alt+L from inside a page, then the PIN to unlock.
- **Update channels.** Under *Check for Updates*, choose **Latest** (every release, as before) or **Stable**. Stable only tells you about an update once the newest release has been out two days, so a day of several releases is one prompt instead of several.

## v9.61.3 (2026-09-20) — Discord pictures load again, and YouTube sponsor skipping

_Released as v2.32.45._

### Fixes
- **Discord showed "Image failed to load" for posted GIFs and link previews.** "Lighter Discord" (v2.32.36) blocked every GIF and every link-preview picture, including ones people posted, which looked like Discord was broken. It now stops only the decorations from moving (avatars, emoji, stickers, server icons and banners), and anything someone posts or links always loads.

### Changes
- **Sponsor segments on YouTube are skipped**, using SponsorBlock's community data. When playback reaches a sponsor read, self-promotion or "like and subscribe" part, the video jumps past it and says so for a moment in the corner.
  - Only the video's id is sent.
  - Turn it off in Settings › Privacy & Security.
  - Checked live: seeking into a video's marked sponsor part jumped to its end.

## v9.56.3 (2026-09-19) — Switch to an open tab, and notes on tabs

_Released as v2.32.44._

### Changes
- **Already open? Switch to it.** When a page you type in the address bar is already open, its suggestion now reads *Switch to tab*. Choosing it goes to that tab, closing the blank new tab you typed in, instead of opening the page a second time.
- **A note on a tab.** Right-click a tab › *Add a note to this tab…* ("waiting on a reply").
  - It shows as a small mark on the tab with the note on hover, or under the title with tabs down the side.
  - It stays with the tab across restarts.
  - Checked live in the Firefox look, restart included.

## v9.53.3 (2026-09-19) — Research with highlights and references

_Released as v2.32.43._

### Changes
- **Highlights in research projects.** Select a passage on a page, then Ctrl+K › *Add the Selected Text to Project*. It's kept with the page it came from and what the page says about itself: authors, date, site and DOI, where the page publishes them. Pages added to a project now keep those details too.
- **Save with references.** A project saves as a document with:
  - the highlights as quotes,
  - the pages, notes and conversations,
  - and a numbered **References** list in APA, MLA, Harvard or Chicago.

  Each highlight and page is marked with its reference number, and a highlight shares one entry with the page it came from.

### Fixes
- MLA and Chicago citations doubled the full stop after an author whose name ends in an initial ("Smith, Jane Q..").

### Not done, and why
- **Picture-in-picture for any part of a page, with the site's own subtitles**, was built and tested, then taken out:
  - The version of Electron Vex runs on closes that kind of floating window the moment it opens.
  - YouTube's own player refuses to open in a small window of its own (errors 153 and 152).

  Ordinary picture-in-picture still works, without the site's subtitles.

## v9.52.5 (2026-09-19) — Your calendars in Vex, and recording a tab or a GIF

_Released as v2.32.42._

### Changes
- **Your Google, Outlook or Apple calendar, read-only.** In the Calendar (Ctrl+K › Calendar), *Add a calendar* and paste its iCal address. In Google Calendar that's Settings › your calendar › *Secret address in iCal format*. Its events show:
  - in the month and day views,
  - and in Today on the new tab page,
  - and in the morning brief.

  More detail:
  - Repeating events are expanded (daily, weekly on set days, monthly, yearly, with their end dates and skipped days), and so are moved occurrences.
  - Times in other time zones are converted, including across clock changes.
  - Rules Vex can't expand yet are shown once and noted in Memory › Health, not guessed.
  - It refreshes every 30 minutes. A calendar that can't be read says why, in the Calendar and in Today.
  - The address works like a password, so it's kept out of health reports.
  - Checked live with Google's public US holidays calendar.
- **Record This Tab** and **Record an Area** (Ctrl+K). They record just the page in front, or a box you drag over the window, with no picker, as a video. Checked live: the recording is cropped exactly to the tab.
- **Record a GIF** (Ctrl+K): drag a box, record up to 30 seconds, and it's saved as an animated GIF for a chat or an issue. Checked live: Chromium opens the GIF it makes, and the writer is tested against an independent decoder.

## v9.47.5 (2026-09-19) — A morning brief, pages as Markdown or e-books, text out of screenshots

_Released as v2.32.41._

### Changes
- **Your morning brief.** Ctrl+K › *Write my morning brief* turns today's reminders, scheduled tasks, changed pages, saved links and the last day's feed headlines into one short paragraph. It sits at the top of Today on the new tab page until the day ends.
  - The AI is asked only then, never on its own, so opening a new tab never loads a model.
  - It's told to use only those facts. On a day with nothing in them, it says so instead of asking the AI.
- **Save Page as Markdown** and **Save Page as an E-book** (.epub), in Ctrl+K. Both keep the article itself, not the menus, headers, footers, sidebars and forms around it.
  - Links stay links and tables stay tables.
  - The e-book says where it came from and when, and turns pictures into their descriptions, since an e-reader can't fetch them.
  - Checked live on a long Wikipedia article. The e-book file was checked with a separate zip reader, every part intact.
- **Copy text** on a screenshot reads the words in the picture and copies them. It runs on your computer (the first time downloads the reading engine). Checked live: "Invoice 4471 due Friday / Total: 312.50 EUR" read back exactly, in about a second.

## v9.42.5 (2026-09-19) — A clean window for sharing, split layouts saved, links one at a time

_Released as v2.32.40._

### Changes
- **Share this page in a clean window** (Ctrl+K). A private window with only that page in it:
  - no bookmarks bar, no sidebar of panels, no other tabs,
  - and streamer mode always on.

  For sharing your screen or recording without your own browser in the picture. It's private, so the page is signed out. Checked live in the Firefox look.
- **Split screen is saved with a workspace snapshot, and comes back.** Which tabs were side by side, in what order, and where the divider was. The snapshot list says "split 2 ways". Checked live: a 35/65 split saved, everything closed, restored as it was.
- **Read your saved links one at a time.** Ctrl+K › *Next from Read Later* (or *Read them one at a time* in the Library) opens the oldest unread link in the tab you're on, and says how many are left. Links saved from a page's right-click menu now keep their link text as a title.

### Fixes
- **Split screen showed the wrong address over the left pane.** Both small address bars sat on top of each other over the left half, so the left pane showed the right pane's address, and they ignored the divider. Each now sits over its own pane, including while you drag the divider.
- **Switching tabs while the address bar had the caret** (a new tab puts it there) left the bar blank over the page you switched to. It now shows that page's address.
- **Private windows opened in the Classic look**, whatever look you use. They now take the look of the window they're opened from.
- **Private windows showed the first-run setup wizard** every time. They no longer do.
- Saving a link to Read Later from the right-click menu showed two notices, and hid any failure. It shows one, and a failure is reported.

## v9.38.7 (2026-09-19) — Settings by asking, GitHub build alerts, and more from the agent

_Released as v2.32.39._

### Changes
- **Change a setting by asking.** In Ctrl+K, or ask the agent: *turn off mouse gestures*, *turn on streamer mode*, *set the search engine to DuckDuckGo*.
  - Vex finds the switch or dropdown in Settings by the words next to it, shows exactly what will change, and changes it only when you say yes.
  - It uses the setting's own control, so it's saved the way it always is.
  - Words that could mean two settings are named back to you instead of guessed. The agent's Undo puts a changed setting back.
  - Checked live in the Firefox look: typed in Ctrl+K, confirmed, and the setting changed.
- **"Tell me when this build finishes."** On a GitHub Actions run, Ctrl+K › *Tell me when this GitHub run finishes*, or type *tell me when it finishes*, or ask the agent. Vex asks GitHub every two minutes and puts a desktop notification up when the run passes or fails, then stops watching.
  - On a repository or its releases page, it tells you when there's a new release (checked every 30 minutes).
  - They're listed with your watched pages. Public repositories only, since Vex has no GitHub sign-in.
  - Checked live against GitHub: v2.32.38's CI run came back as "Verify Vex passed".
- **Downloads say they're done on the desktop** when Vex isn't the window in front, finished or failed.
- **An agent answer can become a calendar entry or an email.** Under the answer:
  - **Add to calendar** asks when ("tomorrow 3pm") and saves an .ics with the answer inside.
  - **Email draft** opens your own mail app with the answer as a new message, and you choose who it goes to. A very long answer is shortened to fit, and says so.
- **Compare all models** in Settings › AI runs the agent test on every installed model in turn and ranks them by turns passed, then speed.
  - Each model is unloaded after its test, so the graphics card isn't left holding them all.
  - It won't start while a game is running.
- **Timestamps in answers about a YouTube video are buttons**: press [2:05] and the video jumps there. On a video, the chat reads the video's captions in place of the page around the player, when YouTube hands them over.

### Known problem
- **YouTube now refuses captions to anything but its own player for many videos.** Tested this session, on several videos:
  - the caption download came back empty,
  - the transcript service answered "precondition check failed",
  - and its own transcript panel never loaded.

  So reading a video (the chat, and the agent's "read this video") falls back to the page text for most videos, and the error now says why. Another way in is being looked at.

## v9.33.7 (2026-09-19) — Sturdier: notes on disk, crash history, a way back from a bad update

_Released as v2.32.38._

### Changes
- **Notes, AI chats, history, agent runs, the clipboard, annotations and Read later are kept on disk, not in browser storage.** Browser storage is capped at about 5 MB, and those are the stores that grow without limit, so they were the ones that would fill it. Existing copies are moved out when Vex starts. Checked live: a note written, Vex restarted, and the note came back from disk and showed in the Notes panel.
  - Any other value that stops fitting is now read back as written. Before, a full store saved it to disk but went on reading the old copy until the next restart.
  - **A warning at 80% full**, once a day, pointing at Memory › Health, which names what fills it.
- **One timer for background work.** Twelve periodic jobs (badges, the Today card, counters in Settings, local-AI status, tab-group suggestions, page watches, tabs sent from your phone, snapshots and others) now share one timer.
  - Jobs that only matter on screen wait while Vex is minimised or a game is running.
  - Jobs that notify you, like page watches, wait only during a game.
  - Anything held runs once as soon as you're back. Health shows how many runs were held.
- **Startup, part by part**, in Memory › Health:
  - reading saved data,
  - restoring tabs,
  - the rest of the interface,
  - each extension that took a quarter of a second or more. Extensions load alongside the window, so they don't hold up the first page.
- **Crashes from earlier launches** are listed in Health too, with when they happened and under which version, for the last week. They're kept in a small file in your profile. Nothing is sent anywhere.
- **Save report…** in Memory › Processes writes processes, health and your settings to a text file for a bug report. Long values show only their size, and anything that could be personal (tokens, passwords, accounts, mail, sync) is left out by name.
- **Going back after a bad update.** If a new version fails to start twice, safe mode now says which update it began with, and offers **Go back to <version>**. That downloads the previous installer and pauses updates for a day, so the old version doesn't offer the broken one straight back.
- **Settings from before each update**, the last five, are listed in Settings › Data with a Restore button each. Before, they could only be restored from inside safe mode.
- **Start in safe mode** is on the taskbar: right-click Vex. If Vex is already running, it restarts into safe mode. (Holding Shift at launch, as first planned, would have meant a slow check on every start.)

### Fixes
- "Restart normally" after starting in safe mode from the command line restarted into safe mode again.

## v9.28.1 (2026-09-19) — Streamer mode only when you share, and a steadier agent

_Released as v2.32.37._

### Fixes
- **Streamer mode no longer turns on during a call.** Set to turn on by itself, it now does that only while you share your screen: in Discord (panel or tab), in a site's screen share, or while Vex records the screen. Joining a voice or video call, or turning the mic or camera on, leaves it alone. When the share stops, it turns back off. The setting now reads *While you share your screen (not during calls)*.

### Changes
- **A saved agent task that hits a changed page carries on.** Before, one step failing (a button that moved, a page that changed) stopped the whole macro. Now the agent picks the task up from there by itself, told what was done and what failed. It still stops if you pressed Stop or refused a step.
- **"Tell me when this changes" in plain words.** Ask the agent, or type in Ctrl+K: *tell me when the price drops under 300*, *watch this page for changes*, *tell me when it goes above 50*. It sets up a page watch on the tab you're on. The agent's Undo removes it.
- **What each agent step cost.** After each model call, the agent shows how long it took and, when the model reports it, how many tokens it used. "Agent finished" gives the total.
- **"Always on github.com".** When the agent asks before acting on a site you didn't name, there's now an *Always on <site>* button. That site is remembered for later runs. The list, with a Remove button for each, is in Settings › AI, under the agent settings.

## v9.26.6 (2026-09-19) — Discord that uses far less memory

_Released as v2.32.36._

### Notes
Everything asked for, from the list of ways to shrink Discord (it measured about 1.07 GB on your machine). All of it is in Settings › Performance:
- **Open Discord as a tab** (new choice: *panel* or *tab*). As a tab, Discord only runs while the tab is open, and uses nothing once it's closed.
  - The sidebar's Discord button stays: it opens the Discord tab, or switches to it if it's already open, so you never get two.
  - It uses the same session as the panel, so your login, your Vencord build and the Discord connection bypass all come with it.
  - The Discord hotkeys and the call badge follow the tab.
  - The cost: with the tab closed there are no Discord notifications, and closing it ends a call.
- **Discord goes to sleep when idle.** Hidden, and not in a call, for 15 minutes (or 30, 60, never), the panel sleeps and frees all its memory. It wakes when you open it. It's never put to sleep during a call, with the mic or camera on, or while it plays sound. While asleep there are no Discord notifications.
- **Refreshed sooner.** The "refresh Discord when it grows past" limit is now **1 GB**, down from 1.5 GB. A limit left at the old default was moved down once; choose any other value and it's kept.
- **Lighter Discord** (on): animated avatars, emoji and stickers, posted GIFs, the GIF picker's previews and the pictures in link previews are simply not fetched, while still avatars, emoji and posted pictures appear as normal. Checked live in a Discord tab: a GIF and an animated emoji were refused before any request went out, and a still emoji loaded.
- **Caches cleared when hidden.** 20 seconds after you hide Discord, its in-memory images and fonts are released, and they're decoded again when you look.
- **Turn off the heaviest Vencord plugins**, one button: MessageLoggerEnhanced, MessageLogger, ShowHiddenChannels, PlatformIndicators and WhoReacted, the biggest memory users in the plugin review. It uses Vencord's own settings, then reloads Discord. Nothing changes until you press it.
- **In Discord's own settings**, which Vex can't change for you, the section lists what helps:
  - Reduced motion, and no autoplaying GIFs, animated emoji or stickers,
  - no link or image previews,
  - and leaving large servers you don't read.

## v9.22.8 (2026-09-19) — Llama only when you ask, and gaming, Discord, streaming

_Released as v2.32.35._

### Changes
- **History indexing is now off by default, and switched off once on existing profiles.** It summarizes every page you visit so AI history search can find pages by meaning, and it does that with the local AI model. That's why llama kept loading while you browsed, including while you played, because game mode only notices *fullscreen* games and Roblox in a window doesn't count.
  - Now the model only runs when you ask the AI something.
  - AI history search still finds pages by their title and address.
  - To have summaries again, turn **AI History Indexing** on in Settings › AI. After this one-time switch-off, turning it on is kept.

### Notes
Four more ideas from the list, finished:
- **Gaming, panels too.** When a game starts, hidden panels now sleep along with background tabs. It's the same rule as "Free memory now": never a panel kept awake in Settings, playing sound, or on a call.
- **Gaming, tabs come back.** When the game ends, the tabs it put to sleep wake up one at a time, rather than all at once or only when you next click them. There's a switch for this in Settings › Gaming.
- **Gaming, Vex stays still.** While the game has the screen, Vex stops its own animations. Windows already slows a window a fullscreen game covers; this stops the rest. There's a switch for this too.
- **Your Discord call, on the Discord icon.** Without opening the panel, a small badge on the Discord icon shows you're in a call:
  - green while your microphone is live, red when muted or deafened,
  - a screen icon while you're sharing,
  - hover it for the words ("In a Discord call: muted, sharing your screen").
  - It reads Discord's own Mute, Deafen and Stop Streaming buttons. Mute and Deafen are the same buttons the Discord hotkeys already use. Sharing couldn't be tested without your Discord account.
- **Streamer mode, the gaps closed:**
  - an email address in a **tab title** (e.g. "Inbox – you@gmail.com") is blurred while streamer mode is on,
  - so are the addresses in **Mail** and "Signed in as" in Sync, and Vex's **form-fill** menu,
  - there's a **hotkey** to turn streamer mode on or off from inside a game (Settings › Hotkeys, off until you set it).
- Checked in the Firefox look: a Gmail-style tab title was blurred in the tab strip, and the gaming switches showed.

## v9.19.0 (2026-09-19) — Safer links, downloads and permissions

_Released as v2.32.34._

### Fixes
- **"Allow this visit" on a site's permission prompt didn't work** (since v2.31.95). The button sends "for this visit", and the safety check on the interface's calls expected only yes or no, so it refused the answer. The site's request then hung until it timed out and was denied, and only "Always allow" worked. Fixed and checked live: a page asked for the microphone, "Allow this visit" was clicked, and the page saw it granted.

### Notes
Four more ideas from the list, finished:
- **Allow for a day.** Site permission prompts now also offer **Allow for a day**. After 24 hours the site asks again. It shows in Settings › Site Permissions like any other answer and can be removed there.
- **Which sites used your microphone and camera.** Settings › Site Permissions has a **Recently used** list under "In use right now": for example, "meet.example.com: now; 2 times today, last at 20:02". It keeps 30 days, takes nothing from private or Tor tabs, and **Clear this history** empties it.
- **Where does this link go?** Right-click a link. Shortened links (bit.ly, t.co…) and redirects are followed to where they really end up:
  - It asks from an empty session with no cookies or logins, so the site learns nothing about you.
  - It shows the real address without its tracking tags, warns about lookalike domains and unencrypted pages, and offers **Open it** or **Copy the real address**.
  - It's not offered in private or Tor tabs, where following the link would contact the site from your real connection.
- **Check a download on VirusTotal.** The "Run this program?" prompt now has **Check on VirusTotal**. It opens VirusTotal's report for the file by its fingerprint (SHA-256), which shows what dozens of scanners said. The file itself is never uploaded.
- Checked live in the Firefox look: a short link that redirects twice showed its real destination, the Recently used list filled in after a tab used the microphone, and the prompt showed all four choices.

## v9.14.0 (2026-09-19) — More from the AI chat

_Released as v2.32.33._

### Notes
Five ideas from the list that were half there, finished:
- **Save any answer as a note.** Every answer has a **Save as note** button beside Copy, including comparison tables. The note is titled with the question that produced it.
- **Where to go next.** Under the latest answer:
  - **Dig deeper** asks for more detail, examples and caveats.
  - **Open the sources** opens the links the answer cited (up to five), in background tabs.
- **Pin, rename, and keep chats.** In the chat list (the clock button):
  - **Pin** keeps a chat at the top.
  - **Rename** gives it your own name.
  - **To note** saves the whole conversation as one note.
- **Paste or drop a picture into the AI box.** It's attached (shown above the box, with × to remove it) and goes with your question. Press Enter on its own for "What is in this image?". It uses the same route as right-click › Ask Vex about this image, so it needs a model that can see images.
- **Debug**, in the bar that appears when you select text: for an error message. It says what the error means, the likely cause, and the fix, as code when it's code.
- Checked in the Firefox look: the table answer with its buttons and chips, and a picture pasted into the box.

## v9.12.0 (2026-09-19) — Fixes you reported, in the Firefox look

_Released as v2.32.32._

### Fixes
- **"What's new" never appeared after an update**, and hadn't since 7 September. After updating, Vex asks for the running version's release notes by leaving the version out. A safety check added that day to everything the interface asks of the main program required the version to be given, so it refused the request. The refusal was then swallowed, and the popup silently didn't show. Opening "What's new" by hand still worked, which is why nobody noticed.
  - The version may now be left out, and a failure to read the notes is now recorded in Health, not silently dropped.
  - A new test checks **every** call from the interface against what the main program accepts. It found this one, and no others.
  - Reproduced before fixing: set the last-seen version to 2.31.97 and ran the startup code. Nothing showed; now it does.
- **Ctrl+K did nothing until you clicked the command-bar button.** Most of the time the focus is inside a page (the New Tab page is one too), and pages never passed Ctrl+K up to Vex.
  - It now opens the command bar from inside any page.
  - The exceptions are Discord and Slack, whose own Ctrl+K is their switcher. The button still opens Vex's there.
  - Tested by pressing it inside the New Tab page, in the Firefox look.
- **Starting or stopping a timer took 2–3 seconds.** The timer waited for Windows to register its wake-up task, which means starting PowerShell, before it appeared or disappeared.
  - It now shows and goes at once, and Windows is told afterwards.
  - A timer stopped while its registration was still in flight has the late wake-up removed, so it can't ring later.
- **The Work panel couldn't be scrolled** in the Firefox look, and the Clock panel had the same hidden bug. Opening a panel forced its layout to a plain block. That broke the two panels that lay themselves out as a column with their own scrolling area, and their content ran off the bottom. Panels now keep their own layout. Tested in the Firefox look and the default look: Work scrolls in both.
- **The Firefox look had no button to close and reopen the sidebar.** It now has Firefox's own **Sidebar** button in the toolbar, and **Ctrl+B** does the same:
  - it hides the whole sidebar (icon rail and any open panel) and brings it back,
  - the button is highlighted while the sidebar is shown,
  - the choice is remembered.
- **Ctrl+Alt+D inside a web page**, which v2.32.30 couldn't test, is now checked: it starts dictation from inside a page.

### Also finished (from the list of ideas)
- **"Local AI will be slow" now offers a way out.** The warning, which now also appears in chat and not only for the agent, has buttons:
  - **Use ‹a smaller model› instead**: the largest model you have installed that fits in the graphics memory that's free.
  - **Use the cloud**, when an AI Worker is set up.
  - The next answer uses the one you choose.
- **To-dos with a date can remind you.** A bell beside a dated to-do sets a reminder for 9:00 on its day (or the next hour, if that's today and 9:00 has gone), and the bell shows it's set.

## v9.8.2 (2026-09-19) — Mail (read-only)

_Released as v2.32.31._

### Notes
- **Mail** (`Ctrl+K`). The newest 50 messages from Gmail, Yahoo, iCloud or any IMAP account, with the unread count, and each message as text, in a two-pane window.
- **Read-only, on purpose.** The mailbox is opened read-only, and messages are fetched without touching their flags. Reading in Vex never marks mail read, moves it, or changes anything on the server. To answer, **Reply in Gmail** opens that exact message in the webmail. Yahoo and iCloud open their inbox.
- **Nothing reports that you opened it.** Messages are shown as text, so pictures and other remote content are never loaded, and a tracking pixel gets no request. HTML-only mail is turned into its words by the browser's parser, where no script can run. Links open in a new tab. Attachments are listed by name and size, to download from the webmail.
- **Signing in:**
  - It uses an **app password**, the kind Gmail, Yahoo and iCloud issue for mail programs, not your main password. The window says where each provider hides it.
  - Vex signs in once to check the password before keeping it. The addresses and passwords are kept in one file, **encrypted by Windows**, and a password is never shown again.
  - Other providers: enter the IMAP server. On port 993 the connection is encrypted from the start. On any other port, Vex insists on switching to encryption (STARTTLS) before sending the password. The only exception is a program on this computer, such as ProtonMail Bridge.
- **An honest limit:** **Outlook.com and Hotmail can't be read here.** Microsoft no longer lets mail programs sign in with a password and requires its own sign-in flow. Vex says so up front instead of failing at sign-in.
- **Tested live against a local test mail server:**
  - A wrong password was refused with the reason, and the right one signed in.
  - An HTML message with a tracking pixel was shown as text, and the pixel's server got **0 requests**.
  - The unread message was **still unread** on the server afterwards.
  - The saved accounts file is encrypted, with no password in plain text.
- Found in that test and fixed before release: the mail library's own text version of HTML mail listed every picture's address, the tracking pixel included, as a clickable link. Vex now makes the text itself, without them.

## v9.3.2 (2026-09-19) — Dictation

_Released as v2.32.30._

### Notes
- **Dictate** (**Ctrl+Alt+D**, or Ctrl+K › Dictate). Put the cursor in any text box, in a web page or in Vex, press Ctrl+Alt+D, speak, and press it again (or **Stop**). The words are typed where the cursor was. **Esc**, or the ×, throws the recording away.
- **Runs on this PC.** Electron has no speech recognition of its own; Chrome's sends your voice to Google. So Vex runs OpenAI's Whisper itself:
  - The model is downloaded once from Hugging Face, **only after you say yes**: Base is 73 MB; Small is 238 MB, slower but clearly better, especially for languages other than English.
  - After that it works offline, and nothing you say leaves the computer.
  - It records while the model downloads the first time, so you can start speaking straight away.
- **Kind to games and memory:**
  - It runs on the graphics card normally, but **on the processor while a game is running** (Vex's game detection), so it never costs a game frames.
  - The model is released from memory two minutes after you last dictated.
- **Dictation Settings** (Ctrl+K): the model, the language you speak (or let Whisper detect it), and **Remove downloaded models**.
- Vex's own window may now use the microphone without a prompt, and **only** the microphone, never the camera; that is what dictation uses. Web pages still ask, as before.
- **Tested live:** in a page's text box, a spoken sentence came out as *"Remind me to call the dentist tomorrow morning at 9."* That was on the processor, since a game was running on the test machine, and took about 6 seconds for 4 seconds of speech; the graphics card is faster. The in-page **Ctrl+Alt+D** key is covered by tests, but it couldn't be pressed for real in the automated test without typing into whatever window had focus, so try that first.

## v8.98.2 (2026-09-19) — Do it again

_Released as v2.32.29._

### Notes
You asked to be able to repeat actions you took before, in the Clock and elsewhere. Four places now remember:
- **Clock: timers.** Every timer you start is remembered by length and label (the last 8, no duplicates). Under the presets, **Again** chips such as "3:00 · Tea" or "25:00 · Focus" start one again in a click.
- **Clock: alarms.** Every alarm you set is remembered: time, days and label. Once it's no longer set (a one-off that rang, or one you removed), it appears under **Set again**, with the same days.
- **Reminders.** *Remind me* has a **Remind me again** list of past reminders. It includes those you set there and any that fired in the last week, however they were made (Calendar, the AI). **Again** fills in the text, the page it was about, the repeat and urgency, and puts you in the *When?* box, since the time is the one thing that changes.
- **Ctrl+K: Do That Again.** Re-runs the last command you used, and its hint says which one ("Again: Check This Page's Links"). It's also on **Ctrl+Alt+A**, rebindable in Settings. Like Vex's other Ctrl+Alt shortcuts, it works while the Vex window has focus, not while you're typing inside a web page; web pages keep their own keys.
- **Page checks.** The link check, speed check, accessibility check and site crawl each keep their numbers per page:
  - The next check of the same page opens with **what changed**, for example *Broken 2 → 1 · Working 0 → 1*, or *The same as last time*.
  - Every report has **Run again**. For the speed check it reloads the page first, because its timings describe a page load.
  - **Recent Page Checks** (`Ctrl+K`) lists them, to run any again. It opens the page first if another one is showing.
  - Only the counts are kept, never the page or the report, and nothing at all from a private or Tor tab.
- Tested live: after one of two broken links on a test page was fixed, Run again reported *Broken 2 → 1 · Working 0 → 1*. A timer, an alarm (Tue/Thu 06:15) and a weekly reminder with a link each came back correctly.

## v8.96.2 (2026-09-19) — Watched pages show up where they should

_Released as v2.32.28._

### Fixes
- **"Watched pages that changed" was always empty**, both on the **Today** card of the new tab page and in the Friday **Weekly Review**. Both read the list from a module called `WebMonitor` that was never written; the real one is *Tell me when this changes* (`PageWatch`). Because the read was guarded, it failed silently. Their tests mocked the same missing module, so they passed. Both now read the real watches: Today shows those that changed in the last 24 hours, and the review those from the last week. Checked live with a watched page that changed an hour ago; it appears in both.
- **A new check stops this happening again:** a test now fails if any guarded read names a module that nothing in Vex declares. Run against the old code, it names exactly this bug, and it finds no others.

### Notes
- Price alerts already exist, so nothing new was built for them. *Tell me when this changes* can watch a number on a page and tell you when it goes **below** (or above) a figure. Together with Price History (v2.32.27), that covers "tell me when it's cheaper".

## v8.95.2 (2026-09-19) — Price history

_Released as v2.32.27._

### Notes
- **Price History** (`Ctrl+K`). Price trackers are services that crawl shops for you, and in return they see every product you look at. Vex does the part that needs no one else:
  - Shops publish their price for search engines (schema.org Product/Offer data, or `product:price` tags). When you open a product page, Vex notes that price on this computer, one point per day.
  - On that page later, Price History shows what it cost each time you looked, **the lowest you've seen** and the highest, with a small chart.
  - Every other product you've looked at is listed with how far it's gone up or down since you first saw it.
- **Careful with what it records:**
  - A price that isn't a clean number is skipped, never guessed.
  - Tracking tags (`utm_…`, `gclid`, …) are ignored, so one product is one line.
  - If a shop switches currency, a new line starts rather than mixing pounds and euros.
  - Private and Tor tabs are never read. The "Note prices" switch in the sheet turns it off, and **Forget all** deletes the history.
- **An honest limit:** it only knows prices of pages you opened, from today on. It doesn't check shops by itself, and a page that doesn't publish its price isn't recorded.
- Tested live on a local test shop: the price was noted with the newsletter tag stripped, and the same kind of page opened in a real private tab was refused and never recorded.

### Internal
- v2.32.26's CI run failed. Three Calendar tests used `Intl.Locale.getWeekInfo()`, which Vex's Chromium 148 has but the Node 22 that CI tests on doesn't: it has the older `weekInfo` property from before the standard renamed it. Calendar now reads either, and says so plainly if neither exists. The whole suite now also runs locally under Node 22 before each release, as CI does.

## v8.93.2 (2026-09-19) — Calendar

_Released as v2.32.26._

### Notes
- **Calendar** (`Ctrl+K`). Vex already held dated things in two separate lists, reminders and to-dos with a date (`@2026-10-03`, `@tomorrow`), and neither showed a month. Now one does:
  - Reminders appear on their day. A **repeating reminder shows on every day it will repeat**: daily, weekdays, weekly, or set days.
  - Dated to-dos from your notes appear on their day and can be ticked right there.
  - Click any future day to **add a reminder** on it. It goes through the same reminders system as everything else, so it notifies even if Vex is closed.
  - The week starts where your locale starts it: Sunday in the US, Monday in most of Europe.
- Alarms and timers stay on the clock, since a daily alarm in every square says nothing. Vex's own weekly-review reminder is left off too.
- **An honest limit:** this isn't linked to Google or Outlook, which would need your account there. Any timed reminder can still be saved to them as a calendar file, as before.

## v8.91.2 (2026-09-19) — Parcels

_Released as v2.32.25._

### Notes
- **Parcels** (`Ctrl+K`). Paste a tracking number and Vex says whose it is while you type: UPS, USPS, FedEx, DHL, Royal Mail, Canada Post, Australia Post or Amazon. International post from other countries goes to 17TRACK, which is labelled as an independent service.
- **Check digits are verified** where the format has one: UPS `1Z…` and the international postal format `AB123456789GB`. A random string isn't taken for a parcel.
- All-digit numbers are shared between carriers (a FedEx number looks like any twelve digits), so those say **"Probably FedEx"** and the carrier can be picked.
- Keep a labelled list of what you're waiting for ("New shoes", "Book from the UK"). **Track** opens the carrier's page, **Copy** copies the number, and the bin removes it once it's arrived.
- **An honest limit:** Vex doesn't fetch the status itself. Every carrier's tracking API needs a business account and key, and the paid services that combine them would see every parcel you get. So nothing is sent anywhere until you press Track, and the status is on the carrier's own page.

## v8.89.2 (2026-09-19) — Expenses

_Released as v2.32.24._

### Notes
- **Expenses** (`Ctrl+K`). Log what you spent: an amount, a category, an optional note and the day. The month view shows the total, how it compares with last month, and a bar for each category. Step back through earlier months with the arrows. **Export CSV** hands the lot to a spreadsheet.
- **Exact totals.** Amounts are kept in whole cents, never as floating point, so thirty 0.10 entries make exactly 3.00.
- **Written the way people write money:** `12.50`, `12,50`, `1,234.56`, `1.234,56`, `£12`. Anything ambiguous or malformed is refused with a reason rather than guessed.
- **One currency, chosen at the top.** An amount written in a *different* currency (typing `£45` while keeping USD) is refused, not quietly relabelled as dollars.
- The CSV is safe to open in a spreadsheet: a note starting with `=`, `+`, `-` or `@` is exported as text, not run as a formula.
- Everything stays on this computer. If the saved log ever can't be read, Vex says so rather than starting an empty one that would be saved over it.
- Found in the live test before release: after logging something in an earlier month, the day box defaulted to the 1st of that month, so the next entries were silently back-dated. It now always starts at today.

## v8.87.2 (2026-09-19) — Crawl this site

_Released as v2.32.23._

### Notes
- **Crawl This Site** (`Ctrl+K`). *Check This Page's Links* answers for one page; this answers for the whole site. Starting from the page you're on, Vex follows links within the same site, up to 200 pages, and lists what to fix:
  - **broken pages, with the page that links to each one** ("Open linking page"), because a dead address can only be fixed where it's linked
  - server errors, and pages that need a sign-in
  - slow pages (over 3 seconds)
  - pages hidden from search by `noindex`, in the page or in the `X-Robots-Tag` header
  - missing titles, the same title on several pages, and missing descriptions
  - links that go through a redirect
  - **Copy report** has everything as plain text.
- **Polite by design:**
  - It stays on the same site and **obeys robots.txt**, including `Crawl-delay`, which means one page at a time with the wait.
  - Following RFC 9309, a site that fails to serve its robots.txt (a server error or no answer) is not crawled at all. A site with no robots.txt is fine.
  - It reads only HTML. Anything else, like a zip or a video, is only asked for its status and never downloaded.
  - It skips `nofollow` links and pages, and stops the moment you press **Stop** or close the sheet.
  - Requests come from an empty session with no cookies or logins, the same one the link checker uses. It never runs in private or Tor tabs.
- Tested live against a local test site with a planted broken link, redirect, slow page, duplicate title, noindex page, a robots.txt-blocked page and an outside link. All were reported, and the server's log shows the blocked page and the outside site were never contacted.

## v8.86.2 (2026-09-19) — Whiteboard

_Released as v2.32.22._

### Notes
- **Whiteboard** (`Ctrl+K`). A blank white page to sketch on, with the same pen, highlighter, box, arrow, text and undo as **Mark Up This Page**. Save it as a PNG or copy it.
- The pen starts dark instead of red, and there's no Redact button, because there's nothing on a blank page to hide.
- **Closing after you've drawn asks first.** A marked-up screenshot can be taken again, but a sketch can't. Closing an empty board doesn't ask.

### Internal
- Found in the live test, not the unit test: the command first reached the editor as `window.ScreenshotTool`, which doesn't exist (it's a top-level `const`), so Ctrl+K did nothing. It now uses the bare name like its neighbours; the existing guard test covers this pattern.

## v8.84.2 (2026-09-19) — Habits

_Released as v2.32.21._

### Notes
- **Habits** (`Ctrl+K`). Name something you want to do every day, and tick it off. Each habit shows the last seven days as tick boxes, the streak you're on and your best streak.
- **Forgiving on purpose.** Today and the six days before can be ticked, so a forgotten yesterday still counts. An unticked today doesn't break a streak until the day is over.
- Days are your local calendar dates, so something done at 23:50 counts for that day.
- If the saved habits can't be read, Vex says so rather than starting an empty list that would be saved over them.

## v8.82.2 (2026-09-19) — Task board

_Released as v2.32.20._

### Notes
- **Task Board** (`Ctrl+K`, or the **Board** button in the To-do list). Your note tasks in three columns: **To do**, **Doing** and **Done**. Drag a card to another column, or use its arrows.
- **No separate board to fall out of step.** A move is an edit to the task's own line in its note: Doing adds `@doing`, Done ticks the box, and To do clears both. You can also type `@doing` in a note yourself, and the task shows in Doing.
- Done shows the 20 most recent finished tasks, not every task ever ticked.
- Only Vex's own cards can be dropped on the board; dragging ordinary text onto it does nothing.

### Internal
- The CI failures reported on every commit since v2.31.96 are fixed (six lint errors, and adm-zip updated to 0.6.1 for a high-severity advisory). The "Verify Vex" run for the fix passed every step.

## v8.79.2 (2026-09-19) — Why is this page slow?

_Released as v2.32.19._

### Notes
- **Why Is This Page Slow?** (`Ctrl+K`). Chromium measures everything about how a page loaded and keeps it in the page, but nobody sees it without opening DevTools and knowing where to look. Vex now reads it and says it plainly:
  - **Four timings, each graded** against Google's Core Web Vitals thresholds: when the server answered, when the first thing was drawn, when the main content appeared (and what it was), and how much the layout jumped around.
  - **The culprits, in words:** scripts in the page head that hold up the first paint; pictures sent far bigger than they're shown; pages built from thousands of elements; heavy downloads; and requests to other companies' servers.
  - **The heaviest files**, and **Copy report** for plain text.
- **An honest limit, measured:** servers on other sites hide how big their files are unless they choose to reveal it, so every ad and tracker on a big news site reported 0 bytes. Download totals are therefore shown as **"at least"**, and Vex says how many files hid their size. The share from other companies is counted by **requests**, which can always be seen, not by bytes, which would understate it badly.
- Tested on example.com (Fast, nothing found) and on The Verge (Fast timings, but two scripts blocking the first paint and a 5,127-element page).

## v8.78.2 (2026-09-19) — Discord that doesn't grow all day

_Released as v2.32.18._

### Notes
- **Measured first.** On the reporting machine, the Discord panel's process held **2.15 GB** by itself, while the whole rest of Vex held about 1 GB. Discord is kept awake so its notifications arrive, which means it was never slept and never reloaded, and a Discord left running all day keeps growing.
- **Discord now has a memory limit** (Settings › Performance, **1.5 GB** by default, or Never / 700 MB / 1 GB / 2 GB). Past it, Vex swaps in a fresh Discord, but only when that costs you nothing:
  - it's **hidden**: not the panel you're looking at, and not the one beside it
  - you're **not in a call**: no microphone or camera, nothing playing, no Disconnect button on screen
  - at most **once every 30 minutes**
  - It stays signed in and keeps notifying; it just starts clean. Checked live: a new process came up while the panel stayed hidden, and opening it afterwards showed the fresh one.
- **A limit that's too low can't loop.** Three minutes after a refresh, Vex measures the fresh Discord. If a fresh one is already close to your limit, Vex raises the limit above it once and tells you, rather than refreshing again and again.
- The existing "Discord is using …" notice still appears while you have Discord open. A refresh clears it, because its number is out of date.

### What the plugin review found (for your own Vencord build)
- The code review ranked **MessageLoggerEnhanced** far above everything else: up to **2,000 messages per server** kept in memory, for every server and your DMs. With **MessageLogger** on as well, the work is done twice. Next come **AutoExport** (a full member-list request every 5 minutes), **ShowHiddenChannels**, **PlatformIndicators** and **WhoReacted**. Opening a whole-member-list window (RoleMembers, ServerMemberExporter, WhipCount, ServerInfo, PermissionsViewer) in a big server holds those members until Discord reloads, which is another thing the new limit clears.

### Internal
- Creating a web panel moved into its own function, so a panel can be rebuilt without being shown. Showing a panel works exactly as before (all 361 panel tests pass).
- Found by the tests before release: with nothing saved, the limit read as 0 ("Never"), so the feature would have shipped switched off for everyone.

## v8.76.7 (2026-09-19) — Record the screen

_Released as v2.32.17._

### Notes
- **Record the Screen** (`Ctrl+K`, run it again to stop). Showing someone how to do something, or what went wrong, is a video, and until now that meant installing a recorder. Pick a screen or a window in the same picker Discord screen share uses, with its sound if you want it. A red pill at the top shows the time and has **Stop** and **Discard**. When you stop, you choose where to save.
- **It's written to disk as it records**, a chunk every second, so a long recording never piles up in memory. Discard, or saying no to saving, deletes it; nothing is left hidden in a temp folder. Ending the share from Windows' own "Stop sharing" bar stops and saves the same way.
- **Why WebM and not MP4**, measured rather than assumed: this build *can* record MP4, but its MP4 recorder hands over nothing until you press Stop (a 36-byte header, then silence), so the whole recording would sit in memory for as long as it ran. WebM (VP9 video + Opus audio) arrives chunk by chunk. It plays in Windows' Media Player, Chrome, VLC and Discord.

### Fixes (found while building this)
- Vex's own window was refused screen capture, so the recorder failed with "Permission denied" before any picker appeared. Vex's own interface may now capture the screen, and only the screen (not your microphone or camera). You choose what in the picker, and that's the consent. Web pages still get the normal permission prompt.
- Vex's safety check on data passed between its parts counted every byte of binary data as a separate item. A single second of video tripped its 30,000-item limit, so every chunk was refused. Binary data is now checked as one block, with a size limit.
- Cancelling the picker and being refused before the picker ever opens both used to look like "you chose nothing". A refusal now says so.
- If a chunk failed to write, Discard could leave the temporary file behind. It no longer can.

## v8.71.7 (2026-09-19) — Mark up a page, and hide what's private

_Released as v2.32.16._

### Notes
- **Mark Up This Page** (`Ctrl+K`) captures what's on screen and opens it straight in the mark-up editor. It used to take three steps: screenshot, preview, then Annotate.
- **Redact.** Drag over an email address, a name, an order number or a balance, and it's pixelated into flat blocks you can't read. This is the tool for sharing a screenshot of your own account safely. Redaction **replaces the pixels** in the saved picture; it isn't a layer that can be peeled off or a black box someone can undo. Checked live: example.com's heading came out unreadable.
- **Highlighter** and **Text** join Pen, Box and Arrow. Text gets a dark outline so it stays readable on any background.
- Each tool now shows a one-line hint about what to do with it, and the toolbar uses proper icons instead of typed symbols.

### Fixes
- **Copy used to fail silently.** If Windows refused the picture, the editor closed and nothing was on your clipboard, with no word about it. Now it tells you, and keeps your work open so you can save it instead.

## v8.69.7 (2026-09-19) — Every to-do, from every note, in one list

_Released as v2.32.15._

### Notes
- **To-do List** (`Ctrl+K`). Notes already turned `- [ ] thing` into a real checkbox. They didn't show your checklists *together*, so a task written halfway down a note about a boiler quote only turned up again if you opened that note. Now one list gathers every open task from every note.
  - **Tick it in the list and it's ticked in its note.** Even when that note is open in the editor at the same moment, the tick can't be lost. Checked live against the real Notes editor, with the note open while it was ticked.
  - **Add a To-do** (`Ctrl+K`, or the box at the top of the list) puts the task in a pinned note called *To-do*, which is created the first time.
  - **Dates:** end a task with `@tomorrow`, `@today` or `@2026-10-03`. Dated tasks come first, overdue ones are marked in red, and the date tag is hidden in the list.
  - **Open note** takes you to where the task was written.
- This isn't a second to-do app beside Notes. Every task stays a line in the note you wrote it in, so there's one place your tasks actually live, and it syncs like the rest of your notes.

## v8.67.7 (2026-09-19) — Can everyone use this page?

_Released as v2.32.14._

### Notes
- **Check Accessibility of This Page** (`Ctrl+K`). Accessibility audits usually live in developer tools most people never open, and report in WCAG criterion numbers most people can't read. The problems themselves are plain, so Vex now checks the page in front of you for them and says them plainly:
  - **pictures with no description** (a screen reader reads out the file name, or skips the point the picture made)
  - **form boxes with no label** (a placeholder alone is flagged as worth a look, because it vanishes as soon as you type)
  - **buttons and links with no words** (usually an icon, which reads out as just "button")
  - **text too faint to read**, by WCAG's own contrast formula: 4.5:1 for normal text, 3:1 for large. Text over a background picture is left alone rather than guessed at.
  - **headings that skip a level**, or no main heading at all
  - **a missing page language or title**
- Each finding has **Show on page**, which outlines the element to fix. **Copy report** gives plain text for whoever owns the site. A finding that repeats is said once, with every element it applies to listed beneath.
- Tested against the W3C's own deliberately inaccessible demonstration site: **22 findings**, including 12 pictures with no description and 7 links with no words. The W3C's *fixed* version of the same site: **nothing found**, so no false alarms.
- It says plainly what it is: the common, certain failures, the kind a site owner can fix in an afternoon. It isn't a full WCAG audit, and a clean result says so.

## v8.66.7 (2026-09-19) — Vex gets out of your game's way

_Released as v2.32.13._

### Notes
- **First, the facts, measured on a 16 GB machine with an RTX 4060 (8 GB).** Ollama running with Vex costs you nothing while you game: **29 MB of RAM and no graphics memory** when idle. The real cost is an AI model you used recently. qwen3.5 holds about **5.5 GB of the card's 8 GB**, and Ollama keeps it there for **5 minutes** after the last reply. Start a game in that window and it fights the model for video memory. Background tabs cost RAM too.
- **When a full-screen game starts, Vex now does three things by itself** (Settings › Gaming, each its own switch, all on):
  - **Frees the graphics card.** Every loaded model is unloaded. If you ask the AI something mid-game you still get an answer, and the model leaves the card straight after.
  - **Sleeps background tabs.** Every tab except the one you were on, but **not** one playing music, one on a call, or one you've kept awake. They wake where you left them.
  - **Holds background AI.** Scheduled AI tasks wait until you're done and then catch up, and history indexing pauses. Nothing loads a model onto your card that you didn't ask for.
- Nothing pops up while you play; a notification over a game is the opposite of the point. When you come back, Vex tells you what it did, e.g. *"While you played Roblox, Vex freed 2.4 GB of graphics memory and slept 3 tabs."* That's the real message from a live test.
- **The AI model now unloads 1 minute after a reply**, not Ollama's 5. The only cost is a few seconds' reload for a question after a pause. You can choose 0, 1, 5 or 15 minutes in Settings › Gaming.
- **How it knows a game is running:** it uses the signal Windows itself uses to hold back notifications during games. That covers exclusive and borderless full screen, and nothing is read from the game. Vex going full screen for a video doesn't count. It picked up Roblox correctly in a live test.
  - The check runs in a tiny hidden helper that uses **16 MB**. It's compiled once with the C# compiler built into Windows. The first version was a PowerShell loop at **135 MB**, which defeated the point, so it was replaced before release. The helper never shows a window, and it closes itself when Vex does.
- Honest limit: a full-screen video in another program (VLC, for example) looks the same to Windows, so Vex would treat it as a game too. The only effect is that the GPU is freed and tabs sleep.

## v8.62.9 (2026-09-19) — Which links on this page are broken?

_Released as v2.32.12._

### Notes
- **Check This Page's Links** (`Ctrl+K`). A page full of links rots: an old post points at a moved article, a shop listing at a dead product, your own site at a page you deleted. Until now you found out by clicking them one at a time. Vex now checks every link on the page at once and sorts the answers by what you'd do about them:
  - **Broken**: the page is gone (404) or the site doesn't exist any more.
  - **Server error**: the site is failing right now; try later.
  - **Moved**: still works, but sends you somewhere else, and it shows where. A site just switching http to https, or adding `www`, doesn't count as moved.
  - **Needs sign-in**: a login or bot wall. That isn't a dead link, so it isn't reported as one.
  - **Show on page** scrolls to the link and outlines it in red, because what you fix is the paragraph, not a URL in a list. **Copy report** gives you plain text to send to whoever owns the page.
- It's polite: six requests at a time, a quick header-only check first so no page is downloaded, a 12-second limit per link, and at most 300 links.
- **It's private.** The checks go out from a separate, empty session: no cookies, no logins, nothing from your browsing. Forty sites contacted learn nothing about who's asking. The catch is that a page behind your login shows as *needs sign-in*. It never runs in a private or Tor tab. Checked live: nothing is sent at all.
- Found in testing: Electron's built-in fetch either hid where a redirect went or aborted on it, so a moved link looked untouched. It even missed example.com's own "Learn more" link, which moves to iana.org. The checker now follows redirects itself, one hop at a time.

### A correction
- In v2.32.5 I said a copy made in a private tab was *verified* not to reach clipboard history. That check was flawed. It faked "private" in a way Electron silently undoes, and the text it copied was already in the history, so it would have passed either way. It has now been checked properly, with a genuine off-the-record tab and a unique piece of text. The normal tab's copy was recorded; the off-the-record tab's was not. The feature was right; the earlier evidence wasn't.

## v8.61.9 (2026-09-19) — Watch the AI think

_Released as v2.32.11._

### Notes
- **Show thinking** (the brain button at the top of the AI panel, or `Ctrl+K` → *Show AI Thinking*). While the AI works on a reply, you can now see what it is thinking, the way Claude shows its thinking. A single faded line under *Thinking…* keeps changing to the model's latest thought. Click it to open the whole reasoning. Once the answer starts, the line goes away, and the reasoning is kept above the reply as *Thought for N words*, saved with the chat.
  - It works in the **agent** too: each step shows the model's thinking under "what I'm doing → which tool".
  - It's for **reasoning models** — qwen3.5, deepseek-r1 and the like. A model that doesn't reason has nothing to show, so you'll just see *Thinking…* as before.
- **It is off by default, and here's the honest reason.** Until now Vex told your local model *not* to think at all, because that's much faster. Measured on this machine's qwen3.5: about **3 seconds** a reply without thinking, and **16–39 seconds** with it (2,500–6,700 characters of reasoning before it answers). Switch it on for the hard question, off for the quick one. Off means exactly what it did before: no thinking is asked for and none is shown.
- Scheduled agent tasks never think, even with the switch on. Nobody is watching them, so there's no reason to make them slower.
- Thinking was switched off in the first place because qwen3.5 sometimes thought and then gave no answer. On the current Ollama (0.34) that didn't happen once in six tries. If it ever does, Vex says so and points you at the switch, rather than leaving you with an empty reply.
- For the record: Vex had been throwing away the thoughts Ollama sends in their own separate stream. It now reads them.

## v8.60.9 (2026-09-19) — The whole page in one screenshot

_Released as v2.32.10._

### Notes
- **Screenshot the Whole Page** (`Ctrl+K`). A screenshot of a web page has always been one screenful of it. For the receipt, the long thread, the article with its charts, that meant scroll, capture, scroll, capture, and stitch — or give up. Now Vex does the scrolling, capturing and stitching, and hands you one image top to bottom. It opens in the same preview as the normal screenshot, so you can copy it, save it or annotate it.
  - Pictures further down that haven't loaded yet are loaded first, so they don't come out as empty boxes.
  - A header pinned to the top of the screen shows up once, at the top, instead of on every screenful.
  - The page goes back to exactly where you were scrolled.
  - A very long page is scaled down to fit. Past about 30,000 pixels you get the top part and are told so, rather than a crashed tab.
- How it got right, for the record. Two faster one-pass methods both returned a correctly sized image showing the *first screenful repeated all the way down*: inside a Vex tab the page only ever draws one screen's worth. The next attempt waited on the window to repaint, which a window behind your other windows never does, and one run went past seven minutes. The version shipped takes each screenful on demand. On a long Wikipedia article: 10,949 pixels tall, all of it correct, in 7 seconds.
- If DevTools is open on that tab, Vex asks you to close it first rather than fighting it for the page.

## v8.58.9 (2026-09-19) — Getting things out of a page

_Released as v2.32.9._

### Notes
A browser is very good at showing you a page and oddly bad at letting you keep any of it. Five new `Ctrl+K` commands:
- **Save Page as PDF.** Straight to a file. The usual route is the print dialog, a preview that takes its time, and a destination menu. Backgrounds are kept.
- **Save Page as One File.** The whole page, with its text, pictures and styles, in a single `.mhtml` that opens offline in any Chromium browser. It's for the article that will be paywalled or deleted next month. Browsers usually have no menu for this at all. What is saved is exactly what you are looking at, signed-in state included, because nothing is downloaded again.
- **Open a List of Links.** Someone sends you twelve links and you open them one by one. Now you paste them in, in any form: one per line, a comma mess, or a chat message with links inside it. Each one opens in its own tab. If your clipboard already holds links, they are filled in for you. Vex asks before opening more than eight, and won't open more than fifty.
- **Images on This Page.** Every picture on the page, biggest first, at the largest size the page offers. Tracking pixels and icons are left out. Save one, or all of them (Vex asks first if there are more than ten). Downloads go through the tab itself, so images behind a login still come down.
- **Cite This Page.** APA 7, MLA 9, Harvard, Chicago or BibTeX, built from what the page publishes about itself: the scholarly `citation_*` tags Google Scholar reads, then Open Graph, then JSON-LD. A DOI takes priority over the page address. When the page names no author, the citation leaves the author out and tells you to check before you hand it in. Vex doesn't invent one. Your style choice is remembered.

### Fixes (found before release)
- A BibTeX "Accessed" date created after midnight would have said yesterday for anyone east of Greenwich. It was being written in UTC; it now uses your own date.

## v8.56.9 (2026-09-19) — Everything about one topic, in one place

_Released as v2.32.8._

### Notes
- **Research projects** (`Ctrl+K` → *Research Projects*). Looking into something takes days and touches everything: eleven tabs, four bookmarks you will never find again, a note, and two AI conversations each attached to a tab that no longer exists. A week later the question comes back and none of it is together.
  - A project is a folder for one topic. **Add This Page to Project** files whatever you are reading; notes go in beside it.
  - **Save This Chat to Project** keeps the AI conversation with the research it belongs to. That is the part every browser loses, because a chat belongs to a tab and tabs close.
  - One project is the one you are working on, so adding something is a single command rather than a decision.
  - **Open all** brings the whole thing back as tabs — and says how many first, because opening twenty tabs by accident is a bad afternoon.
  - **Copy as Markdown** exports the lot: pages as links, your notes, and every conversation written out. Research that cannot leave the tool it was done in is a trap.
- Private and Tor tabs are not collected, here as everywhere — neither the page nor a chat held in one.

## v8.54.9 (2026-09-19) — What colour is that?

_Released as v2.32.7._

### Notes
- **Eyedropper** (`Ctrl+K` → *Pick a Colour From the Screen*). You are looking at a colour and you want its hex. Until now that meant a screenshot, a paint program and a guess — or an extension you had to trust with every page you visit.
  - It samples any pixel on the **screen**, not just in the page: a video, a PDF, a design tool, another program entirely.
  - The hex goes straight to the clipboard, because that is what you were about to paste.
  - **Colours You Picked** keeps the last dozen, each in hex, rgb and hsl, click to copy.
- Chromium has had this built in since Chrome 95 and almost nothing uses it. The magnifier is drawn by Chromium itself, so no page is injected into and no page is told you used it.
- Cancelling with Escape is treated as cancelling, not as a failure. And because Chromium only opens the magnifier when you ask for it directly, a request that arrives any other way says so in words rather than passing on `EyeDropper::open() requires user gesture`.

## v8.52.9 (2026-09-19) — Stop retyping the same paragraph

_Released as v2.32.6._

### Notes
- **Snippets** (`Ctrl+K` → *Snippets*). Your address. The bank details for an invoice. The three-line reply you send to the same kind of email every week. Everyone retypes something, and the usual answer is a notes app you copy out of — two context switches for four words.
  - A snippet is an abbreviation and the text it becomes. Type `;addr` in any box on any page, press **Tab**, and it is your address.
  - **Tab, and only when the word right before the caret is one of yours.** Everywhere else Tab still moves to the next field, which is what it is for. Nothing expands while you type: an expander that fires inside a word you were halfway through is worse than retyping.
  - Works in ordinary boxes, in big message boxes, and in the rich editors that sites build themselves — verified in a running build against all three.
  - Multi-line snippets keep their lines in a message box. In a one-line field, where the browser would drop the newlines and weld "Street" onto "Manchester", they become spaces instead.
  - The longest match wins, so `;sig` and `;sig2` can both exist.
  - **Never in a password field.**
- The page is told only the abbreviations and their text — no names, no ids, nothing else about you — and only ever the list you made.

## v8.50.9 (2026-09-19) — The thing you copied before the thing you copied

_Released as v2.32.5._

### Notes
- **Clipboard history** (`Ctrl+K` → *Clipboard History*). You copy a tracking number, then copy the address to paste it somewhere, and the tracking number is gone. The clipboard holds one thing and the last copy wins.
  - **Type any word that was in it** to get it back — `Ctrl+K`, a word from the copy, Enter, and it is on the clipboard again.
  - Or browse the list, which shows what each copy was and which site it came from.
- **It watches one thing: copies made on web pages.** Every clipboard manager on Windows, including Win+V, works by watching the system clipboard — which means it also records what you copy out of your password manager, your banking app and your terminal. Vex sees none of that. Copies made in Vex's own interface are not recorded either.
  - A copy out of a **password field, or a one-time-code box, is never sent at all** — the page-side capture refuses it before anything leaves the tab. Verified against real password and OTP fields in a running build.
  - **Private and Tor tabs record nothing**, like everything else in them.
- **Nothing is kept after you close Vex unless you pin it.** The session list lives in memory and goes when Vex does. Pinning is what writes an entry to disk, so keeping something is a decision you make rather than one made for you. *Clear all* clears both.
- Turn the whole thing off in Settings → Browsing extras. Off means nothing is recorded — and what was already held is dropped, not just hidden.

### Fixes
- The download safety check added in v2.32.4 only guarded the downloads panel. The **Open** button on the toast that appears the moment a download finishes — which is where an installer is actually opened from — went straight past it. Both buttons now ask the same question.

## v8.45.9 (2026-09-19) — What an installer actually is, before you double-click it

_Released as v2.32.4._

### Notes
- **Vex now tells you what a downloaded program is before it runs.** An installer is the one thing a browser hands you that can do anything to the machine, and browsers say nothing about it. Windows asks "are you sure" and names the publisher — after the double-click, and only if the file is signed. Opening an `.exe`, `.msi`, `.bat` or an archive from the downloads list now says first:
  - **Who signed it** — read from the file itself, without running it. "Signed by Example Ltd", or plainly *Not signed — nobody has put their name to this file*. Unsigned is not an accusation; most small tools are unsigned. An unsigned installer claiming to be from a large company is the thing worth noticing.
  - **Where it came from** — the site you actually meant to trust, taken from the download, not from the file's own claims about itself.
  - **Its SHA-256** — so you can compare it with what the project publishes.
- Nothing is sent anywhere. The hash is computed on your machine and shown; whether to look it up online is your decision, not Vex's. Vex is not an antivirus and does not pretend to be one — it reports what can be known locally and lets you decide.
- A PDF, an image or a document opens exactly as it always did. An archive says plainly that what is inside it is not checked.
- **If the check itself fails, it gets out of the way.** A file that has moved, a signature that cannot be read, an older build with no such bridge: the file opens as before. A safety check that stops you opening your own downloads would be worse than no check.

## v8.43.9 (2026-09-19) — Save a task the agent did, and repeat it without the AI

_Released as v2.32.3._

### Notes
- **"Save as a task"** on any agent run in the AI history. A run that worked is a recipe — and doing it again through the model costs thirty seconds, a model load, and a slightly different answer each time, when what you wanted was the same six steps.
- **Ctrl+K → Repeat a task** runs those steps directly. No AI, no waiting, the same result: measured in the tests, the model is not called once.
- It is deliberately not clever. If a step fails — the page has moved on, a button is gone — it stops, says which step and why, and tells you to send the request as a task so the AI can work it out. A macro that half-works in silence would be worse than no macro.
- The same permission rules apply as to the agent itself: a recorded step that acts on a site you did not ask about is still confirmed first, and refusing it stops the run.

## v8.41.9 (2026-09-19) — Find a tab by what is on it, not just its title

_Released as v2.32.2._

### Notes
- **Ctrl+K now searches inside your open tabs.** It found tabs by title, which is fine until you have thirty and the one you want is called "Order confirmation" while the word you remember is "refund". Each page is skimmed once when it settles and its own words are searchable — a content match is listed under the title matches and marked *On this page*.
- It half-finishes a word for you: "refun" finds the page that says refund. Every word you type has to be there, so a second word narrows rather than widens.
- Nothing leaves the machine and nothing is written to disk: the words live in memory for as long as the tab is open, a private tab is never read, and a page that will not answer is simply left findable by title as before.

## v8.39.9 (2026-09-19) — Tell me when this page changes

_Released as v2.32.1._

### Notes
- **"Tell me when this page changes"** (Ctrl+K). Auto-refresh reloads a page on a timer, which is half the job — you still have to look at it. A watch reads the page quietly in the background, compares it with what was there before, and speaks only when it is different: a toast and a desktop notification, because the whole point is that you are somewhere else.
  - Watch the whole page, or one part of it by CSS selector — the difference between "the article changed" and "the advert rotated".
  - Watch a **number** instead: up, down, or past a figure. "Tell me when it is below 300" is what people actually mean, and it reads £1,299.99 and "4 of 12 left" the way a person would.
  - Every 5 minutes to once a day. The first look sets the baseline and says nothing.
  - A page that stops loading, or a selector that stops matching, is reported — after five failures, once, rather than every check. **Watched pages** lists what is being kept an eye on and what it last saw.
- Development: the search-performance test asserted absolute milliseconds and failed three runs in a row while a game was running, with the code untouched. Its ceilings now scale to how fast the machine is at that moment — a false failure teaches you to ignore the suite.

## v8.37.9 (2026-09-19) — Vex can see your dev servers, and switch a page between local, staging and live

_Released as v2.32.0._

### Notes
- **Running dev servers** (Ctrl+K). A dev server is started in a terminal and then hunted for — which port was it, is it still up? The browser is where you go to look and the one thing that could not tell you. Vex knocks on the usual thirty-odd ports and lists what answers, with a guess at what put it there (Vite, Next.js, a Cloudflare Worker, Ollama). It is a local connection and nothing more: no request is sent, so nothing that is listening is disturbed by being found.
- **Switch environment** (Ctrl+K). The same path on your local server, on staging, or live — everything after the host is kept exactly, which is the part worth not retyping. Tell Vex a site’s staging and local addresses once (**Set environments**) and it works in every direction; any dev server that is up is offered whether you wrote it down or not. A local address gets http, because insisting on https turns "switch to local" into a blank page.
- Caught by its own test before shipping: switching back from localhost:5173 produced shop.example:5173 — a real address that is not the site — because setting a host without a port keeps the old one.

## v8.36.9 (2026-09-19) — The update prompt stops nagging

_Released as v2.31.99._

### Notes
- **"Later" now means a day, not until the next launch.** Vex ships several times a day, so the update popup came back every single time it started — and a relentless popup is one that gets clicked away without being read. (The Discord memory notice had exactly this problem, fixed the same way in v2.31.82.)
- **"Skip this one"** never mentions that particular version again, while the next one still gets through.

## v8.34.6 (2026-09-19) — A box over everything, for the thought you would otherwise lose

_Released as v2.31.98._

### Notes
- **Quick capture.** A thought while you are gaming is gone by the time you have alt-tabbed, found Vex, found the panel and clicked. One hotkey now opens a small box over whatever you were doing — a game, a stream, another program — takes one line, and goes:
  - anything → a note, titled by its first few words;
  - **remind me to…**, **timer 20 min**, **alarm 7am** → the reminder or timer, exactly as Ctrl+K would;
  - **/** anything → a Vex command;
  - **ask …** → the AI panel, because an answer in a box that closes in a second is useless.
- It never drags the main window over your game, it appears on the screen your mouse is on, and Escape closes it. Set the hotkey in Settings › Privacy › Gaming and streaming, or open it from Ctrl+K → **Quick capture** — a feature reachable only by a hotkey you must first configure is nearly invisible.
- The box gets two channels and nothing else: submit a line and close. Vex’s IPC policy refuses it everything an untrusted sender should be refused, which it proved by refusing the first version of this feature outright.
- Fixed before it shipped: the box closed itself the moment it lost focus — which, opening over a fullscreen game that keeps focus, meant vanishing instantly. It now only closes on blur once it has actually been focused.

## v8.29.6 (2026-09-19) — Undo what the agent made, and let it read videos and PDFs

_Released as v2.31.97._

### Notes
- **Undo an agent run.** An agent that acts on its own needs a way back, and "which of these six notes did it write?" is not one. Every run now records what it MADE — notes, bookmarks, tab groups, timers, reminders — and **Undo** in the AI history removes them, newest first, after showing you the list. Only Vex’s own things: what it did on a web page is the page’s business and cannot be taken back from here, and it says so rather than pretending. Anything already gone is reported and the rest still goes.
- **A YouTube link is no longer a dead end.** The page is an app shell with no words in it, so the agent read it, found nothing and gave up. It now reads what was actually *said* — the caption track, with a timestamp every couple of minutes so an answer can point at a moment. No key and no third party; a video with no captions says so.
- **PDFs are read instead of refused.** Half of anything official lives in one, and "that address is a file, not a page" was the end of it. The plain-text parts are read; a file that keeps everything compressed says so and points at opening it in a tab, and a short read is flagged as partial rather than passed off as the whole document.

## v8.27.6 (2026-09-19) — Take any table as a spreadsheet, and set how fast a site plays video

_Released as v2.31.96._

### Notes
- **Copy tables as CSV** (Ctrl+K). Copying a table out of a page gives you run-together text: the columns are in the markup and no browser offers them to you. This reads the real cells — a cell spanning two columns leaves the next one empty, so the rows still line up — and writes proper CSV, quoting anything with a comma, a quote or a line break. **Save tables as a note** does the same as a Markdown table in your Notes.
- **Video speed, per site, remembered.** Sites that have a speed control bury it three menus deep, and sites that do not leave you at 1×. Set it once for a site and every video there plays at that speed, including one that appears later and one whose player tries to reset it.

## v8.25.6 (2026-09-19) — Allow a site for one visit, and see (and stop) whatever is using your microphone

_Released as v2.31.95._

### Notes
- **"Allow" no longer means for ever.** The prompt had two answers and a Remember box that was ticked by default, so agreeing to a microphone for one call agreed to it for good. Three answers now: **Block**, **Allow this visit**, **Always allow**. A visit-only answer lasts until Vex closes and is never written to disk — a "just this once" that survived a restart would be a lie.
- **Settings › Site Permissions shows what is using your microphone or camera right now**, tab by tab and panel by panel, and **Stop** ends it. Vex has always known this — it draws the recording badge on the tab — but there was nowhere to see it and no way to act: the page had to give the microphone up by itself. The list refreshes while the panel is open.

## v8.23.6 (2026-09-19) — Snooze a tab, see where a link really goes, and ask about any picture

_Released as v2.31.94._

### Notes
- **Snooze a tab.** A tab stays open because closing it loses it — so the strip fills with things that are not for today. Right-click one: *in an hour*, *this evening*, *tomorrow morning*, *this weekend*, *Monday morning*, *in a week*. It closes now and opens itself again when you said, and the snooze is written down, so a restart does not lose it.
- **Tabs you have not touched in a week are archived, not closed.** They leave the strip and go into a list, keeping the address and title; one click brings any of them back. Nothing is ever deleted — closing a tab you might still want is the thing this exists to avoid. Switch it off with `vex.autoArchive`.
- **Copying a link copies where it really goes, without the tracker.** A wrapped link (Google, Facebook, DuckDuckGo, Reddit, Steam, Bing, LinkedIn) is unwrapped to its real destination, and campaign tags — utm_*, fbclid, gclid and about sixty more — are dropped, so what you paste to someone does not carry a token tying them to you. Unwrapping is done locally; nothing is asked and nobody is told you looked. *Copy Link Exactly* is there when you want it untouched.
- **An address pretending to be a familiar one is called out.** paypa1.com, secure-paypal.net, github-support.co, and the ones written in another alphabet entirely. A bar says what it is and offers to go back; it never blocks, because a browser that cries wolf is one whose warnings are clicked away. Real subdomains — docs.github.com — are never flagged.
- **Right-click any image → "Ask Vex about this image".** The model can see (since v2.31.86), so this is a question about the picture. The image is fetched through Vex, shrunk, and handed to a model with vision.
- **One-time codes now leave the clipboard.** Copying a password already cleared after 30 seconds; copying a 2FA code did not, and it sat there for the next thing you pasted into. Both go through one implementation now, and neither overwrites something you copied since.
- Vex's own image fetching answers honestly: it sends a proper User-Agent, and an HTTP error is reported as one instead of "that address is not an image". Measured: some sites (Wikimedia) refuse whatever is sent — that is their policy, and Vex now says so rather than guessing.

## v8.18.6 (2026-09-18) — Mute Discord from inside a game, blur your codes while streaming, and split your sound between devices

_Released as v2.31.93._

### Notes
- **Discord hotkeys that work from inside a fullscreen game.** Muting yourself meant alt-tabbing out, finding Vex, finding the panel and clicking — by which time the moment had gone. Vex now takes system-wide hotkeys for *mute*, *deafen* and *leave the call*, and presses Discord's own buttons in the panel. Set them in Settings › Privacy › Gaming and streaming by pressing the keys you want. Each is off until you set it, because a global hotkey takes that combination away from every other program — including the game — and one that another program already holds is reported rather than silently dead. No push-to-talk: that needs the key *release*, which Electron's global shortcuts do not report, and a half-working one is worse than none.
- **Streamer mode.** Vex holds your one-time codes, your saved passwords and notifications that quote messages — and it sits on the same screen you share. While something is being captured, those are blurred; hover one to read it, and copying still copies the real value. It says so when it turns on, so a blurred code is never a mystery. *While something is being captured* by default, or always on, or off.
- **Send one site to your headphones and another to the speakers.** Windows gives a whole program one output device, so a browser plays everything through the same place: a Discord call and a music tab could not be split without moving the whole browser, which moves the game's sound with it. Shift-click a tab's sound icon to choose where that site plays. The choice is remembered per site, applies to every open tab at once without a reload, and follows panels too. Windows will not name your outputs until something has had microphone permission once — Vex asks only if you press *Show my devices*, and opens and closes the microphone in the same moment.

## v8.13.6 (2026-09-18) — The agent can read your own notes, stays on the site you pointed it at, and checks its own work

_Released as v2.31.92._

### Notes
- **It can read what you already kept.** The agent could *write* a note and never read one, so "what did I note about the monitors?" or "add this to my shopping list" simply failed. New: search your notes, read one in full, add lines to one that exists, search your bookmarks, and list the reminders that have not fired. All read-only except the append, all inside Vex — nothing here touches a page or the network. Measured live: it found the note, quoted both monitors and the decision, then added a line to it.
- **It stays on the site you pointed it at.** A page can say anything, and an agent that follows a link into a site you never mentioned and starts typing is the real risk with agents — until now Vex relied on the model behaving. The sites you named, and the page the run started on, are fair game; anything else is asked about before it clicks or types, in *every* permission mode, and approving a site approves it for the rest of the run. Reading is never scoped, only acting.
- **It hands the page back at a sign-in, a payment or a captcha.** A new *Your turn* card: the agent explains what it needs, waits, and carries on from wherever you leave it. It is told plainly never to type a password, a card number or a one-time code, and never to work around a "prove you are human" wall.
- **It checks its own work.** A local model has claimed success for a call that failed. Saving a note, bookmarking a page, making a tab group and starting a timer are now read back before it says done — "Saved **and verified** the note", "0:45 left" — and a write that did not happen is reported as a failure.
- Searching your own things now matches across a plural: it searched for "monitors", the note said "Monitor", and it found nothing and repeated itself. Seen live, fixed, and covered.

## v8.12.1 (2026-09-18) — The AI says when it will be slow, why it failed, and gives your graphics card back

_Released as v2.31.91._

### Notes
- **"The AI is broken" usually means the graphics card is full.** A local model lives in video memory. Measured here: a game and OBS had an 8 GB card at 7.7 GB and 92% busy, so the model was pushed onto the processor and the same agent task that took 30 seconds ran past the two-minute limit and returned nothing — twice, with nothing on screen to explain it. Vex now reads the card and says so before the request: *"qwen3.5 is running on the processor, not the graphics card — expect answers to take minutes."*
- **"Why did that fail?" on every AI error.** One button checks the lot — Worker URL, internet, Ollama, whether the model is installed, whether it is loaded and *where* it is loaded, and how full the card is — and answers in a sentence, with the checks listed underneath so you can argue with it.
- **You can watch the agent think.** A local model takes tens of seconds, and "Thinking…" for a minute is indistinguishable from a hang. Its reply now appears as it is written — the thought, then the tool it is reaching for. Measured live: 46 updates in a 17-second step.
- **A model manager, in Settings › AI.** What is installed, what is loaded right now and whether it is on the card or the processor, how much each one needs, and whether it fits yours — plus install, use, unload and delete, with no terminal. An 8 GB card holds one 9 GB model badly and two comfortably at 4 GB each, and until now nothing said so.
- **Vex gives the card back while you game.** *Free the graphics card* unloads the model on demand (measured: 5.2 GB back), *Free memory now* does it too, and Vex does it on its own after five minutes hidden when something else needs the card — never in the middle of an answer. The next request loads the model again in a few seconds.

## v8.8.3 (2026-09-18) — Vex stops failing quietly: a problems log, a way back in, and an installer that is started before it ships

_Released as v2.31.90._

### Notes
- **Things that fail quietly now say so.** 907 places in Vex catch an error and say nothing. That is usually right — a favicon that will not load is not worth a toast — but it is how this week's two worst bugs stayed hidden: the Discord screen share was *refused* and the refusal was thrown away, and an agent run was never saved with the chat while nothing said so. Anything that fails quietly now writes one line into **Memory panel › Health**, with a count for repeats and a button to clear it. It also catches what nothing caught before — an uncaught error or an unhandled promise in the interface, which until now reached only the DevTools console. Nothing is sent anywhere; it is there so you can see it, and paste it to me.
- **A way back in when Vex will not start.** Two launches that never finish starting put the third into **safe mode**: no extensions, no panels, no session restore, and a banner saying why — with *Restore earlier settings* and *Restart normally*. Until now an extension that broke the browser could not be removed, because removing it meant opening the browser. `--safe-mode` asks for it outright. Measured: two starts cut short, the third came up stripped with the banner, and the launch after a good one was normal again.
- **Your settings are kept before each new version.** The first launch of a new version copies your settings aside first, so an update that breaks something can be undone — five are kept, and restoring is itself undoable.
- **The installer is started before it is uploaded.** `npm run publish` built an installer and shipped it to everyone without ever running it: the tests cover the source, and nothing covered the packaged app, where the failures are of a different kind (a file left out of the build, a runtime dependency that is missing only once packed). The publish is now build → **start the built app** → create the release → upload, so nothing reaches you that has not started on this machine first. A build that does not come up stops the publish and leaves no release behind.
- **When browser storage fills, nothing is lost any more.** Vex keeps 60 kinds of thing there, and a write past the cap *throws* — at sixty call sites that each swallowed it, so notes and chats could fail to save in silence. Now it is recorded, said once, and the value still goes to disk, which has no such cap. Health shows how full it is and what is filling it.
- Development: the smoke test waits for Vex to exit before removing its throwaway profile (it lost that race every time, leaving 85 folders behind), and a test run leaves nothing in Temp.

## v8.4.5 (2026-09-18) — Permission prompts say what is being asked, and "Remember" covers only that

_Released as v2.31.89._

### Notes
- **Fixed: allowing a site's microphone also pre-approved its camera and its screen shares.** Chromium reports the microphone, the camera, both together and a *screen share* to Vex as one permission, told apart only by a detail Vex ignored. So every one of those prompts said "wants to access your camera and microphone" — even a screen share, even microphone-only — and **Remember** filed the answer under a single key: allow the mic on a site once, and its camera and screen-share requests were granted without asking; block a screen share, and the mic was blocked with it. Measured in a running Vex. Each request is now asked about, and remembered, as what it is: *use your microphone*, *use your camera*, *use your camera and microphone*, or *share your screen* (you still pick the screen or window afterwards).
- Answers you saved before this version keep working for the camera and the microphone — that is what their prompt said — and never count for a screen share. Settings › Site Permissions shows them as "camera and microphone".
- Prompts read properly: "wants to send you notifications", "wants to know your location" (they used to say "wants to access send notifications").
- Development: a test run now gets its own temp folder, deleted when the run ends — test runs had left 4,761 folders (8.5 GB) in Temp over two weeks. The smoke and UI-check scripts retry deleting their throwaway profile instead of giving up silently, and no longer register Windows scheduled tasks.

## v8.2.5 (2026-09-18) — Discord screen sharing works with "Share audio" off

_Released as v2.31.88._

### Notes
- **Fixed: in Discord you picked a screen, the picker closed, and nothing was shared.** Discord always asks for audio with a screen share, and Chromium refuses a pick that leaves out audio the page asked for ("Invalid capture constraints"). Vex's picker has a *Share audio* box and remembers it — so after unticking it once, every share died the moment you picked a screen, without a word. Reproduced on discord.com in the panel: ticked worked, unticked failed. The pick now always carries the audio that was asked for, and with the box unticked Vex removes the audio track before Discord ever receives the stream — so it shares silently, as the box says. Measured both ways after the fix: 1080p live, with and without audio.
- **A share Vex cannot start now says why.** The picker used to throw away the answer it got back, so a refused or expired share looked like nothing happening at all.

## v8.0.0 (2026-09-18) — Send decides, chats stop vanishing, Vex starts Ollama itself, and the memory guard stops nagging

_Released as v2.31.87._

### Notes
- **One Send button.** The robot button is gone. Send now decides: a task ("start a 20 minute timer", "open…", "bookmark this", "group my tabs", "remind me…") or a question a chat model could only guess at ("latest…", "weather today", "price of…") runs as the agent; anything about the page, writing or explaining is answered as chat. `/agent …` or `/chat …` forces one. The permission menu still asks the first time, before anything runs.
- **Fixed: an AI chat vanished when you closed and reopened the panel, and was not in Recent chats.** An agent run — your request, every step, the answer — only ever existed on screen; it was never stored with the tab's conversation, so reopening the panel redrew from an empty one. It is now part of the chat: the request is saved the moment you send it, the answer when it ends, with *Show what the agent did* to bring the steps back. Reopening the panel while the agent is still working no longer wipes its steps either.
- **Vex starts Ollama for you.** After a reboot Ollama is not running, and with no AI Worker set every request failed as "Cloud AI is not configured" until you opened Ollama by hand. When the local model is wanted and does not answer, Vex now starts `ollama serve` in the background — no window — and carries on; it also does this at launch if your setup relies on the local model. *Refresh Ollama Status* starts it too. Switch: Settings › AI › *Start Ollama when it is needed*. Background indexing never starts it; a remote Ollama address is left alone.
- **Fixed: "High memory — slept N idle tabs" kept popping up, and tabs were slept seconds after you left them.** The guard compared *all* of Vex with the ceiling — but most of a heavy session is not in tabs (the Discord panel alone is about 1 GB), so with the default 1.2 GB ceiling it was over for good: every tab was slept within 45 s of being left, with a toast each time, and none of it could bring the total down. Now a tab left under five minutes ago is not idle yet; what the idle tabs really hold is measured, and if that is too little to matter nothing is slept; only as many tabs as it takes are slept; and the toast comes at most once in 30 minutes, saying how much was freed. The Memory panel still records every sweep.
- Development: a Vex started with `VEX_NO_OS_SCHEDULE=1` registers no Windows scheduled tasks, so test profiles stop leaving wake-up tasks behind.

## v7.96.2 (2026-09-18) — The agent uses Vex's own features, can see the page, stops when told, and keeps its work

_Released as v2.31.86._

### Notes
- **Fixed: asked for a 20 minute timer, the agent opened a timer *website* and left it unstarted.** It had no timer tool, and nothing told it Vex has a clock. It now starts a real Vex timer (the one in the toolbar, which rings), and can list and cancel timers.
- **The agent knows what Vex can do.** Every request now carries the feature catalogue Discover shows — 12 categories, 100+ features — and two new tools: *look up a Vex feature* and *run a Vex command*, which does whatever you could type into Ctrl+K: "alarm 7am weekdays", "stopwatch", "what time is it in Tokyo", "free memory", or any command by name. It is told to check Vex before reaching for a website. A command that clears, resets or signs out is asked about even in Auto-approve. It is also told today's date — a model's own idea of "today" is its training cutoff.
- **It can see the page.** The *screenshot* tool used to capture the page and throw the picture away. The model is now shown it (downscaled, once) — for charts, canvases, images and layouts the page text does not explain. Works on local models with vision (qwen3.5 has it; a model without is told so instead of guessing). Tested: it described a page's colours and layout correctly from a 12 KB image.
- **Stop means stop.** It used to set a flag while the model call already running carried on — 10 to 20 seconds on a local model. Stop now cancels the call in flight: measured 0.8 s from click to stopped. A stopped call is not retried on another backend.
- **Runs are kept.** The last 30 agent runs — goal, steps, answer, time, model — are listed in the AI panel's history and open again on a click. Every final answer has **Save as note** and **Copy**.
- **Scheduled tasks can research.** An unattended run may now search the web, read pages and save a note ("every morning, look up X and note it"), and works around one failed read instead of dying on it. It still cannot click, type, or touch your other tabs.
- **Settings › AI › Test this model as an agent.** Four canned questions (nothing is executed, nothing leaves the machine) tell you whether a local model picks the right tools, how fast, whether it can see screenshots, and whether the context size is enough. New setting: *Agent context size* (8K–64K).
- For the cloud agent to see screenshots the AI Worker needs redeploying with the updated `worker.js`; until then it is told it cannot see and reads the text instead.
- Releases: `npm run publish` now ends by checking the release really has its installer, block map and `latest.yml` (and is not a draft) before moving the website's badge — and refuses loudly otherwise.

## v7.91.2 (2026-09-18) — An agent that can research and act, runs on your local model, and asks the way you choose

_Released as v2.31.85._

### Notes
- **Research.** The agent has *web search* and *read a page* tools that need no tab: it searches (DuckDuckGo, Bing as a fallback), reads the best results, and answers in formatted Markdown with a Sources list. Before, "research X" meant driving a search engine's page one click at a time. It will not read addresses on this machine or your local network.
- **Acting on pages actually works on modern sites.** Typing used to write the field's value directly — React and Vue inputs never noticed — and "press Enter" pressed nothing. Typing now goes through the real input path, and `submit` presses Enter or submits the form. Clicks send the whole pointer sequence (menus that open on mouse-down now open). New: *click by visible text* (no selector needed), *press a key*, dropdowns chosen by the text you see, and reading another open tab without switching to it.
- **Vex's own features are tools now:** save a note, set a reminder ("tomorrow 9am"), add a bookmark, search your history, put tabs in a group, rename groups — on top of tabs. "Research X, save it as a note and bookmark the source" is one request.
- **Runs on your local model.** The agent was cloud-only: with no AI Worker URL it said "Cloud AI is not configured" even with Ollama running. It now uses the local model in that case, with a context window large enough that the instructions are not pushed out. Tested end to end on qwen3.5: research with sources in about 30 s.
- **Agent permission, named.** The *Ask / Plan / Auto* pills did not say what they governed (and two could light at once). Now one pill — *Agent: Approve manually ▾* — opens a menu that explains each choice: **Approve manually**, **Plan first**, **Auto-approve**. The robot button opens it the first time, before anything runs. *Plan first* is now a real plan: numbered steps, approved once. In every mode it asks before buying, paying, sending, posting or deleting — judged by Vex, not by what the model claims.
- **Sturdier runs.** One malformed reply used to end the task; it is now told what was wrong and asked again. Old tool results are shortened in the conversation so a long research run does not outgrow the model's memory. Up to 40 steps instead of 15.
- An honest limit: a small local model reads carelessly sometimes (it once called a version "latest" while listing a newer one). The cloud model is sharper; the plumbing is the same for both.

## v7.86.2 (2026-09-18) — The AI agent no longer hangs at "Agent started", and can rename tab groups

_Released as v2.31.84._

### Notes
- **Fixed: the agent sat at "Agent started: …" for ever — no step, no error, only Stop.** Its first act is to read the page in front, and on a tab with no page loaded that read never finished: a tab whose only navigation turned into a download (a `…/download/Vex-Setup.exe` link) or any empty response has no document, and Electron holds a script call until one loads. Nothing was thrown, so nothing was reported. Reproduced and measured: both page reads hung past 8 s; they now answer in about 1 ms with "This tab has no page loaded", and the agent carries on without page context.
- **Every page read and page action in the AI paths has a deadline now** (ten calls: the two page readers and the agent's click, type, select, scroll, extract, wait and search). A page that stops answering is reported after 8 s instead of freezing the agent.
- **The agent can work with tab groups.** "Rename my tab groups" was impossible before — all of its tools acted on the page in front, and groups are Vex's own. New tools: *list tab groups* (runs without asking) and *rename tab group* (asks first in Ask mode, like a click). They work with no page open. The group menu's Rename uses the same code.
- The agent still runs on the cloud backend only; without an AI Worker URL it says so rather than hanging.

## v7.83.7 (2026-09-17) — Organize Tabs with AI works on local reasoning models

_Released as v2.31.83._

### Notes
- **Fixed: Ctrl+Shift+G said "AI returned malformed response".** With a local reasoning model (qwen3, deepseek-r1…) Ollama puts the model's thoughts in a separate field, and asked for JSON the model spent its whole turn there and returned an *empty* answer — measured on qwen3.5: 1,700 characters of thinking, none of reply. Every local AI feature asks for JSON, so all of them were affected, not only tab grouping. JSON requests now tell the model not to think first; models without a thinking mode ignore the flag.
- **An empty reply is now an error that says so** — "qwen3.5 only produced reasoning and no answer" — instead of an empty string mis-read three layers up.
- **Tab grouping reads more replies and explains the rest.** It accepts JSON in a code fence, after a `<think>` block, or with a sentence either side, and otherwise says whether the reply was empty, not JSON, or cut off before it finished.
- **Faster on a local model:** tabs are sent as `t1…tn` instead of their long internal ids (each one ~20 tokens, repeated in the reply) and mapped back afterwards; an id the model invents is dropped. The same eight-tab grouping went from 21–25 s to 14 s here.

## v7.82.7 (2026-09-14) — The Discord memory notice stops coming back, and moves off the message box

_Released as v2.31.82._

### Notes
- **Fixed: the Discord memory notice returned every minute after Later.** Later only silenced the toast; the strip itself was rebuilt on the next check. Later now means four hours of quiet, and a new *Don't show again* turns memory notices off.
- **Fixed: it sat over Discord's message box.** Both notices — Discord's and a heavy tab's — are now a slim strip at the *top* of the panel or page, under the panel's nav strip in the Classic look.
- **Memory notices are a setting.** Settings › Performance › *Memory notices*: Default (tabs 800 MB, Discord 1 GB), Off, or a ceiling of your own. One setting covers both.
- **Publishing:** the GitHub release is now created before the installer and its block map upload into it, so the two uploads cannot race to create it (that race left v2.31.81 without `latest.yml` until it was patched by hand). This is the first release that arrives as a delta download for anyone already on v2.31.81.

## v7.81.7 (2026-09-14) — Delta updates, keep-awake per panel, heavy-tab notice, Health, faster launch

_Released as v2.31.81._

### Notes
- **Updates download only what changed.** Every update so far pulled the whole 98 MB installer; delta packages are now published, so from the release after this one the updater fetches a few MB of changed blocks instead. (This update itself is still a full download: the first delta needs a previous version with a block map.)
- **Keep awake, per panel.** Settings › Performance lists every web panel with a *Keep awake* switch. Discord and WhatsApp are on by default — a sleeping panel cannot show a new-message notification, which panel sleep did not say before.
- **Heavy-tab notice.** A tab past 800 MB shows a one-line notice with *Reload* while it is in front, like the Discord panel's — never automatic, never while it is recording or playing; *Later* is half an hour of quiet for that tab.
- **Health, in the Memory panel:** uptime and startup timings (app ready, window shown, interface loaded, first page), page crashes and hangs and helper processes lost since launch, extensions that failed to load, the updater's last word, reminders scheduled in Windows. Included in *Copy report*.
- **Faster launch.** The Toolbox's packs and reference tables — about 800 KB, 325 tools — load on first use (opening the Toolbox or Ctrl+K) instead of being parsed on every launch. Measured on this machine: app ready 0.2 s, window 0.6 s, interface 1.3 s, first page 2.0 s.
- **Free memory from anywhere:** Ctrl+K → "free memory", or Ctrl+Alt+M (rebindable under Settings › Shortcuts).

## v7.76.1 (2026-09-14) — Discord rests, mic and camera badges, a memory trend and one button to free it

_Released as v2.31.80._

### Notes
- **Discord rests when hidden and not in a call.** Its panel runs with background throttling off so it reconnects instantly — and left that way it burned ~35% of a core all day (3,763 s of CPU in three hours, measured). Two minutes out of sight with no call — no microphone in use, not audible, no Disconnect button in its page — and it is throttled; opening it, or a call starting, wakes it at once. Settings › Performance › *Rest Discord when hidden and not in a call*.
- **Mic and camera badges.** A tab or panel using the microphone or camera shows a red badge (the guest reports it the moment a track starts and stops). Such a tab or panel is never put to sleep, and the Memory panel names it on the Video Capture and Audio rows — the "who holds the capture services?" question answers itself.
- **Memory trend since launch** at the top of the Memory panel: total memory sampled every 30 seconds from launch, a dot for everything Vex did about it (slept tabs, slept a panel, Discord reloaded), and the change over the session.
- **Free memory now**, one button: sleep idle tabs (pinned ones idle over 30 minutes too), sleep hidden panels, unload extensions from sessions with no page open.
- **A note on uBlock Origin** in Settings › Extensions: Electron gives extensions no request blocking, and Vex blocks ad and tracker requests itself, so in Vex uBlock can only hide page elements — at ~85 MB for its background page. Nothing removed; the card says so.
- **Measured, not changed:** the interface renderer idles at 0.2% CPU with no growth across 15 open/close cycles of panels and menus; the 7% seen earlier was the Memory panel redrawing its process table every 3 s — now every 10 s. The start page's 111 MB is Chromium's per-renderer baseline (38 MB private); removing all fifteen blur filters changed nothing, so they stay.

## v7.72.3 (2026-09-14) — Idle memory: one uBlock, containers on demand, pinned tabs can sleep

_Released as v2.31.79._

### Notes
From a Memory panel report after 2.31.78: 15 processes, 1.98 GB — five copies of uBlock Origin (426 MB), three of them for container sessions with no tab open, and two pinned claude.ai tabs (550 MB) the memory guard was not allowed to touch.
- **Container sessions get extensions only while a tab is open in them**, and give them back a minute after the last one closes; the default session likewise. At startup that is one uBlock Origin background page instead of five (it was eleven two releases ago). Regular tabs and the app panels are unchanged — those load eagerly so a content script never misses the first page.
- **The memory guard may now sleep pinned tabs.** Past the memory ceiling it still sleeps unpinned idle tabs first; if that is not enough, a pinned tab not looked at for half an hour goes too. The pin keeps its place and the tab wakes on a click. (Two pinned claude.ai tabs also kept Chromium's capture and audio services alive — 236 MB — through their microphone access; they go when the tabs sleep.)
- **The process list explains the utilities**: what Video Capture, Audio, Network and the DRM service are each for, and when they end.

## v7.70.0 (2026-09-14) — Less memory: extensions only where they apply, panels that sleep, and a process list you can read

_Released as v2.31.78._

### Notes
Measured on a real machine before this release: 27 processes, 3 GB resident. A third of it was the Discord panel; ~390 MB was eleven idle copies of uBlock Origin; every sidebar panel ever opened stayed resident.
- **Extensions load only where they apply.** Browsing sessions get every extension. A sidebar panel's session (Discord, WhatsApp, Claude, Spotify, Prime, Roblox) gets an extension only when its content scripts name that site — Vencord goes to Discord, RoSuite to Roblox, a generic one such as uBlock Origin (Manifest v2, a persistent background page) to browsing only: 5 copies instead of 11, six processes fewer. Settings › Extensions shows *Runs in: browsing tabs + Discord* per extension, with a switch to run it everywhere; the change applies live.
- **Hidden panels sleep.** Claude, Spotify, GitHub… give their process back after the same idle time as tabs (10 minutes under Memory Saver), never while playing audio, and come back fresh on the next open. Discord is kept awake by default (voice, notifications); both are switches under Settings › Performance. Right-click a panel's icon → *Sleep panel*.
- **Discord memory notice.** Past 1 GB the Discord panel shows a one-line notice with a Reload button (and a toast, at most every half hour). Never automatic — a reload drops a voice call.
- **The Memory panel shows everything now.** A *Panels* section with real MB per panel (Sleep / Reload / Open), and a *Processes* section naming every process Vex runs — *Panel: Discord*, *Tab: Hacker News*, *uBlock Origin — background · persist:main*, *GPU process*, service workers — with resident and private memory and CPU, totals per kind, and a *Copy report* button that gives a plain-text table you can paste anywhere.
- **Fixed:** the Today snapshot read "today" from a second clock and drifted across midnight; a sleeping row in the Memory panel showed a stray `U0001f4a4`.

## v7.64.4 (2026-09-13) — Two panels: a + in the header, a divider to drag, swap sides

_Released as v2.31.77._

### Notes
- **The Chrome, Safari and IE looks can do it too.** Those looks have no icon rail to Shift+click or right-click, so the panel header now has a **+** that lists the other panels to open beside this one (and *Swap sides* once there are two), and a chip — *+ Claude AI ×* — that names the second panel and closes it.
- **Drag the divider** between the two panels to change the share (20–80%); Vex remembers it. Double-click the divider, or use *Swap sides* in the menus, to exchange them.
- **Fixed:** in the Classic look, Discord beside Claude — two web panels — would have stacked one below the other instead of side by side.
- **Fixed:** hiding a sidebar button in Settings › Sidebar, or unpinning a site, while it was the second panel left it on screen.
- **Fixed:** the Start button could be opened beside another panel, showing an empty half.
- Settings › Sidebar explains the three ways in.

## v7.62.9 (2026-09-13) — Two panels at once, panels open full size, readable suggestions

_Released as v2.31.76._

### Notes
- **Claude beside Discord — both usable at once.** Shift+click a sidebar icon, or right-click it and choose *Open beside Discord*, and the panel opens next to the one already open, half the area each. Vex remembers the pair: open either later and the other comes with it, until you click the second panel's icon again (or right-click → *Close beside*), which forgets it. Settings never shares.
- **Panels open maximized in the browser looks.** Discord, Claude, Prime, Roblox are whole apps; in the Chrome, Safari, Firefox and Glass looks a panel now opens taking the whole page area. Press Restore in the panel header to put it back in the sidebar, and it stays that way until you press Maximize again.
- **Fixed: the first search suggestion could not be read in the Chrome-style looks.** The row under the pointer — the first one, right below the address bar — was blue text on a blue bar, because those looks map both the row's fill and its text to the same accent colour. It is now a light tint with ordinary text, as in a real omnibox. (Nothing is pre-selected; it was the pointer resting there.)

## v7.60.9 (2026-09-13) — DevTools open again from everywhere

_Released as v2.31.75._

### Notes
- **Fixed: the developer dashboard's Open DevTools said "not exposed in this build".** It called a bridge method that did not exist. It now opens the interface's own inspector, docked at the bottom, and closes it on a second press.
- **Fixed: Open DevTools on a sidebar panel could silently do nothing.** A panel whose page had only just attached reports its id as -1; that was rejected before the code that finds the page by its address could run, and the only report was a line in the console. Both gates now let the address lookup happen (with the same ownership check), and if it still cannot open, a message says so.
- The DevTools window is brought to the front when it opens.

## v7.60.4 (2026-09-13) — The setup wizard asks about the settings that matter

_Released as v2.31.74._

### Notes
- **Three new steps on first run.** *How the browser behaves* — where tabs sit, mouse gestures, cookie banners, sites that block copying, session auto-save, tab-group suggestions. *What Vex may read* — AI history indexing and email-code autofill, explained in plain words before they are on. *Notifications* — a test button that says whether Windows showed it, and where to look if not. Each step shows the current value and applies through the same code as Settings.
- **The performance step now really offers the nine it promised.** It listed seven: pinned-tab exemption and the memory guard were missing.
- **Fixed:** the Look and Performance steps were shown as unset every time the wizard was reopened, because two steps recorded "done" one way and the check read it another.
- 22 steps in all; everything is still skippable, and everything lives in Settings afterwards.

## v7.58.9 (2026-09-13) — Sentences in Ctrl+K, snooze on the toast, a weekly review, reminders that follow you

_Released as v2.31.73._

### Notes
- **Plain sentences in the command bar.** Type "remind me to call Dana tomorrow 9am", "timer 25 min tea", "alarm 7am weekdays", "what time is it in Tokyo" or "stopwatch" into Ctrl+K and press Enter. No panel.
- **Snooze from the notification.** A reminder's Windows toast now has Snooze 9 min and Open buttons. Each launches a vex:// link that Vex reads — it works even after the toast has sat in Action Center.
- **A weekly review.** Every Friday at five a reminder opens one honest card: what fired, what got snoozed, what you saved and never read, which watched pages changed, which tools you used. Also under Ctrl+K → Weekly review and in the Work panel.
- **Reminders follow you.** With Vex Sync on, a reminder set on one machine rings on the others while they are open. Only the machine that set it wakes Windows for it, and one that fired anywhere never fires twice. Nothing is deleted by a sync.
- **Alarm tone and volume**, with a preview: four tones, a slider, and insistent or gentle (once, then every thirty seconds).
- **Work, apart from the rest.** Reminders and alarms carry the job they were set under; Today marks them and the Work panel lists what is set for this job.
- **The new tab's Recent list shows real visits.** It had been a placeholder since it was added.
- `scripts/verify-reminders.js --exe <path>` drives an installed Vex.exe. Ran it against the installed 2.31.72 with Vex closed: Windows launched Vex.exe and the toast was delivered at 17:47:00.9 — the packaged path, confirmed.

## v7.53.9 (2026-09-13) — A Clock: alarms, timers, stopwatch, world clock

_Released as v2.31.72._

### Notes
- **A Clock panel in the sidebar** (and Ctrl+K → Clock) with four tabs.
- **Alarms ring.** Time, days of the week, a label — and an audible alarm that keeps sounding until you press Dismiss or Snooze (9 minutes). An alarm is a reminder underneath, so it gets the Windows wake-up: it rings even if Vex was closed. Repeating alarms roll to the next chosen day and ring again until dismissed again.
- **Timers.** "25 min", "1h 30", "90s" or 10:00, several at once, with presets. The nearest one ticks in the top bar; click it to open the Clock. A timer of a minute or more keeps counting through a reload and ends with a desktop notification as well as the alarm.
- **A stopwatch** with laps.
- **A world clock** for the cities you pick — live times, day or night, the offset from you — and a slider for "what time is it there when it is 3pm here". Any IANA zone works too. The cities also appear on the new tab page.
- **Reminders in another city's time.** "9am New York time" or "tomorrow 17:00 in Tokyo" lands at that moment, read back in both clocks before it saves.
- Verified live: an alarm set for 15:46 rang at 15:46 with the sound loop running, Dismiss recorded it and rolled it to the next Sunday.

## v7.48.9 (2026-09-13) — Reminders that repeat, follow pages and sites; Today on the new tab

_Released as v2.31.71._

### Notes
- **Reminders can repeat** — every day, weekdays or every week, at the same time. Each occurrence gets its own Windows wake-up task, so "weekdays 9am" still arrives with Vex closed.
- **Remind me about this page.** The dialog offers the page you are on; the reminder's notification opens it in Vex with an Open page button. "Come back to this" now brings you back.
- **Next time I open this site.** Type "when I open github.com" instead of a time and the reminder fires the moment a tab lands there. A one-click chip offers the current site.
- **Right-click any selection** — a Discord message, a paragraph, a task — for *Remind me about this*, *Save as a note for this page*, or *Ask Vex AI about this*. Works inside the sidebar panels too.
- **Today, on the new tab page:** reminders due today, scheduled tasks about to run, watched pages that changed, and pages you saved recently, together.
- **Focus holds your reminders.** During a focus session they wait and arrive as a batch when it ends, marked with the time they were due — unless you ticked Urgent.
- **Every tool keeps its last ten results** (loaded back with one click) and the Toolbox shows the tools you opened most recently beside your favourites.
- **Any timed reminder can be saved as a calendar entry** (.ics, repeat rule included) for Outlook or Google Calendar.
- Verified live in a real window: a site reminder fired on navigation, the urgent reminder fired mid-focus while the normal one waited, and the new tab page rendered the day's reminder.

## v7.43.9 (2026-09-13) — Website notifications, a test button, snooze

_Released as v2.31.70._

### Notes
- **Notifications from websites work now — Discord, WhatsApp, anything you allow.** They never had. The prompt granted them, then Vex refused them at display time: decisions were stored under the origin without a trailing slash, and the check Chromium runs before showing a notification was handed the origin with one, so an allowed site never matched its own decision. Measured live — navigator.permissions.query said "denied" seconds after Allow. Both spellings now agree. Sites you allowed in the past are honoured without asking again.
- **Settings › Site permissions has a "Send a test notification" button.** It says, in words, whether Windows showed it — and where to look if you did not see it. Notifications failed silently for the app's whole life because nothing ever checked.
- **Clicking a reminder's notification opens the reminder in Vex**, with the full text, when it was due, and Snooze 10 min / 1 hour / Tomorrow 9am. If the desktop notification was refused, the reminder opens in Vex by itself instead of being lost.
- **Reminders appear in the Schedules panel** alongside scheduled tasks, with a way to remove them and a "Remind me" button — one place to see everything that will happen.
- `scripts/verify-reminders.js` boots the real app and proves the whole path — the Windows task, the toast, the cleanup — and with `--closed` that Windows wakes a quit Vex. Gated behind VEX_SMOKE_REMINDERS=1 because it takes two and a half minutes and shows a real notification.

## v7.40.1 (2026-09-13) — Notifications that show, reminders that fire with Vex closed

_Released as v2.31.69._

### Notes
- **Desktop notifications work — for the first time.** Vex's interface is a file:// page, and Chromium refuses that origin the Notification API outright: the permission read "denied" before anything asked, and the one prompt that did appear said "null wants to send notifications". Every notification Vex had ever tried to send — scheduled reminders, page-change alerts — was silently dropped behind a check that could never pass. They are now sent by the main process, which Windows accepts, and which reports whether the toast actually showed. A refused toast is said in-app, with the reason, rather than lost.
- **Reminders fire even when Vex is closed.** A reminder now lives in the main process with its own timer, so a reload cannot lose it — and on Windows a matching one-shot task in Task Scheduler launches Vex at the minute if it is not running. Set one, quit Vex, and the notification still arrives; the task cleans itself up afterwards. Verified live in both states: a reminder set for 13:28 showed at 13:28:00.002 with Vex open, and one set for 13:31 showed at 13:31:00.5 from a Vex that Windows started.
- A reminder missed while the machine was off fires on the next start, marked with the time it was due. Nothing ever fires twice.
- The Remind me dialog lists what is set and lets you take one back. If Windows refuses to create the wake-up task, the dialog says so when you save, instead of you finding out on the day.
- A development run is headed "Vex" too, not "Electron". Windows names a toast after the Start Menu shortcut targeting the process; Electron writes one named after its own exe on the first toast, and that stale shortcut was winning. A source run now removes Electron's shortcut for this binary at startup and writes its own, carrying Vex's identity. The installed app was always headed "Vex".

## v7.36.3 (2026-09-13) — Remind me, and a restart button

_Released as v2.31.68._

### Notes
- **Paste a task, say when, and Vex tells you later.** Ctrl+K → **Remind me**. One box for what you have to do — pre-filled with any text you had selected — and one for when. It understands "in 2 hours", "in 45m", "tomorrow 9am", "friday 17:00", "tonight", "noon", "2026-09-20 14:00", and a bare time like "6pm" that means today if it is still ahead and tomorrow if it is not. Five one-click chips cover the usual ones.
- **It reads the time back before it saves anything.** The line under the box says "Tomorrow at 09:00 — 19 hours from now", so you can see Vex understood the same thing you meant. An unreadable phrase, an impossible hour, a date that does not exist or a moment already past each say what is wrong instead of quietly landing somewhere unexpected.
- Reminders are ordinary scheduled tasks, so they appear in the Schedules panel, survive a restart, and one missed because Vex was closed still arrives when you open it.
- **A Restart Vex button in the developer dashboard,** beside Reload the interface. Reloading re-runs the interface — js, css, index.html. It cannot pick up changes to the main process, the preload scripts or site tweaks, because those ran before the window existed; editing one and reloading looks exactly like the edit did nothing. Both buttons now say which changes they cover.

## v7.31.0 (2026-09-13) — A reference beside every tool

_Released as v2.31.67._

### Notes
- **Every tool now explains itself.** All 303 pack tools open with a written reference panel — roughly 30 000 words across 887 sections and over a thousand table rows. Not a restatement of the tool's name: the HTTP status codes people confuse, the chmod bits and what they mean on a directory, why a US gallon is a fifth smaller than an imperial one, when a fraction terminates, what a wet-bulb temperature of 35 °C means, why banker's rounding exists. Previously only BMI had one.
- **The reference says where a method breaks down.** The Luhn check proves a typo was not made and nothing else. A user-agent string has lied since the 1990s. BAC calculators must never decide whether you drive. CRC-32 catches accidents and is trivially forged. The tool gives you the number; the panel tells you what it is worth.
- **BMI goes from three fields to six.** Waist, age and the Asian threshold set join weight and height, and the answer now includes your band's range, the healthy weight range for your height, how far you are from it, BMI Prime, the Ponderal index, body surface area, waist-to-height ratio and an age-appropriate note. Two of its own worked examples were wrong and are corrected.
- **The Work panel is rebuilt.** It was twenty-seven inline styles and a cramped grid of icon-and-name tiles that told you nothing about what a tool did. Now the job identifies itself, "Ask Vex AI" is one prominent action that says honestly where your message would go, and your tools are a readable list with their descriptions.
- **Fixed:** an answer from Vex AI that mentioned several features could offer no shortcuts at all. The chip list was capped before checking whether a feature could actually be opened, so entries you work by hand crowded out the ones you cannot.
- Discover now covers the reference panel, the two tool sizes, favourites, developer mode and the developer dashboard.

## v7.29.5 (2026-09-13) — Favourites, a way back, and a developer mode

_Released as v2.31.66._

### Notes
- **Opening a tool no longer loses your place.** A tool opened from the Toolbox now has a back button that puts the launcher back exactly as you left it — same search, same filter, same scroll position. Before, closing a tool dropped you at the browser and finding the next one meant starting over.
- **Star the tools you use.** A star on every card, and a Favourites section at the top whenever you open the Toolbox.
- **A developer mode.** Turn it on from Ctrl+K and a dashboard appears — beside the Toolbox button and in the sidebar. It shows what Chromium is running, how many tabs and webviews are live, what is in storage and which values are largest, plus quick actions: reload the interface, open DevTools, copy diagnostics for a bug report, clear AI conversations, reset tool preferences, open five test tabs, replay the setup wizard, and reset Vex.
- It is a mode rather than a theme, so it works under every look. Reset Vex asks you to type the word first, and leaves anything that is not Vex's own data alone.

## v7.25.5 (2026-09-13) — Every tool on the workbench

_Released as v2.31.65._

### Notes
- **All 340 tools now open on the same workbench.** Settings column, live results as you type, remembered options, copy, swap, and the two sizes — compact, or full screen with a reference panel beside it. Previously eight tools had this and the other three hundred opened in a stack of labelled boxes.
- **The reference panel is built for every tool** from what it already knows: what it does, its family, its other names, and worked examples you can click to load.
- **The last seven hand-built tools are rebuilt.** Regex shows every match with its position and each capture group by name or number, and can replace or split. CSV parses properly — quoted commas, doubled quotes and newlines inside cells all survive — and converts to a table, JSON, Markdown or clean CSV. UUID does v4 and time-ordered v7, and reads one apart. Password reports real entropy and crack times. Colour does WCAG contrast with AA/AAA grades and a matching palette. Cron explains every field and lists the next real firing times. Markdown renders, strips to plain prose, or shows the heading outline.
- **22 new tools.** Punycode/IDN with a warning when a domain mixes scripts the way a lookalike does; a float inspector that shows why 0.1 + 0.2 is not 0.3; a subnet calculator; CRC-32; Shannon entropy; XOR and Vigenère; a User-Agent reader; px/rem/em conversion; a cubic-bezier evaluator; layered box-shadows; media query ranges; umask; .gitignore starters; Open Graph tags; JSON to YAML or TOML; HTTP status codes; line deduplication; slugs; placeholder text; a character inspector that names invisible characters; and a version-range explainer.
- Errors are shown rather than swallowed, and an empty input no longer greets you with the tool's own error message.

## v7.20.2 (2026-09-13) — Tools worth opening

_Released as v2.31.64._

### Notes
- **Tools now have two sizes.** The panel you get by default, and a full-screen mode that fills the window — and is not just bigger: a reference column appears alongside, explaining the formats, the rules, and worked examples you can click straight into the input. Each tool remembers which size you prefer.
- **A proper settings column, on every rebuilt tool.** Options, a Run button, live auto-update as you type, and Remember input — so a tool is something you configure, not one box and a guess.
- **Base64 does what Base64 actually needs to do.** It handled exactly one case before: standard, padded, UTF-8. It now decodes Base64URL (`-` and `_`), IMAP mailbox names, a custom alphabet you choose, and unpadded input — which is what a JWT gives you, and what used to come back as "Not valid Base64". It puts the missing padding back, copes with quotes and newlines from a paste, and reads or writes text, hex or raw bytes. When it cannot decode something it names the character that stopped it.
- **Seven more rebuilt the same way:** Hash (SHA-1 to SHA-512, HMAC, hex/Base64/Base64URL), URL encode (component or whole URI, form-style spaces, and breaking a URL into its parts), JSON (format, minify, sort keys, with the line and column of a syntax error), JWT (header, payload and real dates — and it says plainly that it does not verify the signature), Timestamp, Change case (13 forms at once) and Word count.
- Errors are shown, never swallowed: a tool that quietly produces nothing looks identical to a broken one.

## v7.16.4 (2026-09-13) — Vex AI writes as it thinks

_Released as v2.31.63._

### Notes
- **Answers appear as they are written.** A local model is slow, and Vex used to hold the whole reply back until it was finished — a long stare at a spinner. The text now arrives as it is generated, with the reasoning filling in first, so you can see it working instead of wondering whether it is stuck.
- **Anything the AI mentions, you can open.** When an answer names a Vex feature, a button to open it appears underneath. No hunting for the thing you were just told about.
- **Your chats no longer vanish with the tab.** Closing a tab used to delete its conversation — Recent chats would tell you your own chat could not be reopened. Chats are kept now and open in place, with a note saying which one you are looking at and a way back. Chats from private tabs are still never written to disk.
- **Filter the personas.** With 25 of them the list was a scroll; now it is a search.
- **Switching apps no longer closes the panel.** Clicking into a page still dismisses it, which is the point — but alt-tabbing away and back used to lose your place.
- **No emoji in replies.** Vex's interface is drawn icons throughout; a model does not know that and will open with a smiley. They are stripped from replies by default. It only strips — nothing is reworded, and copy still gives you exactly what the model said.

## v7.12.6 (2026-09-13) — Vex AI: thinking, and answers that know what Vex is

_Released as v2.31.62._

### Notes
- **See what the model was thinking.** Reasoning models (qwen3, deepseek-r1 and the like) work through a problem before answering. Vex was throwing that away — and worse, it was breaking the reply parser, which then had to scrape the answer back out of the raw text. The reasoning now appears as a "Thought for N words" dropdown above each answer, folded away until you want it, and it stays with the conversation.
- **The Thinking circle spins again.** It was frozen, not slow. Vex collapses animations when Windows is set to reduce motion — sensible for sliding and spinning, but it also froze the one thing whose whole job is to show that something is happening. The spinner now pulses instead of rotating: still obvious, still no motion.
- **Ask what Vex can do and get a real answer.** The AI only ever had the text off the page in front of it, so on a new tab it answered by reading the new tab and described the shortcut bar as though that were the browser. Questions about Vex now come with Vex's own list of its 137 features, and the model is told to say it is unsure rather than guess.

## v7.11.1 (2026-09-12) — Vex AI, rebuilt

_Released as v2.31.61._

### Notes
- **Two modes.** The panel you know on the right, and a new full-screen mode that takes the window and centres the conversation in a readable column. The button is in the panel header, or Ctrl+Shift+F, and Vex remembers which you prefer.
- **It closes when you click away.** Clicking elsewhere, pressing Escape, or clicking into the page now dismisses it. Before this it only closed from its own ✕, so it sat there until you went back and shut it.
- **The panel is mostly conversation now.** Six rows of controls used to sit between the header and the first message — persona, prompts, tabs, agent mode, quick actions — leaving the chat whatever height was left. They are one row in the composer, and the starters only appear on an empty chat.
- **It matches your theme.** Every colour comes from the same theme tokens as the rest of Vex, so it follows whichever look you are using instead of carrying its own.
- **25 personas, up from 5.** Summarizer, Devil's Advocate, Shopping, Security, Tutor, Translator, Data, Brainstorm, Reply, Fine Print, Debug, Query, Kitchen, Newsroom, Plain Language, Numbers, Travel, Paper, Product and Tab Wrangler — each written to change the answer, not just the label.
- **More to work with:** new chat, recent chats, export a conversation to a file, copy any message, retry an answer, and edit a question to ask it again.

## v7.7.4 (2026-09-12) — Your job's tools are back

_Released as v2.31.60._

### Notes
- **Every tool your job recommends is available again.** v2.31.58 shortened those lists to only the tools with a drawn icon, which cut some jobs down hard — Frontend Developer went from 11 tools to 1. That was the wrong fix for the wrong place: the tools that looked out of place were the loose buttons in the top bar, and those are gone as of the previous release. The lists are restored.
- **If you were on v2.31.58, your tools come back on their own.** Anything that version removed is put back the next time Vex starts, merged with whatever you have now, so a tool you added since is kept too.

## v7.7.3 (2026-09-12) — Everything in the Toolbox, and Vex AI beside it

_Released as v2.31.59._

### Notes
- **The loose tool buttons in the top bar are gone.** Setting a job put up to three individual tool buttons next to the Toolbox icon, and those rendered a typographic mark (".*", "{ }", "Aa") instead of a drawn icon — so they sat there looking nothing like the button beside them. Every tool now lives inside the Toolbox, which is one click away in the same place.
- **A Vex AI button, right next to the Toolbox button.** Opens the AI chat. If the panel ever cannot open it says so instead of doing nothing.

## v7.5.9 (2026-09-12) — Job tools: only the ones with real icons

_Released as v2.31.58._

### Notes
- **The tools without a proper icon are gone from your job.** 137 of the 318 tools are marked with a typographic sign (".*", "{ }", "Aa") rather than a drawn icon, and mixing the two kinds is what made the Work panel look inconsistent. A job now only recommends tools that draw a real icon, and a profile set up before this change has the others dropped from it once, automatically. Nothing is deleted — all 318 are still in the Toolbox, and a tool you add yourself from the picker's search stays put.
- Across the 420 job profiles this removes 28% of the recommended tool slots. No job is left with nothing, but 33 end up with only one or two — the technical jobs most of all, because dev tools are overwhelmingly the typographic-marked ones. Frontend Developer goes from 11 to 1.

## v7.5.8 (2026-09-12) — Work tools, and a leak that grew all day

_Released as v2.31.57._

### Notes
- **Your job's tools all look the same now.** 137 of the 318 tools are marked with a typographic sign (".*", "{ }", "Aa") rather than a drawn icon, and those were being dropped into the page as plain text — so in the Work panel they came out at a different size and alignment from the rest. Every tool icon now sits in the same box, whichever kind it is.
- **Ask Vex AI, from the Work panel.** A new button next to your tools opens the AI chat with your profession as context, so the first answer is about your work. It says where the AI will actually run — your local model by name when one is running, the cloud when it is not — and it says "checking" while it finds out rather than guessing.
- **Closing a tab now actually frees it.** Every tab left its page element and around 28 event listeners behind for as long as the window stayed open. Opening and closing 40 tabs left 38 of them still in memory; the browser got heavier all day and only a restart cleared it. Most of that is now released the moment a tab closes.

Some of the remaining growth is inside Electron's own webview implementation rather than Vex, so this reduces the problem substantially without ending it completely.

## v7.3.3 (2026-09-12) — Buttons that pretended to work

_Released as v2.31.56._

### Notes
Three things in the interface looked fine and did nothing at all when clicked. None of them reported an error, which is why they survived this long.

- **"All Sticky Notes" now opens.** The button meant to show every sticky note you have left on pages did nothing — not even the fallback list it was supposed to drop back to, because the code it called wrongly believed it had succeeded.
- **"Manage personas" now opens.** Same cause, same silence. If it ever cannot open, it now says so instead of looking like a dead button.
- **Discover can open Discord, Netflix and the authenticator.** All three are listed in Discover, but their Open button was missing because they are side panels rather than commands or settings.

A new test scans the whole interface for the mistake behind the first two — code reaching for a module through `window` when that module was never put there — so a button can no longer fail this way in silence.

## v7.2.3 (2026-09-12) — The parts that were never checked

_Released as v2.31.55._

### Notes
No change to how Vex behaves. This release closes the last gaps in the audit — the areas previously written off as needing a login, a backend, or a censored network.

- **The AI features were driven against a real backend.** A server speaking Ollama's protocol was stood up so chat, summarising, tab grouping, AI memory and Restyle all ran their genuine paths. They handle a well-behaved answer, an answer in the wrong format, a reply cut off half way, and a backend that returns an error — the last of which shows the problem and offers to retry, rather than an empty bubble.
- **The installed app was checked, not just the source.** The build users actually download was assembled and driven: every feature added this month is present in it, Discover lists all 137 features, all 318 tools load, protected video playback is ready, there is no emoji anywhere in it, and a hostile page title still cannot reach the interface.
- **The Roblox and Discord bypass now has tests**, including the case that broke it: Discord's auto-configure restarting the shared connection helper while Roblox was using it. Verified live as well — it starts, connects, and switches off cleanly.
- **Keeping one Vencord build** — the rule behind "installing my build does nothing", where a disabled folder with a newer date beat the working one — is now covered too.

## v7.1.4 (2026-09-12) — Nothing left unaudited

_Released as v2.31.54._

### Notes
No user-visible change in this one: it is the last of the auditing, and everything it checked turned out to be sound.

- **Your data really does come back.** Ten kinds of saved thing — bookmarks, read-later, notes, skills, your own tools, automations, AI memory, start-page shortcuts, history and watched pages — were written in a running browser, the browser was killed outright, and every one of them was still there on restart. Unit tests stand in for the storage layer, so only a real restart proves this; it is the check that caught history being erased a few releases ago.
- **The two remaining parts of the engine room now have tests.** The piece that decides which window owns which page — the gate every internal request is checked against — and the one that talks to the updater. Between them they pin that a page cannot be given more privileges than it should have, that one window cannot act on another's tabs, that only Vex's own interface counts as the interface, and that update progress is reported honestly.

## v7.1.3 (2026-09-12) — Deleting one thing no longer deletes two

_Released as v2.31.53._

### Fixed
- **Deleting a bookmark could delete a second one with it.** Every saved list — bookmarks, read-later, sessions, workspaces, automations, command chains, your own tools, AI memory, watched pages, skills, MCP servers, pinned sites — gave each entry an identity built from the clock alone. Two things saved in the same millisecond ended up sharing one, and since deleting works by matching that identity, removing either removed both. Nothing warned you; the second item simply stopped existing. All thirteen now get an identity that cannot collide, and a test refuses to let a new list do it the old way.

### Notes
- Six panels that had never been driven — bookmarks, library, feeds, highlights, authenticator and the queue — were exercised with real data in a running browser: all render, all survive being closed and reopened, and none of them turn a hostile title into markup. The feed reader was checked with a deliberately malicious RSS item title and showed it as plain text.

## v6.96.3 (2026-09-12) — A website's name can't reach into Vex

_Released as v2.31.52._

### Fixed
- **A website could put its own markup inside Vex's window, just by choosing its title.** Press <kbd>Ctrl</kbd>+<kbd>K</kbd> and look at your history — or search your open tabs — and each page's title was placed into Vex's own interface as markup rather than as text. A site titled `<img src=x onerror=…>` got that element created inside the browser's own window, which is the part that can reach your tabs, your settings and your saved passwords. Vex's content-security rules stopped the script itself from running, so this was one layer short of the worst case, but the injection was real: a crafted title could still make the browser fetch from the site's server the moment you opened your history. Titles are now placed as text, in one place, so no future result can reintroduce it.
- **Sixteen emoji were still hiding in the source** — the whole right-click menu, and the GitHub panel — written as escape codes rather than as characters, which is why the earlier sweep walked past them. The check that guards against this now decodes them too. The GitHub panel's stars and forks kept their meaning as drawn icons rather than losing it.
- **The AI was still being asked to invent an emoji for every tab group**, months after the groups stopped showing one. It was generated, paid for in tokens, and thrown away.

### Notes
- The password vault now has tests of its own — it had none, and it is the most sensitive thing Vex stores. They pin the parts that matter: passwords never travel on the channels meant for metadata, a vault that cannot be encrypted refuses to save rather than falling back to plaintext, a corrupt vault says so instead of looking empty, and a look-alike hostname gets nothing.
- Also checked and found sound: the permission gate on every internal channel (an unknown one is refused outright), and Recall's search snippets, which escape page text correctly.

## v6.88.8 (2026-09-12) — Websites can no longer read your clipboard

_Released as v2.31.51._

### Fixed
- **Any website could read whatever you last copied — silently.** Vex granted the clipboard-read permission automatically, so a page could call `navigator.clipboard.readText()` with no prompt, no button press, and no sign anything had happened. Proved against a real page in a running browser: it read the clipboard back word for word. This matters more in Vex than in most browsers, because Vex has a password vault with a Copy button and an authenticator that copies one-time codes — so "whatever you last copied" is regularly a password or a login code. A page now has to ask, exactly as it does in Chrome, and the request says in plain words what it wants: *"wants to read what you last copied"*. Writing to the clipboard is unchanged — that is an ordinary copy button and gives nothing away.

### Notes
Three sweeps behind this release. Two of them found nothing, which is worth saying out loud:

- **All 318 Toolbox tools** were opened in a running browser. Every one rendered a working screen — no crashes, no "NaN" or "undefined" in the output, nothing overflowing its box.
- **All 35 Settings categories**: every chip leads somewhere real, every section belongs to a category, and all 34 switches and dropdowns were toggled through every value without a single error.
- **The main process** was the one that turned something up. `permissions.js`, `session-security.js`, `updates.js` and `vault.js` had never had tests of their own; the permission policy now has one, pinning what Vex hands over without asking.

## v6.81.3 (2026-09-12) — Float the video, not the website

_Released as v2.31.50._

### Added
- **Picture-in-Picture floats the video itself.** When a site refuses native PiP, Vex used to reload the *entire site* in the little window — a second copy of the page, its own player, its own ads, while the tab carried on playing behind it. It now opens a bare player holding just the video, at the moment you were up to. Sites that stream in pieces (YouTube, Netflix) still can't be floated that way — their video only exists inside their own page — so those keep the whole-page fallback and Vex now tells you that is what happened, instead of leaving you to wonder.
- **Close the floating player and the tab picks up where the player got to.** Watch five minutes in the little window and the tab no longer sits where you left it.
- **"New to you" in Discover.** The first thing Discover now shows is everything you have no record of ever using, counted, with "Show me these" to walk through them. Vex remembers your last 60 commands, so it says that plainly rather than claiming you have never touched something.
- **The interface speaks Turkish, not just the setup wizard.** Choosing Turkish used to translate the wizard and the start page and leave every other label in English. The toolbar, the sidebar panels, the common buttons and the main Settings headings now follow — about 90 labels in a normal window. Tooltips keep their shortcut (*Geri (Alt+Left)*). It is not the whole interface yet, and anything without a translation stays in English rather than being guessed at.

### Notes
- Translation matches the English text rather than requiring every element to be tagged, which is the only way to cover UI built across dozens of files. It is therefore confined to the parts of the window Vex draws itself — never page content, never a tab title, never anything you typed.
- Two hunts came back empty this release, which is worth recording: **every one of the ~190 command-bar entries** was invoked in a running browser and none failed, and a scan for the "declared twice, dies silently" bug that had killed the GitHub activity widget found no other instance.

## v6.76.3 (2026-09-12) — The start page, audited

_Released as v2.31.49._

### Fixed
- **A shortcut could run code on your start page.** Shortcut names went into the page as markup rather than as text, so a shortcut called `<img src=x onerror=…>` executed its script. That matters because shortcut names are not only your own typing: they travel in the **shared setup codes** Vex invites you to send to other people, and in **Vex Sync** between your devices. Your own "My Tools" entries had the same hole, and so did **GitHub commit messages** — those come straight off the API, and anyone who lands a commit in a repo you push to can write one. All of them are escaped now, and a test fails the build if a new one appears.
- **"Recent GitHub Activity" had never worked, on any version.** A variable was declared twice, so the code threw before it ever reached GitHub — into a `catch` that had been written to say nothing at all. The panel just stayed empty for everyone who set a username. It works now, and it says so when it cannot load instead of sitting there silent.
- **The "Change location" button on the weather card had exactly the same fault as the setup wizard** — five matches, always in Turkish. Manchester and Springfield have about a hundred matches each, so the one you wanted usually was not among them. It now has the same country → city/district/postcode picker, showing each place in full (*Manchester · England · United Kingdom*), and a real message when a place exists but not in the country you chose.

### Notes
- The two location pickers were separate copies of the same code carrying the same bugs. They are one module now, so they cannot drift apart again.
- Every one of Vex's command-bar entries — about 190 of them, the way into nearly every feature — was invoked in a running browser as part of this sweep. None of them failed.
- 35 new tests, 2,764 in total.

## v6.71.3 (2026-09-12) — Picture-in-Picture, audited

_Released as v2.31.48._

### Fixed
- **You heard the video twice.** When a page refuses native Picture-in-Picture, Vex falls back to a pop-out window — which loads the same page again, so there were two players running side by side, drifting out of sync. The tab the video came from is now muted **and paused** while the pop-out is up, and given its sound back when the pop-out closes. A tab you had already muted yourself stays muted.
- **“Back to tab” did not go back to the tab.** It only brought the Vex window forward, leaving you on whatever tab you had wandered to since. It now switches to the tab the video came from, and says so if you have closed that tab in the meantime.
- **The PiP button on the video itself did nothing on pages that block Picture-in-Picture.** It logged to the console and gave up, while the toolbar button and `Ctrl+Shift+P` opened the pop-out. Same feature, two entry points, one of them silently dead — it now falls back the same way.
- **That button never appeared at all on some pages.** If the video had no element to anchor to, the button was built and then dropped on the floor. It is also no longer possible to stack duplicate hover handlers on a container holding several videos.
- **“Back to tab” on a sleeping or discarded tab** had nothing to return to, because the tab was only remembered when its page was live.

### Notes
- Picture-in-Picture moved out of `app.js` into its own module so it can be tested: the pop-out’s control bar lives in a closed shadow root, so nothing outside that window can click it, and the only way to check what its buttons do is to exercise the code directly. 13 new tests.
- The audit also confirmed what already worked: video detection and the toolbar button, the pop-out’s control bar surviving a page that rewrites the DOM, Escape and Ctrl+W closing it, the crash and unresponsive guards, remembered size and position, the pin toggle, refusal of `file:`/`javascript:` URLs, and the window never being left behind when Vex closes.

## v6.68.8 (2026-09-12) — Discover: every feature, introduced

_Released as v2.31.47._

### Added
- **Discover — everything Vex can do** (`Ctrl+K` → “Discover”). Until now the only complete list of what this browser does lived in the README on GitHub, which is no use to anyone actually using it. Discover is that list, in the app: **137 features in 12 categories**, searchable. Each one says in a sentence what it is *for*, and has two buttons — **Show me**, which spotlights the real control on your screen, and **Open**, which just runs it. Pick a category and “Tour this category” walks its features in turn.
- **A feature you switched off is still listed**, marked off, with **Turn on & show me** — a feature you cannot see is one you cannot discover, which was the whole problem.
- **The setup wizard offers every look**, not just Glass and Classic: Chrome, Chrome dark, Firefox, Firefox dark, Safari, Internet Explorer on XP and Netscape on 98, each applied instantly so the window behind the wizard is the preview. Choosing Classic also asks where you want your tabs.
- **A “Speed, memory & privacy” step** in the wizard. These settings decide how the browser actually behaves — whether tabs sleep is the difference between 800 MB and 4 GB — and every one of them used to be a silent default. Pick **Balanced**, **Save memory**, **Maximum privacy** or **Leave it all off**, each stating plainly what it does, or open the list and set all seven yourself. Everything is written through the same controls Settings uses, so the two can never disagree.

### Fixed
- **The weather step could not find your city.** It asked for the **five** best matches **in Turkish**, whatever language you had chosen. Manchester has about a hundred matches and Springfield the same, so the right one usually wasn’t among the five — and searching an English name against Turkish results often matched nothing at all. Now you choose your **country** first, then search a **city, district or postcode**, and pick the exact place from a list that shows its full hierarchy (*Ataşehir · Istanbul · Türkiye*), with postcodes where the place has them.
- **The weather step used to guess.** If you typed something and never picked a match, it quietly saved whichever place the geocoder ranked first — which is how you end up with the forecast for a town you have never been to. It no longer guesses.
- **The setup wizard accepted empty and invalid answers in silence.** Your name, GitHub username, AI worker URL, sync worker URL and weather all took a blank — or nonsense — and moved on as if you had set them, so people finished setup believing they had configured things they hadn’t. Every field is now checked: it tells you what is wrong (*“this is empty”*, *“that is not a GitHub username”*, *“use https://”*) and you either fix it or press **Skip** deliberately. Skip is always there and always works.
- **Discover’s catalogue cannot drift.** Where a feature already has a Ctrl+K command, the catalogue names the command instead of copying its label, and the tests fail if it stops existing — along with any entry pointing at a button, panel or setting that isn’t in the app.

### Notes
- The guide button now opens Discover; the original linear walkthrough is still there as “Guide / Tour”, and spotlighting one button from Discover no longer marks the whole tour as seen.
- 55 new tests (2,716 total).

## v6.65.8 (2026-09-12) — Real icons, and a very long bug hunt

_Released as v2.31.46._

### Changed
- **No more emoji anywhere in Vex.** Every emoji in the interface is now a drawn icon that takes its colour from the theme you are using, so icons finally match the browser looks instead of ignoring them. That covers Ctrl+K, Settings, the sidebar, tab badges, notes, history, sync, personas, skills, the toolbox, toasts and the first-run screen. The only emoji left are the ones you asked to keep: the party popper on the update card, and whatever you type on your own toolbar buttons. A check now runs with the tests, so they cannot creep back.
- **AI Skills pick a real icon.** The emoji box in the skill editor is now a small icon picker. Skills you already saved keep working — their emoji is swapped for the matching icon.
- **A persona chosen for one tab stays in that tab.** It used to also become the default for every tab that had not chosen one. "Use" in Settings still sets the default.

### Added
- **Extensions worth installing, inside the extensions manager.** Five suggestions, each with what it does, what actually happens under Vex, and a link to the publisher's own download page. The two Vex can only partly run are marked. The "what Vex can't do" list is generated from the same place, so it cannot drift out of date.
- **Sticky notes live in the Notes panel now.** A "Page notes" section lists every page you have left a note on: open the page, edit the note in place, show the card again, or turn a sticky into a real note that keeps a link back to where it came from. New buttons in the panel header make a sticky, clip the page, or start a note without hunting through menus.
- **Notes got a proper editor.** A formatting toolbar (bold, italic, heading, list, checklist, code, link, with Ctrl+B/I/E), a live preview whose checkboxes you can actually tick, tags with a filter, pinning, sorting, search across title, body, tags and source, a word and reading-time count, copy as Markdown, export, and duplicate.
- **Recall searches properly.** Whole words with stemming, so "throttled" finds "throttling"; phrases in quotes; "-word" to exclude; and `site:`, `after:` and `before:` filters. Results are ranked by relevance and recency with the matching words highlighted, and you can copy a result, forget one page, or never index a site again. A stat line says how many pages are indexed and how much space they take. Searching 3,000 pages takes about two milliseconds.
- **Scheduled tasks can do seven things, not one.** Run an AI task, open a set of pages, reload tabs matching an address, sleep background tabs, save a session snapshot, clear browsing data, or just remind you. Schedules can be every N minutes or hours, daily, on chosen weekdays, monthly (including the last day), once at a date and time, or a full cron expression — with a live preview of the next three runs, plain-English descriptions ("Every weekday at 08:30 — next: Mon at 08:30"), per-task run history with durations, run now, pause, duplicate, and a choice of catching up or skipping a run that was missed while Vex was closed.
- **Downloads can be paused, resumed, cancelled and retried,** from the panel while they run.
- **Your AI conversations are kept per tab** and survive a restart. They used to live only in memory.

### Fixed

#### Notes
- **Notes you were typing could be lost.** Unsaved text was thrown away when you switched notes, closed the panel or quit — there was a one-second delay and nothing that flushed it.
- **Typing in a note's title wiped your search.** The list reset to everything while the search box still showed what you had typed.
- **Clipping a page while a note was open sent your typing into a note that no longer existed.**
- A note missing a title or body left the list blank. Preview and Edit could swap places. Deleting had no confirmation. Dates could read "Invalid Date". Exporting a note could cancel its own download.
- **The notes list was unusable in the docked sidebar** — a fixed-width list left about 180px for the editor.
- **Sticky notes: reopening a card threw away what you had typed,** and "Open" went to an address that did not exist for anything but a plain website.

#### Recall
- **Short pages were never remembered.** Anything under 200 characters of body text was skipped, so `example.com` could not be found at all.
- **Almost two thirds of every page was thrown away** — the page was read to 16,000 characters and then stored at 6,000.
- **Searching matched inside words:** "cat" found "Concatenation" and "Deep packet inspection". It also could not find "throttling" when you searched "throttled", ranked long pages above relevant ones, ignored how recent a page was, and showed snippets that did not contain what you searched for.
- **Every page you visited rewrote the whole index to disk,** twice, growing with the index.

#### Scheduled tasks
- **Every run leaked a background tab,** and the leaked tabs came back on restart, so the leak compounded.
- **Tasks due in the same minute were dropped.** Three daily tasks at the same time meant one ran.
- **A one-off task for a time that had already passed saved happily and never ran** — there was no date field at all.
- **Monthly tasks on the 31st fell a month behind** every February. A brand-new daily task fired immediately.
- **Cron never really worked:** no ranges, no names, and a yearly expression returned nothing.

#### Tabs, workspaces and split screen
- **"Pin Tab" in the right-click menu did nothing you could see.**
- **Switching workspaces lost every stack,** left the previous workspace's pinned tabs on screen as dead buttons, and rendered restored groups empty.
- **With split screen on, switching workspaces gave you a completely blank window,** and clicking a tab changed nothing.
- **Closing a tab that was in a split pane left a dead half-screen** nothing could repair.
- **One bad favicon silently stopped Vex saving your tabs at all** — visiting an unreachable site was enough.
- **The speaker and sleep badges never updated** in the vertical sidebar until something else forced a redraw. A page that failed to load stayed titled "Loading…" forever. A tab preview could stick on screen permanently. A Peek that failed showed a blank white frame.

#### AI
- **Asking "how do I find the average of a list in python?" ran a history search** and sent up to 200 of your history entries to the AI. Any message containing "find", "remember" or "recall" did this.
- **Choosing Local AI without Ollama running produced "Cannot read properties of null".**
- **AI Restyle never worked at all** — it read a field the AI never returns.
- **Rewrite/Fix/Shorten pasted raw JSON into your page** on the local backend.
- **The agent could still act after you pressed Stop,** and "Show full plan, then execute" never showed a plan and approved everything.
- **Remembered facts quietly stopped being applied** once a conversation got long, and an on-device answer that failed was silently re-sent to the cloud.
- Conversations are now kept per tab across restarts.

#### Settings, downloads and privacy
- **A finished download could say "0 B".** Any server that does not announce a file size left the panel copying that zero over the bytes it actually received.
- **Downloads had no pause, resume or cancel** while a transfer was running, and a paused transfer still claimed to be downloading. A failed or cancelled download can now be retried.
- **Open and Show in folder appeared on downloads that had no file,** and did nothing when clicked.
- **A full download list evicted transfers that were still running.**
- **Choosing a vertical tab layout under Glass or a browser look put the top tab strip and the vertical rail on screen at once** — those layouts arrange the window themselves, and now say so instead of fighting your choice.
- **"Personalization" had no chip in the Settings navigation** — searching for it landed you in Personas, because its name contains that word.
- **The privacy dashboard claimed blocking was on even when it was not,** and kept polling for the rest of the session after you closed it.

#### Elsewhere
- **Reading mode ran a page's own `<title>` as markup.** A page titled with a `<script>` tag put a live tag into the reading view. Exiting reading mode from a background tab threw away the page you were actually looking at.
- **Turning a Boost off never removed it** from pages that were already open, and "reset this site" resurrected the boost you had just deleted the next time you edited one.
- **Turning off cookie-banner blocking undid itself** — clearing its rules woke its own watcher, which painted them straight back.
- **Emptying the focus blocklist turned blocking off for good,** while focus mode still promised to block. There is now a Restore defaults button and a line that says plainly when the list is empty.
- **The password leak warning stopped at the first address it had already warned about,** hiding every other leak on the page, and warned on *every* site if a saved login had no address.
- **Per-site dark mode never synced** — it was still listed under a setting name retired long ago.
- **What's New and the screen picker leaked a keyboard listener every time they opened.** So did the reading ruler.
- **A failed update download left the bar stuck at 0%** with nothing said; a release with no file opened an empty tab behind a "downloading" message.
- **Recording a keyboard shortcut kept listening after you closed the panel** — the next shortcut you pressed was swallowed and quietly reassigned.
- **Sync said "no devices" when it could not reach the server,** which looked identical to having none. Wiping sync data left the local copy in a state that failed every later sync and quietly signed you out.
- **Location set to "manual" with no coordinates silently fell back to asking a third-party service for your location by IP** — under a mode whose own description says nothing leaves your device. It now refuses the request and says why.
- **Reordering the sidebar left the Settings list showing the old order.**
- **The Roblox and Discord bypasses share one connection helper.** Running Discord's auto-configure while the Roblox bypass was on left Roblox pointing at a helper that no longer existed, so Roblox stopped connecting with nothing said. Roblox now follows the shared helper, and says so if it stops.

### Notes
- This release is the result of seven parallel audits of the whole browser — settings, extensions, notes, recall, scheduled tasks, tabs and workspaces, the AI features, downloads, privacy, sync and the odds and ends. Every bug listed was reproduced in the running app before it was fixed.
- The test suite went from 2,489 to 2,661 tests.
- One thing found and deliberately left alone: after a hard crash (not a normal quit), the tab list and the workspace list can disagree about which workspace is active, because they are saved in two different places. Fixing it properly means unifying the two, which is a bigger change than this release should carry.

## v6.58.3 (2026-09-12) — History that keeps your history

_Released as v2.31.45._

### Fixed
- **Your browsing history was being erased.** The History panel only loaded your saved history when you first opened the panel, so the first page you visited in a session overwrote everything before it. I proved it: three saved entries, one page visited, one entry left. Your history now survives, and so do the history suggestions in the address bar, which read the same list.
- **History entries said "Loading..." instead of the page's name.** A visit is recorded the moment a page starts loading, and the title was never corrected once the page said what it was.
- **Going back to a page no longer adds another identical row.** It moves that page to the top with a fresh time, the way Chrome does.
- **The History panel updates while it is open** and when you reopen it. It used to draw itself once and never look again, so anything visited meanwhile stayed invisible until a restart.
- **One history, not two.** The Ctrl+K quick view read a separate, smaller copy that could disagree with the panel.
- **The whole address bar is clickable.** The text field was 13–15px tall inside a 32px bar, so clicking above or below the text did nothing.
- **Icons that could not be seen.** The "+" on the shortcuts bar was near-white on white in the browser looks; shortcut letter chips put white letters on a colour that could be as weak as 2.8:1; the chosen sidebar icon vanished on light accents in Glass and the rail looks; and Glass's "Vex" wordmark and workspace button sat at 1.5:1 on the Oxford theme.
- **Chrome extensions: eleven faults.** Extensions loaded into only 3 of 11 sessions, so sidebar panels and container tabs had none at all. A failed install left a folder that retried on every start and could not be removed. Re-installing stacked duplicate copies. Localised extensions listed as `__MSG_extName__`. Errors said "check the console" instead of the reason. There was no way to disable an extension, and no way to open an extension's popup.

### Added
- **Every Toolbox tool in Ctrl+K.** Type "bmi", "subnet" or "loan" and open the tool itself.
- **Delete history by site or by day.** Right-click a row for "Delete every visit to …", or use "Clear day" on a date heading. Clearing everything used to be the only option.
- **Glass gets the docked sidebar too**, beside the page rather than covering it, keeping its rail.
- **The New Tab page wears the browser look**, not just its colours: Chrome's search pill and tiles, Firefox's cards, Safari's soft grid, XP's Tahoma and square edges, 98's raised bevels.
- **Enable or disable an extension**, and open its popup from the toolbar or the manager. The manager now shows icons and whether each extension actually loaded.
- **`npm run check:ui`** — a self-check that drives the real app and measures every GUI style and theme for overlapping controls, badges covering icons, targets too small to hit, unnamed icon buttons, clipping and contrast.
- **A sleeping tab keeps its "was 219 MB" figure across restarts.**

### Notes
- The UI self-check went from 156 findings to 48. All seven browser looks are now clean in their own colours. Of what remains, 32 are on the Solarized theme, whose palette is deliberately low-contrast — Classic shows the same on it.
- What extensions can and cannot do here, measured rather than assumed: Electron gives Vex no request blocking, so uBlock Origin loads and runs but **cannot block ads** (Vex's built-in blocker still does). Context menus, keyboard shortcuts, badges, `storage.sync` and `tabs.create` are missing, and extensions can never load in Private or Tor tabs — the manager now says so instead of leaving you guessing.

## v6.47.0 (2026-09-12) — 318 tools, 420 jobs

_Released as v2.31.44._

### Added
- **The Toolbox has 318 tools, up from 15.** The new ones are 79 unit converters, maths and science tools, 68 text, writing and generator tools, 86 money, business, date and health tools, and 70 developer, data, web, security and design tools. They all work inside Vex, with nothing sent anywhere. Each has worked examples that are checked automatically, so a wrong formula fails the build.
- **Search and categories in the Toolbox.** Type "loan", "bmi" or "json" to find a tool, or filter by category. Your job's tools come first.
- **420 jobs, up from 65,** across 24 categories. These include trades, hospitality, transport, retail, real estate, public service, agriculture, sports and personal ones like parent or retiree. Each job comes with the tools it really uses. Existing jobs keep their names and themes, but ten of them are now listed under the new categories, so Mechanical Engineer is under Engineering and Accountant is under Finance.

### Changed
- **Your own tools now live in the Toolbox.** The links you added used to sit on the sidebar as a separate row of icons. They now appear in the Toolbox under "Your links", and the sidebar keeps one Toolbox button. To put them back on the sidebar, tick "Show my links on the sidebar instead of here" in the Toolbox.
- **Choosing tools for a job works with hundreds of tools.** The job setup shows the tools you have switched on, with a search box to add more, instead of one long list of every tool.

### Fixed
- **Sleep in the Memory panel works.** The row redrew before the tab had actually gone to sleep, so it looked like nothing happened, and a tab set to stay awake ignored the button. Sleep now always works when you click it, and the row updates once the tab is asleep. "Sleep inactive tabs" likewise waits before updating.
- **The sleep moon is visible on every theme.** It was a thin outline drawn at about 44% strength, and disappeared on most themes. It is now a solid moon in the theme's main text colour at full strength; only the tab's title and icon fade. Every GUI style, colour mode and theme was checked, 560 combinations, and each is at least 3:1 contrast. The vertical tab list now shows the moon too.
- **Address-bar suggestions line up with the address bar.** In the browser looks the address bar runs the full width, but the suggestions were still centred in a 600px box, off to one side of what you were typing. They now match the bar edge to edge.

## v6.42.0 (2026-09-11) — Maximize sidebar apps, real memory numbers

_Released as v2.31.43._

### Added
- **Maximize a sidebar app.** In the browser looks, the sidebar now has a maximize button next to close. Discord, Roblox, Claude, Prime Video and every other panel can fill the whole page area, and the same button puts them back in the sidebar.
- **Get a look's original colours back from the theme picker.** Under a browser look, the first card in the theme picker is now "<look> — original colours", shown in that look's own palette. Picking a theme switches the look to that theme's colours, and this card switches it back.

### Fixed
- **Back, forward and reload no longer cover a site's own buttons.** On web panels these three buttons floated over the page's top-left corner, where sites keep their own controls. They sat on top of Claude's sidebar toggle, and covered Roblox's menu. In the browser looks they now sit in the sidebar's header; in Classic they get a strip of their own above the page.
- **The Memory panel shows real numbers only.** When it couldn't read a tab's memory, it showed a made-up 80 or 150 MB, sometimes without marking it as a guess. Every figure is now a real measurement, or the row says the tab is still starting.
- **Sleeping tabs show numbers too.** A sleeping tab now reads "0 MB · asleep (was 219 MB)": a sleeping tab really uses nothing, and Vex notes what it used just before it slept. Tabs restored but never opened read "0 MB · not loaded yet".
- **Tab Health's total no longer counts memory twice.** It added up each tab separately, so a process shared by several tabs of the same site was counted once per tab. It now shows Vex's true total, the same figure as the Memory panel.
- **Unread badges no longer hide their icon.** In the Firefox, Netscape and Glass sidebars a "99+" badge covered most of the icon. It now sits on the button's corner.
- **Opening the Privacy panel no longer squeezes the toolbar** in the browser looks, where its buttons overlapped the bookmarks bar.
- **Web panels in the browser looks no longer come out blank.** A web panel's page could end up zero pixels tall once its buttons moved into the header.
- **Netscape's small sidebar close and maximize boxes are easier to hit.**

### Notes
- Every button in all nine GUI styles was checked automatically for overlaps, badges covering icons, tiny targets, unnamed icons and clipping, including inside every panel in six of the looks. Nothing was left after these fixes.
- The "was" figure is not kept after a restart. A tab that slept before this update, or before the last restart, shows "0 MB · asleep" without it.

## v6.40.5 (2026-09-11) — Each browser look gets its own sidebar

_Released as v2.31.42._

### Added
- **The sidebar is back in the browser looks, shaped like that browser's own.** Your panels (Discord, Spotify, WhatsApp, Notes and the rest) now open beside the page instead of covering it, the way a real browser's sidebar does:
  - **Chrome:** a side-panel button on the toolbar opens the panel on the right, with a dropdown at the top to switch panels.
  - **Firefox:** the slim icon strip stays down the left, with the panel opening beside it.
  - **Safari:** a sidebar button at the far left of the toolbar opens it on the left.
  - **Internet Explorer on XP:** the Explorer bar on the left, opened from the toolbar.
  - **Netscape on 98:** a strip of grey buttons that press in when chosen, and a sidebar with its own small title bar and close box.
- **Drag the sidebar's inner edge to make it wider or narrower.** Vex remembers the width. Settings still opens over the whole page, because it doesn't fit in a sidebar.

### Fixed
- **Panels no longer pick up the wrong colours in XP and 98.** Parts of a panel, like the Notes list, took the blue of the XP or 98 title bar, and a few surfaces still took your colour theme's colours. They now match the look.
- **A new tab no longer flashes your colour theme first.** The New Tab page now applies the look's colours before it draws anything.

## v6.36.7 (2026-09-11) — The New Tab page matches the browser look

_Released as v2.31.41._

### Fixed
- **The New Tab page now matches the browser look.** With a look in its own colours, the New Tab page kept your colour theme, so Chrome's light frame sat on top of a dark green Matrix page. The page is a separate document and was never told about the look. It now takes the look's colours: white under Chrome, dark grey under Chrome dark, and so on for all seven. With "Match my colour theme" it follows the theme as before.
- **The looks keep their own fonts.** Colour themes force their font onto every button and field, which put Oxford's serif in XP's address bar instead of Tahoma. Each look now uses its own font whatever the theme.

### Notes
- With a look in its own colours, the Custom Image theme's photo is left off the New Tab page, because the look's dark text would sit on the darkened photo. It comes back with "Match my colour theme".

## v6.35.2 (2026-09-11) — Seven browser looks, in any colour theme

_Released as v2.31.40._

### Added
- **Seven new looks in Settings › GUI Style.** Vex can now look like another browser entirely: Chrome, Chrome dark, Firefox, Firefox dark, Safari, Internet Explorer on Windows XP, and Netscape on Windows 98. Each one moves the tabs, address bar and buttons to where that browser has them, and uses its shapes and fonts, down to XP's blue caption buttons and 98's raised grey edges. Your tabs, bookmarks and everything else stay as they are.
- **Every colour theme works with every look.** A look can keep its own colours or take them from your colour theme, so all 35 themes recolour all seven looks. Picking a theme while a look is on switches it to match, and a new "Browser look colours" setting under GUI Style switches it back. On XP and 98 the title bar takes your theme's accent colour, kept dark enough for its white writing to read.

### Notes
- To keep them looking like the real browsers, the looks hide Vex's side rail and a few toolbar buttons (workspaces, AI, notes, split view, Tor). All of them are still in the menu button at the right of the toolbar, or Ctrl+K. "Switch Workspace" there opens the workspace list under the toolbar.
- Every look was checked against every theme (245 pairs) for text, icon and address-bar contrast in the running app, and screenshotted under six very different themes. The one soft spot is Windows 98 on Solarized, which is low-contrast by design and is just as soft in Vex's normal look.

## v6.27.7 (2026-09-11) — F12 opens DevTools you can see, and Sheets links are copied

_Released as v2.31.39._

### Fixed
- **F12 and Ctrl+Shift+I open DevTools again.** They were opening it, just invisibly. They asked for DevTools docked to the bottom of the page, and a page inside Vex has no window of its own to dock into, so DevTools opened with nowhere to appear. Pressing the key again then closed that invisible copy, so the key seemed to do nothing at all. DevTools now opens in its own window, the way right-click Open DevTools already did.
- **Copying text from a Google Sheet keeps the links.** A cell that links somewhere is now copied as "text (link)". Before, only the words were kept, so a list of links to other sheets came out as titles you could no longer open. Google's tracking redirect is removed so you get the real address, and a link to another tab in the same file becomes one you can open on its own.
- **Workspace colours no longer fight your theme.** A workspace used to repaint every accent in Vex in its own colour — buttons, progress bars, and the outline round the address bar — so a red workspace on a green theme drew a red box inside a green address bar. Your theme now owns the colours everywhere, and the workspace colour marks the workspace switcher instead, so you can still tell at a glance which workspace you are in.
- **The Restart button has its own icon.** It was a circular arrow, easy to mistake for Reload a few buttons away. It is now a power symbol.

### Notes
- The DevTools fault was confirmed by listing the real windows on screen: before, pressing F12 left only the Vex window; now a DevTools window appears, and pressing it again closes it.

## v6.26.7 (2026-09-11) — Google Sheets: copy text and Ctrl+F

_Released as v2.31.38._

### Fixed
- **Copying text from a Google Sheet gets the actual cells.** It used to return the sheet's title, its tab name and the two scroll arrows, and nothing else, because the page it read is only a frame and the grid is fetched separately. It now reads every sheet in the file, one row per line with the cells separated by tabs, so it pastes cleanly into another spreadsheet. The text of linked cells is included.
- **Ctrl+F on a Google Sheet or Doc opens Google's own search.** Pressing it right after switching tabs opened the Vex find bar instead, and that bar can never find anything in Sheets or Docs because they draw their text as a picture rather than as text on the page, so a name in plain view on row 15 came back as 0 of 0. The key now always goes to the document.

### Notes
- Both were confirmed in the running app on a real Google Sheet: the copy returned all 31 rows, and Ctrl+F opened the sheet's own find box.

## v6.25.7 (2026-09-10) — Share Your Screen from a pop-out call

_Released as v2.31.37._

### Fixed
- **"Share Your Screen" works in a popped-out Discord call.** Every other button in the pop-out worked, but this one appeared to do nothing. It was doing something: the picker for choosing a screen or window opens in the main Vex window, and a pop-out call floats above everything by default, so the picker opened behind it where you could never see it. The picker now comes to the front, and the pop-out stops floating for as long as you are choosing.

### Notes
- Reproduced in the running app: the picker did open, listed every screen and window, and the window holding it stayed behind the call.

## v6.24.7 (2026-09-09) — F12 follows the panel you are looking at

_Released as v2.31.36._

### Fixed
- **F12 and Ctrl+Shift+I now open DevTools for an open sidebar panel.** A panel covers the content area, so it is what you are looking at - but the shortcut only ever looked for the active tab, and a panel is not a tab. Over Discord, Spotify or WhatsApp it opened DevTools for whichever hidden tab happened to be active, or found nothing at all and stayed silent. It now inspects the panel when one is open and falls back to the tab otherwise.

### Notes
- The panel-before-tab choice is covered by tests. The key itself could not be exercised automatically - neither injected keys nor synthetic OS keys reach the shortcut handler - so if F12 still does nothing, the key is not reaching Vex at all and the cause is elsewhere.

## v6.24.2 (2026-09-09) — Right-click menus that stay put

_Released as v2.31.35._

### Fixed
- **Right-click menu items work again over Discord, Netflix and the other panels.** Opening a panel means the page inside it takes keyboard focus back whenever it feels like it, and Vex read that as you leaving for another app, so it quietly closed the menu you were still reading. The click then landed on empty space and nothing happened at all. This is what was behind Refresh, "Switch to ..." and "Install my Vencord build" appearing to do nothing. The menu now stays until you pick something, click away, or press Escape; leaving for a genuinely different app still closes it.

- **A Restart button sits next to the setup wizard.** Restarting used to mean closing and reopening Vex by hand, which several fixes ask you to do. It asks first, since a restart closes every tab.

### Notes
- The menu fault was reproduced in the running app and then confirmed end to end: with the panel page holding focus, picking "Install my Vencord build" from the menu now actually installs, which it did not before.

## v6.23.2 (2026-09-08) — Sidebar panel service switching

_Released as v2.31.34._

### Fixed
- **"Switch to Netflix / Prime Video / Disney+ / Roku" works again in the sidebar panel.** The switch, "Change link" and "Reset to default" all drove a remembered reference to the panel's page, and that reference goes out of date whenever the panel is rebuilt - after which they quietly did nothing at all. The panel said "Updated" and stayed exactly where it was. They now always drive the panel that is actually on screen, and a navigation that fails is written to the log instead of being discarded.

### Notes
- Confirmed against the running app: with the remembered reference deliberately made stale, "Switch to Netflix" left the panel sitting on Prime Video before the fix and moves it to Netflix after it.

## v6.22.2 (2026-09-07) — Find in page

_Released as v2.31.33._

### Fixed
- **The find bar is readable again.** It was drawn as frosted glass, but a frosted panel has nothing to frost when it floats over a web page, so it came out see-through — and over a white page, such as a document, the box and the text you typed were almost invisible. It is now solid, in every theme.
- **Ctrl+F works in Google Docs, Sheets and Slides.** Those apps draw their text in a way the browser cannot search, so the find bar could never match anything in them, and Vex was taking the key before the app could use its own search. Ctrl+F now goes straight to the document, where it works. Everywhere else the Vex find bar opens exactly as before.

## v6.20.7 (2026-09-07) — Emailed sign-in codes, end to end

_Released as v2.31.32._

### Fixed
- **Emailed sign-in codes now fill on Spotify and other sites.** Two remaining faults are gone. Waiting for a code was limited to one page at a time across the whole browser, so a sign-in page left open elsewhere could silently block the page you were actually using. And the wait was abandoned outright if the page had not quite finished attaching at the moment it began — which is exactly when it begins — leaving no trace of the attempt at all. An attempt that is turned away is now recorded instead of vanishing.

### Notes
- Verified by driving the whole flow inside Vex against the real Spotify code screen, with the mailbox tab asleep in the background: both the case where the code is already waiting and the case where it arrives while you wait.

## v6.18.7 (2026-09-07) — Reading the code from a background mailbox

_Released as v2.31.31._

### Fixed
- **Emailed sign-in codes are read from your mailbox even when it is in the background.** Two things stopped this. A mail tab that had gone to sleep was never woken, so Vex reported that no mailbox was open even though it was. And a mail tab that was awake but sitting behind the sign-in page was frozen by the browser, so it never received the new mail: Vex kept re-reading the same older messages and never saw the code arrive. Your mailbox is now kept awake and running while Vex waits for a code, then put back exactly as it was.

## v6.17.7 (2026-09-07) — Emailed sign-in codes on Spotify

_Released as v2.31.30._

### Fixed
- **Emailed sign-in codes now fill on Spotify.** The previous release fixed two reasons this failed but not the one that mattered here: Vex began watching while the page still asked only for your email address, decided within about fifteen seconds that it was not a code page, and stopped — before the code box existed. Spotify then swaps in the code step without loading a new page, so nothing looked again. Vex now keeps watching for as long as the page still looks like a sign-in, and for long enough that the email has time to arrive. Ordinary pages are still dropped just as quickly as before.

## v6.16.7 (2026-09-07) — Autofill and sign-in prompt fixes

_Released as v2.31.29._

### Fixed
- **Authenticator codes now fill on Roblox and other sites.** A two-factor screen appears after the password step, and Roblox shows it without loading a new page, so Vex had already looked once, found no code box, and given up. It now waits for the box to appear for as long as you stay on the site. Sites whose name matches your authenticator entry ask once, showing you the site, then remember your answer.
- **Emailed sign-in codes now fill again.** Looking for your open mailbox could hit a tab that was still loading, which threw an error that silently abandoned the search — so with several tabs open the code was never fetched. Opening your mailbox itself also used to start a search that could never succeed and blocked the real one.
- **The Windows passkey and security-key dialog no longer interrupts password sign-ins.** Suppressing it had become opt-in per site with an empty default, so it returned everywhere. It is suppressed on all sites again, and Settings can still narrow or disable that.

## v6.13.7 (2026-09-07) — 2FA and email-code autofill

_Released as v2.31.28._

### Fixed
- **Authenticator codes now fill on Roblox.** Roblox labels its box simply "Enter 6-digit Code", which Vex did not recognise as a two-factor field, so nothing happened at all on the 2-Step Verification screen. A plain "code" box is now recognised when the page around it is clearly a two-factor screen, so promo and coupon boxes are still left alone.
- **Authenticator entries added by typing a secret now work.** Codes added by hand carry no service name, and services whose name has a suffix (for example "Roblox Corporation") were not recognised either. Vex now matches on the entry name, its label, or both.
- **Emailed sign-in codes now fill on Spotify.** Asking a site to email you a code moves the page to its code step, and Vex treated that as leaving the page and gave up — right at the moment the code box appeared. It now keeps watching for as long as you stay on the same site.

## v6.11.2 (2026-09-07) — Sign-in and autofill fixes

_Released as v2.31.27._

### Fixed
- **Signing in with Google could crash Vex.** Opening a Google sign-in popup showed a "A JavaScript error occurred in the main process" dialog instead of filling your saved login. Popup autofill was calling into code that had moved to another module without being wired up, and the failure escaped as an uncaught error instead of being handled.
- **Saved passwords stopped filling on Spotify.** Logins that rewrite the page address between the email and password steps — Spotify does this — stopped autofilling after the first step. Emailed sign-in codes were affected the same way.
- **Authenticator codes stopped filling on most sites.** Two-factor autofill recognised only eight services, so Roblox, Spotify, Steam and everything else never filled. Vex now also recognises a site whose name matches your authenticator entry: it asks once, showing you the site, then remembers your answer. It only asks when a two-factor field is actually on screen.

## v5.88.7 (2026-09-07) — Roblox panel back button

_Released as v2.31.26._

### Fixed
- **The Roblox panel looked like it had no back button.** Sidebar web panels have carried their own back/forward/reload bar since v2.31.17, but on Roblox you could not see it: the bar sits faintly in the panel's top-left corner, which is exactly where Roblox draws its own logo and header, so it blended into the page. It is now solid and always visible on the Roblox panel — the other panels keep the subtle look they already had.

### Changed
- **Vex now runs on a much newer browser engine** — Electron 42 / Chromium 148, up from Chromium 124. Pages that had started to complain about an outdated browser, or that relied on newer web features, should behave properly again. Widevine playback (Spotify, Netflix) is unaffected and still signed.

### Internal
- Removed `roblox-panel.js`, an unused "Roblox Hub" panel that nothing ever loaded.
- Build toolchain upgraded alongside Electron: electron-builder 26, refreshed dependencies, and a new icon-generation script.

## v5.88.2 (2026-09-05) — Picture-in-Picture fixes

_Released as v2.31.25._

### Fixed
- **The Picture-in-Picture pop-out could not be closed.** It had no title bar, no taskbar button, no keyboard shortcut and no buttons of its own, so once it appeared the only way to get rid of it was Task Manager. It now carries its own control bar — back to tab, keep-on-top and close — and Esc or Ctrl+W closes it.
- **Picture-in-Picture opened the pop-out even when it had worked normally.** Vex checked whether the video had gone into PiP by looking at the wrong page, which could never say yes, so every press also spawned the pop-out on top of the working PiP. That is why the un-closable window kept turning up.
- **The PiP button and Ctrl+Shift+P are now a real toggle** — pressing again leaves Picture-in-Picture instead of trying to start it a second time.
- **The pop-out no longer floats above fullscreen apps** or traps Alt+Tab behind it, and Ctrl+Shift+P inside it toggles keep-on-top.
- **The pop-out remembers its size, position and keep-on-top setting**, and refuses to reopen off-screen if you unplug the monitor it was on.
- **The pop-out can no longer be left behind.** It closes with Vex instead of lingering as a floating window with nothing left to close it from, it is torn down if its page crashes or hangs, and a page can no longer refuse to let it close.
- **Picture-in-Picture now tells you when it cannot run** on the current page, instead of silently doing nothing.

## v5.85.7 (2026-09-04) — Fix clicks silently doing nothing

_Released as v2.31.24._

### Fixed
- **Buttons and menu items could stop responding entirely** (refresh on a sidebar panel, “Install my Vencord build”, and others) with no error message. A right-click menu leaves an invisible full-window layer behind to catch your next click; if that menu vanished without cleaning up, the layer stayed and swallowed every click in the app. Vex now clears a stray layer as soon as you move the mouse — before your next click.

## v5.81.9 (2026-09-04) — Discord voice reconnect fix

_Released as v2.31.23._

### Fixed
- **Discord voice kept reconnecting every few seconds** while the DPI bypass was on. The bypass was also being applied to Discord’s voice connection, and its anti-blocking trickery breaks that kind of long-lived connection. Voice now connects directly while chat and login stay on the bypass.

## v5.79.4 (2026-09-04) — Fix Vencord vanishing + DRM volume note

_Released as v2.31.22._

### Fixed
- **Vencord and its plugins could disappear after an update.** The routine that keeps a single Vencord build could keep a stale/disabled copy and delete the working one. It now ignores un-loadable copies and always keeps the real, newest build.

### Added
- **Master Volume** now explains itself on Netflix/Disney+/Prime and other DRM video: pushing past 100% there shows a note that the audio is DRM-protected (so it can’t be boosted in the browser) and suggests a Windows booster like Equalizer APO — instead of a slider that seems to do nothing.

## v5.78.1 (2026-09-03) — Master Volume boosts more sites

_Released as v2.31.21._

### Fixed
- **Master Volume boost above 100% now works on far more sites.** Boosting louder than the source needs Web Audio, which stays silent on cross-origin video/audio unless the media allows it — so those sites were stuck at 100%. Vex now makes media cross-origin-friendly and re-routes it so the boost applies, keeping playback going. (DRM video like Netflix/Disney+ still can’t be boosted past 100% — its audio is protected.)

## v5.76.6 (2026-09-03) — Vencord build self-heal + install log

_Released as v2.31.20._

### Fixed
- **“Install my Vencord build” could keep loading an OLD build** when a previous build’s files were still in use (e.g. the Discord panel was open), so two builds loaded at once and the older one won. Vex now keeps only the newest build — at startup (before the files are locked) and right after installing — so a fresh build actually takes over. A restart clears any stuck old build for good.

### Changed
- Installing a local Vencord build now writes a small log to `vencord-install.log` (in the app data folder) recording each step, to make any install problem diagnosable.

## v5.76.1 (2026-09-03) — Local Vencord install loads the latest build

_Released as v2.31.19._

### Fixed
- **“Install my Vencord build” could keep running your OLD build** (e.g. it still showed only the old plugin features after you rebuilt). Vex now always installs the most recently built `extension-chrome.zip`, and fully recreates the Discord panel afterward so the freshly-installed plugins actually load instead of a reload keeping the previous version.

## v5.75.6 (2026-09-03) — Clearer Vencord build install

_Released as v2.31.18._

### Fixed
- **“Install my Vencord build (custom plugins)” felt like it did nothing.** It was actually installing (and Vencord was loading into the Discord panel), but the only sign was a brief toast and a background reload. It now switches to the Discord panel and reloads it so you see the change, with a clear message — and if the build can’t be found it explains how to produce it (`pnpm buildWeb`).

## v5.75.3 (2026-09-02) — Panel nav, auto-refresh codes & Tor fix

_Released as v2.31.17._

### Added
- **Back / Forward / Reload on every sidebar app panel** (Spotify, Claude, pinned sites, …), not just Discord. Panels aren’t tabs, so the main toolbar couldn’t drive them — now each has its own slim bar, and the buttons always act on the panel’s current page.

### Fixed
- **Email-code autofill now refreshes your inbox for you.** It used to read whatever Gmail already had on screen, so a code often only appeared after you refreshed Gmail yourself. It now keeps prodding the inbox to fetch new mail (clicking Gmail’s own Refresh, harmlessly) for ~90s until the code arrives, then fills it.
- **Tor wouldn’t start — “tar module missing”** after the download hit 100%. The component that unpacks Tor wasn’t bundled into the app. It’s included now, so Tor extracts and launches. (If Tor Browser or the tor service is already running on your machine, Vex still uses that instead.)

## v5.69.8 (2026-09-02) — Sidebar Refresh fix

_Released as v2.31.16._

### Fixed
- **Right-click → Refresh on a sidebar app/site button** could silently do nothing. It reloaded a stored reference to the panel’s page that could go stale after switching the panel’s service, re-mounting, or hiding and re-showing it — reloading a detached page is a no-op. Refresh now finds the panel’s live page and reloads it, and if that fails it re-opens the panel’s URL, so it always does something.

## v5.68.8 (2026-09-01) — Site-compat tooling & per-site never-sleep

_Released as v2.31.15._

### Added
- **“Show This Site’s Browser Identity”** (Ctrl+K 🕵️) — shows what the current page sees about the browser (user-agent, Chrome brand, `window.chrome`, `navigator.webdriver`, WebGL) with a plain PASS/FAIL verdict on whether a site would flag Vex as “unsupported.” A Copy button exports the report.
- **“Never let this site sleep”** toggle in Site Settings (🌐) — keeps a chosen site loaded in the background across restarts, skipping Memory Saver, auto-sleep, and idle discard.

### Fixed
- **Strict-CSP sites** (Adobe and similar) also apply Vex’s geolocation and anti-fingerprinting patches now — they previously used an injection method those sites’ Content-Security-Policy blocked, so location and fingerprint protection silently didn’t run there. Both now use the same CSP-proof path as the v2.31.14 browser-identity fix.

## v5.64.8 (2026-09-01) — Adobe & strict-CSP sites

_Released as v2.31.14._

### Fixed
- **Adobe “unsupported browser” (Tarayıcı desteklenmiyor)** is fixed. Adobe’s sign-in and web-app pages send a strict Content-Security-Policy that blocked the way Vex injected its “real Chrome” identity, so on those pages `navigator.userAgentData` reported only “Chromium” and Adobe rejected the browser. Vex now applies those patches in a CSP-proof way, so the Chrome brand and `window.chrome` are present everywhere — not just on lax-CSP pages. This also hardens other strict-CSP sites against the same class of “unsupported browser” / verification failures.

## v5.63.8 (2026-09-01) — More tools & jobs

_Released as v2.31.13._

### Added
- **5 new Toolbox tools** (now 15): JWT Decoder, URL Encode/Decode, Case Convert (UPPER/lower/Title/camelCase/snake_case/kebab/CONSTANT), Password Generator, and live Markdown Preview.
- **22 more professions** in Job Setup (now 65) — SRE, ML/Cloud/Blockchain/API/IT/SysAdmin, Motion & 3D, Technical Writer, Blogger, Social Media, Consultant, HR, Recruiter, Operations, Statistician, Civil Engineer, Dentist, Vet, Podcaster, Streamer — each mapped to the tools they use.

### Changed
- **Work panel** polish — hover effects on tool cards and a category chip on the job header.
- **Clear This Site’s Data & Reload** command (`Ctrl+K`) — wipes a site’s cookies, storage, and cached responses and hard-reloads, fixing stale “unsupported browser” redirects, login glitches, and paywalls.

## v5.59.8 (2026-09-01) — PiP return, Work panel & site-compat

_Released as v2.31.12._

### Added
- **Work sidebar panel** — a briefcase icon opens a panel for your profession (from Job Setup): your enabled tools one click away, the current job + theme, quick actions, and a link to change job or manage tools.

### Fixed
- **Picture-in-Picture "Back to tab"** now actually returns you to the tab — it switches Vex to the video’s tab, brings the window forward, and scrolls the video back into view (before, it just closed the mini window).
- **"Unsupported browser" pages (e.g. Adobe)** — some sites checked `window.chrome` (which Electron leaves empty) to decide Vex wasn’t a real browser. Vex now presents the real-Chrome `window.chrome` fields, so these load normally.

## v5.55.8 (2026-09-01) — More reliable code autofill

_Released as v2.31.11._

### Fixed
- **Email-code autofill missing a code that was already in your inbox** (e.g. Spotify with Gmail open). It required the email to still show as unread *and* match verification wording — too strict when Gmail marks it read or the sender phrases it differently. It now recognizes more code phrasings and, as a last resort, fills a clear verification code that stays newest with nothing newer arriving, even if the unread flag is unreliable — while still preferring a genuinely newer code.

## v5.54.8 (2026-08-31) — Block the rest of the game ads

_Released as v2.31.10._

### Fixed
- **The remaining side-rail ad** on browser games (makeitmeme.com) is now blocked too. It was served by Fuse (`fuseplatform.net`) with creatives from RTB House (`creativecdn.com`); added both to the always-on block list so they're stopped even before the filter engine finishes loading at startup.

## v5.53.3 (2026-08-31) — Block game-site ads

_Released as v2.31.9._

### Fixed
- **Ads on browser games** (makeitmeme.com and similar) now blocked. Their display ads are served through `html-load.com` — a Playwire ad network that rotates subdomains to slip past EasyList. Added it and the rest of that ad stack to Vex's block list.

## v5.51.8 (2026-08-31) — Cloudflare Turnstile fix

_Released as v2.31.8._

### Fixed
- **Cloudflare Turnstile "Verification failed"** on sites like gartic.io. Vex presents itself as Google Chrome in its User‑Agent and request headers, but the browser's JavaScript client‑hints (`navigator.userAgentData`) still said "Chromium" — that mismatch tripped bot detection. Vex now reports "Google Chrome" consistently across all three, so challenges verify normally.

## v5.48.0 (2026-08-31) — A Vex built for your work

_Released as v2.31.7._

### Added
- **Job Profiles** — pick your profession (43 across Tech, Design, Writing, Business, Science, Health, Education, Legal, Creative) in the setup wizard or `Ctrl+K` → **Personalize for Your Job**. Vex applies a fitting theme, enables the built-in tools that job uses daily, and adds quick tool buttons next to the Tor button. You choose exactly which tools you want.
- **🧰 Toolbox** — 10 built‑in tools, all local (no external sites): Regex tester, JSON formatter, CSV viewer, Base64, Hash (SHA‑1/256/512), Unix timestamp, Cron explainer, UUID, Word count, and Color & contrast. Open from the Toolbox button or `Ctrl+K` → **Toolbox**.

## v5.38.0 (2026-08-31) — Everyday tools

_Released as v2.31.6._

### Added
- **Switch to an open tab from the command bar** — press `Ctrl+K`, type a tab's title or URL, and matching open tabs appear as "↪ Switch to tab".
- **📱 Send to Phone** — show a QR code of the current page (or a right-clicked link) to open it on your phone. Generated locally — nothing leaves your machine.
- **Paste & Go** — open the URL or search that's on your clipboard in one step.
- **Duplicate Tab** and **Copy All Tab URLs** — from the command bar (Duplicate is also on the right-click menu).
- **⟳ Auto-refresh** — reload a tab on an interval (30s / 1m / 5m / 15m) from the page right-click menu — for dashboards, live scores, and build logs.

## v5.33.0 (2026-08-31) — One-click restart

_Released as v2.31.5._

### Added
- **"⟳ Restart Vex to apply" button** — settings that only take effect at launch (like Memory Saver) now offer a one-click restart instead of just asking you to do it. The button appears under the setting when a restart is pending and relaunches Vex on click; your tabs come back.

## v5.31.5 (2026-08-31) — Pick-your-pane split, login tools & Memory Saver

_Released as v2.31.4._

### Changed
- **Split screen now lets you pick each pane.** Pressing split (or 3/4-pane) shows your open tabs to choose from — pane 2, then 3, then 4 — instead of grabbing whatever tab was next. Cancel keeps the panes you've chosen.

### Added
- **Email codes from more providers** — autofill now reads verification codes from Outlook, Proton, Yahoo and iCloud mail, in addition to Gmail.
- **Test autofill** — a self-check in Logins & Codes that reports whether it can reach and read your email (found a source? inbox readable? code visible?).
- **Auto-submit after filling a code** (opt-in) — presses the form's verify/submit button for you.
- **Password Health** (`Ctrl+K` → Password Health, or the hub) — finds reused, weak, or 2FA-less saved passwords. The analysis runs locally in the app; your passwords never leave your machine.
- **🧠 Memory Saver** (Settings → Performance) — one switch to lower RAM: sleeps tabs sooner (10 min), discards background tabs when Vex is minimized, caps renderer processes, and disables in-RAM page caching. Restart to fully apply.

### Performance
- **Email-code autofill no longer needs never-sleep on Gmail.** It wakes a sleeping Gmail only to read the code, then puts it straight back to sleep — so Gmail costs ~0 MB between codes instead of a permanent ~300–500 MB.
- **The hidden background Gmail reader frees itself** after a few minutes idle (it used to stay resident forever), and Chromium's always-warm **spare renderer** is disabled — both lower resting memory.

## v5.17.9 (2026-08-31) — Reliable code autofill & Custom Image

_Released as v2.31.3._

### Fixed
- **Email-code autofill now fills a code that was already in your inbox.** It snapshotted the newest code as a baseline and only filled a *different* one — so if the verification email was already there when the login page opened (Gmail woke a beat late, or the email landed as the page loaded), the code was skipped forever. It now fills an unread verification code that nothing newer supersedes, while still never filling an old, already-consumed code.
- **Custom Image theme wallpaper is reliable.** The image is now stored by the app itself (not only pushed into whatever Gmail-style start pages happened to be open), so it shows on the new-tab page whether or not one was open when you picked it, and survives restarts. Cancelling the picker no longer wipes your existing image.

### Added
- **Read email codes from a hidden Gmail** (Settings → Privacy → Autofill, or `Ctrl+K`) — fills verification codes with no Gmail tab open or awake, using your signed-in session.
- **"Fill code from email"** on demand — a `Ctrl+K` command and a right-click item on any input field.
- **Email-body fallback** — reads the code from the message body when it isn't in the inbox snippet.
- Autofill misses now say **why** (no Gmail open / still loading / no code arrived) — as a toast in the moment and in the Logins & Codes hub.

### Changed
- **"What's New" typography** — the release notes now use Vex's own fonts (Space Grotesk headings, Outfit body, JetBrains Mono for code).

## v5.11.8 (2026-08-31) — Browse every release

_Released as v2.31.2._

### Added
- **What's New version picker** — the release-notes modal now has a dropdown listing every version (newest-first, back to v1.0.0). Pick any release to read its notes; the "View on GitHub" link repoints to that tag. Read from the bundled changelog, so it works offline.

## v5.10.8 (2026-08-31) — Reopen "What's New"

_Released as v2.31.1._

### Added
- **"What's New" command** (`Ctrl+K → What's New`) — reopen this version's release notes any time. The update log used to appear only automatically after an update, with no way back to it.

## v5.9.8 (2026-08-31) — Eleven new tools

_Released as v2.31.0._

### Added
- **Ten features invented for Vex** (none exist in other browsers), each `Ctrl+K`: **🔥 Burner Identity** (throwaway OTR container + disposable email, optionally over Tor), **🕵️ Leak Canary** (warns when a saved email of yours is pre‑filled on the wrong site), **🧾 Tracker Receipts** (weekly narrative privacy report + trend), **⚙️ Automations** (if‑this‑then‑that: on a URL / at a time → open/panel/command), **🎯 Focus Flows** (composable work modes — tabs + persona + dim + block), **🎧 Read‑Later as Podcast** (auto‑advancing TTS of your saved articles), **🎨 AI Restyle** (AI writes CSS to restyle a site to a look you describe, saved as a Boost), **🧾 Universal Form Fill** (one profile fills signup/checkout forms), **📝 Sticky Notes per page**, and **🔗 Linked split‑scroll**.
- **Shortcuts & Gestures cheat‑sheet** (`Ctrl+K → Shortcuts & Gestures`) — a searchable reference of *every* keyboard shortcut (including the hidden ones — jump‑to‑tab `Ctrl+1‑9`, the `Ctrl+Alt+H` boss key, command‑chain slots, zoom/nav), all mouse gestures, and every right‑click action. Makes the hidden features findable.
- **More mouse gestures** — on top of back/forward/top/reload/close/reopen: **↑→ new tab**, **↑← duplicate tab**, **→↓ next tab**, **←↓ previous tab**.
- **Per‑tab AI persona switcher** (`Ctrl+K → Switch AI Persona (this tab)`) — Vex could already run a different persona per tab and switch with `@name`, but there was no quick picker; now there is one, showing which persona the tab uses.
- **Richer right‑click menu** — **🔊 Read aloud** a selection, **📚 Read Later** a link, and **🎯 Zap element** (hide anything on the site) now live on the page menu, alongside the existing Explain/Summarize/Translate/Highlight and Google Lens image search.
- **Screen‑share quality settings.** When a site asks to share your screen (Discord "Go Live", Meet, etc.), the source picker now also lets you set **resolution** (Source / 720p / 1080p / 1440p), **FPS** (15 / 30 / 60), **share system audio** on/off, and **show cursor** on/off — the choices Discord normally gates behind Nitro. Applied to the actual capture via a page‑world `getDisplayMedia` shim, and remembered for next time.
- **Tab Health dashboard** (`Ctrl+K → Tab Health`) — every tab grouped by its real state (active · kept-awake · awake · hibernated · sleeping · not-loaded) with live memory and one-click keep-awake / sleep / wake. Makes the sleep system visible instead of magic.
- **Logins & Codes hub** (`Ctrl+K → Logins & Codes`) — the three autofill systems (saved passwords, authenticator 2FA, and email-code) in one place, each with a per-kind success rate from a new local **autofill log**, plus a live "Gmail ready for codes?" status.
- **Site Settings** (`Ctrl+K → Site Settings`) — everything Vex remembers per website (zoom, forced dark mode, custom CSS/JS boosts) for the site you're on, plus a list of every site you've customized, with per-site reset.
- **Sidebar panel badges** — the unread count each app panel puts in its title (Discord, WhatsApp…) now shows as a badge on its sidebar icon, so the sidebar is a real dashboard.
- **Setup Gallery** (`Ctrl+K → Setup Gallery`) — save, name, share, and switch between whole Vex setups (panels, shortcuts, theme) as portable codes; keep a personal library.
- **Layout presets** — the layout editor gets one-click **Default / Essentials / Minimal** presets alongside the drag-to-rearrange controls.
- **Ask Vex to do something…** (`Ctrl+K`) — a plain-English command bar that understands common tab/window actions **locally, offline** ("close all youtube tabs", "sleep the others", "group my github tabs", "split screen", "keep this awake"), asking first before anything closes, and handing anything it can't parse to the AI tab manager.
- **Route through Tor / Proxy** (`Ctrl+K`) — send a whole container (or this session) through Tor or a custom SOCKS/HTTP proxy, persistently, or spin up a fresh Tor-routed container in one click.
- **Email codes without a Gmail tab** — opt-in: read verification codes from a hidden background Gmail using your already-signed-in session (no IMAP, no OAuth, no new credentials). Toggle it in the Logins & Codes hub.
- **Smoother local AI** — when Ollama isn't installed, on-device features (like history indexing) now skip quietly instead of failing on every page; verbose AI-routing logs are gated behind a debug flag. Much quieter console.

### Fixed
- **"Never sleep" tabs now really stay ready.** A tab you kept awake still came back from a restart as an unloaded stub — clicking it reloaded the page from scratch instead of showing it instantly, and background readers (like the email-code autofill) found nothing live to read. Now every kept-awake tab is brought fully back to life on launch, is materialized the moment you turn keep-awake on (even if it had never been opened), and opts out of background throttling so its page keeps running while it's not in front — so a kept-awake Gmail keeps receiving mail in the background and the code autofill reads a current inbox. This is a big part of why the autofill was hit-or-miss.
- **Ad blocker threw on early page loads.** The cosmetic (element-hiding) filter handlers were registered only after the filter engine finished loading in the background, so any page that loaded during that window threw "No handler registered" and got no element hiding. The handlers are now registered up front and simply wait for the engine — no error, and cosmetic filtering applies from the first page.
- **Discord stream pop-out trapped your screen.** Popping out a stream opened a near-fullscreen window pinned always-on-top, so it covered everything — Alt+Tab switched apps but you still couldn't see or reach them without minimizing the pop-out first. The always-on-top float now only applies while the pop-out is a small (picture-in-picture-sized) window: open or resize it large and it behaves like a normal window you can Alt+Tab freely; shrink it back down and it floats on top again.

## v4.90.8 (2026-08-29) — Fixes

_Released as v2.30.1._

### Fixed
- **Email-code autofill could fill a *stale* code from a previous attempt.** If a code had been emailed moments earlier (e.g. a retry), the autofill filled that older code right before the new one landed — so the login failed with "invalid code." It now snapshots whatever code is already in your inbox the moment the code screen opens, and only fills a code that's *different* — the one your current attempt actually triggers. (The previous timestamp check was too coarse: Gmail's row timestamps are minute-granular, so a retry within the same minute slipped through. Comparing the code value instead is exact.)

## v4.88.3 (2026-08-29) — A browser built for you: rearrange the UI

_Released as v2.30.0._

### Added
- **Edit Layout — rearrange your browser's own UI in place.** Vex's tagline is "a browser built for you," so now you can actually move it around. Open it from `Ctrl+K → "Edit Layout"` or **Settings → Appearance → Layout**, and the whole chrome becomes editable where it lives: **drag to reorder, ✕ to hide.** It covers *everything*, not just plain buttons — the Vex logo, the workspace switcher, the sync indicator, the address bar and its Copy-URL / Summarize buttons, Back/Forward/Reload, every top-bar button (Tor, Notes, Extensions, AI, Split, Command), every **sidebar icon**, and every **Glass shortcut chip** (Google, YouTube, Discord…). You can also drag a top-bar button **into a different cluster** — Tor over to the left, Back to the right, or a button dropped right into the address bar. And you can move **whole sections**: grab a section's grip handle to drag the entire left cluster, address bar, or right cluster into a new order (e.g. put the address bar on the far left). A bar at the bottom holds a **Hidden → click to restore** tray, plus **Reset toolbar** and **Done**. Your arrangement is saved and survives restarts. (Sidebar changes stay in sync with Settings → Sidebar; a shortcut's ✕ removes it — re-add with the + chip.)

## v4.81.3 (2026-08-29) — Auto-fill 2FA codes

_Released as v2.29.10._

### Fixed
- **Split screen broke after opening a sidebar panel.** Opening a panel (Discord, etc.) while split-screen was on left the content area stuck in a half-width grid when you came back — the split layout's forced grid was overriding the panel's hide. Opening a panel now cleanly exits split first.
- **Split screen showed a blank right pane.** Split-screen paired the active tab with the "next" tab — but almost every other tab is asleep with no live webview, so the right side came up empty. It now wakes/materializes both tabs before splitting, so both panes actually show their pages.

### Added
- **Auto-fill email verification codes from your Gmail.** When a site asks for a code it emailed you, and you have Gmail (web) open in a Vex tab, Vex reads the code from your inbox and fills it into the code field — no switching tabs, opening the email, and copying. Your Gmail tab doesn't even have to be in front: if it's in the background or asleep, Vex reads it in place without bringing it forward. Crucially, it fills only a code that *just arrived* (matched by the email's timestamp), so an older code still sitting in your inbox from a previous login is never used by mistake. It reads *only* a Gmail tab you already have open (no stored credentials, no email backend), fills only a real one-time-code field, and retries for a bit since the email usually lands a few seconds after you ask for it. Verified end-to-end on a real passwordless Spotify login. *(App-based 2FA still uses the Authenticator.)*
- **Split screen now does 3 and 4 panes.** Beyond the classic side-by-side, split into **3 equal columns** or a **2×2 quad** — open the command palette (Ctrl+K) and pick "Split into 3 panes" / "Split into 4 panes." The 2-pane split keeps its draggable divider.
- **Cloud AI setup now has a proper walkthrough in the setup wizard** — matching the Vex Sync step: what it is (Claude, on your own Cloudflare Worker + OpenRouter key) and 3 clear steps, instead of a bare "paste a URL" box.
- **Vex auto-fills your 2FA codes.** On a site's authenticator-app (TOTP) 2FA screen, Vex now fills the 6-digit code straight from its built-in Authenticator — no opening the panel, reading, and typing. It only fills a genuine one-time-code field (never a search or promo-code box), and — importantly — a code is only ever entered on the site it belongs to: the match is by the account's issuer against the site's real domain, so a look-alike/phishing host (e.g. `github.com.evil.com`) gets nothing. Add your accounts to the Authenticator (scan the QR or paste the key) and 2FA becomes one less thing to type. *(Note: this is for authenticator-app codes — it can't automate phone-approval prompts like GitHub Mobile, which require your phone by design.)*

## v4.64.3 (2026-08-29) — Tor with one click, no Tor Browser needed

_Released as v2.29.9._

### Added
- **The Tor button now launches Tor for you.** Before, you had to already have Tor Browser (or a tor service) running — otherwise the onion button just told you to go start one. Now Vex runs Tor itself: on first use it downloads the official Tor Expert Bundle (~15 MB, one time), starts `tor` in the background, and shows **live progress bars** — a download bar, then a "connecting to the Tor network" bar with each bootstrap stage — and opens your Tor tab automatically the moment it's fully connected (verified through check.torproject.org). If you *do* already have Tor Browser/service running, it uses that instead (instant). Tor shuts down when Vex closes.

## v4.44.3 (2026-08-29) — Privacy & sign-in polish: stronger ad blocker, smart autofill, no passkey nag

_Released as v2.29.8._

### Added
- **Privacy Dashboard** — a new 🛡️ sidebar panel showing, live, how much Vex is blocking for you: a running "requests blocked this session" total, the cross-site trackers that follow you across multiple sites, and a ranked top-offenders list. Read-only view over the blocking Vex already does — nothing new is sent anywhere.
- **HTTPS-Only mode** (Settings → Privacy, off by default). Always tries the encrypted https version of a site first. If a site genuinely has no https, Vex falls back to http for just that site (with a warning) so nothing breaks — and a site you asked for over https is never silently downgraded.
- **A stronger ad blocker.** Two upgrades: the built-in blocker now uses the *full* filter-list set (EasyList + EasyPrivacy plus Peter Lowe's, the uBlock Origin filters, badware/privacy/unbreak/quick-fixes, and annoyances) instead of just ads+tracking — so more ad and tracker requests are blocked at the network level. And Vex now does **cosmetic filtering** in-process: it hides the ad *slots and leftover placeholders* that network blocking alone leaves on the page (and first-party ad boxes it can't stop), on every site, following the ad-blocker on/off toggle.
- **Authenticator: add accounts by QR screenshot.** In the Add form, click/drag/paste a screenshot of a 2FA QR code and Vex reads it for you (decoded locally, no network) — no more hunting for the "enter a code manually" option. Manual entry is still there.
- **Notes button in the top toolbar** (beside the 🧅 Tor button), so it's one click away without opening the sidebar. The sidebar Notes button stays too (hide it in Settings → Sidebar if you want just the toolbar one).
- **Authenticator: click anywhere on a code to copy it.** No more hunting for the little copy button — click (or press Enter on) the whole row and the 2FA code is on your clipboard, with a quick flash to confirm.
- **Private tabs are now marked at a glance.** Tor and off-the-record tabs show a 🧅/🔒 badge and a subtle violet edge in both the tab sidebar and the horizontal/Glass strip, so you always know which tabs aren't being saved.
- **Autofill now works in sign-in popups.** "Sign in with Google/Discord/…" opens a small separate window; your saved login now fills there too (same phishing-safe, real-login-field-only logic as the main autofill).
- **Login-email pre-fill for passwordless sites.** Sites like Spotify log you in with an emailed code (no password to save), so full autofill never applied. Vex now remembers, per site, the email you type on a login page and pre-fills it next time — so you only enter the code. Email only, never a password, and only into a real login field (never a search box).
- **Claude sidebar auto-logs-in with Google.** When the Claude panel shows its logged-out screen, Vex auto-clicks "Continue with Google" for you (with a proper user-gesture, so the Google sign-in actually opens). Scoped to the Claude panel and throttled so a cancelled login can't loop.
- **No more "Windows Security" passkey prompt during sign-in.** That native "Sign in with a passkey / Insert your security key into the USB port" dialog pops up whenever a site (Google, etc.) asks for a passkey — a hassle if you don't use a security key. Vex now declines passkey requests so sign-in falls back to password/other methods and the dialog never appears. (Password autofill is unaffected. If you *do* want passkeys back, this can be turned off.)

### Changed
- **Removed the dead "Appearance" settings section.** The accent-color swatches fought the color themes (and did nothing useful once themes existed), and the "Show tabs sidebar" toggle duplicated the sidebar's own collapse button. The Appearance chip now jumps straight to the real look controls (GUI Style / Tab Layout).
- **The Tor tab now opens a search page you can use right away.** Clicking the onion used to land you on the Tor "check" page, which felt like a dead end. It now opens DuckDuckGo (which works cleanly over Tor — unlike Google, which drowns you in CAPTCHAs), so you can just start searching. The background check still confirms you're on Tor.

### Fixed
- **Tor tabs leaked into your saved session.** A tab opened over Tor was being persisted and, on the next launch, reopened as a *normal* tab — reloading a page you'd browsed privately over your real connection, and recording its URL. Tor (and off-the-record) tabs are now never saved — they vanish on close, as they should.
- **Tor now tells you if you're actually on Tor.** Finding Tor's port open doesn't mean Tor has finished connecting. Vex now verifies the tab really routes through Tor (via check.torproject.org) and shows a clear result — "🧅 Connected · exit IP …" on success, or a plain warning if the port's open but traffic isn't going through yet (still bootstrapping) or the proxy isn't Tor at all.
- **"Prevent from sleeping" was leaky.** A tab you'd kept awake could still get put to sleep by the background idle-hibernation sweep (which only spared the active/audible/pinned tabs, not kept-awake ones) — and the setting was dropped entirely when Vex restarted, because the restore code didn't carry the keep-awake flag back onto the tab. Both are fixed: the hibernation sweep now respects keep-awake, and the setting survives a restart (a timed "keep awake for N hours" resumes with its remaining time; "until reverted" stays until you turn it off). The **☕ badge** that marks a kept-awake tab was also broken — its style targeted the wrong CSS class and was only loaded after you opened the keep-awake menu, so after a restart a still-kept-awake tab showed no badge and *looked* disabled even though it wasn't. The badge now shows immediately on launch, in both the vertical and horizontal tab bars.
- **The keyboard-shortcut editor promised rebinds it couldn't deliver.** Twenty core shortcuts (New Tab, Find, Command Bar, History, Mute Tab, Toggle Sidebar, Fullscreen, …) are handled deep in the window layer, which fires them before the editor's binding is consulted — so "rebinding" them did nothing. They're now shown as fixed **system** shortcuts (the key still works, it just can't be reassigned), while the shortcuts that *can* be rebound still can. And the **Private Window** shortcut, which was a dead key (its Ctrl+Shift+N is taken by Notes, so it opened Notes), now lives on **Ctrl+Alt+N** and actually opens a private window.
- **Removed three persona-editor settings that did nothing** — "Preferred AI Backend", "Default tab context", and "Suggest follow-up questions" were saved but never read by anything (the AI router never received them; follow-ups come from the model's reply and the persona's own prompt). The misleading backend badge on each persona card is gone too. Temperature, Quick Prompts and the rest are untouched.

## v4.13.2 (2026-08-28) — Cleaner sidebar, theme-aware Glass, and a wave of fixes

_Released as v2.29.7._

### Added
- **Keyboard shortcuts now work while a web page has focus.** Previously, the moment you clicked into a site, the core browser shortcuts did nothing — only fullscreen/devtools/hard-reload reached the browser. Now **Ctrl+T** (new tab), **Ctrl+W** (close), **Ctrl+L** (address bar), **Ctrl+Tab / Ctrl+Shift+Tab** (switch tabs), **Ctrl+1–9** (jump to tab), **Ctrl +/−/0** (zoom), **Ctrl+F** (find) and **Ctrl+D** (bookmark) work everywhere. App shortcuts that web pages legitimately use (Ctrl+B bold, Ctrl+K quick-switcher) are deliberately left to the page.
- **The sidebar ships lean.** Only the browser core, your apps, Notes, Authenticator and GitHub stats show by default; the niche panels (Tab queue, RSS, Library, Annotations, Recall, AI memory, Schedules) are tucked away — one click to bring any back in **Settings → Sidebar**, or open them anytime with **Ctrl+K**.
- **Glass is now a first-class choice in the setup wizard**, and **the Glass look takes on your color theme** — pick Crimson and the frosted chrome glows red, Emerald green, and so on, instead of a fixed indigo.

### Fixed
- **Notes were unusable.** Selecting or creating a note threw an error and the editor never populated — the panel is fully working again.
- **Autofill typed your email into the wrong places.** In Discord, the "+ Add role" picker and "Find or start a conversation" search got your saved email. Autofill now only fills genuine login fields (never search/combobox boxes), while real logins — including 2-step email-first ones — still fill.
- **Right-click and popup menus wouldn't close when you clicked the web page.** The sidebar-button menu, tab menu, tools menu, extensions menu, media/volume/read-free popups and more now dismiss on the first click anywhere.
- **Menus were camouflaged over web pages.** The tab right-click menu and the URL-bar suggestions were semi-transparent and hard to read over a site; they're now solid.
- **Downloads silently overwrote same-name files.** A second `image.png` clobbered the first on disk — Vex now keeps both (`image (1).png`).
- **Sidebar buttons vanished when switching setup style** (Minimal ⇄ Full) and didn't come back; switching now restores every panel.
- **Picture-in-Picture toolbar button never worked right.** The page→browser "there's a video here" signal used a message channel that can't cross the `<webview>` boundary, so the toolbar PiP button's show/hide never fired and its click couldn't reach the video. Rewired over the correct webview IPC — the button now shows only when the active tab has a video and triggers native PiP. Also debounced the per-page video scan so it no longer churns CPU on busy sites like Discord.
- **"Save password?" could offer the wrong username** — anything typed into a 3+ character text field (a search box, a comment) was remembered as the login name. It now only remembers real username/email fields, scoped to the login form.
- **Restoring a saved session froze the browser.** Clearing the current tabs hit a loop where closing the last tab auto-created a new one, so the "close all" never finished. Restore now completes instantly.
- **The start page didn't match the theme in Glass mode.** With Glass on, the start page kept a fixed indigo/navy background regardless of the color theme, so themes like Ruby left it clashing with the themed chrome. It now derives its color from the theme, matching the rest of the window.
- **Scheduled tasks fired up to a minute early and could be skipped.** Daily/weekly/monthly tasks now fire *at* their time (not ~60s before), and a task missed while the computer was asleep runs when you're back (up to 6 hours late) instead of being silently skipped.
- **The AI chat could lock up.** An error in the wrong spot could leave the panel permanently refusing to send; it always recovers now.
- **PiP button now refreshes when you switch tabs** (it could show stale state from the previous tab).
- **Agent mode:** filling several fields on one page no longer aborts as "stuck," and the agent's type/select actions now report real success/failure instead of always "ok."
- **Reading Mode could trap a tab.** Entering Reading Mode and then restarting (or restoring the tab from a session) left the tab stuck on the article snapshot with no way back to the real page, and dumped a huge snapshot URL into your history. Reading Mode is now treated as the temporary view it is — the tab keeps its real page and history stays clean.
- **Restored tab stacks no longer vanish**, tab drag-reorder drops where you expect, and very large downloads (≥1 TB) show the right size unit.
- **No more favicon tracking.** Vex was fetching site icons from Google (`google.com/s2/favicons`) across the tab strip, history, bookmarks, Recall, Read-Later, the sidebar's pinned sites, the start-page speed dial, and more — which quietly told Google every domain in your tabs, history and bookmarks. Every one of those now uses the site's own first-party favicon. Nothing about your browsing goes to Google.
- **Smaller fixes:** URL-bar ArrowUp now reaches the last suggestion; the command palette no longer shows a duplicate "History"; dragging a tab onto a stack no longer misplaces it; open-tab full-text history indexing works again; the tab-sidebar toggle shows its pressed state; a benign navigation error no longer spams the console; and the Discord spellcheck replacement is more reliable.

## v3.80.1 (2026-08-27) — Safer DRM settings + build guardrail

_Released as v2.29.6._

### Fixed
- **Removed a "Reset DRM" button that appeared on a *healthy* DRM component.** Settings → About offered a reset even when Widevine was working; resetting a healthy component is destructive (it clears and re-downloads it, then restarts Vex) and was based on a misdiagnosis. The button now appears only when the DRM component has actually failed to load, labeled "Retry," with a confirmation first.

### Changed
- **Builds now verify the packaged app's Verified Media Path (VMP) signature and abort if it's invalid** — a fail-closed guard so a build can never again ship broken Spotify/Netflix/Prime DRM (the cause of the pre-2.29.5 breakage). Belt-and-suspenders on top of the 2.29.5 `afterSign` fix.

## v3.79.6 (2026-08-27) — DRM playback actually fixed (valid VMP signature)

_Released as v2.29.5._

### Fixed
- **Spotify, Netflix, Prime Video, Disney+ — all DRM playback failing (tracks skip / "can't play right now" / video won't start).** The real cause was a packaging bug, not app code. Vex's Widevine Verified Media Path (VMP) signing ran as electron-builder's `afterPack` hook, which fires *before* Authenticode code-signing — so a valid VMP signature was applied and then immediately invalidated when Authenticode re-wrote `Vex.exe`. Shipped builds carried a signature that castLabs' own verifier rejects (`InvalidSignature`), so streaming services' license servers refused the Widevine license (Spotify returned HTTP 403: audio downloaded but couldn't be decrypted, so each track auto-skipped to the next; Netflix/Prime/Disney+ failed the same way). Fixed by moving the signer to the `afterSign` hook, so VMP signing is the last step to touch the binary and the signature stays valid. This supersedes the 2.29.2 and 2.29.4 attempts — those treated symptoms of individual Spotify tracks, but the invalid signature was the root cause and it affected *all* protected playback, not a subset.

## v3.74.6 (2026-08-26) — Spotify playback: the real fix (hardware DRM)

_Released as v2.29.4._

### Fixed
- **"Spotify can't play this right now" on a subset of tracks — actually fixed this time.** The tracks that failed play fine in Chrome, so it was never a Spotify restriction: Chrome enables hardware-backed Widevine decryption by default and Electron does not, so Vex only offered the basic software robustness (SW_SECURE_CRYPTO) and the tracks that need more failed. Vex now enables `HardwareSecureDecryption`, which activates the MediaFoundation Widevine CDM — verified on a signed build to unlock SW_SECURE_DECODE and all hardware robustness levels. Falls back to software automatically on machines without hardware DRM, so it can't regress them. (The 2.29.2 robustness-retry was treating the symptom; this addresses the cause. As a bonus, Netflix/other DRM video can now use HD/hardware paths too.)

## v3.72.1 (2026-08-26) — Spellcheck fix sticks in Discord

_Released as v2.29.3._

### Fixed
- **Right-click "fix word" reverted in the Discord composer.** Clicking a spelling suggestion replaced the word, but as soon as you clicked next to it and typed, the misspelled word came back. Discord's editor (Slate.js) keeps its own model and reconciles the DOM to it — and because clicking Vex's menu takes focus off the Discord frame, the replacement never reached Slate's model. Vex now re-focuses the frame and re-selects the word before replacing, so the fix registers and sticks. Plain inputs and other editors (e.g. Claude) are unaffected.

## v3.71.1 (2026-08-26) — Claude notification error suppressed

_Released as v2.29.2._

### Fixed
- **Some Spotify tracks showed "Spotify can't play this right now."** Spotify requests a higher Widevine robustness (SW_SECURE_DECODE) for a subset of tracks than Electron's DRM provides (SW_SECURE_CRYPTO), so those specific tracks failed while the rest played. Vex now retries the failed DRM negotiation at the level it does support, so those tracks play. (Only kicks in when the original request fails; never weakens working playback.)
- **"An unknown error occurred while enabling push notifications" on the Claude panel** persisted even after 2.29.1 removed the Push API — claude.ai shows its notification toggle based on the Notification API and then attempts a push subscription that no Electron browser can service. Vex now reports notifications as unavailable on claude.ai, so it shows a normal "notifications blocked" state instead of an error. (Web Push is an inherent Electron limitation; foreground notifications from claude.ai are disabled as part of this.)

## v3.69.1 (2026-08-26) — Password saving, push-notification & first-run fixes

_Released as v2.29.1._

### Added
- **Password saving that actually catches modern logins.** Vex now offers to save your login on sites that submit with a button + JavaScript (Spotify, Google, most apps) and across multi-step email-then-password flows — not just old-style form submits. Saved logins autofill on return, and **clicking an empty login field brings the saved data back** (click-to-fill). Sidebar panels (Spotify, WhatsApp, Claude…) get save + autofill too, which they didn't before.

### Fixed
- **"An unknown error occurred while enabling push notifications" on the Claude panel (and other sites).** v2.29.0 shimmed the Push API to a rejecting object, but sites detect push by whether `pushManager` exists — so they still tried and errored. Vex now fully removes the Web Push surface, emulating a browser without push (like older Safari), which every major site handles gracefully by simply not offering push. Regular notifications are unaffected.
- **Two welcome screens on a fresh install.** The setup wizard and a legacy welcome card both appeared at once. The wizard is now the single first-run welcome, with "Take a tour" moved onto its final step.

### Changed
- **More Google sign-in hardening.** In addition to the userAgentData fix, Vex now presents a fully-populated `window.chrome` (runtime/app/csi/loadTimes) on Google pages so the browser fingerprint matches real Chrome more completely.

## v3.64.3 (2026-08-25) — Choose-your-Vex onboarding, tab drag-reorder & a stack of long-standing fixes

_Released as v2.29.0._

### Added
- **"Choose your starting point"** — a new wizard step right after Welcome. Pick **The Mortuex Setup** (everything on, exactly how Vex's creator runs it), **Minimal** (a clean browser — no app panels, empty shortcut bar), **Custom** (per-panel and per-shortcut checkboxes plus a Glass toggle), or **Use a shared setup** (paste a setup code). Each card has a visual preview; every choice is reversible in Settings → Sidebar.
- **Shareable setup codes** — export your whole setup (panels, shortcuts, theme, Glass/Classic) as a `VEXSETUP1.` code from the wizard; anyone can paste it into theirs and Vex arranges itself to match. Codes are validated live and sanitized on import.
- **Drag tabs to reorder** — hold and drag tabs on the top strip like any browser: an insertion line shows where the tab lands, dropping into a group joins it, dragging into the pinned zone pins it, and pulling a tab out of a stack keeps stack bookkeeping intact.
- **Declutter nudge** — two weeks after install, if several app panels were never opened, Vex offers (once, dismissible) to hide them.
- **Daily wisdom, your way** — the start-page daily verse is now a choice: Qur'an (Turkish or English), Bible, Tanakh, secular quotes from philosophers and writers, or off entirely. Bible/Tanakh/quotes rotate through curated local sets — no network needed.
- **Start page language** — English or Türkçe, covering the greeting, labels, search placeholder, and the daily verse (full interface translation is on the roadmap).
- **Right-click menus in editable fields now offer Cut / Copy / Paste / Select All**, with spellcheck suggestions on top.

### Fixed
- **Google sign-in rejected Vex** ("This browser or app may not be secure") — the page-visible `navigator.userAgentData` lacked the "Google Chrome" brand the spoofed UA claims; a scoped site tweak grafts it in, version-consistent with the real Chromium build.
- **Tabs shrank on every tab switch and stopped covering the strip** — the size classifier measured its own class-forced widths back (a one-way ratchet) and `very-narrow` tabs were hard-locked at 40px. Sizing is now computed from available width, tabs always fill the bar, and stale scroll offsets are clamped.
- **"An unknown error occurred while enabling push notifications"** — Electron cannot service Web Push, but advertised the API, so sites walked into an always-failing subscribe. The Push API is now hidden from feature detection, and direct `subscribe()` callers get a clean Chrome-like `NotAllowedError` instead of a crash. Regular notifications keep working, and Windows toasts now display in every run (AppUserModelID set at startup).
- **Right-click did nothing in the sidebar app panels** (Discord, Claude, Spotify, WhatsApp…) — the menu wiring guarded on a `window` property that never existed. Panels now get the full Vex context menu.
- **Spellcheck never actually worked** — no Hunspell dictionary was ever downloaded and sessions were never configured. Sessions now get explicit languages and the en-US dictionary is installed from the main process (immune to per-session proxies), so misspelled words get red squiggles and right-click suggestions everywhere, including the Discord panel.
- **Console spam `file:///C:/sync/...` on boot** when sync state existed without a configured worker URL — all sync endpoints now bail cleanly when unconfigured.
- **"What's New" showed "Couldn't load the release notes (offline?)" to online users** — release notes now come from the changelog bundled inside the app (no network, no rate limits); GitHub is only a last-resort fallback.

## v3.35.7 (2026-07-08) — Sidebar toggle: no more leftover strip

_Released as v2.28.1._

### Fixed
- **Closing the left sidebar (Ctrl+B) left an empty colored strip behind.** The toggle zeroed only the rail's width — its own margin, padding and border stayed, and the Glass GUI style's fixed 46px rail width overrode the collapse entirely. The rail now collapses to nothing in both Classic and Glass styles, and the page/webviews (including the sidebar site panels) reflow to use the full window width.

## v3.34.7 (2026-07-07) — Electron 42 (Chromium 148) + media-health hardening

_Released as v2.28.0._

### Changed
- **Electron upgraded 30.5.1 → 42.5.2 (castLabs, Widevine)** — Chromium jumps 124 → 148, picking up two years of security patches, codec/GPU fixes, and web-platform features. Verified: full test suite, smoke boot, Widevine CDM initialization (4.10.3050.0), and the site-tweak injections all pass on the new runtime.
- **Per-site page patches now live in one registry** (`src/site-tweaks.js`) instead of hand-rolled blocks in the webview preload. The Discord always-visible spoof and the HEVC mask are entries in a table (host pattern + main-world code + injection mechanism), unit-tested, and registered as their own preload — webview preloads are sandboxed, so the registry can't be `require`d from the main preload (verified: a local require silently never loads there).

### Added
- **Media decode failures are now surfaced.** Guest pages report media error events and the frozen-decode signature (playback time advancing, zero new decoded frames — exactly how the TikTok HEVC bug manifested, with no error event at all) to the host, which logs them against the page URL and shows a one-per-session toast. The next codec bug gets diagnosed from the console instead of from a vibe description.
- **HEVC mask extended to Instagram** — Reels serve H.265 the same way TikTok does, with the same frozen-frame failure mode on GPUs where hardware HEVC decode is broken; Instagram now falls back to H.264 too (verified live: HEVC probes denied, H.264 intact).
- **One-command releases** — `node scripts/release.js <version> "<title>"` verifies the CHANGELOG entry exists, bumps versions, commits only the release files, pushes, builds + publishes the GitHub release, and updates the website's version badge, so the repo, the release, and the website can no longer disagree.

## v3.27.2 (2026-07-07) — TikTok: videos no longer freeze on the first frame

_Released as v2.27.23._

### Fixed
- **TikTok videos showed a single frozen frame while the audio played on.** TikTok probes the browser for HEVC/H.265 support and serves its `bytevc1` (H.265) streams when the browser says yes — Electron's codec probes answer "yes" (the platform-HEVC path exists), but the actual hardware decode fails, so only the first keyframe ever rendered. Vex now hides HEVC from TikTok's codec probes (`MediaSource.isTypeSupported`, `canPlayType`, `mediaCapabilities.decodingInfo`), so TikTok falls back to H.264, which decodes everywhere. Scoped to tiktok.com; injected via `webFrame.executeJavaScript` because TikTok's CSP blocks inline-script injection.

## v3.24.7 (2026-07-04) — Discord panel: no more random reloads

_Released as v2.27.22._

### Fixed
- **The Discord panel randomly reconnected and dropped to the loading screen** when you switched to another tab and came back. Hiding the panel (`display:none`) flipped its Page Visibility to "hidden", so Discord tore down its gateway WebSocket and did a full reload when it couldn't resume. Vex now keeps the Discord guest reporting as always-visible (Page Visibility API spoofed, scoped to Discord only), so it stays connected across tab switches with no loading-screen flash.

## v3.16.2 (2026-06-19) — Feature drop: inline AI edits, link hints, smart recall & more

_Released as v2.27.21._

### Added
- **Inline AI text edits** — select text in any editable field and the selection bar now offers **✍️ Rewrite / ✓ Fix / ✂️ Shorten**, which transform the text and write it back in place (read-only Explain/Summarize/Translate still there for any selection).
- **Keyboard link hints** — press **`f`** on a page to overlay letter labels on every link/button; type the label to click. **Shift+F** opens a link in a new tab, **Esc** cancels. Toggle with the `vex.linkHints` setting (default on).
- **Tor tab** — a new 🧅 onion button in the top-right toolbar (and "New Tor Tab" in the command bar) opens a maximum-security private tab: a throwaway in-memory session routed entirely through a local Tor SOCKS5 proxy with remote DNS (no leak), **WebRTC disabled**, all site permissions denied, and fingerprint resistance. Requires Tor running locally (Tor Browser on port 9150 or a tor service on 9050); Vex guides you to start it if it isn't detected, and opens check.torproject.org to confirm.
- **New Identity tab** (command bar) — opens a throwaway, fully isolated session (cookies/storage vanish on close) with a freshly rotated, self-consistent Chrome fingerprint. Unlike the fixed containers, sites can't correlate it with your logins.
- **Smart Recall** — the Recall panel has a **✨ Smart search** toggle: the AI expands your natural-language query into related terms and merges the full-text results, so you can find a page by *meaning*. (Press Enter to run; no new dependency.)
- **Catch Me Up** (command bar) — an AI digest of your newest RSS items + unread Read Later, with the source articles listed to open directly.
- **Workspace Time-Travel** (command bar) — auto-snapshots each workspace's open tabs every 10 minutes (and on demand); restore any past tab set non-destructively as new tabs.

### Changed
- **Auto-reject cookie banners** — the consent blocker now actively clicks "Reject all" across the major CMPs (OneTrust, Cookiebot, Didomi, Usercentrics, Quantcast, Google FC…) instead of only hiding the banner, so the opt-out is actually recorded.

### Fixed
- **Discord stream pop-out** — now remembers its size/position and floats picture-in-picture style (**Ctrl+Shift+P** toggles the on-top pin). Crucially, always-on-top is **automatically dropped while the pop-out is fullscreen**, so **Alt+Tab works** (the earlier pin level trapped app-switching).

## v3.11.2 (2026-06-19) — Discord panel: no freeze on return + working stream pop-out

_Released as v2.27.20._

### Fixed
- **The Discord panel froze for a few seconds** when you closed it (clicked the Discord button again) or switched to another tab and came back. Hiding the panel sets the guest to `display:none`, and Electron's default background throttling let Chromium suspend the page — so on return the heavy Discord SPA had to reconnect its gateway and replay throttled timers before it could paint. The Discord panel's webview now runs with `backgroundThrottling=no`, so it stays live while hidden and re-shows instantly. (Scoped to Discord only; other panels keep default throttling to save battery.)
- **Discord "Pop Out" (watching a friend's screen-share / stream) opened in a cramped preview** where **Full Screen did nothing** and **"Open as tab" loaded a blank tab**. The pop-out is a scripted `window.open` from Discord, so it was being dressed as the Peek auth-popup card (which forces `fullscreenable: false` and bolts on a stream-breaking "Open as tab" bar). Discord pop-outs now open as a **normal resizable, fullscreenable window** pinned to the Discord session — fullscreen works and the broken chrome bar is gone.

## v3.7.7 (2026-06-19) — "Prevent from sleeping" per tab

_Released as v2.27.19._

### Added
- **Right-click a tab → ☕ Prevent from sleeping** — choose how long to keep it awake: **1 / 5 / 12 / 24 hours, Custom…, or Never (until reverted)**. Kept-awake tabs are skipped by auto-sleep + the memory-pressure guard, show a small ☕ marker, and the setting persists across restarts. Manual "Sleep Tab" still works (it overrides). Re-open the menu to change or "Allow sleeping again".

## v3.5.7 (2026-06-19) — Hotfix: Discord panel rendered blank

_Released as v2.27.18._

### Fixed
- **Discord panel showed only the top and went blank below** in v2.27.17 — the new back/forward bar restructured the panel into a flex column, but `showPanel` sets the panel's display inline, so the layout never applied and the webview collapsed. The nav buttons now **float over the panel** (the webview is never resized).

## v3.3.2 (2026-06-19) — Discord login in tabs + panel back/forward

_Released as v2.27.17._

### Added
- **Discord works in normal tabs through the bypass** — when the Discord bypass is on, `discord.com` / `discord.gg` / `discordapp.com` now route through it in regular tabs too (via a PAC script; everything else stays direct). Fixes the **OAuth "Login with Discord" authorize page** and "Open in Discord" links hanging on censored networks. (TCP only — voice still needs Zapret.)
- **Back / forward / reload bar on the Discord panel** — web Discord lacks the desktop app's history buttons, so the panel now has a slim nav bar (themed for Classic + Glass).

## v3.0.7 (2026-06-18) — "What's New" closes when you open the release

_Released as v2.27.16._

### Fixed
- The "What's New" modal now **closes automatically** when you click "View latest release on GitHub" (the release opens in your browser, so there's no reason to keep the modal up).

## v3.0.2 (2026-06-18) — "What's New" opens the latest release in your browser

_Released as v2.27.15._

### Fixed
- The **"View on GitHub"** link in the update-log modal now opens the **latest release** in your **system browser** (so GitHub renders properly), instead of an in-app window where its stylesheet could fail and show a bare navigation menu.

## v2.99.4 (2026-06-18) — Glass shortcuts bar (favicons + custom) & window-show fix

_Released as v2.27.14._

### Added
- **Glass shortcuts bar upgrade** — each shortcut now shows the site's **real favicon** (letter-chip fallback), an **＋ Add shortcut** button, and **right-click any shortcut → edit name / link / color, or delete**. Custom shortcuts persist.

### Fixed
- **Window sometimes opened in the taskbar but never surfaced** — the transparent/frameless window is now created hidden and shown only once it's painted (with a safety fallback), fixing the blank/unfocusable launch.

## v2.97.9 (2026-06-18) — Glass GUI, Discord voice/screen-share, Roblox panel, update logs

_Released as v2.27.13._

### Added
- **New "Glass" GUI Style** (Settings → GUI Style) — a whole-UI look you switch with one click: **tabs move on top**, a Chrome/Firefox-style **shortcuts bar** appears below the address bar, window controls move to the tab row, and the chrome + home page turn **frosted glass** with a soft glow. Self-contained palette (independent of your color themes); Classic stays the default.
- **Discord voice now captures your headset** — mic input *and* output/device selection work in the Discord panel (the media permission is auto-granted for the dedicated Discord session, which was previously blocked by a prompt that never surfaced).
- **Screen share / Go Live** — a proper "Choose what to share" picker (screens + windows, with thumbnails) for `getDisplayMedia`, including system-audio loopback.
- **Roblox as a sidebar panel** — opens `roblox.com` as a clean panel like Discord (replacing the old Roblox Hub), with a **🛡️ Block bypass** toggle that shares Discord's ByeDPI for censored networks.
- **Update logs ("What's New")** — after Vex auto-updates, a modal shows that release's notes pulled straight from the GitHub release. Re-openable anytime.

## v2.87.9 (2026-06-18) — The Roku Channel in the streaming switcher

_Released as v2.27.12._

### Added
- **The Roku Channel** (free, licensed) joins the streaming panel switcher — right-click the streaming icon → **📡 Switch to Roku Channel**, alongside Netflix / Prime Video / Disney+. Shares the same session and swaps the URL + icon.

## v2.86.9 (2026-06-18) — Discord bypass: one-click Auto-configure (now actually works)

_Released as v2.27.11._

### Added
- **🔧 Auto-configure bypass** (right-click Discord, and the auto "Discord looks blocked" popup) — sweeps every ByeDPI desync mode, **rigorously tests each against a real Discord handshake** (two requests must both pass, so a fluke doesn't win), shows a live "Testing mode X/N…" card, and keeps the first that genuinely works. Built-in light is only a last resort. Each mode's real result is logged to `userData/byedpi/sweep.log`.
- The bypass now **runs on startup** and, on success, **auto-reloads the Discord panel** so it just works with no blank flash.

### Fixed
- **ByeDPI presets that silently crashed** — `--md5sig` isn't supported by ByeDPI v0.17.3, so every preset using it exited immediately ("unknown option") and the sweep never reached a working mode. Presets reworked to valid flags only; the known-good `--fake -1 --ttl 8 --tlsrec 1+s` is tried first, plus `--fake-sni` (fake an allowed domain so the DPI whitelists the connection).
- The sweep no longer **short-circuits on the built-in light test** (which could pass without actually carrying the app) — ByeDPI desync modes are tried first.

### Changed
- Simplified the Discord right-click menu to **Auto-configure bypass** + **Turn bypass off (use Zapret)** — no more Light/Strong/preset/custom clutter.

## v2.84.4 (2026-06-18) — Stronger Discord bypass (ByeDPI, auto-tuning) [experimental]

_Released as v2.27.10._

### Added
- **Strong Discord bypass via ByeDPI** — right-click Discord → "Bypass: Strong (ByeDPI, auto-tune)". Vex downloads the official userspace ByeDPI (`ciadpi`) on demand and runs it as a local SOCKS5 desync proxy (split/disorder/fake-TTL/tlsrec) — the power of Zapret/GoodbyeDPI without admin. **Auto-tune** walks ~10 desync presets and keeps the first whose Discord TLS handshake actually completes; you can also force a specific preset or paste **custom ByeDPI flags**. ciadpi output is logged to `userData/byedpi/ciadpi.log`. Robust start (verifies it's listening, retries).
- Three bypass levels now: **Off** (use your own Zapret), **Light** (built-in DoH + SNI fragmentation), **Strong** (ByeDPI).

### Notes
- Experimental: desync effectiveness is ISP-specific and stateful, so it may be inconsistent; antivirus can flag `ciadpi.exe`. If none of the presets get through, run Zapret and set bypass to Off.

## v2.80.6 (2026-06-18) — Discord panel with block-bypass + Vencord support

_Released as v2.27.9._

### Added
- **Discord in the sidebar** — a Discord panel (its own `persist:discord` login), with a built-in **censorship bypass** for regions where Discord is blocked (e.g. Turkey): the session is routed through a local proxy that resolves over **DNS-over-HTTPS** and **fragments the TLS ClientHello inside the SNI** across two TCP segments (the GoodbyeDPI/ByeDPI/Zapret "split" technique). On by default, scoped to Discord only, fail-open; toggle via right-click → "Block bypass". Best-effort — a stubborn DPI may still need a dedicated tool.
- **One-click Vencord** — right-click the Discord icon → "Install / Update Vencord" downloads the official Vencord browser extension and loads it into the Discord panel (Vex now loads extensions into that session, and relaxes CSP there so Vencord can inject). Custom userplugins are supported by building Vencord's web extension (`pnpm buildWeb`) and loading it via Settings → Extensions.

## v2.60.6 (2026-06-17) — Search shortcuts, Master Volume, Netflix, image zoom

_Released as v2.27.8._

### Added
- **Search keywords & bangs in the address bar** — `yt cats` → YouTube, `gh vex` → GitHub, `w einstein` → Wikipedia, `a usb cable` → Amazon, etc., plus DuckDuckGo bangs anywhere (`!w einstein`, `einstein !yt`). Built-ins: `g · ddg · b · yt · gh · w/wiki · a/amazon · r/reddit · so · npm · mdn · maps · img · x/tw · imdb · tr`; add your own via `localStorage 'vex.searchKeywords'`.
- **Master Volume** — Quick Tools → "Master Volume": one slider (0–500%) for media across every tab and panel, in real time. Above 100% boosts via Web Audio (works on tabs/normal media); cross-origin and DRM media (Netflix/Disney+/Prime) are limited to 0–100% by design (their audio can't be amplified).
- **Netflix** — back as a sidebar panel (the "N", on its own `persist:netflix` session). **Right-click it to switch between Netflix / Prime Video / Disney+** — the icon changes to match and all three share one login jar.
- **Zoom image** — right-click any image → "Zoom image" opens a pan & zoom lightbox (scroll to zoom at the cursor, drag to pan, double-click to fit, Esc to close).

### Changed
- Relaxed the autoplay policy so AudioContexts start immediately — required for Master Volume's boost to engage.

## v2.55.6 (2026-06-17) — Power tools: selection AI, Read Free, Media Grabber, faster suggestions

_Released as v2.27.7._

### Added
- **Selection AI** — select text on any page and a floating **Explain / Summarize / Translate** bar appears above it (one gesture instead of right-click → menu). The right-click menu also gains **Summarize selection**, between Explain and Translate.
- **Read Free** — get past paywalls on the page you're reading (Quick Tools → 📰 Read Free, or Ctrl+K). Three tactics: **reset a metered paywall** (clears just that site's cookies + storage and reloads — resets "N free articles a month" counters), **open a free archived copy** on archive.today (for hard subscriber walls), or **reading mode**.
- **Media Grabber** — find and save video/audio playing on a page (Quick Tools → 🎬 Download Media, or Ctrl+K). Progressive files (mp4/webm/mp3/…) download in one click; HLS/DASH stream links can be copied/opened for VLC or yt-dlp. DRM/MSE video (YouTube, Netflix) can't be captured and isn't listed.

### Changed
- **Address-bar suggestions are much faster** — the Google-suggest debounce dropped from ~270 ms to ~80 ms, with a renderer-side cache (backspacing/re-typing is instant, no network) and a main-side LRU cache + request timeout. Feels like Chrome now.
- **Memory panel shows real numbers** — actual per-tab OS-process memory (was fixed 150/80/1 MB estimates), a true browser total, an "N asleep" count, and a `·shared` tag for same-site tabs that share a process.

### Fixed
- **Auto-sleep no longer silences audio** — auto-sleep, "Sleep inactive", and the memory-pressure guard now skip a tab that's actively playing audio (muted tabs are still fair game).

### Internal
- New `npm run smoke` — a real-Electron boot smoke test that asserts the renderer initializes (tab + webview render, core managers defined) in an isolated profile; catches "won't boot / renderer throws" regressions the unit tests can't.

## v2.50.6 (2026-06-17) — OAuth popups survive redirect-started flows + Peek-style login window

_Released as v2.27.6._

### Fixed
- **Discord/Ticket Tool login now actually completes.** v2.27.5 gated on the popup's *first* URL shape, but Ticket Tool opens its login popup at a non-OAuth-shaped bounce URL (`api.tickettool.xyz/api/auth/login`) that only *then* redirects into `discord.com/oauth2/authorize` → callback. `setWindowOpenHandler` never re-fires on in-window redirects, so the first-URL gate missed it and the popup still dead-ended in Peek. Vex now also keeps a popup real when it's a **scripted `window.open` popup** (disposition `new-window` *with* window features or a frame name) — a real opener-connected window in every browser, regardless of where it navigates next — so redirect-started OAuth flows survive. Bare shift+click (no features/name) still routes to Peek, unchanged.

### Changed
- **The login popup is dressed like the in-app Peek overlay again** — a compact, frameless rectangle centered over a dimmed Vex, with the Peek chrome bar (back · reload · URL · **Open as tab** · copy · close) overlaid on top. It stays a real `window.opener`-connected window (the Peek overlay itself can't host the opener, which is what broke the login), so the look is restored without breaking the handback. Drag the bar to move it; **Esc** or a backdrop click dismisses it; it auto-closes when the provider finishes.

### Notes
- This widens the opener-intact treatment from "OAuth-shaped URLs" to "any scripted `window.open` popup" — standard browser behavior; non-scripted navigations still route to tabs/Peek.
- `scripts/verify-oauth-popup-partition.js` gains **Scenario C** (bounce → OAuth redirect): proves the popup stays real with `window.opener` intact *through* the redirect, pinned to the opener's partition — a scenario the old first-URL gate cannot pass. 24/24 checks green; unit tests added for the scripted-popup detector.

## v2.48.1 (2026-06-17) — Fix: Discord (and other) OAuth logins failing in popups

_Released as v2.27.5._

### Fixed
- **OAuth logins that use a popup now complete and log the originating tab in** — previously a Discord-OAuth flow (e.g. the Ticket Tool dashboard at tickettool.xyz) had its auth popup routed into the Peek overlay, which severed `window.opener`, so after authorizing, the callback showed *"Login process is successful. But something went wrong…"* — the code exchange worked but the session handback to the tab failed. Vex now keeps **any OAuth-shaped popup** (not just the 4 hard-coded providers) as a real popup with `window.opener` intact, gating on URL *shape* — path `…/oauth2?/(authorize|auth)` or `…/auth/(authorize|callback)`, or `response_type=code`, or `client_id`+`redirect_uri` — instead of a host allowlist. The popup is also pinned **explicitly to the originating tab's session partition**, so the login cookie lands where the tab can read it — verified for container tabs (`persist:container-work`) and off-the-record tabs, not just the default session.

### Notes
- This widens the real-popup (opener-intact) treatment from the 4-host allowlist to any OAuth-shaped popup. That is standard browser behavior and applies only to OAuth-shaped popups (non-OAuth `window.open` popups still route to Peek); it does not change data isolation (the popup shares the opener tab's partition, as the allowlisted providers already did).
- New `scripts/verify-oauth-popup-partition.js` proves the popup's session in real Electron (identity, on-disk partition path, cookie landing, ephemeral OTR, `window.opener` non-null). Unit tests added for the OAuth-shape detector.

## v2.45.6 (2026-06-16) — "Copy Text from Doc" reliably gets the real Google Docs text

_Released as v2.27.4._

### Fixed
- **"Copy Text from Doc" now actually gets the real text from Google Docs instead of falling back to OCR.** The previous version fetched Google's `mobilebasic`/export endpoints from *inside* the editor page, where Google Docs' service worker intercepts the request and returns the canvas app shell (no real text) — so every text path looked blocked and it dropped to OCR. It now loads Google's plain-HTML render (`/mobilebasic` for Docs, `/htmlview` for Sheets) as a **real top-level navigation in a hidden, off-screen webview on your logged-in session** — the manual "change the URL to mobilebasic" trick, automated — and reads the rendered text. A real navigation gets the genuine text page, so you get exact text with no OCR mistakes. The in-page export fetch is now a secondary path and OCR is only a last resort. The result panel header shows which path ran ("Google Doc (real text)" vs "OCR (visible page)").

## v2.44.6 (2026-06-16) — "Copy Text from Doc" now gets the REAL text (no OCR mistakes)

_Released as v2.27.3._

### Changed
- **"Copy Text from Doc" now extracts the document's actual text first, like the dedicated "unlock copy" extensions — exact, no OCR errors.** Instead of jumping to OCR, it now fetches Google's own real-text render endpoints from inside the page (so they carry your Google login cookies), in order: **`/mobilebasic`** (Google's server-rendered plain-HTML version — gated differently from the download, so it still serves the real text on most copy-disabled docs), then **`/export?format=txt`**, then **`/export?format=html`**. Sheets use `export?format=csv` + `htmlview`; Slides use the text export. The first path that returns real content wins → exact text with zero mistakes. It detects sign-in / "request access" interstitials and skips them instead of returning a junk login page. **OCR (Tesseract.js, on-device) is now only a last resort** if Google hard-gates every text path.

## v2.43.1 (2026-06-16) — Copy text out of Google Docs & copy-locked pages

_Released as v2.27.2._

### Added
- **"Copy Text from Doc" — get the text out of Google Docs and copy-locked pages.** Copy Unlock (v2.27.0) re-enables selection of normal page text, but **Google Docs renders its text on a `<canvas>`**, so there's no selectable text to unlock — it needs a different approach. The new tool (Quick Tools menu → "Copy Text from Doc", or Ctrl+K → "Copy Text from Doc") gets the text two ways automatically: (1) **Google export fast path** — for Docs/Sheets it fetches the document's own `/export?format=txt|csv` endpoint *from inside the page*, so it carries your Google login cookies and returns exact text when you have view access; (2) **OCR fallback** — if export is blocked or the doc is canvas-rendered, it captures the rendered page and reads the pixels with Tesseract.js (loaded on demand, runs **entirely on your machine** — the image never leaves it). The extracted text is copied to your clipboard and shown in a panel you can select and edit. OCR works per visible screen (scroll + re-run for long docs); the export path needs you signed into Google with view access.

## v2.41.1 (2026-06-16) — Quick Tools menu in the top bar (puzzle button)

_Released as v2.27.1._

### Added
- **A "Quick Tools & Extensions" button in the top bar, just left of the AI button.** Click the puzzle icon for a one-tap menu of handy per-page tools — **Unlock Copy & Right-Click** (the new Copy Unlock feature, first in the list), Reading Mode, Dark mode for this site, Translate Page, Read Aloud, Zap Element, Boost This Site, Screenshot, Responsive Preview, and Privacy Report — plus **Manage Chrome extensions…** which opens Settings. Each item runs the same action as its command-bar entry, so behavior stays consistent. The popover is themed (matches every theme, light or dark), and dismisses on Esc or an outside click.

## v2.39.1 (2026-06-16) — Copy Unlock: bypass sites that block selecting & copying

_Released as v2.27.0._

### Added
- **Copy Unlock — re-enable selecting, copying, and right-click on sites that disable them.** Lots of pages turn off text selection and the right-click menu (via CSS `user-select:none`, `oncontextmenu` blockers, or capture-phase handlers that swallow `copy`/`selectstart`). Vex can now bypass that. Two ways to use it: **Ctrl+K → "Unlock Copy & Right-Click"** unlocks just the current page on demand (the "let me copy this" button), or turn on **Settings → Browsing extras → "Always allow copy & right-click (bypass site blocks)"** to apply it automatically on every page. The unlock re-enables selection via injected CSS, clears the inline `on*` blockers sites re-assign, and stops their capture-phase block handlers **without** calling `preventDefault` — so the native copy and context menu go through, and Vex's own mouse gestures keep working. Default is **off** so it never interferes with legitimate copy handlers in web apps (spreadsheets, code editors). Note: it can't read canvas-rendered editors like Google Docs (there's no selectable text there) and never touches DRM-protected media.

## v2.34.3 (2026-06-15) — Reliable build gate for invalid Widevine (VMP) signing

_Released as v2.26.5._

### Changed
- **The build now aborts when the Widevine signer falls back to a development/cached signature** — the deterministic signal that the app isn't validly signed for DRM (Spotify/Netflix). `scripts/vmp-sign.js` scans `sign-pkg`'s own output for "Certificate is valid for development only" / "Using cached signature" and fails the build with remediation steps. (v2.26.4 relied on `verify-pkg`, which proved unreliable as an in-build gate — it reported success in the build environment while failing standalone.) Set `VEX_SKIP_VMP_VERIFY=1` to build without DRM on purpose. **Fixing DRM requires a valid castLabs EVS signature** (`python -m castlabs_evs.account reauth` / `signup`, then rebuild) — it is not an app-code issue.

## v2.34.2 (2026-06-15) — Build fails loudly when the Widevine (VMP) signature is invalid (superseded by 2.26.5)

_Released as v2.26.4._

### Changed
- Attempted to gate the build on `vmp verify-pkg` after signing; this proved unreliable in the build environment (passed in-build while failing standalone) and is superseded by the output-detection gate in v2.26.5.

## v2.34.1 (2026-06-15) — DRM Retry now resets the stuck component-updater state

_Released as v2.26.3._

### Fixed
- **DRM Retry now actually recovers a stuck Widevine install.** On affected machines the standard Widevine CDM had registered but never finished downloading (empty `WidevineCdm` folder, no version recorded), and the component updater kept backing off — so clearing only the folder (v2.26.2) didn't help. Retry now also drops the updater's record of the Widevine components from `Local State` (preserving the encryption key that protects your saved passwords/cookies), so the relaunch re-downloads the CDM from scratch.

## v2.33.1 (2026-06-15) — DRM Retry now clears the cached component (clean re-download)

_Released as v2.26.2._

### Fixed
- **The DRM "Retry" button now clears the cached Widevine component before relaunching.** A plain relaunch didn't help when the first install left a partial/corrupted component on disk — the updater kept reusing the broken copy and failing every time. Retry now wipes the component cache under your profile so the relaunch re-downloads it cleanly.

## v2.32.1 (2026-06-15) — Resilient Widevine/DRM setup + Retry button

_Released as v2.26.1._

### Fixed
- **DRM ("Widevine") setup is now resilient and recoverable.** Settings → About could show *"DRM failed: …"* with no way to recover, and a stalled CDM download could even delay the main window. The castLabs Widevine component now initializes fire-and-forget (never blocks window creation), each attempt races a 30s timeout, and a slow first-run download gets a second attempt. When it does fail, **Settings → About now shows a Retry button** that relaunches Vex to re-run the install (the reliable fix for a transient first-run network failure), and the status re-polls so a slow download flips to "ready" on its own. Protected playback (Spotify/Netflix) works once the CDM reports ready.

## v2.29.6 (2026-06-15) — EasyList ad blocking, tab hibernation, per-site dark mode & privacy fixes

_Released as v2.26.0._

### Added
- **EasyList + EasyPrivacy ad/tracker blocking.** The request blocker now runs on the full EasyList + EasyPrivacy filter sets (via `@ghostery/adblocker`), a huge coverage jump over the previous hand-maintained domain list. It's wired surgically — Vex calls the engine's matcher inside its own request handler rather than handing over `webRequest`, so the tracker counter, per-partition wiring, and frame-ancestors stripping all keep working. The legacy list is still ORed in so nothing regresses, the engine never blocks page navigations, and the compiled engine is cached under your profile for instant, offline-safe startup.
- **Tab hibernation.** Background tabs left idle past a threshold (default 30 min; set `vex.tabHibernateMinutes` to `0` to disable) are suspended to free memory and reloaded when you click back. The active tab, audio-playing tabs, pinned tabs, and local/start pages are never suspended.
- **Per-site dark mode.** Right-click a page → **Dark mode for this site** to force-darken just that site (remembered per host). Right-click → **Reset this site’s settings** clears that site's saved zoom and dark-mode override. The old global force-dark toggle still works.

### Fixed
- **Favicons no longer leak your browsing to Google.** Tab icons previously came from Google's `s2/favicons` service, which told Google every domain you opened — at odds with Vex's tracker blocker. Vex now uses each site's own first-party favicon (with a clean placeholder fallback).
- **Client Hints now match the spoofed Chrome user-agent.** `Sec-CH-UA` request headers were still advertising Electron even with the Chrome UA set; they're now normalized to Chrome 124 on every tab session, so sites that sniff Client Hints (which most modern sites prefer over the UA string) see a consistent desktop Chrome.

## v1.99.6 (2026-06-15) — Fix site layouts broken by the consent blocker (e.g. Roblox footer mid-page)

_Released as v2.25.3._

### Fixed
- **Pages no longer render with misplaced content (Roblox showed its "About Us" footer in the middle of the game store page).** Vex's cookie/consent-banner blocker was injecting `html,body{position:static!important;overflow:auto!important}` into **every** page unconditionally. That override stripped the positioning context sites use to anchor elements to `<body>`, so Roblox's global footer dropped into the middle of the page. The scroll/position un-lock (which exists to undo a banner's scroll-lock) is now applied **only when an actual consent element is present** — re-checked briefly for banners that mount after load — so banner-free sites are left untouched. Cookie banners are still blocked as before.
- **Regular tabs now report the Chrome user-agent.** The Chrome UA spoof ("avoid unsupported-browser blocks") covered the default session and panel partitions but skipped `persist:main`, the partition every tab uses, so sites saw the raw Electron UA. `persist:main` now gets the Chrome UA too.

## v1.98.6 (2026-06-13) — Firebase sign-in popup no longer opens blank in Peek

_Released as v2.25.2._

### Fixed
- **"Sign in with Google" popups that loaded blank now complete.** The Firebase auth-handler popup (e.g. `elevenlabs.io/__/auth/handler`) was being routed into the Peek overlay, which severed `window.opener` so the popup could never hand the login back — it just sat white. Vex now opens the auth handler as a real popup window (matched by the `/__/auth/handler` path, since it lives on the site's own domain), keeping the opener intact. Together with v2.25.1 this fixes federated sign-in on ElevenLabs and similar sites.

## v1.97.6 (2026-06-13) — "Sign in with Google" works again (Firebase redirect logins)

_Released as v2.25.1._

### Fixed
- **Federated sign-in (e.g. "Sign in with Google" on ElevenLabs and other Firebase sites) no longer fails** with *"Unable to process request due to missing initial state."* Chromium's third-party storage partitioning was isolating the auth-handler's storage so the redirect couldn't read its own login state. Vex now disables that partitioning, restoring redirect-based logins. (Vex's ad/tracker blocker still handles the cross-site tracking that partitioning was guarding against.)

## v1.95.1 (2026-06-13) — Customize every left-sidebar button

_Released as v2.25.0._

### Added
- **Every left-sidebar button can now be customized**, not just the web-app ones. **Right-click any button** → Rename, Change icon, Hide, Reset. Buttons that open a website (Claude/Spotify/WhatsApp, pinned sites) also get **Change link** + service switch.
- **Settings → Sidebar Buttons** — a master list to **rename, change icon, change link (web buttons), show/hide, and reorder** every button, and the place to **restore hidden buttons** (previously there was no way back once a button was hidden).

### Fixed
- The sidebar right-click menu no longer leaves an invisible overlay behind after you pick an item (same class of bug fixed for the tab/group menus).

## v1.93.1 (2026-06-13) — Clicked links open with Vex on cold start

_Released as v2.24.1._

### Fixed
- **Clicking a link when Vex isn't already running now opens the link**, not just the browser. On a cold launch the link arrived before the page had finished wiring up its handler, so it was dropped and Vex showed the start page. Vex now buffers the incoming link until the page is ready and then navigates to it. Verified in real Electron.

## v1.90.6 (2026-06-13) — Group colors actually change + match every theme

_Released as v2.24.0._

### Fixed
- **Changing a tab group's color now actually changes it.** Group pills on the top bar were all rendering the *same* color no matter what you picked. Root cause: the pill color was being computed on the page root (where the group's own color isn't known), so every group fell back to one fixed default. The color is now computed on each group's own pill, so picks are distinct and apply immediately. Verified in real Chromium across themes, not just unit tests.
- The group/tab/stack right-click menus no longer leave an invisible full-screen overlay behind that could swallow your next click.

### Changed
- **Group colors now match every theme — and re-match when you switch themes.** Colors are stored as theme references and the choices are drawn from the active theme's palette, so a group is Dracula's purple in Dracula and Ocean's cyan in Ocean — switching themes recolors your groups live. New groups default to the current theme's accent. This applies to **AI-created groups** too (auto-grouper and the AI tab command) — they map onto the theme palette and re-theme like manual groups.

## v1.88.1 (2026-06-13) — Wizard shows everything + all settings re-editable

_Released as v2.23.0._

### Changed
- **Reopening the setup wizard now shows every step**, pre-filled with what you've already saved and tagged **“✓ already set”** — nothing is hidden, so theme, GitHub, and Local AI (Ollama) always appear. Each AI backend (Cloud / Ollama / On-device) is judged independently, so having cloud AI no longer hides the Ollama step.

### Added
- **Weather location is now editable in Settings → Personalization**, with the same district pick-list as the wizard (search → pick “Ataşehir · İstanbul · Türkiye”). Shows your current location too.
- **“Choose a theme…” button in Settings** opens the theme picker, so theme is reachable from Settings as well.
- Editing your **display name, GitHub username, search engine, or weather** in Settings now updates the start page **immediately** (previously some only applied after a restart).

## v1.86.6 (2026-06-13) — Fuller setup wizard + district-accurate location

_Released as v2.22.0._

### Added
- The setup wizard now covers **a lot more**: default **search engine**, **make Vex your default browser**, the three AI backends as **separate steps** (Cloud / Claude, local **Ollama** with a one-click detect, and **on-device** WebGPU), **Vex Sync**, and adding your first login to the **password manager** — on top of theme, name, weather, and GitHub.
- **District-level location.** Weather location now searches up to 5 matches and lets you pick the exact one shown as *“Ataşehir · İstanbul · Türkiye”* — so districts resolve correctly instead of snapping to a stray top hit. Applies to both the setup wizard and the start-page location button.

### Changed
- Resume logic understands the new steps: configuring **any one** AI backend clears all three AI steps (you’re never nagged to set up Ollama after you’ve set up cloud AI), and each other step disappears once its value is saved.

## v1.85.1 (2026-06-12) — Update prompt + resumable setup wizard

_Released as v2.21.0._

### Added
- **Update available popup.** A few seconds after launch (and from Settings → Check for Updates), if a newer version exists Vex shows a prompt with a **Download** button that grabs the new installer directly. Uses the lightweight HTTPS version check, so it can't crash the app like the old auto-updater path.
- **Setup-wizard button** in the top bar, just right of the reload button — re-open the onboarding wizard anytime if you skipped it during first run.

### Changed
- The onboarding wizard now **resumes instead of restarting.** Re-opening it shows only the steps you haven't completed yet (theme, name, weather, GitHub, AI) and skips the ones already set — so pausing part-way doesn't make you redo everything. If nothing's left, it just says you're all set.

## v1.77.6 (2026-06-12) — Theme previews actually render now

_Released as v2.20.3._

### Fixed
- The theme preview thumbnails were **collapsing to zero size**, so every card showed only a flat colored label bar instead of the preview. Two layout bugs caused it: the thumb used `aspect-ratio` for its height (which computes nothing when its only child is absolutely positioned), and the card is a `<button>`, whose UA default `align-items: flex-start` stopped the thumb from stretching to full width. The thumb now has an explicit width and height, so the detailed mini-window preview renders for every theme. Verified by capturing the real picker CSS, not a simplified mock.

## v1.76.6 (2026-06-12) — Bulletproof theme previews

_Released as v2.20.2._

### Fixed
- Theme previews were rendering as **flat color blocks** in the installed app (the container-query CSS they relied on didn't apply in that context). Each preview is now drawn with **inline styles only** — no external CSS classes, no CSS variables, no container queries — using each theme's real colors read directly from its stylesheet. Every theme (originals and new alike) now shows the identical detailed Vex window, and the previews can't be defeated by stale, cached, or overridden styles.

## v1.75.6 (2026-06-12) — Detailed live previews

_Released as v2.20.1._

### Changed
- The live theme previews are now the **detailed** Vex window (top bar, sidebar, tab, and the full Vex Sync settings content) — the same rich look the new themes had — rendered live from CSS in each theme's colors. Every theme's preview is identical in style and never an image file.

## v1.75.1 (2026-06-12) — Live theme previews + sidebar fixes

_Released as v2.20.0._

### Changed
- **Theme previews now render live from CSS** in each theme's own colors — no image files at all. Every theme (originals included) is the exact same format, and previews can never be stale, cached, or mismatched between builds again.

### Fixed
- The **close-sidebar button** (next to the Vex Sync icon) now collapses the **entire** left sidebar — icon rail included; click again to reopen. Removed the duplicate toggle that was next to the AI button.

## v1.73.6 (2026-06-12) — Sidebar toggle by the sync icon

_Released as v2.19.1._

### Added
- A **close/open left sidebar** button in the top bar, right next to the Vex Sync icon (also still on Ctrl+B and in the tabs header).

## v1.71.6 (2026-06-12) — Force-refresh theme previews

_Released as v2.19.0._

### Fixed
- **Theme previews now always reload after an update** — preview images are cache-busted by app version, so the regenerated (uniform) previews show instead of stale cached screenshots. All 35 themes share one identical preview style.

## v1.70.6 (2026-06-12) — Favorite themes + 6 more themes

_Released as v2.18.0._

### Added
- **Favorite themes** — hover any theme card in the picker (Ctrl+Shift+Y or the start-page Theme button) and click the **star** to favorite it. Starred themes appear in a **★ Favorites** section at the top of the picker.
- **6 more themes** — Ruby, Lime, Bronze, Plum, Arctic, and Wine (35 total).
- All previews remain one consistent generated style.

## v1.68.6 (2026-06-12) — 8 more themes + uniform previews

_Released as v2.17.0._

### Added
- **8 new themes** — Slate, Emerald, Amethyst, Volcano, Sapphire, Honey, Mint, and Obsidian (29 total).

### Changed
- **All theme previews now use one consistent style** — every theme card is the same full-app render in its own colors, so the whole picker is uniform.

## v1.66.7 (2026-06-12) — Revert to the original previews

_Released as v2.16.5._

### Fixed
- Restored the **original theme preview screenshots** (the real ones that were always there). v2.16.4 had overwritten them with a generated render — reverted to the v2.16.3 state (original screenshots for the first themes; matching previews for the newer ones).

## v1.66.2 (2026-06-12) — Restore original previews, match the new ones to them

_Released as v2.16.3._

### Fixed
- **Restored the original theme preview screenshots** (Oxford, Ocean, Midnight, etc.) that v2.16.2 had overwritten, and regenerated the new themes' previews in the **same full-app style** (top bar, sidebar, tabs, Settings content) at the same 1400×600 — so every theme's preview now looks consistent with the originals.

## v1.66.1 (2026-06-12) — Real preview screenshots for every theme

_Released as v2.16.2._

### Changed
- **Every theme now has a real screenshot preview** in the picker (not a flat swatch or mini-mockup) — all 21 themes are rendered consistently as an actual Vex window in their own colors. Regenerate anytime with `npm run capture-themes`.

## v1.65.6 (2026-06-12) — Widevine/DRM status

_Released as v2.16.1._

### Added
- **DRM (Widevine) status in Settings → About** — shows whether protected playback (Spotify, Netflix) is actually enabled, so you can tell at a glance if DRM is ready, loading, or only works in the installed build.

### Note
- Protected (DRM) playback requires the **installed, VMP-signed build** — it won't work when running Vex from source (`npm start`). If Spotify says "Playback of protected content is not enabled", check the new DRM line in Settings → About.

## v1.64.8 (2026-06-12) — Theme previews + 6 more themes

_Released as v2.16.0._

### Added
- **6 more themes** — Aurora, Crimson, Gold, Sakura, Cyberpunk, and Monochrome (21 themes total).
- **Live preview cards** — themes without a screenshot now render a real mini-UI mockup (sidebar, tabs, toolbar, text, accent button) drawn from their own palette, so every theme in the picker looks like a proper preview instead of a flat swatch.

## v1.62.8 (2026-06-12) — Fix "Check for Updates"

_Released as v2.15.1._

### Fixed
- **"Check for Updates" no longer closes the app.** It was invoking electron-updater's native checker, which on this build can spawn native helpers that crash the process. The manual check is now a lightweight HTTPS version lookup (fetches the latest release's version and compares) — it can't take the app down, tells you if you're up to date, and links straight to the download when a newer version exists.

## v1.60.3 (2026-06-12) — Search engines, more themes, custom wallpaper & more

_Released as v2.15.0._

### Added
- **Search engine picker** on the start page — click the engine button in the search bar to choose **Google, Bing, DuckDuckGo, Brave, Startpage, Ecosia, or YouTube**. The bar shows which one is active ("Search with DuckDuckGo…") and Enter sends your query there. Your choice is remembered.
- **Sidebar collapse button** — a chevron in the tabs header collapses/expands the left sidebar (still on Ctrl+B; the top-bar button reopens it too).
- **6 new themes** — Sunset, Rosé, Matrix, Mocha, Solarized, and Vaporwave, on top of the existing 8.
- **Custom Image theme** — in the theme picker, choose **Custom Image** and upload any picture; it becomes your start-page wallpaper (auto-downscaled, with a readability scrim) paired with a clean graphite-dark UI.
- **Download an on-device model during setup** — the first-run wizard's AI step now lets you pick and download a WebGPU model right there (where supported).

### Changed
- **Weather shows °C** instead of °F.

## v1.52.8 (2026-06-12) — First-run setup wizard

_Released as v2.14.0._

### Added
- **First-run setup wizard** — on a fresh install, Vex now walks you step-by-step through setting up each tool: pick a **theme**, your **name**, **weather** location, **GitHub** username, and **AI backend** (cloud worker URL / detect Ollama / on-device later). Every step has a **Skip**, and there's a **Skip setup** to bail entirely. Re-run anytime via Ctrl+K → "Run Setup Wizard". Existing installs never see it.

### Changed
- **Weather now shows °C** instead of °F on the start page.

## v1.45.3 (2026-06-12) — Theme button on the start page

_Released as v2.13.0._

### Added
- A **Theme** button in the top-right of the start page — click it and the full theme picker (all 8 themes with previews) appears. Picking one re-themes the whole browser instantly.

## v1.43.3 (2026-06-12) — Daily verse, weather location & Spotify playback

_Released as v2.12.0._

### Added
- **Daily Qur'an verse (Turkish)** on the start page, under the greeting — a different ayah each day (Diyanet translation), cached so it's stable through the day and silently hidden if offline.
- **Set location for weather** — a "📍 Set location" button next to the Weather widget. Type your city (geocoded via Open-Meteo) and the weather switches to it; the button disappears once a location is saved. Stored locally only.

### Fixed
- **Built-in Spotify can play now.** Two causes: the Widevine DRM component wasn't being initialized (castLabs Electron needs `components.whenReady()` before any EME playback), and the `mediaKeySystem` permission was being prompted (and silently failing in the panel) instead of auto-allowed like a normal browser. Both fixed — Play and other playback controls work in the Spotify panel.

## v1.40.3 (2026-06-12) — Spinner fix

_Released as v2.11.5._

### Fixed
- **Loading spinners no longer jump up-and-left each cycle.** The shared `spin` keyframe baked in a `translate(-50%,-50%)` that only the centered webview loader needed, so every other spinner (AI panel "Thinking", history, sync, generic) skipped on loop. The generic spinner now rotates cleanly in place; the centered loader keeps its own keyframe.

## v1.39.8 (2026-06-12) — AI Backend refresh button

_Released as v2.11.4._

### Added
- A **Refresh** button right next to the "Local (Ollama)" status in Settings → AI Backend, so you can re-check Ollama on the spot (it re-pings and reloads the model list). The existing "Refresh Ollama Status" button still works too.

## v1.39.3 (2026-06-12) — Settings scroll fix

_Released as v2.11.3._

### Fixed
- **Settings scrolls again** while the category bar stays pinned. v2.11.2 pinned the header but accidentally killed scrolling (the panel toggles `display:block`, which overrode the flex layout). The header is now an absolutely-pinned overlay and the list keeps its normal scroll — best of both.

## v1.38.3 (2026-06-12) — Settings header fix

_Released as v2.11.2._

### Fixed
- **Settings category bar genuinely stays pinned now** — `position: sticky` wasn't holding in this layout, so the search + category chips are now a fixed header above the scroll area instead. Scroll the settings and the chips stay put.

## v1.37.3 (2026-06-12) — Fixes

_Released as v2.11.1._

### Fixed
- **On-device AI chat hung on "Thinking…"** — the local path was forcing JSON-grammar generation, which stalls small WebGPU models. On-device chat now uses a plain-text prompt (so it actually responds), is scoped to chat only, and has a 120s timeout that falls back to cloud/Ollama if anything stalls — so the spinner can never loop forever.
- **Settings category bar now stays pinned** while you scroll (the sticky styling moved onto a solid toolbar wrapper).

### Added
- **Search bar in Settings** — filter all settings by keyword; the category chips hide while searching.

## v1.34.8 (2026-06-12) — Screenshot-to-code + MCP tools in the agent

_Released as v2.11.0._

### Added
- **Screenshot → Code** (Ctrl+K → "Screenshot → Code") — capture the current page and have AI rebuild it as a single self-contained file. Choose **Plain HTML+CSS**, **HTML+Tailwind**, or **React (CDN)**, then preview the result in a new tab or copy the code. The screenshot is downscaled client-side before upload to keep it fast and cheap. *(Requires the AI worker redeployed with the new `screenshot-to-code` vision action — the app shows a clear message if your worker is older.)*
- **MCP tools in the agent** — tools from your connected MCP servers are now offered to the autonomous agent alongside its built-in actions (namespaced `mcp__…` so they never collide). Ask the agent to do something a connected MCP server can handle and it can call that tool directly, feeding the result back into its reasoning. The standalone MCP explorer from v2.10.0 still works for manual calls.

## v1.32.3 (2026-06-12) — MCP client

_Released as v2.10.0._

### Added
- **MCP Servers** (Settings → MCP Servers, or Ctrl+K → "MCP Servers & Tools") — connect Vex to **Model Context Protocol** servers over HTTP. Add a server (URL + optional bearer token), Vex performs the MCP handshake and lists the server's tools, and a built-in **explorer** lets you pick a tool, fill in JSON arguments (pre-skeletoned from the tool's input schema), and run it — seeing the result inline. JSON-RPC traffic is proxied through Vex so there are no CORS limits, and both plain-JSON and SSE responses are handled.
- Scope note: this is a standalone MCP client/explorer; wiring MCP tools into the autonomous agent is a planned follow-up, kept separate so the stable agent is untouched.

## v1.29.8 (2026-06-12) — On-device AI (WebGPU)

_Released as v2.9.0._

### Added
- **On-Device AI** (Settings → On-Device AI, or Ctrl+K → "On-Device AI") — run a small LLM **entirely on your machine** via WebGPU: private, offline, no server. Pick a model (Llama 3.2 1B/3B, Qwen 2.5 1.5B, Phi 3.5 mini), press **Download & load** (weights download once and cache), and flip on "Use on-device AI for chat & summaries". Chat / summarize / explain / translate then run locally; agent & multi-tab still use cloud.
- Fully opt-in and safe: nothing downloads until you ask, WebGPU is feature-detected (the option explains itself if your device lacks it), and the router **falls back to cloud/Ollama automatically** if on-device isn't ready or errors. Your model choice is remembered.

## v1.24.8 (2026-06-12) — Cross-site tracker insights

_Released as v2.8.0._

### Added
- **"Following you across sites"** in the Privacy Report (Ctrl+K → "Privacy Report") — Vex now records *which of your sites* each blocked tracker appeared on, and surfaces the ones seen on multiple sites: the companies actually following you around the web, ranked by reach, with the site list. Turns the raw block count into a real privacy picture (Ghostery/Disconnect-style).

## v1.22.8 (2026-06-12) — Persistent AI memory

_Released as v2.7.0._

### Added
- **AI Memory** (Settings → AI Memory) — tell Vex facts and preferences to keep in mind in *every* chat: your name, role, tone ("answer concisely"), languages, tech stack, location… They're injected as context on each AI request, so the assistant stops forgetting who you are between sessions.
- **Remember a fact** (Ctrl+K → "AI: Remember a Fact") — jot a memory from anywhere without opening settings.
- Works on **both** the local (Ollama) and cloud backends — no worker change needed — and is purely additive (never overrides your persona or the default prompt). Memory is per-device but **syncs across your devices** when Vex Sync is on. Toggle it off anytime; nothing is sent until you add a fact.

## v1.17.8 (2026-06-12) — Developer & power tools

_Released as v2.6.0._

### Added
- **API client** (Ctrl+K → "API Client") — a built-in REST client: pick a method, set headers and a body, hit Send, and browse the response as a collapsible, syntax-coloured JSON tree (or raw text). CORS-free (runs in main, like curl); shows status, time, and size.
- **Format JSON** (Ctrl+K → "Format JSON") — turn the current raw-JSON tab into the same collapsible tree.
- **Responsive Preview** (Ctrl+K → "Responsive Preview") — see the current page side-by-side at iPhone SE / iPhone 14 / iPad / laptop / desktop widths in one overlay, with reload-all. Polypane-lite for checking responsive layouts.
- **Watch This Page** (Ctrl+K) — Vex periodically refetches a page, strips it to text, and **alerts you when it changes** (restocks, docs, status pages, listings). Manage everything in **Watched Pages**; optional OS notifications. Each watch runs on its own interval.
- **Wayback archiving** — "Save to Wayback Machine" preserves the current page on web.archive.org; "View Archived Version" (also on right-click → links) opens the latest snapshot to recover dead/changed links.

## v1.12.8 (2026-06-12) — Privacy hardening pack

_Released as v2.5.0._

### Added
- **Fingerprint protection** (Settings → Privacy Hardening, default off) — Brave-style "farbling" injects tiny, per-session, imperceptible noise into the canvas / WebGL / audio readouts that tracking scripts hash to fingerprint you, and normalizes `hardwareConcurrency` / `deviceMemory` / GPU strings. The noise is consistent within a session (sites still work) but changes every launch, so you can't be silently linked across sites or over time. Applies to pages opened after toggling.
- **DNS-over-HTTPS** (Settings → Privacy Hardening, default off) — encrypt your DNS lookups via Cloudflare, Google, or Quad9. *Opportunistic* (safe, falls back to system DNS) or *Strict* (DoH only). Applies browser-wide immediately via Chromium's secure resolver.
- **Privacy Report** (Ctrl+K → "Privacy Report", or the button in Settings) — a live shield showing how many trackers/ads were blocked this session, the top blocked domains, and your fingerprint + DNS protection status. Reset counters anytime.
- The existing ad/tracker blocker now **tallies** what it stops so the report has real numbers.

## v1.5.3 (2026-06-12) — Reading pack: highlights, recall & accessibility

_Released as v2.4.0._

### Added
- **Persistent highlights** — select text on any page and highlight it (Ctrl+K → "Highlight", or right-click → Highlight; yellow/green/pink). Highlights are stored locally per-URL and **reappear every time you revisit the page**. Add a note to any highlight. New **Highlights** sidebar panel lists every highlight across all pages, grouped by page, with a count badge.
- **Recall ("memex")** — full-text search of everything you've read. As you browse, the readable text of each page is indexed locally (capped, stored in `userData/recall.json`, never uploaded). The new **Recall** sidebar panel finds any page by its *content* — "that paragraph about DPI throttling" — not just its title. Off-the-record/container/file pages are never indexed. Toggle + clear in Settings → Recall.
- **Reading & Accessibility pack** (Settings → Reading & Accessibility), applied to every page:
  - **Dyslexia-friendly fonts** — Lexend, Atkinson Hyperlegible, OpenDyslexic.
  - **Color-vision filters** — protanopia / deuteranopia / tritanopia simulation + grayscale (feColorMatrix).
  - **Reading ruler** — a translucent bar that follows your cursor to keep your place.
  - **Bionic Reading** (Ctrl+K) — bolds the start of each word to speed reading; run again to undo.
  - **Speed Read / RSVP** (Ctrl+K) — flashes the article one word at a time at an adjustable 150–900 WPM.
  - **Translate Selection** (Ctrl+K) — translate highlighted text into your language inline.

## v1.0.3 (2026-06-12) — Adaptive memory guard

_Released as v2.3.2._

### Added
- **Memory guard** (Settings → Performance) — when total browser memory crosses a ceiling (default 1.2 GB), Vex sleeps the least-recently-used background tabs (never the active or pinned ones) until back under. Light sessions are untouched; heavy ones stay capped, keeping Vex near its floor without disrupting normal use. Off / 0.9 / 1.2 / 1.6 / 2.4 GB.

## v0.34.6 (2026-06-12) — Lazy session restore (big memory win)

_Released as v2.3.1._

### Changed
- **Lazy session restore** — on launch, only the focused tab loads a webview; the rest of your saved session restores as lightweight placeholders (title + favicon) and materializes the instant you click them. On a real session this cut startup memory by ~60% (≈950 MB → ≈390 MB private). Sleeping tabs and tab groups are unaffected; auto-sleep skips not-yet-loaded tabs.

## v0.34.5 (2026-06-12) — Library, AI tab commands & the works

_Released as v2.3.0._

### Added
- **Read Later / Library** — save pages to a queue (Ctrl+K → "Read Later"), unread badge on the new Library sidebar panel; opening marks read.
- **Auto-archive** — tabs untouched for N days (Settings → Library) close into the Library archive instead of rotting open.
- **Clip to Notes** — selected text (or the page link) saved into a pinned "Clippings" note with source + date.
- **AI Tab Commands** — "close all YouTube tabs", "group my shopping tabs": AI plans, you confirm, it applies.
- **Now Playing** — a mini bar for tabs making sound: play/pause, mute, jump-to-tab.
- **Pin Site to Sidebar** — keep any site as a Vivaldi-style web panel (right-click its icon to unpin).
- **Off-the-Record tab** — ephemeral tab: no history, cookies vanish on close.
- **Boss key** — Ctrl+Alt+H hides + mutes every Vex window instantly; again to restore.
- **Reverse-image search** — right-click any image → Search with Google Lens / copy / open.
- **QR code** — Ctrl+K → "QR Code" to open the current page on your phone.
- **Per-tab volume** — tab right-click → "Page volume…".
- **Resource Monitor** — live CPU/memory per browser process.
- **Quick slots** — Ctrl+Alt+1/2/3 run your first three command chains.
- **Ambient grouping** — links opened from a grouped tab join that group automatically.

## v0.34.4 (2026-06-12) — Focus, gestures, bookmarks, feeds & more

_Released as v2.2.0._

### Added
- **Focus Mode** — Ctrl+K → "Focus 25/50": hides all chrome and blocks distracting sites (editable blocklist in Settings → Focus) for the session.
- **Compact Mode** — collapse both sidebars for maximum page space (persists).
- **Mouse gestures** — hold right button and drag: ← back, → forward, ↑ top, ↓ reload, ↓→ close tab, ↓← reopen.
- **Bookmarks** — ☆ in the URL bar + a Bookmarks sidebar panel with folders and search.
- **Feeds (RSS)** — a minimal, algorithm-free feed reader panel.
- **Read Aloud** — text-to-speech for the current article.
- **AI Compose** — AI writes/rewrites text straight into the focused input on the page.
- **Command Chains** — run several command-bar actions as one command (Settings → Command Chains).
- **Container tabs** — Work/Personal/Shopping tabs with isolated cookies (log into two accounts at once).
- **Cookie-banner auto-hide** — major consent walls are hidden and scroll unlocked (toggle in Settings).
- **Screenshot annotation** — pen/box/arrow editor on captured screenshots.
- Sync worker: no-email dev fallback for sign-in (returns the code when RESEND_API_KEY is absent).

## v0.34.3 (2026-06-12) — Peek, Skills, Boosts, Handoff & Passwords

_Released as v2.1.0._

### Added
- **Peek** — Shift+click any link to preview it in a floating overlay; Esc dismisses, Ctrl+Enter (or one click) promotes it to a real tab.
- **AI Skills** — saved, reusable AI commands ("Summarize in 5 bullets", "Explain like I'm 5", …) that run on the current page from the command bar; create your own in Settings → AI Skills.
- **Boosts** — per-site customization: **Zap Element** (Ctrl+K) hides any element forever on that site; **Boost This Site** opens a custom CSS/JS editor. Managed in Settings → Boosts.
- **Send to Phone / Handoff** — push the current tab to your other Vex devices via the sync worker (Ctrl+K → "Send to Phone"); tabs sent from Vex Mobile open here automatically. Requires Vex Sync sign-in.
- **Password manager** — Vex offers to save logins as you sign in, autofills them on return visits, and lists them in Settings → Passwords. Encrypted at rest with the OS keychain (safeStorage/DPAPI); never-save list per site.

## v0.34.2 (2026-06-12) — Settings glow-up & customizable sidebar

_Released as v2.0.5._

### Added
- **Customizable sidebar buttons** — right-click a service icon (Claude / WhatsApp / Spotify) to **Rename**, **Change icon** (15-icon picker), **Change link**, **Delete (hide)**, or **Reset**. Claude can one-click **Switch to Claude / Gemini / ChatGPT**. Customizations persist across launches.

### Changed
- **Settings redesign** — the flat list is now vivid, color-coded **category cards** with icons, a sticky category nav to jump between sections, and livelier toggles/inputs/buttons. All existing settings and handlers are unchanged.

## v0.34.1 (2026-06-12) — Guided tour

_Released as v2.0.4._

### Added
- **Interactive tour** — a spotlight walkthrough that highlights every control (address bar, vertical tabs, workspaces, command bar, AI agent, split screen…) with tooltips and Back / Next / Skip. Offered automatically on first run; replay anytime via `Ctrl+K` → "Tour".

## v0.0.3 (2026-04-16) — Polish & Cleanup

_Released as v1.2.0._

### Changed
- Removed duplicate AI button from sidebar — top-bar button is now the single entry point
- Settings About: prominent version display with Electron/Chromium versions
- Unified toast notifications (slide-in from right, color-coded borders)
- Workspace accent color stripe at top of window

### Added
- Copy URL button in URL bar
- Middle-click to close tabs
- Double-click URL bar to select all
- Electron + Chromium version info in Settings About
- "Report Issue" link in Settings
- Update check timestamp persistence

### Fixed
- AI panel no longer registered in sidebar panel system
- Consistent spinner and empty state CSS classes available globally

## v0.0.2 (2026-04-16) — Multi-Tab AI

_Released as v1.1.0._
- Tab selector: Current/All/Group/Custom tab selection modes
- Cross-tab AI reasoning with comparison tables
- Multi-tab context extraction (parallel, 60K char budget)
- "Compare tabs" and "Summarize tabs" quick actions + commands

## v0.0.0 (2026-04-16)

_Released as v1.0.0._

### Features
- Vertical tabs with drag reorder and tab groups
- Sidebar panels: WhatsApp, Claude AI, CUSA, Roblox, GitHub
- Custom start page with editable shortcuts, weather, GitHub stats
- Command bar (Ctrl+K) with URL, search, and AI mode
- Ad/tracker blocker with 40+ domains
- Tab sessions, workspaces (Personal/CUSA/School/Dev)
- Notes panel with markdown preview
- Downloads manager with progress tracking
- Full browsing history with search and date filters
- Memory panel with per-tab usage and sleep mode
- Auto-sleep inactive tabs
- Tab restore on relaunch, recently closed tabs (Ctrl+Shift+T)
- Theme editor with 7 presets + custom colors
- Reading mode, translate, screenshots
- Zoom per-domain persistence
- Tab preview on hover
- F11 fullscreen with auto-hiding sidebars
- Per-video PiP button overlay
- Tab audio indicator + mute (Ctrl+M)
- Incognito/private windows
- Tab pinning (icon-only mode)
- AI assistant panel with page context awareness
- AI agent with 19 tools (navigate, click, type, extract, etc.)
- 3 permission modes: Ask, Plan, Auto
- Scheduled AI tasks with templates
- Auto-updater with GitHub Releases
- Windows installer (NSIS) with Start Menu + Desktop shortcuts
