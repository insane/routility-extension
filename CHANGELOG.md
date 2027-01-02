# Changelog

Every RoUtility update, what changed and who helped. The same log is in the extension under Settings > RoUtility > What’s New.

## Everyone who helped

- Code: [@Scripzy](https://github.com/Scripzy), [@primary999](https://github.com/primary999), [@reqonn](https://github.com/reqonn), [@awkward222](https://github.com/awkward222)
- Bug reports and ideas: [@reqonn](https://github.com/reqonn), api_cats

## 1.9.6 (January 2, 2027)

The Limiteds tab on the avatar page no longer goes blank.

**Fixed**

```diff
- Avatar: the Limiteds tab no longer stays empty when you open it from another Accessories tab
- Avatar: the arrow between Accessories and Limiteds is back
- Avatar: clicking a head or face in Wearing takes it off, like Headless Head
- Items: a normal item is no longer called hidden when Roblox is just busy
```

## 1.9.5 (January 2, 2027)

Mass Send’s worth limit understands k and m, Play stays out of blocked servers, and the extension is a smaller download.

**Improved**

```diff
+ Smaller download: the extension is about 7% smaller, with every feature still in it
+ Profiles: losses in trades are easier to read on dark themes
+ Trade Analysis: Why starts with what you gain or lose in value and price, and similar lines are combined
+ Inventory: the Limiteds tab shows placeholder cards while it loads
+ Home: Your Most Played looks tidier when it’s empty
+ Private Servers: the search box matches the other pages
```

**Fixed**

```diff
- RoUtility bot: it no longer opens by itself on every page for new users, it waits as an unread message in your chat
- Mass Send: amounts like 25k or 1.5m in Skip people worth over are read correctly, so it no longer skips almost everyone
- Mass Send: Continue checks people again after you change a limit, and a Test Run no longer removes the Continue button
- Mass Send: the queue no longer gets stuck on Starting when you don’t have an item anymore
- Play: with launch details off, it no longer joins a server you blocked or your last server when no other server is open
- Outfit Rotator: it no longer changes your outfit while you edit your avatar on a translated Roblox page, and Select All works after a saved character was deleted
- Username Ideas: turning it on or off works without a refresh
- 2020 theme: the Home greeting no longer cuts off your name, and trade dates stay on one line
```

## 1.9.4 (January 1, 2027)

Mass Send contacts Roblox far less, Home and Charts do less work, and two layout bugs are fixed.

**Improved**

```diff
+ Mass Send: your filters are checked with RoUtility first, so Roblox is only asked about people who pass
+ Home and Charts: Play and menu buttons are added when you point at a game instead of to every game at once, so the pages carry less
```

**Fixed**

```diff
- Mass Send: it slows down when Roblox limits you and stops if that keeps happening, instead of trying again and again
- Profiles: Mutual Communities and Place Visits no longer overlap the buttons when someone is in a game
- Inventories: an empty Limiteds tab shows one message instead of two
```

## 1.9.3 (December 31, 2026)

Trade in the old 2017 look, block servers you don’t want back, and skip people with lots of trade ads.

**New**

```diff
+ 2017 trading: the send trade page and the Trades list get their old look back, with values, prices and RAP added. Shows when the 2017 theme and Old Trade Window are both on
+ Block servers: block a server from its Recent Servers card and RoUtility won’t pick it for you for 2 days
+ Don’t Put Me Back in My Last Server: a switch next to Recent Servers that has Play join another open server instead. It’s off until you turn it on
+ Mass Send: skip people with more trade ads than a number you set
```

**Improved**

```diff
+ Item pages: Resellers now come before Recent Trades
```

**Fixed**

```diff
- Outfit Rotator: it no longer stops when the avatar editor is open in another tab or the browser puts a Roblox tab to sleep
```

## 1.9.2 (December 31, 2026)

See which Roblox items just went limited or came back on sale, and get better username ideas.

**New**

```diff
+ Recently Updated: a new sort on the Marketplace shows Roblox items that went limited, came back on sale or went on sale, newest first, with what happened and when under each name. Turn it off in Settings > Marketplace
```

**Improved**

```diff
+ Username Ideas: chill, funny and cute names are now picked by hand instead of random word pairs, and the code style has more real programming terms
```

**Fixed**

```diff
- Marketplace filters: the category menu shows every option again in the 2017 and 2020 themes, so Makeup is no longer hidden
```

## 1.9.1 (December 30, 2026)

Get username ideas when you change your name, and use the catalog filters in the classic themes again.

**New**

```diff
+ Username Ideas: the Change Username window suggests usernames nobody has yet, in chill, funny, cute, short and code styles. Type your own word to build them around, and click one to fill it in. Turn it off in Settings > Account & Security
```

**Improved**

```diff
+ Menus and lists open upward when there’s no room below, like More on Trade Ads and Friends own on items
+ Catalog cards: stock counts in the millions are shortened, so they no longer run off the picture
```

**Fixed**

```diff
- Catalog filters: the menus open in full again in the 2017 and 2020 themes
- Trades: the Closed tab is no longer cut off in the 2020 theme
- Home: the card you get when hovering a friend is solid again in the 2017 theme
- Servers: the Latest tag is readable on light themes
```

## 1.9.0 (December 29, 2026)

Shuffle your outfit, pick a background for the 3D avatar preview, and double-check before you sell a limited.

**New**

```diff
+ Shuffle Outfit: a button in the Wearing panel on the avatar page puts on random clothes and accessories you own, and Restore brings back what you wore before. Turn it off in Settings > Avatar
+ Avatar preview backgrounds: pick from 10 colors, including Transparent, or 3 rooms, and your choice is remembered
+ Double-Check Sales: two checks before a limited goes on sale, with the price next to its RAP and Value and what you’d get. Turn it off in Settings > Robux
```

**Fixed**

```diff
- Friend requests: Ignore all lines up with Filter and the search box, and matches them in the 2020 theme
```

## 1.8.9 (December 29, 2026)

Museum items are shown at their real Roblox size, and Saved Outfits works next to RoValra.

**Improved**

```diff
+ Museum: items use their real Roblox size, so wide ones like The Dusekkar are no longer tiny, and you stop in front of them instead of walking through
```

**Fixed**

```diff
- Saved Outfits: the section shows on profiles again when you also use RoValra, and no longer goes missing sometimes in the 2020 theme
- Taken-down games: the page shows Roblox’s blocked icon instead of a big empty space, and the tabs fill their bar
```

## 1.8.8 (December 27, 2026)

Save the original picture an item is made from, see a 3D avatar preview closer to Roblox, and keep 3D clothing on in the avatar editor.

**New**

```diff
+ Item Template: item pages have a Template row that shows the original picture an item is made from, like a shirt template or a hat’s texture, and lets you save it. Turn it off in Settings > Items
```

**Improved**

```diff
+ 3D avatar preview: closer to Roblox, with metal, shine, bumps, truer glow and soft shadows on your avatar
```

**Fixed**

```diff
- Values: when a price download fails, RoUtility tries again within seconds, so values show up without refreshing the page
- Avatar editor: 3D clothing no longer comes off when you wear an animation, gear, shoes, makeup or a saved costume
- Avatar editor: the page no longer jumps and reloads when you wear a fourth hat or another extra accessory
- 3D avatar preview on Firefox: items that never showed up, like Frostfall Valkyrie, now do
- Friends on Home: hovering over friends is much smoother, most of all in the 2020 theme
- Friends on Home: a friend’s card no longer stays open when you switch to another window
- Friends list: your own list no longer shows twice when it’s hidden from others
- Search: the like, player and Robux icons show on the Avatar and Messages pages, and values are readable on light themes
- Item pages: the friends pill lines up with the star and Report
```

## 1.8.7 (December 27, 2026)

Item pages show what an item has, like Particles or PBR Texture, with the exact numbers when you hover.

**New**

```diff
+ Properties: a line of icons on item pages for what an item has, like Particles, PBR Texture or Glows. Hover, tap or tab to one to see the exact numbers. Turn it off in Settings > Items > Item Page Extras.
```

## 1.8.6 (December 27, 2026)

Special serials stand out with a colored tag and frame, and trade ad tiles match your theme.

**Improved**

```diff
+ Special serials: a colored tag, frame and glow in the limiteds window, the inventory’s Limiteds tab and inventory search
+ Limiteds window: the Limited and Limited U tags sit in from the edge
```

**Fixed**

```diff
- Trade Ads: Looking For tags and asking values no longer have a dark box that ignores your theme
- Inventory: cards no longer overlap in small windows
```

## 1.8.5 (December 27, 2026)

Roblox pages load and scroll much smoother with RoUtility on.

**Fixed**

```diff
- Lag: pages scroll smoothly again and load faster. Some of our styling made the browser recheck the whole page on every small change.
```

## 1.8.4 (December 26, 2026)

Limited pages show market info as cards, the Trade Calculator gets a give and receive bar, and you can skip the overpay warning for special serials. The chat bot now works on Messages and Avatar, and the 2017 and 2020 themes get a round of fixes.

**New**

```diff
+ Skip Special Serials: turn off the overpay warning when you’d get a serial like #1, #777 or #1234. It’s under Overpay Warning in settings.
+ Trade Calculator: a bar shows what you give against what you get.
+ Forum: the last poster’s headshot shows next to each forum. Pick Text Only in Customize for the old look.
```

**Improved**

```diff
+ Limiteds: market info is now in cards under the picture, with a meter for demand.
+ Transactions: more space on the sides, and rows at 0 are faded.
+ 2020 theme: catalog filters fit and items fill the page, and friend dates and trade tabs no longer get cut off.
+ My Badges, Sandbox, Adjust Accessories and the chat bot buttons are tidier.
+ Quick search shows the right shortcut on Mac.
```

**Fixed**

```diff
- Mass Send, Trade Calculator, Dream Item and the chat bot count Very High and Very Low demand correctly. “High demand or better” used to skip Very High items.
- The chat bot and chat resizing work on Messages and Avatar.
- Player pictures that fail to load try again instead of showing a broken image.
- 2017 and 2020 themes: the chat bar, Messages tabs and page numbers keep the theme’s colors.
- Liquid Glass: no more dark strips beside rows of games.
- Avatar: the Robux icon shows in Outfit Worth again.
- The switches in My Badges and Outfit Rotator no longer show a checkmark when they’re off.
- 2020 theme: Old Ad Spots shows an ad on Home.
```

## 1.8.3 (December 26, 2026)

Trade Ads get demand and series filters, a Favorites tab and more sorting. Profiles show what someone is looking for, 3D previews draw icy and glowing items correctly, and trades show our value differences next to other extensions again.

**New**

```diff
+ Trade Ads: filter the Offering and Looking For sides by demand, series or tags, and pick several at once.
+ Trade Ads: Wants My Items shows ads that want something you own.
+ Trade Ads: a Favorites tab. Press the star on an ad to save who posted it.
+ Looking For on profiles: see the items and tags someone wants in trades. You can turn it off in settings.
```

**Improved**

```diff
+ Trade Ads: sort by highest or lowest value and price, and search a serial like #99.
```

**Fixed**

```diff
- 3D previews: tinted, glowing and see-through items, like Frostfall Valkyrie, look right in Try On and the Museum.
- Trades: our value and price differences, and player names, show again when RoValra is on too.
- Trades: our differences also show next to RoQoL and RoPro.
- Trades: with RoValra on, trades we warn you about can be sent again. The “I’ve reviewed this trade” box was hidden.
- Trades: our prices no longer get cut off next to RoValra’s in the trade window.
```

## 1.8.2 (December 25, 2026)

Trade Ads catch up with the site: a Lowballs tag, asking for an amount of value, and Repost. Inventory prices load right away, fake copies no longer show the real item’s value, and bios and join status update on open profiles.

**New**

```diff
+ Trade Ads: a Lowballs tag for Looking For, for people who take offers below value.
+ Trade Ads: ask for an amount of value, like 570K, in place of a tag.
+ Trade Ads: ads show for 7 days, then move to Older in My Ads, where you can repost them as they are or edit them first.
```

**Improved**

```diff
+ Trade Ads: My Ads shows how many posts you’ve used in the last 24 hours and when you can post next.
+ Special serials follow the site’s new rules, so #11, #22 and palindromes no longer get a color.
```

**Fixed**

```diff
- Values: copies that use a limited’s name no longer show the real item’s value, on cards, in trades or in profile totals.
- Bios: classic profiles pick up a changed bio when you come back to the tab, and hover cards show bios again.
- Join Game: classic profiles show it within about 10 seconds of someone turning joins on, and it follows them when they switch servers.
- Inventory: prices on the Limiteds tab load right away, and only one category is highlighted at a time.
- Inventory: Limiteds cards in the 2017 and 2020 themes no longer have empty space at the bottom.
- Games: when a hidden game belongs to a community, its page opens that community.
- What Changed: no longer shows “[TITLE UNAVAILABLE]” as a game’s old name.
- Chat bot: reads amounts with commas, like 40,000 Robux, and understands “what is my inventory worth”.
- Trade Calculator: the % is right when you’re losing on a trade.
- Time Machine: compares past days with what someone owns now, instead of the last saved day.
- Trades: value pills no longer cover names in narrow lists.
- Sandbox and Outfit Rotator menus match the rest of Roblox again.
```

## 1.8.1 (December 24, 2026)

Search your old trades, open trades in Roblox’s old trade window, see serials on trade ads, and bring back the old sidebar icons and ads.

**New**

```diff
+ Search Old Trades: find a completed trade by item, serial, UAID or player, with your very first trade on top. Trades are saved on your device only and load slowly while the Trades page is open. UAIDs work for items you still own. It’s in the menu on the Trades page.
+ Old Trade Window: with the 2017 theme on, trades open in a copy of Roblox’s old trade window with values and prices added. It follows your theme and marks items someone no longer owns. Off by default.
+ Old Sidebar Icons: the 2017 theme uses Roblox’s own icons from back then. You can turn them off in settings.
+ Old Ad Spots: old ads made by players around the page in the 2017 and 2020 themes. They’re only pictures: nothing loads from ad networks and they can’t be clicked. Off by default.
+ Trade ads show serials on offered items, and special serials like #1, #1337 and palindromes get their own colors.
+ New currencies: CHF, SGD and HKD.
```

**Improved**

```diff
+ Mass Send never adds projecteds on its own, unless you turn that off under Never add.
+ Robux in a trade counts toward Value after Roblox’s 30% fee, and in full toward Price.
+ New item icons that match routility.io, and clearer labels like Low Data, Manipulated and Volatile in place of Low Confidence.
+ Owners on item pages: bigger serials, a gold, silver or bronze ring around #1, #2 and #3, a clock on copies on hold, a Terminated tag and filter for banned owners, trade tags like Not for trade and Overpay, and Private / Hidden for owners we can’t see.
+ Museum: trade tags and the rare, on hold, projected, hoarded and status icons show with the item’s name.
```

**Fixed**

```diff
- Trade ads: Looking For starts at the same spot on every ad.
- 2017 theme: the catalog’s search bar is back in shape, and item cards no longer have empty space at the bottom.
- 2020 theme: long prices on item pages no longer go behind the Buy button.
- Trade Calculator and the overpay warning: long amounts are no longer cut off.
- Settings: the New pill on Roblox Experiments stays inside the menu.
- Charts: Classics no longer shows on top of the filter menu, its year menu opens fully, and each row has one set of arrows.
- 2017 theme: custom themes no longer get solid boxes behind Charts rows or Currently Wearing, and pale labels on servers and badges are easier to read.
- Catalog: the Owned tag no longer covers how many copies are left.
- Forum and communities: the blank Customize and Export CSV icons are back.
```

## 1.8.0 (December 22, 2026)

Plan trades to a limited you want, walk through anyone’s limiteds in 3D, see what they owned on past days, and drag limiteds into a rebuilt RoUtility bot.

**New**

```diff
+ Dream Item: pick a limited you want and see up to three trades that could get you there from what you own, with people who might say yes. Open Trade fills in both sides, and nothing is sent until you press Send. It’s in the menu next to Trades.
+ Museum: a 3D room with someone’s limiteds that you can walk around, fire and smoke included, opened from an icon next to their value on profiles. Pick what’s on show in your own, and copy a link to share it.
+ Time Machine: see what someone owned and what it was worth on past days, back to May 2026, and what changed that week. It’s next to the Museum icon on profiles.
+ RoUtility bot in chat: rebuilt from the ground up. Drag any limited or player from the page into the chat to look them up or build a trade on a scale that tips to the better side. Limiteds spin in 3D, /battle puts you against another player, /me shows your trader rank, and /mystery, /play and /8ball are there for fun.
```

**Improved**

```diff
+ Mutual friends and communities on Classic Profiles: always in the same spot, next to the username. Pick another spot or add small pictures under Profiles in RoUtility’s settings.
+ Other extensions: RoUtility works better next to RoPro, RoQoL, RoValra and RoGold. When one of them already shows the same thing, RoUtility’s copy usually steps aside.
```

**Fixed**

```diff
- Profiles with a private friends list: inventory value, mutual friends and communities, and place visits show again on the regular layout.
- Protected shield: shows up with the name instead of before it.
- Limited label on item pages: sits right in the corner in see-through themes.
- RoPro: Your Most Played on Home no longer overlaps RoPro’s, and RoUtility’s Sandbox link stays in the menu.
- RoQoL: price alerts read the right price when RoQoL adds USD to it.
```

## 1.7.1 (December 22, 2026)

RoUtility’s settings match Roblox’s new settings page, plus a big round of fixes all over the extension.

**Improved**

```diff
+ Settings: outlined cards, smaller titles and more space, like Roblox’s new settings page, in every theme. The Saved message stays in view, and dropdowns work with the arrow keys.
+ Search: results show as they arrive instead of waiting for the slowest one.
+ Classic Profiles: open without waiting for slow parts, which fill in as they load.
+ Managing friends and badges: removing a lot at once has a Stop button, and a double-click no longer skips the confirmation.
+ Clean Up Trades: overpays based only on RAP are no longer ticked for you.
```

**Fixed**

```diff
- Trades: Decline and Cancel on a trade row always act on that trade, even when a new one from the same person comes in.
- Trades: opening a trade with Robux on their side no longer slows the page down.
- Wrapped: shows last year through January instead of starting over on January 1.
- Mass Send: starting a queue no longer adds a blank extra send.
- Friend requests: a request’s message no longer shows under the wrong person.
- Spending: saved purchase history no longer misses purchases. It’s read again once after this update, so totals look low until that finishes.
- Classic Profiles: Place Visits counts every public experience, and saving your About no longer brings the old text back.
- Creator Hub: the DevEx card no longer shows $0.00 when Roblox doesn’t answer, and the pending sales card stops asking when there are none.
- 2017 and 2020 themes: friend cards line up in even rows, and My Transactions and community pages have space on the sides.
- My Transactions: there’s a gap between the Robux icon and your balance.
```

## 1.7.0 (December 22, 2026)

Trade ads have a new Special Serials tag for what you’re looking for.

**New**

```diff
+ Trade Ads: Special Serials is a new Looking For tag, after Rares, for ads that want items with special serial numbers.
```

**Fixed**

```diff
- Friends on Home: the card that opens when you hover a friend slides under the top bar as you scroll instead of covering it.
```

## 1.6.9 (December 21, 2026)

Community pages fit next to the collapsed sidebar.

**Fixed**

```diff
- Collapsed sidebar: on community pages, the Communities list sits right next to the sidebar instead of covering the community banner, and the avatar editor no longer leaves a gap.
```

## 1.6.8 (December 21, 2026)

Robux prices no longer touch their icon, and Friends Today on Home is spaced like the other rows.

**Fixed**

```diff
- Robux icons: there’s a gap between the Robux icon and the number on catalog cards, resellers and item prices in every theme, including the 2020 theme.
- 2017 and 2020 themes: on a narrow item page, like at 125% zoom, the Buy buttons move under the price instead of covering it.
- Friends Today (Home): leaves the same space under it as the other Home rows, and the empty message lines up with the title.
```

## 1.6.7 (December 21, 2026)

You can rename and delete your own outfits from the Outfits window on your profile.

**New**

```diff
+ Outfits: on your own profile, each outfit has Rename and Delete buttons. Delete asks first.
```

**Fixed**

```diff
- Hidden items: long links in an item’s description wrap instead of running off the page.
- Confirm windows show on top of RoUtility’s own windows, so you can click them.
```

## 1.6.6 (December 21, 2026)

The grey check and the gold check on communities are gone, so names look the way Roblox shows them.

**Improved**

```diff
+ Name Badges: Roblox admins and Roblox's own accounts no longer get a grey check, and community pages no longer get a grey or gold check. The Grey Check setting is gone.
+ Admin Badge: Roblox admins still get Roblox's admin logo on their profile, and it now follows the Admin Badge setting.
```

## 1.6.5 (December 20, 2026)

Protected accounts get a shield on their profile instead of a gold check, and Roblox's blue badge stays blue.

**Improved**

```diff
+ Protected Shield: accounts Roblox protects get Roblox's shield icon after their name on their profile, next to the blue check, instead of a gold check. Hover it to see why.
+ Protected Shield: Home, search and friend lists keep Roblox's blue check as it is and no longer check every name.
```

**Fixed**

```diff
- Grey Check (Home): Roblox admins without a blue check get the grey check in the friends row too.
```

## 1.6.4 (December 20, 2026)

The Trade Calculator's image now looks like the one on routility.io, with each side's value on it.

**New**

```diff
+ Trade Calculator: choose to show the name, value or price under each item in the image, and it remembers your pick.
```

**Improved**

```diff
+ Trade Calculator: the Screenshot image matches the one on routility.io, with each side's value, the value difference and a red or green verdict bar.
```

**Fixed**

```diff
- Friends (Home): the last friend in the row is no longer cut off at some window sizes.
- Liquid Glass: the square panels on item and inventory pages have round corners, and doubled glass panels are gone.
```

## 1.6.3 (December 19, 2026)

UAIDs show on completed and closed trades, and RoUtility's item links go straight to the catalog page.

**Improved**

```diff
+ Trades: the open button on items and RoUtility's other item links go straight to the item's page in the RoUtility catalog.
```

**Fixed**

```diff
- UAID (Trades): hovering an item in a completed or closed trade shows its UAID, and it's always that exact copy's.
- Liquid Glass: profiles no longer show a square behind the avatar or an extra glass edge around the bio and worn items, and the avatar editor lost its square edge.
- Admin logo: Roblox admins keep it on their profile when Roblox's own profile header fails to load.
- Communities: RoUtility's labels under a community's name no longer get stuck reloading when Roblox's load late.
```

## 1.6.2 (December 19, 2026)

More polish for see-through themes like Liquid Glass: glass notifications and settings, light edges on cards and rounder pictures.

**Improved**

```diff
+ Themes: on see-through themes the notifications panel and RoUtility's settings menu are see-through with a blur, and the chat bar blurs what's behind it.
+ Themes: on see-through themes cards, menus and popups have a thin light edge and a soft shadow.
+ Themes: on round themes like Liquid Glass, item and game pictures have rounder corners that match the cards around them.
```

**Fixed**

```diff
- Old Left Menu: the event Roblox shows at the bottom of the left menu is there again.
```

## 1.6.1 (December 18, 2026)

Gold and grey checks for protected accounts and Roblox's own accounts, a Star Creator badge, a RoUtility User badge that matches Roblox's badges, and forum sign-in that works in more browsers.

**New**

```diff
+ Gold and Grey Checks: a gold check next to accounts Roblox protects and licensed brand communities, and a grey check next to Roblox admins and Roblox's own communities, on profiles, friends, search and the top bar. Hover one to see why, or turn either off in settings.
+ Star Creator Badge: a shooting star next to the names of Roblox Star Creators, on profiles, friends, search, the top bar and the left menu. Turn it off in settings.
```

**Improved**

```diff
+ The RoUtility User badge now matches Roblox's badges.
+ Themes: on see-through themes the search dropdown is see-through with a blur, like the top bar.
```

**Fixed**

```diff
- Forum: signing in with Roblox works in browsers where the sign-in window showed Sign-in didn't finish straight away.
- Themes: the search dropdown no longer has dark strips down its right side, and its corners follow your theme.
- Classic Profile Layout: profiles no longer take up to 30 seconds to load when Roblox is slow to send past usernames.
```

## 1.6.0 (December 17, 2026)

Themes reach the top bar, shopping cart and server boxes, plus fixes for Streamer Mode, Messages and the Marketplace filters.

**Improved**

```diff
+ Themes: on see-through themes the top bar blurs what scrolls under it, the same as the Marketplace header, so the two match.
+ Themes: the Marketplace shopping cart, the server boxes on game pages and the No Servers Found box follow your theme's colors and rounded corners.
```

**Fixed**

```diff
- Marketplace: the Verified filter sits next to the other filters instead of at the far right.
- Messages: rows no longer poke out past the rounded corners of the list.
- Streamer Mode: the Profile button in the left menu is no longer blurred, and your name and avatar are now hidden in the old left menu too.
- Account info: the username change price shows again on Roblox's new Account info page.
- Streamer Mode: your display name, username, previous usernames, email, birthday and location are hidden again on Roblox's new Account info page.
```

## 1.5.11 (December 17, 2026)

Wrapped becomes a slideshow with your badges and Roblox personality, plus faster pages, R6 packages in the avatar preview and more of Liquid Glass made see-through.

**New**

```diff
+ Wrapped: 2026 Wrapped is now a slideshow: how long you've been on Roblox, your badges counted up live, your top games, your Roblox personality and your year, ending on a card you can share.
```

**Improved**

```diff
+ Speed: Roblox's own details on item pages show about a second sooner, and slower RoUtility rows fade in when they're ready.
+ Speed: searching all your favorites takes seconds instead of up to a minute.
+ Speed: RoUtility no longer downloads the full item list on pages that show no prices, and trade notifications, price alerts and sale prices on My Transactions load in fewer, parallel requests.
+ Themes: RoUtility's popups, like Trade Analysis, Roblox's dropdowns, like the trade filters, and tooltips are see-through with a blur on see-through themes, so the text stays easy to read.
+ Themes: the Chat bar has more room at the sides so its title clears the rounded corners.
```

**Fixed**

```diff
- Adjust Accessories: packages show in the preview on R6, the way they look in games, instead of plain blocks.
- Trade Analysis: items no longer say "demand" twice, like "Demand Rare demand".
- Settings: the What to Show previews show the item's picture and live prices again.
- Private games: the browser tab and address show the game's name instead of Title Unavailable.
```

## 1.5.10 (December 17, 2026)

See what your Limiteds sold for before Roblox's fee, plus item pictures that follow your theme and a round of fixes for chat, inventory and profiles.

**New**

```diff
+ Sale Price Before Fees (Transactions): when you sell a Roblox Limited, My Transactions shows what it sold for before Roblox's 30% fee, next to the Robux you got.
```

**Improved**

```diff
+ Themes: item pictures sit on your theme's colors instead of a fixed gray.
+ Themes: with see-through cards on, the Marketplace header is see-through with a blur so items scrolling under it stay soft.
+ Themes: the summary on My Transactions has rounded corners.
```

**Fixed**

```diff
- Chat: chats with people fill the chat window again after you resize it, instead of leaving a gap on the right.
- Saved Outfits: a long bundle name no longer runs into the price.
- Themes: Limited tags on item pictures are no longer cut off by rounded corners, on profiles, inventories and the Classic Profile Layout.
- Inventory: off-sale items no longer show a value left over from a Limited on another page.
```

## 1.5.9 (December 16, 2026)

Liquid Glass gets Apple-style colors and see-through popups, and a round of fixes for the bot chat, themed Classic Profiles and classic Robux icons.

**Improved**

```diff
+ Themes: Liquid Glass has softer Apple-style colors, violet up top, pink and aqua on the left and a warm glow at the bottom, while staying dark.
+ Themes: with see-through cards on, community member lists, the Transactions table, popups and dropdowns are see-through too, with a blur behind them so text stays easy to read.
+ Trade Ads: Contact moved into a ⋯ menu next to Send Trade, like on routility.io.
```

**Fixed**

```diff
- Chat: Roblox's own chat no longer shows through behind the RoUtility bot chat.
- Chat: the RoUtility bot's greeting no longer shows up twice when two Roblox tabs are open.
- Settings: the New tag on What to Show is no longer squashed.
- Classic Profile Layout: with a theme on, Currently Wearing has no seam down the middle and the tab underline is short and rounded instead of running into the corner.
- 2017 and 2020 themes: Robux icons on dark pages are white like the text instead of dim gray.
```

## 1.5.8 (December 16, 2026)

Try Roblox's test designs early in the new Roblox Experiments tab, and pick from six new theme presets.

**New**

```diff
+ Roblox Experiments: a new tab above Roblox Settings with switches for designs Roblox is still testing, like the new Home page, the new Charts page, preview videos on experience pages and the News tab in Messages. Each switch starts on what Roblox gives you, and Use Roblox's puts it back.
+ Themes: six new presets, Midnight Blue, Blurple, Liquid Glass, Forest, Mocha and Arctic, plus a Liquid background with bright color blobs behind see-through cards.
```

**Improved**

```diff
+ Themes: presets show a small preview of each theme instead of color dots, the one you're using is marked, and Show All Presets opens the rest.
```

## 1.5.7 (December 16, 2026)

Pick which trades Clean Up Trades cancels, switch between Roblox's old and new chat, and resize the new chat window.

**New**

```diff
+ Clean Up Trades: every trade in the list has a tick box, so you can untick the ones you want to keep before cancelling or declining. Select All and Clear tick or untick them all.
+ Chat: a Chat Layout setting under Chat & Messages picks Separate Boxes for the old chat or One Window for Roblox's new chat window, no matter which one Roblox gives you.
```

**Improved**

```diff
+ Resizable Chat: drag the top left corner of Roblox's new chat window to make the whole window bigger. Double-click the corner to reset it.
```

**Fixed**

```diff
- Chat: with the 2017 or 2020 theme, the RoUtility bot's header in Roblox's new chat window is the same color as other chats instead of black, and its buttons line up.
- Settings: the item and avatar pictures in the setting previews load even when Roblox is limiting RoUtility's requests.
```

## 1.5.6 (December 15, 2026)

The RoUtility bot fits into Roblox's new chat window, and the avatar editor's Limiteds tab no longer flickers.

**Fixed**

```diff
- Chat: in Roblox's new chat window, the RoUtility bot opens on the right like any other chat instead of covering the window.
- Avatar editor: the Limiteds tab no longer flickers when you open the Accessories menu.
```

## 1.5.5 (December 14, 2026)

Trade inventories can be sorted from lowest to highest value, items without a USD price yet show their Projected and other tags, and Messages no longer flickers while it loads.

**New**

```diff
+ Trades: sort either inventory by Highest Value or Lowest Value from the menu next to the category filter when you make or counter a trade.
```

**Improved**

```diff
+ Item tags: items without a USD price yet, like Ember Guardia, show their Projected, Rare, Hoarded and Low Confidence tags on trade, inventory and Marketplace cards, and count in the trade verdict.
+ Home: the friend request count on Add Friends is white like the menu counters, unless Menu Counters is set to Blue.
```

**Fixed**

```diff
- Mass Send: people you've blocked are skipped instead of stopping the whole send.
- Messages and the avatar editor no longer flicker or reload themselves while they load.
- Fun Mode: when a real purchase fails with Fake Robux on, Insufficient Funds shows how many real Robux you need instead of a negative number.
- Trades: search suggestions work for the other person's inventory when you counter a trade.
```

## 1.5.4 (December 13, 2026)

The profile outfit window shows what an outfit is worth and lets you try it on in Sandbox or in-game, Quick Settings can show your friend list, past usernames and bio privacy, and the snow theme no longer makes scrolling lag.

**New**

```diff
+ Outfits: an outfit's window shows its Outfit Worth, how many items you own and a Buy button for the rest, with Try in Sandbox and Try In-Game buttons under the picture.
+ Outfits: step through a player's outfits with the arrows next to the close button or your arrow keys, and go back to all outfits from See All.
+ Quick Settings: Friend List, Past Usernames and Bio privacy can be shown too. Turn them on under Quick Settings in RoUtility's settings.
```

**Improved**

```diff
+ Outfits: items only sold in a bundle show the bundle's price, limiteds show Roblox's Limited label, prices show your Roblox Plus price, and everything loads in at once instead of jumping around.
+ Sandbox: when Roblox is too busy to draw your avatar, a note says so and it keeps trying, and opening someone's outfit no longer shows your own avatar first.
+ Trade Ads: loading cards match real ads, the ad count sits under the search bar again, and Looking For totals stay next to their label.
```

**Fixed**

```diff
- Themes: the snow background no longer makes scrolling lag or draw pages in blank blocks.
- Settings: item pictures in the previews try again if they fail to load.
```

## 1.5.3 (December 13, 2026)

Profiles get an Outfits button next to 3D, the RoUtility chat tab matches Roblox's chat tabs in every theme, trade ads sit tighter, and the sandbox avatar no longer stops updating.

**New**

```diff
+ Profiles: players with saved outfits get an Outfits button next to 3D on their avatar that opens every outfit.
+ Settings: a Join the Discord chip sits next to the community chip, which now says Community on Roblox once you're in the group.
```

**Improved**

```diff
+ Chat: the RoUtility chat tab keeps its own name in the 2017 and 2020 themes and is the same height as Roblox's chat tabs.
+ Trade Ads: the Offering side shrinks to fit its items so the totals sit closer, and clicking a name opens their profile instead of their inventory.
```

**Fixed**

```diff
- Sandbox: equipping a second gear, shirt, pants or other one-only item swaps out the old one, so your avatar no longer stops updating.
```

## 1.5.2 (December 12, 2026)

Custom themes switch Roblox to the matching light or dark mode, and Plus themes no longer freeze the avatar editor.

**Improved**

```diff
+ Themes: a dark custom theme puts Roblox in dark mode and a light one in light mode, whatever your Roblox setting is, so the profile avatar backdrop and buttons match the theme.
```

**Fixed**

```diff
- Themes: the avatar editor no longer freezes with a Roblox Plus theme on.
```

## 1.5.1 (December 12, 2026)

Mass Send's Shuffle and Upgrade % work with items you pick, Mass Send checks Roblox Plus before asking for Robux, Join Game no longer opens the friend request message box, and the trade difference pills are centred.

**New**

```diff
+ Mass Send: Shuffle and Upgrade % work with items picked in You Want, a negative % works for downgrades, and Ask for adds fills empty boxes from each person's own inventory to reach the %.
```

**Improved**

```diff
+ Mass Send: when the offer asks for Robux, people without Roblox Plus are skipped before a trade is sent.
+ Classic Profile: friends lists a player set to private on Roblox say so in the Shown via RoUtility tooltip.
+ Menu Counters: the count on the notification bell follows the setting too, so it's white like the menu counters unless you pick Blue.
```

**Fixed**

```diff
- Profiles: Join Game no longer opens the friend request message box for players who use RoUtility.
- Trades: the RAP, Value and Price pills under an opened trade are centred, and the + or - sits right against the icon.
```

## 1.5.0 (December 11, 2026)

New settings get a New pill so they're easy to find, and Mass Send skips people without Roblox Plus instead of stopping.

**New**

```diff
+ Settings: settings added in the last 14 days show a blue New pill next to their title, and so do the pages in the sidebar that hold them.
```

**Fixed**

```diff
- Mass Send: when an offer asks for Robux and the other person doesn't have Roblox Plus, they're skipped and sending goes on instead of stopping and retrying them.
```

## 1.4.9 (December 11, 2026)

Friends lists hidden by Roblox's new privacy check show again, hidden friends no longer only mention the UK, and outfit thumbnails retry when they fail.

**Improved**

```diff
+ Friends: hidden friends and hidden friends lists say Roblox hides them due to regional restrictions instead of naming the UK.
+ Friends: lists a player set to private on Roblox say so in the Shown via RoUtility tooltip.
```

**Fixed**

```diff
- Friends: hidden friends lists show again after Roblox changed how it hides them.
- Outfits: item thumbnails that fail to load in the outfit viewer are retried instead of showing a broken image.
```

## 1.4.8 (December 10, 2026)

A banner for new friend requests, a note for R6 avatars wearing body parts, and fixes for the friend request list, classic face thumbnails and the item card.

**New**

```diff
+ Friends: requests that arrive while the Requests tab is open show in a banner, like 2 new friend requests, with a button to load them.
```

**Improved**

```diff
+ Adjust Accessories: R6 avatars wearing body parts like Robloxian 2.0 get a note explaining why the torso, arms and legs show as classic blocks.
```

**Fixed**

```diff
- Friends: accepting or ignoring a request no longer swaps the list to another page.
- Bundles: classic faces show again after Roblox briefly fails to load them, instead of the dynamic head.
- Inventory and Marketplace: the item card only opens on Limiteds, so regular items no longer flash an empty card.
```

## 1.4.7 (December 9, 2026)

Hats and newer heads show in Adjust Accessories and other 3D previews on browsers that block WebAssembly, and Trade Calculator tags move to the top corner.

**Fixed**

```diff
- Adjust Accessories, Avatar Preview and Try On: hats and newer heads show again on browsers that block WebAssembly, instead of only the body.
- Trade Calculator: Rare, Ultra Rare and the other tags sit at the top left of each item, like everywhere else.
```

## 1.4.6 (December 8, 2026)

A clearer Settings page with one place to pick which numbers you see, copies left on UGC Limiteds, a Verified filter that finds far more items, and fixes for Quick Settings.

**New**

```diff
+ Settings: redesigned around what you see. A new What to Show page turns the price, RoUtility Value or RAP off everywhere or place by place, settings are named after what they change, and a Simple view shows the ones most people use.
+ Marketplace: UGC Limiteds show how many copies are left, like 225/3,000 left, without opening each item.
```

**Improved**

```diff
+ Verified Creators Filter: keeps finding verified items past Roblox’s 1,000 result limit, so big searches show hundreds more instead of stopping early.
+ Sandbox: searches like “bih” find Black Iron Horns in the Marketplace, like the normal Marketplace search.
+ Trades: new switches to hide the price, value or RAP lines in the trade window.
```

**Fixed**

```diff
- Quick Settings: Trades and Inventory save again. Roblox now asks for 2-step verification, and RoUtility shows Roblox’s own check.
- Quick Settings: menus no longer open inside the sidebar on the avatar editor.
- Turning the price off now also hides Market Cap, Price Change and Net Cash.
```

## 1.4.5 (December 8, 2026)

Faster wearing in the avatar editor, Limiteds that wear without the page jumping, trade privacy that saves again, and fixes for Fun Mode, the Purchase Safety Lock and skin tones.

**Improved**

```diff
+ Avatar Editor: items wear instantly again with More Accessories on, instead of pausing on every click.
+ Avatar Limiteds: hats and accessories wear in about a second from the Limiteds tab, without the editor hiding and jumping down the page.
```

**Fixed**

```diff
- Trades: changing who can trade with you or your trade filter works again. Roblox now asks for 2-step verification, and RoUtility shows Roblox’s own check.
- Purchase Safety Lock: holding Buy now finishes the purchase instead of doing nothing.
- Fun Mode: fake Robux shows on Roblox’s new pages like the avatar editor and Messages, and fake badges no longer appear twice in the sidebar.
- Skin Tone: removed the color wheel, so the popup is Roblox’s own again and colouring one part no longer colours the whole body.
```

## 1.4.4 (December 7, 2026)

RoUtility works with Roblox in other languages, trade items open on RoUtility, classic faces show on Roblox’s new face bundles, and fixes for avatar Limiteds, popups and the classic profile menu.

**Improved**

```diff
+ Trades: the open button on trade items now opens the item’s RoUtility page instead of Roblox’s.
+ Server Regions: the place picker shows how many servers each of a game’s places has, so you can see where everyone is playing.
```

**Fixed**

```diff
- Other languages: RoUtility works when Roblox puts your language in the address, like roblox.com/es/home. Trade Ads, Trade Calculator, Forum, Friend History and Private Servers no longer show “Page Not Found”, and Sandbox, Home, Settings and Server Regions load again.
- Classic Face Thumbnails: now works on faces Roblox turned into dynamic heads, like Chill, not just limiteds.
- Popups: RoUtility’s popups, like Collectibles and a player’s trades, follow your Roblox theme instead of turning white with unreadable text.
- Classic profile: the three dots menu no longer gets cut off at the edge of the profile.
- Avatar Limiteds: also checks your inventory, so it no longer says you have none when Roblox’s trade list comes back empty, and shows a retry message if loading fails.
- Avatar Limiteds: wearing an older limited from the Limiteds tab no longer fails with “Couldn’t change” when you own a lot of accessories.
```

## 1.4.3 (December 7, 2026)

Trade search finds players and is much faster, the old sidebar works on Roblox’s new pages, and fixes for trade notifications, Friend History and the sidebar.

**Improved**

```diff
+ Trade search: also finds trades by player name, shows only matching trades, and no longer misses trades when Roblox slows down requests. Trades load in the background while the page is open, so searches get faster.
```

**Fixed**

```diff
- Trades: declining a trade yourself no longer shows a “they declined your trade” notification.
- Old sidebar: now shows on Roblox’s newer pages, like Messages, that it was missing from.
- Friend History: no longer lists the same friend twice when RoUtility is used in more than one browser.
- Sidebar: Collapse sits right under your last item again, above Roblox’s Plus banner.
- Sidebar: no longer jumps around while RoUtility adds its items when a page loads.
```

## 1.4.2 (December 6, 2026)

The trade item popup shows each copy’s UAID and value history, Roblox’s community windows follow your theme, and a few small fixes.

**New**

```diff
+ UAID (Trades): hovering an item in the trade window or a trade’s details shows that copy’s UAID, so you can tell copies apart even without a serial number. Click it to open the copy’s history on routility.io.
```

**Improved**

```diff
+ Item popup (Trades): the chart shows the value line alongside USD, with a 30-day change for each.
+ Custom theme: Roblox’s community windows, like Add members on the Roles page, and their dropdowns and buttons now follow your theme instead of staying white.
```

**Fixed**

```diff
- Avatar: clicking your head or face in the Wearing list opens Heads so you can swap it, instead of leaving the page.
- Sidebar: no longer shows a scrollbar on short windows, it still scrolls.
```

## 1.4.1 (December 6, 2026)

Analyze shows a full trade analysis, pages no longer jump around while RoUtility loads, and Sandbox search finds offsale limiteds.

**Improved**

```diff
+ Analyze (Trades): opens a Trade Analysis with the verdict, the Value, Price and RAP differences, each side’s items with their demand and 30-day change, and the reasons behind the verdict. Recent Trades is the second tab, and it no longer jumps while it loads.
+ Smoother loading: item pages, the classic profile, Avatar, Sandbox, Trades and user search no longer jump around while RoUtility’s extras load, and trade details show with their values already in.
```

**Fixed**

```diff
- Sandbox search: searching with a price sort finds offsale limiteds like CW Ultimate: Ruby Rapture, and results no longer get hidden when their names don’t contain every word you typed.
- Avatar: item cards that load after the page opens get their values and prices too.
- 2017 theme: Recommendations and Similar Price items no longer show a grey square behind their thumbnails.
```

## 1.4.0 (December 5, 2026)

Pages load faster, RoUtility is about 40% smaller, Verify is now Sync, trade proofs include RoUtility’s Value, Marketplace search can show only verified creators, and Old Sidebar works again.

**New**

```diff
+ Verified Creators Filter (Marketplace): a Verified button next to the Marketplace filters shows only items from verified creators, on searches and the Marketplace front page, and fills each page from the next ones so results don’t come up short.
```

**Improved**

```diff
+ Smaller download: RoUtility is about 40% smaller to download and install, with the same features.
+ Faster pages: Roblox’s own requests no longer wait for RoUtility’s extra lookups, the trade window inventory loads sooner, and Recently Updated and Friends since show without waiting. Friend lists, item owners and the classic profile also show sooner, and Online Members scans in communities go faster.
+ Sync (Home): Verify and Back Up are now one Sync button. Once you’re signed in it says Synced, and clicking it syncs your Friend History, playtime, profile notes and RoUtility badge together.
+ Trade Proof: the values line now shows RoUtility’s Value next to the USD, like 91.2k ($312) v 86k ($269) (5.2k op), the format value-requests asks for.
+ Play Button (Experiences): on experiences with Roblox’s Preview, Play and Preview are one button split by a slash, blue to play and grey to preview, with the region button under it.
+ Quick Settings: dropdowns always open below the setting instead of flipping up over the others.
+ Plus Promo Banner (Sidebar): the new Check out Plus Days banner is hidden with it by default, and you can show it again in the nav layout.
```

**Fixed**

```diff
- Old Sidebar: works again now that Roblox removed the old left menu, with your counters, Trade Calculator, Trade Ads, Forum, your arranged order, Collapse and Quick Settings. Your headshot shows right away and the menu shows on profiles.
- Admin friend filter: finds Roblox admins again after Roblox removed the badge lookup it used, and shows admins as it finds them instead of waiting for every friend to be checked.
- Sidebar: image banners keep their shape instead of getting squashed.
```

## 1.3.8 (December 4, 2026)

The Friend History counter stays in line after an update.

**Fixed**

```diff
- Friend History: its counter in the sidebar stays in line with the others after RoUtility updates, instead of moving until you refresh.
```

## 1.3.7 (December 2, 2026)

RoUtility can post your trades, new limiteds and price alerts to Discord, the avatar sliders drag again, and Adjust Accessories and 3D previews work in Firefox.

**New**

```diff
+ Discord Webhooks (Notifications): paste a Discord webhook and RoUtility posts your trades, new limiteds and price alerts to that channel, even with desktop notifications off. Pick which ones post, who gets pinged, and send a test of any message. Trade posts show each side’s Value, RAP and USD with the item pictures.
+ Item Stats (Item Pages): Market Cap, Existing, Sentiment and the value team’s notes from routility.io show under Copies. Turn them off with Market Cap, Existing & Sentiment under Item Prices.
+ Avatar Filters: Filter Items on the avatar page can show only items you can still buy, only offsale ones (sold-out limiteds included) or only items made by Roblox, and they mix with Limiteds only.
+ Christmas Theme (Themes): a Christmas preset for Custom Theme, and a Snow background with softly falling snow you can use with any colors.
+ Friend History Backup: once you verify with Roblox, your Friend History is saved to your RoUtility account so it comes back on other browsers, and rows you remove stay removed everywhere.
```

**Improved**

```diff
+ Can’t Trade (Profiles): greyed out with the reason on hover, in both profile layouts.
+ Profiles: removed Try Their Fit.
```

**Fixed**

```diff
- Avatar sliders: the sliders in Adjust Accessories, Customize Thumbnail and the Brightness bar under the skin tone color wheel drag again instead of only moving when you click.
- Adjust Accessories: wearing a costume uses its own accessory positions instead of keeping the ones you set before.
- Firefox: Adjust Accessories shows on the Avatar page, and its 3D preview, Avatar Preview and Try On load instead of saying they couldn’t load your avatar.
- RoUtility Bot: it only greets you once when several Roblox tabs open at the same time.
- Trades: Analyze and Proof on finished trades no longer touch the edge of the screen.
- Item Pages: old limiteds say Off Sale under Original Price instead of “This item is not available at this time”.
- Avatar: equipping an item on Roblox’s new avatar page no longer flashes the item list unstyled for a second.
- Tooltips: RoUtility’s tooltips keep their background on Roblox’s new pages.
- Trades: Value no longer doubles when another extension adds its own rows under a trade.
```

## 1.3.6 (December 1, 2026)

Recent Trades on item pages shows Likely and Lopsided trades, you can decline a trade straight from your trade list, and Mass Send can ask everyone for Robux.

**New**

```diff
+ Recent Trades (Item Pages): switch between Confirmed, Likely and Lopsided trades like on routility.io, so you can also see trades matched from item movements and ones with Robux or USD likely added on the side.
+ Decline from the list (Trades): each open trade has a red Decline button next to Open, or Cancel on outbound trades, that asks if you’re sure first, so you don’t have to open the trade to turn it down.
+ Ask Robux (Mass Send): ask everyone to add Robux to their side of the trade, in the box next to Shuffle. It’s saved with your setups and the queue.
```

**Improved**

```diff
~ Trade Calculator: My inventory sits next to Player all the time, so you can load your own items in one click instead of searching your username.
~ Trades: your free trades left, or Unlimited with Roblox Plus, is a pill next to Filter and From instead of a line of text on its own.
~ Trade List Pills: your trade list now shows the Value and Price difference next to each trade by default, instead of RAP and Price. You can switch back under Trade Values.
```

**Fixed**

```diff
- Their trades (Trades and Profiles): item pictures sit inside their boxes instead of being cut off at the edges.
- Their trades (Trades and Profiles): a player whose only tracked trades are lopsided now shows them, marked Lopsided, instead of saying 1 tracked and then that routility.io hasn’t tracked any trades for them.
- Recent Trades: the time under the swap icon no longer runs into the item next to it.
- Mass Send: people who turn out not to have an item you want anymore are skipped for a week when you ask for that item again, under People I couldn’t send to this week, instead of being tried every run.
- Mass Send: the sent count under Last run and the trades left today update with each trade while it’s sending, instead of staying stuck until the run ends.
- Mass Send: Chrome no longer fills your saved Roblox password into Backup codes, which made the options keep reloading so none of the menus would open, and could count your password as a backup code.
- Mass Send: the Use another way menu on the verify check isn’t cut off anymore, and Verify tells you when the code is too short instead of doing nothing.
```

## 1.3.5 (November 27, 2026)

Price War keeps your listings the cheapest, a Manage button deletes classic clothing you don’t want, and Inventory Search and Manage Badges are back on Roblox’s new inventory page.

**New**

```diff
+ 2020 Roblox Theme (Classic Roblox): the 2020 Roblox look in dark mode, rebuilt from Roblox’s own 2020 styles, with the Gotham font, the 2020 top bar and sidebar icons, square game tiles with likes and players, the Avatar Shop and the 2020 Avatar Editor. It sits next to the 2017 theme, and turning one on turns the other off.
+ Check All Inbound (Trades): in Clean Up Trades, rank every inbound trade from best to worst for you with a verdict, the Value and Price difference and notes on projected or low demand items, then decline just the overpays if you want.
+ Skip people worth over (Mass Send): skip anyone whose inventory is worth more than a Value you set.
+ Confidence and Hoarded Tags (Item Tags): items now show routility.io’s Low and Very Low Confidence tags, with the reason like Outdated or Estimated, and a Hoarded tag next to the rare and projected gems in trades, the calculator, Mass Send and item pages.
+ Time between trades (Mass Send): choose how long Mass Send waits between trades, from a few seconds up to 2 minutes. It now waits about 15 seconds by default, so Roblox is less likely to flag your account.
+ Mass Send: when Roblox asks to check it’s you, pick Use another way to verify with your authenticator app, email, text or a backup code instead of your passkey.
+ Layer Clothing of the Same Type (Avatar): wear 2 jackets, shirts or sweaters at once instead of Roblox swapping one out. Turn it on under Wear Up to 10 Accessories.
+ See-Through Avatar Preview (Avatar): an option to hide the sparkly backdrop behind your avatar in the Avatar editor, so your theme or background shows through.
+ Price and RAP (Profile Pill Style): the old look is back, with your price on the blue RoUtility pill joined to RAP.
+ Price War: on limiteds you’re selling, a Price War link under Best Price keeps your copy the cheapest. Pick Undercut or Match cheapest and a lowest price, and every 5 minutes it lowers your listing when someone lists under you. It never goes under your lowest price and never raises it.
+ Manage Classic Clothing: a Manage button on your Classic Clothing in your inventory lets you search your T-Shirts, Shirts and Pants and delete the ones you pick. Clothing made by Roblox and limiteds are marked, since Roblox doesn’t allow deleting them.
```

**Improved**

```diff
~ Trend is gone from item pages, item cards, price tooltips, the RoUtility Bot and Mass Send’s Shuffle filters, since routility.io no longer has it.
~ Trusted Friend Check: Add Trusted Friend is hidden on profiles when you can’t use it, like when you’re not friends yet, instead of showing a greyed-out button.
~ Profiles load faster with Classic Profile on, since RoUtility starts loading them as soon as the page opens instead of waiting for Roblox.
~ Mass Send: your offer no longer has to be worth 50% to 200% of what you ask for, so you can overpay or ask for more.
~ Trades: the Value, RAP and Price difference pills sit in one row under the totals instead of being split across two lines.
~ Try In-Game: it’s now in a menu on the Try On button, so item pages have fewer buttons under the preview.
```

**Fixed**

```diff
- Trades: the Value total now counts Robux in the offer every time, and items routility.io has no value for at their RAP, instead of sometimes leaving them out.
- 2017 and 2020 Roblox Themes: item page labels like Holding Period no longer run into their value, and their info tooltip isn’t cut off.
- Try On: previewing a gear swaps out the one you’re wearing, instead of showing both at once.
- Mass Send: backup codes are kept exactly as you paste them, and a code is only dropped when Roblox says it’s wrong or used, instead of every code getting thrown away when Roblox asks for your passkey.
- Mass Send: the reason Start Sending is greyed out stays on screen after you paste backup codes, load a setup or queue an offer, instead of getting replaced.
- Customize Thumbnail: the Full Body preview now matches the thumbnail Roblox makes, instead of showing your avatar smaller and higher.
- Fun Mode: limiteds you buy now show in your Collectibles, not just in the totals.
- Inventory Search: the search bar shows again on inventories and favorites after Roblox changed the page.
- Manage Badges: the Manage button shows on your inventory’s Badges again after Roblox changed the page.
- Hidden friend lists with BTRoblox: when BTRoblox's profile is on, RoUtility's friends now show in its Friends box instead of a greyed-out list you can't click.
```

## 1.3.4 (November 24, 2026)

Mass Send takes your 2-Step code, shows how your last run did and saves your setups, Sandbox gets one row of categories, backgrounds and a buy button, and profiles get a Trades section.

**New**

```diff
+ 2-Step Verification (Mass Send): when Roblox asks to check it’s really you, type your code right in Mass Send and it keeps sending, instead of sending a trade from Roblox’s trade window.
+ Mass Send: if Roblox needs you to verify while you’re in another tab or app, a notification tells you, and clicking it takes you back.
+ Reset who I’ve sent to (Mass Send): in the Skip menu, forgets who you already mass sent to, so you can send the same people a new offer, like one with more Robux.
+ How many items (Mass Send): choose exactly how many items Shuffle adds to each trade, or leave it on Any number.
+ Last run (Mass Send): see how your last run did, with how many trades were accepted, countered, declined or are still waiting.
+ Saved setups (Mass Send): save your items, what you want and every option, then load it again in one click.
+ Cancel unanswered trades (Mass Send): have Mass Send trades nobody answered cancel after 1, 2 or 3 days, even while Roblox isn’t open, or cancel the ones still waiting right away.
+ My Items (Sandbox): switch between your own items and the whole Marketplace.
+ Backgrounds (Sandbox): try any Marketplace background behind your avatar without changing your real one.
+ Redo (Sandbox): next to Undo, brings back what you just undid.
+ Buy what you don’t own (Sandbox): a button under Outfit Worth shows what the pieces you don’t own cost, with your Roblox Plus discount, and lists each one with a link to buy it.
+ Old Roblox Dark and Neon Sunset, two new theme presets.
+ Queue (Mass Send): line up several offers with the button between You Offer and You Want, and Start Sending runs them one after another. Each card shows the Value and Price difference, and you can cancel any of them.
+ Backup codes (Mass Send): paste up to 10 of your 2-Step backup codes and Mass Send uses one each time Roblox asks, so it keeps sending. They’re never saved.
```

**Improved**

```diff
~ Mass Send: a simpler page, with every choice in a short row of dropdowns instead of rows of buttons.
~ Sandbox: one row of categories replaces Roblox’s hover menus, starting on All so you can browse everything at once.
~ Trades on profiles: tracked trades moved out of the profile header into their own Trades section with totals and the last 3 trades. The popup shows each trade’s items right away, with All Trades and With You as tabs, and With You shows what you gave and got in each trade.
~ Gains and losses now read sign, icon, amount everywhere, like − 105K, in trade pills, the trade calculator and share images.
~ Hovering an item in tracked trades, item trades, trade ads, trade previews and the chat bot shows the same card with its Value, Price and RAP, like on routility.io.
~ Mass Send: skips people who no longer have the item right away, instead of looking through their whole inventory first.
~ Your Trade Settings: click Filter or From under Trades to change your trade quality filter or who can send you trades, without going to Privacy settings.
~ Friend Requests: Search and Filter stay on the main Friend Requests row when you have Trusted Friend Requests, and make room for RoValra's Filters button instead of covering it.
~ 2017 Roblox theme and custom fonts: icons added by other extensions like RoValra show properly again, instead of turning into words like lock-closed.
~ Wearing list: removing a hat after wearing an outfit no longer messes up your avatar, since the outfit's layering and accessory adjustments are now kept.
~ Free Trades Left: hovering Unlimited trades now says it comes with Roblox Plus or Premium, since Premium members trade without limits too.
```

**Fixed**

```diff
- Sandbox: no longer lands on the last Avatars page you had open.
- Sandbox: the Limiteds tab only shows on your real avatar, since Sandbox already has its own Limiteds filter.
- Limited alerts: items that just became Limited no longer say Free, since they can only be bought from resellers.
- Trades: refreshing a counter offer takes you straight back to it instead of Roblox’s Page Not Found.
- Customize Thumbnail: the preview no longer leaves off your pants or shirt when you wear body parts like R6 Girl.
- Avatar previews: some older items like Twin Kodachi no longer show up plain white.
- RoUtility Bot: item and player cards show round numbers right, like 310K instead of 31K, with the Value and Robux icons.
- Trades on profiles: the Trades section no longer goes missing for a few minutes when routility.io briefly answers with no trades.
- Trades on profiles: Value in tracked trades and in With You now uses what each item was worth when the trade happened, like routility.io’s Trade Tracker, instead of today’s values.
- Inventory: switching from Limiteds to another category like Animations no longer leaves the inventory blank.
- Trades on profiles: with Classic Profile on Two Columns, the Trades section sits in the left column instead of below a big empty gap.
```

## 1.3.3 (November 23, 2026)

Mass Send can wait for you to check each trade before it goes out, lets you choose what kind of items it adds, counts your trades left better and reads 20k in Add Robux.

**New**

```diff
+ Review each trade (Mass Send): turn it on under More options and every trade waits for you to press Send or Skip before it goes out.
+ Shuffle and value range adds (Mass Send): under More options, pick the demand the added items need and never add unvalued items, faces, gear or items that are dropping or unstable.
```

**Fixed**

```diff
- Mass Send: trades left today is more accurate, since trades that were declined or countered no longer drop out of the count.
- Mass Send: typing 20k or 1.5m in Add Robux now adds 20,000 or 1,500,000 Robux instead of 20 or 1.
```

## 1.3.2 (November 21, 2026)

See the data Roblox loads but never shows, play in your region again, find your limiteds in their own tab in the avatar editor and inventory, and keep Robux out of your item slots in trades.

**New**

```diff
+ Limiteds Tab (Avatar): a Limiteds tab after Gear in Accessories with every classic limited you own, ready to wear. It stays open when you refresh.
+ Limiteds Category (Inventory): every limited in an inventory in one place under Accessories, highest RAP first, with serials and on hold items marked.
+ Shuffle (Mass Send): set how much more you want, like +15%, and Shuffle fills You Want with one to four items that match it in USD and Value, favoring good demand.
+ Owned For (Mass Send): drag a range to only send to people who’ve had the item for a certain time, like 3 days to 2 years, or skip owners who’ve held it 5+ years.
+ Creator Hub: Copy Universe ID, Copy Place ID, Copy URL and View on Roblox in the menu on a place’s settings page.
+ DevEx Breakdown (Creator Hub): how many of your Robux cash out at $0.0035 and how many at $0.0038, the exact total, your last cash-out and when you can cash out next.
+ 18+ DevEx Rate (Creator Hub): each experience overview says whether its Robux from players 18 and over can cash out at $0.0054, and what to change if it can’t.
+ Compared to Similar Experiences (Creator Hub): your retention, playtime, home page play rate and spending next to the average and top 10% of your genre.
+ Creator Hub: public launches left next to your publishing tier, the Limited resale split in Avatar items, and Robux still pending from sales on Transactions.
+ Plus Savings in Stores: a game’s Store shows the price before your Roblox Plus discount, crossed out next to what you pay.
+ Your Trade Settings (Trades): your trade quality filter and who can send you trades, under Unlimited trades.
+ Username Change Price (Settings): what changing your username costs, with the price before your Roblox Plus discount.
```

**Improved**

```diff
~ Trade Ads and Mass Send: Robux no longer take up an item slot, so all 4 stay free for items. In Mass Send you type Robux straight into Add Robux.
~ Trade Ads and Mass Send: add the same item more than once, with a count on the card and a button to remove one.
~ Mass Send: people you couldn’t send to, like those with trades turned off or a private inventory, are skipped for a week instead of being checked again every run.
~ Closest region (Servers): picks from Roblox’s own list of the servers with the best connection to you.
~ Trades: your trade filter and who can trade with you show as pills next to Unlimited trades.
~ What’s New (Settings): updates are split into pages of five instead of one long list.
~ Adjust Accessories: Scale is one Size slider that scales the whole accessory, and the preview fits all of your accessories instead of zooming in on your head.
```

**Fixed**

```diff
- Region play (Servers): picking a region works again with Roblox’s new Play button, waits when Roblox is busy instead of joining any server, and skips servers you were just sent to.
- Friends: accepting, ignoring or unfriending no longer sends the list back to page 1, and request times stay on the right person.
- Communities: Hidden Experiences only shows on the Home tab instead of inside Posts.
- Trades: Robux in a trade now count everywhere, in the totals, the pills and the trade list. Robux you get count after Roblox’s 30% fee.
- Friends: terminated friends with a verified badge no longer show two checkmarks.
- Adjust Accessories: your adjustments stay when you change anything else on your avatar, even after a refresh.
- Navigation: no second verified badge next to your name on pages where Roblox shows its own.
- Search: Search in People no longer flashes highlighted while results load.
```

## 1.3.1 (November 20, 2026)

RoUtility works properly on Roblox’s newer pages again, Mass Send can’t send anyone the same trade twice, and the avatar Wearing list no longer removes the wrong item.

**Fixed**

```diff
- Roblox’s newer pages: RoUtility knows who you are there again, so your left menu layout, Fun Mode badges and the other features that need your account keep working.
- Mass Send (Trades): if your connection drops while sending, it checks your outbound trades before trying again, so nobody gets the same trade twice. Stopping a run no longer skips the person it was on when you press Continue.
- Wearing (Avatar): clicking your head no longer takes a while and removes a different item. Heads stay on like faces, since Roblox only lets you swap them.
- Trade window: stops asking Roblox for the same trade over and over when it can’t tell who you’re trading with.
```

## 1.3.0 (November 19, 2026)

Mass Send can continue after Roblox’s check instead of starting over, a few settings that showed as off now show correctly, and settings previews fit in every language.

**Improved**

```diff
~ Mass Send (Trades): when Roblox stops a run to check it’s really you, a Continue button picks up where it left off instead of starting over.
```

**Fixed**

```diff
- Settings: Mass Send, Trade History With Them, You’ve Spent, Real Items First and Spending Breakdown showed as off even though they were on.
- Settings: previews no longer get cut off or spill out of their box in longer languages.
```

## 1.2.10 (November 19, 2026)

Customize Thumbnail loads your avatar and emotes again on Roblox’s newer avatar page.

**Fixed**

```diff
- Customize Thumbnail (Avatar): your avatar picture and emotes load again for accounts Roblox moved to its newer avatar page, so you can see and change your headshot angle.
```

## 1.2.9 (November 19, 2026)

Item pictures show again when you open a trade in Trade History.

**Fixed**

```diff
- Trade History (Trades): the item pictures under View Trade load again for everyone.
```

## 1.2.8 (November 19, 2026)

Mass Send sends one offer to everyone who has what you want, Quick Trade opens a trade from a username or link, the trade window and profiles show someone’s trade history, and values update live while you watch.

**New**

```diff
+ Quick Trade (Trades): type a username or paste a profile link and the trade opens straight away, with the people you traded with last one click away. It’s in the menu next to Trades and in the command palette. (by @Scripzy)
+ Mass Send (Trades): set up one offer and send it to everyone who owns what you want, from RoUtility’s owner list or Trade Ads. It checks each person’s inventory right before sending, skips anyone who no longer has the item, keeps track of Roblox’s 100 trades a day and waits out its limits by itself. An item range can fill the rest of your request with their own items, and Test Run shows who would get the trade without sending anything. Open it from the menu next to Trades. (by @Scripzy)
+ Trade History With Them (Trades): on the trade window and on profiles, see how many trades you’ve had with someone and how many went through, plus every trade routility.io tracked for them with anyone, with the Value and USD each one gained or lost.
+ Live Value Changes: on item pages and trades, values and prices update every few minutes without a refresh, and flash green when they go up or red when they go down.
```

**Improved**

```diff
~ Clean Up Trades: cancel outbound trades that got worse for you since you sent them, or that you sent more than a day ago.
```

**Fixed**

```diff
- Classic Profile Layout: the list of previous usernames is no longer cut off on the left.
- Skin Tone by Body Parts (Avatar): after you change outfits, the color wheel and the highlighted color show each part’s real color instead of your previous avatar’s.
```

## 1.2.7 (November 18, 2026)

The Clans & Guilds forum is back, the 2017 theme scrolls properly again, Adjust Accessories opens about four times faster, and the chat bot tells you which other extensions it found.

**New**

```diff
+ Clans & Guilds (Forum): the old Club Houses forum for your clans, groups and guilds is back, with its pinned rules.
```

**Improved**

```diff
~ Other extensions: the chat bot tells you once which ones it found and what RoUtility hides because of them.
~ Classic Profile Layout is off by default, so profiles look like Roblox’s own until you turn it on in Settings. The 2017 Roblox Theme still uses it.
~ Fake Robux (Fun Mode): Multiply your Robux takes any number you type, like 1.5 or 5000, instead of a fixed list. Long choices in settings menus are no longer cut off.
~ Adjust Accessories opens about four times faster, and your accessories show right away while the 3D preview loads.
```

**Fixed**

```diff
- 2017 Roblox Theme: pages no longer slide down a little when they finish loading, and your first scroll moves the whole page again.
- 2017 Roblox Theme: Catalog cards no longer leave a big empty space under the price.
- 2017 Roblox Theme: the Refresh buttons on the Servers tab have a white icon with room around it.
- Classic Profile Layout: your new About shows right after you change it, instead of the old one for a few minutes.
- Chat: the resize hint no longer gets stuck on screen while you drag the corner.
```

## 1.2.6 (November 17, 2026)

Plays nicer with RoValra, RoSeal, RoPro, BTRoblox and RoQoL, Avatar Editor and Sandbox fixed on Roblox’s newer avatar page, hidden items open again, Classics gets a year picker and See All, and the Continue row puts what you played last first.

**New**

```diff
+ Roblox Logo: the red one with the tilted O from 2017 to 2018.
+ Last Played First (Home): the Continue row is sorted by when you last played each experience, newest first.
+ Roblox Logo: pick today’s logo, the red and white one from 2006 to 2016, or the one with the tilted O from 2017 to 2022.
```

**Improved**

```diff
~ Classics (2017 Roblox Theme): games Roblox won’t let you join are left out.
~ 2017 Roblox Theme: the Avatar type and Body Type sliders sit on a white card like the old Avatar Editor.
~ Classics (2017 Roblox Theme): up to 80 front page games for each year from 2012 to 2019 instead of about 12, pick the year right on the Games page, and See All opens them all in a grid.
~ Other extensions: when RoValra, RoSeal, RoPro, BTRoblox, RoQoL or another extension already shows the same row, link or button, RoUtility hides its copy so nothing shows twice. This covers Demand and Trend, Friends Own, Avatar Type, Sandbox in the menu, Filter Items, the R6 and R15 switch, and BTRoblox’s profile.
~ Servers: the Join When Open button is gone.
```

**Fixed**

```diff
- Avatar Editor and Sandbox work again for accounts Roblox moved to its newer avatar page, where every RoUtility avatar feature was missing, and Sandbox shows what you try on there.
- Admin badges show again next to friends on Home after Roblox changed its friend tiles, and now on profile friend lists too.
- Hidden items open again. Roblox now sends hidden item pages to the Marketplace, so RoUtility stops that and rebuilds the page.
- Friend History, Trade Calculator and Trade Ads no longer copy the Friends or Trade counter when Roblox draws it differently.
- Avatar Editor: Roblox’s R6 and R15 switch and Advanced button stay visible when its layout doesn’t match what RoUtility expects.
- 3D previews: newer accessories like Ghostly Pumpkin Head show up in Adjust Accessories, Sandbox and the other previews instead of going missing.
```

## 1.2.5 (November 15, 2026)

Things Roblox loads but never shows: who really uploaded an item, sale details and seller fees, free trades left, and Kids & Select progress on Creator Hub.

**New**

```diff
+ Sale Details (Item Pages): item pages show which game sells an item, how many are left, the limit per person, when the sale ends and how many times it was restocked. Roblox loads all of this but doesn’t show it.
+ Uploaded By (Item Pages): when someone other than the listed creator uploaded an item’s mesh and textures, like group items or Roblox items made by UGC artists, the item page shows who, with their picture and @username.
+ Seller Fee (Item Pages): resellable items show how much Roblox keeps when you sell one and the lowest price you can list it for. Hover it to see what you’d get.
+ Free Trades Left (Trading): under Trades, see how many of your free trades are left this month, or Unlimited trades with Roblox Plus.
+ Allowed Gear (Game Pages): a Gear row with the gear types a game lets players bring in.
+ Maturity Reasons (Game Pages): hover the Maturity label at the top of a game page to see why it got that rating.
+ Trusted Friend Check (Profiles): Add trusted friend greys out when Roblox won’t let you add that person, and hovering it says why.
+ Beta Programs (Account): Settings > Account Info lists the Roblox betas your account is in.
+ Kids & Select Progress (Creator Hub): each experience in Creations shows a bar with its highly engaged players against the 250 Roblox needs before Kids and Select players can find it, or Eligible once it’s in.
+ Publishing Tier (Creator Hub): a badge next to Create Experience shows whether you can publish to Private, Trusted or Everyone, and hovering it lists what’s done and what’s left.
+ Store Card Dates (Creator Hub): every Creator Store result shows when it was last updated, and who updated it for group assets.
+ Asset Version (Creator Hub): Creator Store pages show how many times the creator has saved the asset.
```

**Improved**

```diff
~ Friends Today: Show All is a full-width button lined up with the list, with room before the next row.
~ 2017 Roblox Theme: Catalog, Sandbox and trade item cards are all the same height with room under the price, and the RoUtility Value shows in blue.
```

**Fixed**

```diff
- Friend History, Trade Calculator, Trade Ads and the other RoUtility menu links no longer show a second copy of the Friends or Trade counter after Roblox changed its counters.
- Trade Ads: profile pictures load again after routility.io changed how it sends them.
```

## 1.2.4 (November 15, 2026)

The 2017 Roblox Theme now looks like the real 2017 site, plus a steadier Trade button, tidier Owners rows and an Avatar page that fits smaller screens.

**New**

```diff
+ Recent Trades (Limited Values): limited item pages show how many times the item was traded lately, and a Recent Trades section under the Price Chart lists the latest trades, with who traded and what each item was worth at the time. See all trades opens every trade from the past week, month or all time.
+ Analyze Button (Trading): an Analyze button next to Decline on trades shows how each item in the trade has been traded lately, with who traded and what everything was worth.
+ Classics Row (2017 Roblox Theme): a Classics row at the top of the Games page with the big games from the Roblox front page of any year from 2012 to 2019, with their live player counts.
```

**Improved**

```diff
~ Menu Counters (Sidebar): the numbers next to Messages, Friends, Trade and Friend History are all the same size, lined up with room from the edge, and white again like Roblox used to show them. Pick Blue to keep Roblox’s new color.
~ Trades: the Proof button moved next to Decline with the other trade buttons, and the Try On buttons are gone from trades.
~ 2017 Roblox Theme: uses Source Sans like the real 2017 site, with lighter titles, blue See All buttons, the old R$ icon, game cards with Playing and rating on their own lines, and a top bar laid out like 2017.
~ 2017 Roblox Theme: a slimmer 2017-style sidebar that gives pages more room, with Quick Settings on one line each.
~ 2017 Roblox Theme: tidier Home, with a smaller greeting, a cleaner Friends row, wide game tiles that no longer grow on hover, and scroll arrows that only show when you point at a row.
~ 2017 Roblox Theme: the Chat & Party bar is blue like in 2017, Roblox items in the Catalog show By Roblox with the verified check, and the Robux menu uses the old R$ icon.
~ Trade Button on Profiles: a faded Trade button holds its spot while it loads, so the other buttons don’t jump.
~ Profile value pills explain themselves while they load when you hover them.
~ 2017 Roblox Theme no longer turns on the old sidebar by itself. There's an Old Sidebar switch right under the theme if you want it, synced with the one in the Sidebar tab.
```

**Fixed**

```diff
- 2017 Roblox Theme: Catalog price and creator filters are wide enough to type in, the Catalog search icon lines up, and Avatar items are white cards again without empty space.
- Profiles: with Classic Profile off, Currently Wearing no longer stretches past the page or shows items as giant boxes, Try Their Fit sits next to the heading, and the Trade button no longer squeezes the other buttons or pushes the … menu past the edge.
- Owners on item pages: rows are the same size as Resellers again instead of huge avatars and tall Trade buttons, and the Plus/Premium filter fits on one line.
- Avatar: the pinned left column can scroll to its bottom on smaller screens.
- 2017 Roblox Theme: fixed the cut-off Home greeting, empty space under game cards, the hidden Robux balance, the Holding Period info icon, Avatar item cards with empty boxes, and the spacing under Outfits and Friends on Classic Profile.
- 2017 Roblox Theme: the Classics row shows at the top of Games again when you have customized that page.
- 2017 Roblox Theme: the Roblox Plus link in the side menu just says Plus, so it fits on one line.
- Charts and Home no longer freeze for a few seconds while the game tiles load.
- Friend History, Trade Calculator, Trade Ads and the other RoUtility menu links no longer pick up a copy of the Friends or Trade counter.
- Experience pages no longer show Content failed to load for the description when Roblox says too many requests. RoUtility asks for a game's details once and waits a moment before trying again.
```

## 1.2.3 (November 14, 2026)

Join When Open keeps waiting in the background, a Trade button on profiles, profile backgrounds in Classic Profile, a bigger Sandbox Enlarge and a place picker for servers.

**New**

```diff
+ Subplace Picker (Servers): a dropdown in Server Regions to browse the servers of an experience’s other places, like a large-servers place. The Friends and Other Servers lists follow your pick, Play this place joins it, and your pick is remembered. (by @primary999)
+ Trade Button on Profiles (Trading): a Trade button next to Add Friend. When you can’t trade with someone it says Can’t Trade, and hovering it shows why.
+ Profile Background (Classic Profile Layout): when someone sets a profile background, it shows as a banner across the top with their avatar, and behind Currently Wearing.
```

**Improved**

```diff
~ Join When Open keeps checking in the background, even from another tab, works on subplaces, counts the wait in the tab title, and sends a notification when it joins or stops waiting.
~ Sandbox: Enlarge grows your avatar box right on the page, sharp in 2D and 3D, with your Outfit Worth and the items you’re wearing along the bottom.
~ Friend History: remove anyone you don’t want to see anymore with the ✕ on their row.
~ The RoUtility Bot shows in your Chat list even when chat is turned off in your Roblox privacy settings.
~ Settings: a few settings moved to the tab they belong in, like the Trade button under Trading, and there are new settings for Join When Open notifications and the Enlarge showcase.
~ The Sandbox button is gone from item and bundle pages to keep the buttons under the item tidy. Sandbox is still in the sidebar.
```

**Fixed**

```diff
- Classic Profile Layout: a changed About shows right away instead of the old one for a few minutes.
- Classic Profile Layout: the buttons no longer jump sideways for a moment while the mutual friends and communities load.
- Classic Profile Layout: other extensions’ icons next to a name, like Rotector’s, can be hovered and clicked again.
- Trades: No longer owned no longer flags bundles you have several copies of, and a trade is checked again after two minutes.
- Servers: the Join When Open button lines up with Join and the invite button.
```

## 1.2.2 (November 13, 2026)

Try anything in Sandbox from item pages, trades and profiles, keep Saved Fits, see your Outfit Worth, and item tags with the routility.io icons.

**New**

```diff
+ Try anything in Sandbox: a Sandbox button on item and bundle pages, Try On on each side of a trade, and Try Their Fit on profiles load those items or that whole outfit onto your Sandbox avatar.
+ Sandbox: Save Fit and Saved Fits keep outfits you put together, Undo steps back a change, Enlarge can download the picture, and Outfit Worth shows how many pieces you own and what the rest would cost.
+ Sandbox: the item search covers the whole Marketplace, the limited filters and sort sit right above the items, and an Outfit Worth total shows what your fit would be worth.
```

**Improved**

```diff
~ Item tags now use the same icons as routility.io: a gem for Rare, a golden gem for Ultra Rare and a warning sign for Projected.
~ Avatar: the Wearing panel shows your outfit's full Value as one big Outfit Worth total, with RAP and price underneath.
```

**Fixed**

```diff
- Trade search: trades that don't match no longer pop back in at the top after you open a matching trade.
- Classic Profile Layout: the creations section is now called Marketplace Items, since it shows hats, backgrounds and more, not just clothing.
```

## 1.2.1 (November 11, 2026)

Sandbox Mode to try on any Marketplace item, limiteds included, plus profile and tooltip fixes.

**New**

```diff
+ Sandbox (Avatar): a Sandbox page in the sidebar opens the avatar editor with every Marketplace item to try on, limiteds included, with the priciest classic limiteds first. Filter by limiteds, search, sort and enlarge the preview. Nothing you wear there is saved, and Exit Sandbox brings your real avatar back.
```

**Improved**

```diff
~ Click the magnifying glass in the search bar to open the Command Palette with whatever you typed.
```

**Fixed**

```diff
- Hover hints no longer stay stuck on screen when the panel under them refreshes.
- Edit in Studio no longer shows the game launch window as if you were joining a server.
- Classic Profile Layout: Send Robux and Customize name no longer overlap the pills under the name.
```

## 1.2.0 (November 10, 2026)

Command Palette, Wrapped, Friends Today, a Private Servers page, Join When Open and What Changed, plus Quick Play on Home.

**New**

```diff
+ Command Palette: press Ctrl K (Cmd K on a Mac) anywhere on Roblox to jump to a page, a friend or any RoUtility setting, and turn settings on or off right there.
+ Join When Open (Servers): full servers your friends are in get a button that waits for a spot and joins you the moment someone leaves.
+ What Changed (Experiences): an experience’s page shows what the developer changed in its description, name, server size or price since you last opened it.
+ Friends Today (Home): a row with what your friends did today, like who came online, what they started playing and for how long.
+ Wrapped: a picture of your year next to Your Most Played, with your hours played, top games, Robux spent, trades and friends.
+ Private Servers page: every private server you own or were invited to in one place, with when it renews, who is playing and a Join button.
+ Quick Play (Home): a Play button on experience tiles in Home and Charts, including Your Most Played, when you hover them, so you can join without opening the page.
```

**Improved**

```diff
~ Ignore All on friend requests asks you three times before ignoring everything.
~ An experience’s ⋯ menu has one Configure item instead of both Configure this Place and Configure this Experience.
~ Find Online Members moved from the community pills into the community’s ⋯ menu.
```

**Fixed**

```diff
- Skin color picker: the Brightness slider can be dragged again, not just clicked.
- Experience stats no longer run into each other when there are a lot of them. They wrap into two even rows.
- Badges on an experience’s page: the title and search line up with the badge list, and the title says Badges.
- Community pills keep their text on one line in smaller windows and wrap onto a second row instead.
- Proof pictures line up the RAP, Value and $ amounts under their icons, and the difference row no longer shows the $ twice.
```

## 1.1.9 (November 5, 2026)

Online Members, Friend History, Quick Play and server player filters, plus a Quick Setup fix for the store version.

**New**

```diff
+ Online Members (Communities): a Find Online Members button on community pages checks every member and lists who’s online, in a game or in Studio. Filter by In Game or a place ID, and join their server when Roblox shares it. (by @primary999)
+ Friend History (Friends): a page at roblox.com/friend-history with two columns, people who were added to your friends list and people who are no longer on it, saved on this device with when it happened. It uses Unfriend Detector’s checks and has its own link in the left menu, under Friends. (by @primary999)
+ Hide Download Button (General, on by default): hides the Download button Roblox is testing in the top bar. (by @primary999)
+ Quick Play (Search): a blue Play button next to the top game in the search bar, so you can join it without opening its page.
+ Filter Servers by Players (Servers): Min and Max boxes next to Sort By in a game’s Servers tab, to only show servers with that many players.
+ Owned Tag in the Marketplace: items and bundles you already have show an Owned tag while you browse.
```

**Improved**

```diff
~ Hover a Friends Since date on the friends list or a profile hover card to see the exact date and time. (by @reqonn)
~ Quick Settings can show who can trade with you and who can see your inventory, next to Joins and Online Status.
~ Friends Playing on Home shows how many people are in each game.
~ Classic Profile Layout: Two Columns shows the avatar items someone made, under their experiences.
~ Classic Names: the search bar says in Catalog and in Groups instead of in Marketplace and in Communities.
```

**Fixed**

```diff
- Classic Profile Layout: Join Game shows when Roblox hides its own Join button, like after you block someone, as long as Roblox still lets you join them. (by @reqonn)
- The RoUtility badge on friend cards is the same size as the icons next to it. (by @reqonn)
- Quick Setup in the store version: Just Values always showed as Current and the presets said Didn’t Apply. They apply again, and the RoUtility chat bot can answer questions about features again.
- Avatar editor: items you’re wearing that the editor didn’t mark show the check again, and clicking one takes it off.
- Recently Updated on Home: the Not Interested button sits inside the game card instead of half off it.
- Profile Collections show item names in your language instead of another one, like Vietnamese.
- Community pills that wrap onto two lines in a smaller window are no longer cut off.
```

## 1.1.8 (October 30, 2026)

RoUtility badges and friend request messages, plus server region and profile fixes.

**New**

```diff
+ 2017 Roblox Theme, phase 1 (Classic, off by default): the 2017 to 2019 Roblox look on Home, Games, game and item pages, the Catalog, Inventory, communities and profiles, with the blue top bar, old sidebar, Classic Names and green Play buttons. A Roblox Plus or custom theme keeps its colors. More pages come in the next phases.
+ Custom Name Badges (Fun): pick Verified, Roblox Plus, Premium and Roblox Admin for your own name. They show everywhere Roblox shows badges, in Roblox’s order, and start with the ones you really have. Roblox Admin also adds the Administrator badge to your Roblox Badges.
+ Classic Admin Badge (Classic, off by default): the old red R logo as the Roblox admin badge next to names, and the old Administrator badge in Roblox Badges.
+ Try In-Game: a button on item and bundle pages that opens Avatar Sandbox with the item already on your avatar, so you can see it in a real game before you buy.
+ Profile Notes: write a private note on anyone’s profile, like on Discord. Only you can see it, and once you verify with Roblox it’s backed up so it comes back on your other browsers. (by @reqonn)
+ Profile Pill Style: show the pills Combined, Separate or Minimal, with a preview in settings. Pills now go Value, RAP, then Price, and private inventories show a lock. (by @reqonn)
+ RoUtility Badge and Friend Request Messages: verify with Roblox once and other RoUtility users see a small RoUtility logo next to your name. When you add a RoUtility user, you can include a short message, and messages people send you show on your Requests page. Links and contact info aren’t allowed, and you can report or block anyone. (by @reqonn)
+ Hover a verified, Roblox Plus, Premium or admin badge next to someone’s name on their profile to see what it is. (by @reqonn)
+ Terminated players show their avatar on their profile, and pasted or outside links to terminated profiles open them too. (by @reqonn)
+ Online Friends First (Profiles, off by default): the 2022 profile’s friends row shows who’s in a game, in Studio or online first, like Roblox’s own profile.
```

**Improved**

```diff
~ Your playtime on a game page sits under its name now, with Today, Past 7 Days, Past 30 Days or All Time. Hover the time for the exact minutes and when you last played.
~ Roblox Badges on the 2022 profile are sharp instead of blurry.
~ Prices show a simple green $ (or your currency’s sign) before the amount instead of the round money icon.
```

**Fixed**

```diff
- Quick Settings in the Original Sidebar shows full names and values like Trusted Friends instead of cutting them off, and its option lists fit on screen. Dropdown lists that are too long now scroll.
- Item pages whose address ends up with only the item’s name (no number) show RoUtility’s values and tools again.
- Server Regions: Play with a region picked (like Miami) finds servers in that region that actually have room, instead of saying there are none or sending you to one that just filled up.
- Cancel Request shows right after you send a friend request. (by @reqonn)
- Home: the friends row shows a loading placeholder until your friends are in, with Friends (0) and Add Friends if you have none, and the greeting shows your current avatar. (by @reqonn)
- Search: names in the search box are readable in light mode. (by @reqonn)
- Friends: going to the next page of a friends list shows each friend’s own Friends Since date, not the date from the page before. (by @reqonn)
- Classic Profile Layout: a friend’s new nickname shows right after you save it. (by @reqonn)
- Fun Mode: Fake Purchases and Fun Outfits are saved separately for each Roblox account, so what you fake buy on one no longer shows on another. (by @reqonn)
- Chat: the RoUtility bot window stays where it is when Roblox’s chat updates, so your chat windows don’t shuffle when a message comes in. (by @reqonn)
- The Shown via RoUtility label on hidden friends lists no longer draws on top of Roblox’s chat. (by @reqonn)
- Profiles with no description show that text at the same size as a normal bio.
- A startup error on some profiles is gone. (by @reqonn)
- Fun Mode: heads from bundles you bought, like Headless, now show on your headshot on Home and everywhere else, and replace the head you really wear.
- Fun Mode: limiteds you bought now add to the RAP, Value and USD under your name on your profile.
- Fun Mode: limited bundles you bought, like Dynamic Heads, show as Owned Items on the item page.
```

## 1.1.6 (October 20, 2026)

Fixes the store build of 1.1.5, plus fixes for search, Home, the classic profile and Customize Thumbnail.

**Fixed**

```diff
- In the store version of 1.1.5, the settings page stayed empty and features that rely on RoUtility’s background work (values, prices, notifications and more) didn’t load. Everything works again.
- Search suggestions only highlight one row at a time: the one under your mouse, or the one you picked with the arrow keys.
- Home section titles like Continue and Recently Updated are only clickable on the title and arrow now, not across the whole empty row.
- Classic Profile Layout: the profile’s primary community shows first in Communities again.
- Classic Profile Layout: turning the page in Favorites on Two Columns shows the next favorites instead of an empty box.
- Classic Profile Layout: on Two Columns, people with no experiences or favorites get an Experiences or Favorites box that says so, instead of those sections just disappearing.
- Customize Thumbnail: Field of View and Rotation now apply to your Full Body thumbnail too, so it faces the way the preview shows instead of Roblox’s default angle.
```

## 1.1.5 (October 16, 2026)

Every Roblox Plus theme for free, when you joined each community, Fun Outfits, and Try On that keeps your hats.

**New**

```diff
+ Spending: a button next to Buy Robux on My Transactions opens your total spent and what you’ve spent on each creator, experience, item type and month, for all time or a date range, with search. Your purchases are saved on this device, so later visits only check for new ones.
+ You’ve Spent: experience pages show how many Robux you’ve spent in that experience, next to the other stats.
+ RoUtility Values everywhere: the item page, Marketplace, inventories, Make Offer, the Trade Calculator, Trade Ads, search, the avatar editor and item hover cards now show Value next to RAP and price. One switch turns them all off: Settings > Robux & Transactions > RoUtility Values.
+ One icon for each number everywhere: the RoUtility logo means Value, the green dollar icon means price, and the Robux icon means RAP. Marketplace tiles, Similar Price and the Collectibles window show Value on its own line.
+ Trade Proof shows RoUtility Value too: on every item, in each side's totals and in the difference, with a Value switch next to RAP and Prices.
+ Short Numbers on Profiles: show the profile pills like 7.27M+ instead of the full number. Value now uses the RoUtility logo, price a dollar icon and RAP the Robux icon, so they never look alike.
+ RoUtility Values in trades: every item shows its RAP, Value and price, each side gets a Value total under the RAP total, and there are RAP, Value and price difference pills. Pick which two pills your trade list shows: RAP and Price, Value and Price, or RAP and Value.
+ RoUtility Values on profiles: the price and Robux Value share one pill next to the green RAP pill. Pick which of the three you see in Settings > Inventory > Inventory Values.
+ Hidden Item Details: when an item's page is hidden, like an archived or unreleased item, RoUtility rebuilds it with its picture, creator, type, dates, favorites and description instead of a 404.
+ Smarter Inventory Search: when you make or counter a trade, searching an inventory also finds items by acronym, like CWS for Clockwork's Shades, and shows suggestions as you type.
+ Quick Settings Style: List, Tiles or Compact, a single line with your online status that opens the settings when you click it. Quick Settings also looks quieter and lines up with the menu. (by @reqonn)
+ Recent Servers: a game's Servers tab lists the servers you played in lately, so you can jump back into one while it's still running.
+ Proof: a Proof button on trades makes a clean picture of the trade and fills in the text for a value request on the RoUtility Discord, ready to copy. Hide prices or RAP in the picture if you want.
+ Roblox Plus Themes, free: all 15 of Roblox Plus's own themes, like Cosmic Dust, Polar Freeze, Lava Glow and Classic, for everyone. Pick one in Themes and every page changes color, in light and dark mode.
+ Joined Date: see when you joined a community, as a pill next to its Created date.
+ Fun Outfits: in Fun Mode, save looks with items you don't own yet, wear them again later, and see what they'd cost to buy for real.
+ Turn Off Values: one button under Quick Setup turns off every price, RAP and value RoUtility adds, and leaves everything else as it is.
+ Price and R$ Value on the Wearing panel can now be turned off on its own.
+ Real Items First: Marketplace searches show Roblox’s own matching items first, offsale ones included, instead of burying them under copies. Limited acronyms like RSTF or Emp put the real item on top.
+ Inventory Search can search All Items at once: pick All Items next to the search box instead of going category by category.
+ Favorites pages get the same search box, by category or across All Favorites, with limited acronyms too.
+ Limited item pages get an Owners chip next to Friends own that jumps straight to the full owners list. Hidden owners show as your friend when the copy is theirs.
+ Price charts can show 7 Days, 1 Year and All Time, with volume, on top of Roblox’s 30, 90 and 180 days.
+ Manage on the Following tab: pick people and unfollow them all at once.
```

**Improved**

```diff
~ Apply in Adjust Accessories updates your avatar right away instead of reloading the avatar editor, and the editor keeps your adjustments when it saves later. (by @reqonn)
~ Classic profiles show your nicknames for friends, and avatars Roblox hasn't approved show a gray silhouette everywhere instead of a broken file icon. (by @reqonn)
~ Roblox's Try On on item pages keeps the hats and accessories you're wearing instead of taking them all off.
~ Greyed out settings now say which setting to turn on first.
~ An Open Source on GitHub link on the About page.
~ Banned profiles show a red Banned tag next to the username and a ban badge on the avatar, like Roblox's app.
~ Limited acronyms like RSTF, CWHP or Emp now work in Inventory Search and the avatar editor’s item search.
~ Hovering a friend on Home adds their friend and follower counts, join date and how long you’ve been friends to Roblox’s Chat and View Profile menu.
~ The 2022 profile says which game someone is playing or editing in Studio, under their name.
~ The Emotes menu in Item Preview lists every emote you own, not just the ones you have equipped.
```

**Fixed**

```diff
- Unfriending someone from a classic profile no longer leaves Roblox’s menu stuck at the top left of the page.
- The three dots on Home game tiles sit in the middle of their button.
- The Trade Calculator sits centered with room on both sides instead of running into the menu and the window edge on wide screens, and its loading skeleton matches.
- Joining a friend from their profile no longer says you're in the game before Roblox even opens, and the join window now shows their server's players, ping and performance instead of dashes.
- Robux you add to an offer now count in the overpay warning and the Send summary.
- Classic profiles update their friends and count in place when you or a friend unfriends someone, instead of showing the old list, and no longer get stuck loading. (by @reqonn)
- Avatar changes show up right away instead of after a day. (by @reqonn)
- The device and location filters on Charts no longer drop to the bottom of the page.
- Other Extensions forgets extensions you've uninstalled.
- Gear like the Darkheart shows its real color in Avatar Preview instead of looking like a Linked Sword.
- Fake Purchases now also blocks private server purchases and renewals, so real Robux are never spent while it is on.
- Changing Online Status in Quick Settings no longer opens up who can join you.
- Trade price differences count the Robux in each offer.
- Amounts like 12,50 or 1.000 are read correctly in the Trade Calculator and Trade Ads.
- Off-sale hats no longer show as LIMITED on classic profiles.
- Profiles no longer show $0 when prices can't load.
- Trailers you start yourself keep playing with Stop Trailer Autoplay on.
- The unfriend detector keeps working after a big change in your friends list.
- Price alerts past your 25th are checked too.
- Fun Mode: your fake Robux no longer turns into a ? after buying or changing the amount.
- Fun Mode: picking a lower Robux amount after buying things starts from that amount instead of dropping to 0.
- Fun Mode: T-shirts you buy show first in your inventory, and heads and faces get their own Classic Heads and Classic Faces tabs under Heads.
- Hovering a big number in the avatar Wearing totals no longer spills into the next box.
- Server regions show up on the servers you can see within a few seconds, instead of sometimes waiting behind the map's background sample, and the map no longer goes missing on games RoUtility hasn't counted yet.
- Searching someone's old username puts them first again when Roblox is slow to answer, instead of sometimes dropping the "formerly" match.
- Try On keeps every hat you’re wearing (up to 10 accessories) instead of taking one off when you try a hat with 3 already on.
- The USD price under items in the avatar editor no longer gets cut off when an item has a Value and a long name.
- Favorites pages no longer shuffle their items around when you change page.
- Clicking an item in Similar Price on a limited’s page opens it properly instead of a broken page without the item’s ID.
- Inventory cards with RAP, Value and price lines no longer spill into the row below when the item has a long name.
- A lot of smaller fixes from a full bug sweep.
```

## 1.1.4 (October 15, 2026)

Send Robux without the app, prices in your own currency, much more customizable themes, a second classic profile layout, and updates that clean up after themselves.

**New**

```diff
+ Send Robux right from the browser: pick a friend in Buy Robux > Send, or press Send Robux on a profile, choose an amount and confirm, without opening the Roblox app. (by @reqonn)
+ Currency: see every price RoUtility adds in USD, EUR, GBP, CAD, AUD, JPY, CNY, KRW, INR, BRL, MXN or TRY, the same currencies as routility.io. Your Robux rate can be in your currency too.
+ Old Left Menu: bring back Roblox's old left menu, with Trade Calculator, Trade Ads, Forum, the Collapse button and Quick Settings in the same style, and your arranged order applied. It switches as soon as you flip it. (thanks reqonn)
+ Custom Theme: more colors (Buttons, Play Button Text, Borders, Success, Warnings), background effects like Glow, Aurora, Grid, Dots, Flowers or your own image, blur, tint, card transparency and roundness. (by @reqonn)
+ Website Font: use your own font file. (by @reqonn)
+ Sakura, a light pink theme preset. (by @reqonn)
+ Classic Verified Badge: the original verified badge from 2022, with sharp corners and the brighter blue. (by @reqonn)
+ Selected Tab: pick how the open tab looks in side menus, just the highlight or a colored bar with it like Roblox. (by @reqonn)
+ Classic Profile Layout: a Two Columns option, with About, badges and communities on the left and experiences, friends and favorites on the right. (by @reqonn)
```

**Improved**

```diff
~ Settings are easier to find: new Classic Roblox, Account & Security and Inventory tabs, a Money section at the top of Robux & Transactions, and Trade Ads moved into Trading.
~ The settings menu is grouped into Browsing, Appearance, Social, Games, Marketplace and Account, with a search at the top that shows every matching setting, and it matches Roblox's own settings menu. (by @reqonn)
~ Faster pages: requests that don't depend on each other go out together, repeated lookups are shared, and classic profiles load in about a second. (by @reqonn)
~ Menus, dropdowns, the category lists and the classic profile follow custom themes. (by @reqonn)
~ Going back to a classic profile you just saw loads instantly. (by @reqonn)
```

**Fixed**

```diff
- Profile loading placeholders now sit exactly where the profile appears, instead of jumping sideways on wide screens.
- The launch window now notices when you've joined a game. (by @reqonn)
- Fewer rare glitches: notifications showing twice, Cancel Request acting on the previous profile, unavailable game pages retrying in a loop, and a failed Explorer download needing a reload. (by @reqonn)
- Tabs left open during a RoUtility update no longer show errors or a leftover settings page. (by @reqonn)
```

## 1.1.3 (October 15, 2026)

A big one: new tools for Roblox Plus, your account and communities, a page for games Roblox won't show you, and the first changes from people outside the team.

**New**

```diff
+ Unavailable game page: private and hidden games show their name, creator, why they're unavailable, favorites, likes, description, badges and passes instead of "Content not accessible".
+ Your Robux Rate: set your own dollars per 1,000 Robux and every USD number uses it, including Community Funds and the Creator Hub.
+ Roblox Plus page: when Plus renews, where you're billed, your savings in dollars, what Plus has cost you and when your next discount unlocks.
+ Transfer limits: how much you've sent and how much you can still send today and this month, plus the per transfer limit.
+ Settings > Security shows the IP address of each logged in device and when your backup codes were made.
+ Settings > Privacy tells you if your voice chat is suspended and until when.
+ Community pages show when the community was created, and the side list shows how many communities you're in out of the limit.
+ Avatar Type row on experience pages: R6, R15 or player's choice.
+ Creator Hub tags on restricted experiences, like Hidden from discovery or Purchases blocked.
+ Friends Since: the date two people became friends, under every card on any Friends list. (by @reqonn)
+ Sort Trade Inventories by Price: the most valuable items come first when you make or counter a trade. (thanks api_cats)
+ Remove heads and body parts one by one from the avatar editor's Wearing panel.
+ Searching an old username finds the person and shows "formerly" with their old name.
+ Theme matched scrollbars, with an optional floating style. (by @awkward222)
+ Classic Premium Icon: bring back the old Premium icon next to names. (by @reqonn)
+ Fun: Refill Robux keeps your fake items and fills your fake balance back up.
+ Fun: Fake Friend Requests. (by @reqonn)
```

**Improved**

```diff
~ Mutual friends and friend lists load a lot faster.
~ Friends Own This uses Roblox's own data, so it's instant.
~ Inventory search and sort use cards that look like Roblox's own.
~ Menu settings apply right away, classic names no longer flash in, and profiles use less memory. (by @reqonn)
~ The settings menu is rounded and follows your theme. (by @reqonn)
~ RoValra's Rolimons value pill sits on the same line as RoUtility's value pills.
~ Streamer Mode blurs your name in the Home greeting and device IP addresses.
~ Your primary community comes first on classic profiles.
```

**Fixed**

```diff
- Turning off Trade Values no longer hides Search Trades by Item and the other trade tools. (thanks api_cats)
- Switching accounts no longer floods you with Trade Completed notifications.
- Faces on R15 avatars without a head item drew in the wrong place in previews.
- The collapsed left menu squeezed Roblox's news feed into one letter per line.
- The "Shown via RoUtility" badge on hidden friends floated over the loading skeleton.
```

## 1.1.2 (October 14, 2026)

A round of fixes from friends' bug reports, and faster loading.

**Improved**

```diff
~ RoUtility's scripts are bundled and minified, so pages load faster.
```

**Fixed**

```diff
- Sixteen bugs reported by friends, across trades, profiles, the calculator and settings.
```

## 1.1.1 (October 14, 2026)

RoUtility speaks your language.

**New**

```diff
+ RoUtility in 16 languages, following your Roblox language by default.
+ Quick Setup: pick Just Values, Recommended or Everything in one click.
+ Outfit Rotator, Manage Badges with auto delete, and more Quick Settings rows.
```
