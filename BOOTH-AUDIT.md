# Space World ’96 booth audit

This records the pre-revision walkthrough. See [the subsequent changes](RESEARCH.md#changes-after-the-booth-audit) at booths 11, 12, 13, 20, 24 and 27 and the [second pass covering 13 stands](RESEARCH.md#second-pass-through-the-publisher-stands). Eltale now has a display, bringing the 32 advance entries to 27 matches, one likely match, one absent and three unresolved.

The [November 20 IGN report](https://www.ign.com/articles/1996/11/20/early-shoshinkai-report) is an advance list. This comparison uses the supplied transcription because the article was inaccessible. Of 32 entries, 26 match a title in the walkthrough, one is a likely match, two are in the official catalogue without a stop, and three remain unresolved. A match establishes coverage in the reconstruction. Evidence for the original format is tracked in [the game directory](GAMES.md).

## Advance list in source order

The right column follows IGN’s order within each publisher. Booth numbers refer to the [distributed plan](public/references/swguide-8.jpg). The [publisher catalogue](public/references/swguide-16.jpg) continues on [pp. 30–31](public/references/swguide-17.jpg), [32–33](public/references/swguide-18.jpg) and [34](public/references/swguide-19.jpg).

| Publisher | Entries | Walkthrough counterpart or finding |
| --- | ---: | --- |
| Nintendo | 4 | Star Fox 64, Blast Corps (Blast Dozer), Mario Kart 64, Zelda 64. The tentative Zelda listing is supported by [show footage](https://archive.org/details/game-catalogue-2-1996-12-11?start=636) as a video. |
| 12 Hudson | 3 | **Absent** Power League 64, then Soccer 64 and Dual Heroes. [Famimaga p. 47](public/references/fam11-47.jpg) anticipated a baseball video. [Reporters](public/references/mex97-28.jpg) explicitly say they never saw it. |
| 02 Konami | 4 | Mahjong Master, Goemon 5, Powerful Pro Yakyuu 4, Perfect Striker. The last two are matched by publisher and sport on p. 30. |
| 01 SETA | 4 | Rev Limit, Wild Choppers, St Andrews, then **unresolved** Mah Jong. The board games on p. 31 are Go and two shogi titles. Mahjong Master belongs to Konami. |
| 04 Imagineer | 4 | Multi Racing Championship, Pro Yakyuu King, J.League Dynamite Soccer 64, then **absent** Mahō Seiki Eltale. The [Mexican report, p. 21](public/references/mex97-23.jpg) covers Eltale but does not establish how visitors saw it. |
| 14 GameBank | 1 | Hexen |
| 20 Japan System Supply | 2 | Cavalry Battle 3000 and Chameleon Twist. The Japanese catalogue identifies both under the same company. |
| 05 Victor | 1 | Mission: Impossible |
| 23 Video System | 2 | 3D Shooting (Sonic Wings Assault), then **unresolved** four-player action title. The second p. 34 entry is four-player mahjong, also mentioned [in the show report](public/references/mex97-30.jpg). The genre discrepancy matters. |
| 07 Human | 1 | Human Grand Prix |
| 09 Acclaim Japan | 1 | Turok |
| 21 Enix | 2 | Wonder Project J2 and Trouble Makers. The latter runs in Nintendo previews. [The report](public/references/mex97-28.jpg) confirms video and the publisher, without establishing the screen location. |
| 17 Epoch | 1 | Doraemon |
| 13 Bottom Up | 1 | **Likely** 64 Ōzumō. It is the sole N64 title listed for this publisher. The [placard](public/references/stadium-298.45.jpg) and [screen](public/references/stadium-302.1.jpg) identify the sumo exhibit. The provisional English name alone is ambiguous. |
| Otanu | 1 | **Unresolved** baseball title. No publisher of that name on the map. No independent basis to assign it to another company's baseball game. |

## All 27 booths

I compared the numbers and row order in the plan with [the booth coordinates](src/archive.js), then checked the interaction targets built by [the floor model](scripts/floor-model.mjs) against [the display assignments](src/displays.js). All 27 publishers appear in the right order and every assigned game has a stop at its publisher. Additional monitors can share a stop. The model uses [a common booth design](src/world.js) for 05, 10, 11, 14, 15, 17, 18, 19, 21, 22, 24, 26 and 27. Their wall depth, roof trim, colors and number panels remain speculative. See [sign sources](LOGOS.md) for the evidence behind each mark.

The table distinguishes a missing publisher placement from a missing game. A report naming a title does not establish a separate monitor or a playable demo. Page links below use the printed pagination of [Club Nintendo México, February 1997](https://archive.org/details/club-nintendo-ano-06-no-02-mexico).

| Booth | Finding |
| --- | --- |
| 01 SETA | [Time trial](public/references/day-402.4.jpg) matches the central chevrons, screen and blue platform. Saikyō Habu Shōgi is missing from the lineup and distinct from Morita. |
| 02 Konami | All four guide games accounted for. [The filmed desks](https://archive.org/details/game-catalogue-2-1996-12-11?start=218) support the sloped design. |
| 03 Tomy | [Red lettering and blue Game Boy bank](public/references/stadium-277.2.jpg) and [dark Macross panel](public/references/nico-203.45.jpg) agree. |
| 04 Imagineer | [Photo](public/references/11.jpg) supports the baseball wall and right sign. Left sign is mirrored by inference. Eltale is missing. |
| 05 Victor | Both guide titles present. No reliable dimensions for the stand. |
| 06 Banpresto | [Pages 31](public/references/mex97-33.jpg) and [32](public/references/mex97-34.jpg) explicitly document both Elf games, including Dōkyūsei 2. [Photo](public/references/fam12-14.jpg) supports the monitor count. Poster layout, screen order and hands-on access remain uncertain. |
| 07 Human | [Photo](public/references/vg01-human.jpg) supports two unequal screens, prize sign and broad sloping desk. The controls are obscured. |
| 08 Jaleco | The same photo catches the vertical end sign. Tetris Plus appears on [p. 34](public/references/mex97-36.jpg). Desk details remain inferred. |
| 09 Acclaim | [Advertisement](public/references/swguide-10.jpg) specifies eight units and a large monitor. [Photo](public/references/fr-acclaim.jpg) supports plants and cube. |
| 10 Koei | Guide lists video. [Page 28](public/references/mex97-30.jpg) reports difficulty locating it. Keep the display unconfirmed. |
| 11 Capcom | [Page 30](public/references/mex97-32.jpg) explicitly places Pinocchio alongside Maui Mallard and Street Fighter Zero 2. Pinocchio currently appears only in the Symbolic Zone. |
| 12 Hudson | [Truss](public/references/stadium-343.6.jpg) and [light columns](public/references/stadium-349.93.jpg) agree. The filmed fighting screen is left of a puzzle display. The reconstruction puts Bomberman left of Dual Heroes. Exact bank limits are unclear. [Pages 24](public/references/mex97-26.jpg) and [26](public/references/mex97-28.jpg) also report a wrestling game and video clips of Bomberman 64. Neither has a stop. Keep these separate from the Super Famicom Bomberman and the missing Power League video. |
| 13 Bottom Up | Sumo confirmed. [Page 32](public/references/mex97-34.jpg) describes VS Collection and a board game called Sugoroku Wars, likely the guide’s Sugoroku Ginga Senki. Both absent. |
| 14 GameBank | Hexen listed for play on [p. 47 of Famimaga](public/references/fam11-47.jpg). No firm cabinet layout. |
| 15 Sammy | Game present. The [guide p. 34](public/references/swguide-19.jpg) shows a dedicated slot controller. Installation at the desk is unverified. |
| 16 Compile | [Awards photo](public/references/cc63-12.jpg) supports paired desks. The opposite pair is inferred. |
| 17 Epoch | [Page 28](public/references/mex97-30.jpg) reports Doraemon. Furniture remains inferred. |
| 18 Coconuts Japan | Handheld present. Missing baseball puzzle title discussed on [p. 32](public/references/mex97-34.jpg). |
| 19 Bandai | Conan and Shin-chan present. GeGeGe no Kitarō appears only in the Symbolic Zone. [Page 35](public/references/mex97-37.jpg) discusses all three. |
| 20 Japan System Supply | [Footage](public/references/stadium-387.7.jpg) shows a Chalvo graphic between handheld monitors. The model puts it above them. [Three stacked monitors](public/references/stadium-389.1.jpg) are supported. |
| 21 Enix | Wonder Project J2 present. Trouble Makers and Dragon Quest III are elsewhere in the hall. [Page 26](public/references/mex97-28.jpg) documents the N64 pair. |
| 22 Athena | Same caveat as Koei. [Famimaga p. 49](public/references/fam11-49.jpg) lists video and [p. 28 of the report](public/references/mex97-30.jpg) leaves it unconfirmed. |
| 23 Video System | [Blue sign](public/references/nico-207.5.jpg) supported. Only the aircraft title is represented. Mahjong remains a catalogue omission. |
| 24 ASCII | Largest clear gap. [Pages 30](public/references/mex97-32.jpg) and [31](public/references/mex97-33.jpg) describe five Super Famicom titles at the stand. Only Shining Scorpion is present. Missing Gunple, Dark Law, Milandra and Pikiinya. [Page 34](public/references/mex97-36.jpg) also covers the Game Boy racer. |
| 25 Kemco | [Photo](public/references/14.jpg) supports two upper screens and one lower. [Handheld pair](public/references/stadium-364.2.jpg) visible. Snoopy is inferred from the guide. |
| 26 J-Wing | Mini 4 Boy matches [p. 34](public/references/mex97-36.jpg). Stand shape is uncertain. |
| 27 Culture Brain | Only Nintama represented. [Pages 32](public/references/mex97-34.jpg) and [35](public/references/mex97-37.jpg) cover the other two Super Famicom games and two handheld games in [the catalogue gap list](RESEARCH.md#the-other-six-printed-entries). |

Prioritize ASCII and Capcom for title coverage and Japan System Supply for sign placement. Avoid assigning new screen counts from text alone. The [16 catalogue omissions](RESEARCH.md#the-other-six-printed-entries) are distinct from additional footage reported at the event.
