# Melbourne Baseball Analytics & Scouting
### An interactive 2026–27 season resource for Melbourne Baseball Club

A public-facing dashboard for exploring player performance, team tendencies, opponent scouting and coaching reports in Australia's Victorian Summer Baseball League (VSBL) Premier Division 1.

**[Explore the Live Website ↗](https://asmittty11.github.io/melbourne-baseball-dashboard/)** &nbsp; | &nbsp; **[View the Latest Season PDF](reports/Melbourne_Season_Stats_Through_Game18_Sandringham_Updated.pdf)** &nbsp; | &nbsp; **[Read Weekly Tendencies](text_reports/Melbourne_Season_Stats_Through_Game18_Sandringham_Updated.txt)**

---

## The Project at a Glance

| Season snapshot | December 19, 2026 (official full-league ladder) |
| :--- | :--- |
| **Melbourne official record** | **9–7–2**, **7th place**, 113 runs for / 110 against (+3); 6-5 win vs Sandringham included |
| **Completed Melbourne games** | 18 |
| **Melbourne player-stat batches** | 18 (of 18 completed games; December 19 Sandringham box included) |
| **Official ladder coverage** | 16 teams, dated snapshot with top-eight playoff cutoff |
| **Regular-season schedule** | Approximately 30 Melbourne games |
| **Publishing approach** | Manual, source-checked game uploads and GitHub-hosted reports |

The **Melbourne Team Insights** tab provides offensive and pitching comparisons, home/away and day-of-week performance splits, venue filters, game results and available pitch-count analysis. The former Visual Insights tab is hidden; its chart code remains preserved.

Melbourne Team Insights reads the existing `data/league_stats.json` and `data/melbourne_strategy.json` at page load. Official W–L–D and runs scored/allowed come from the official standings; player qualifications use Melbourne's existing PA and pitching-out rules. League Comparison pools uploaded team totals (currently 13 teams including Melbourne); Team Insights compares Melbourne with 12 uploaded opponent teams. Neither sample is a complete official 16-team player-stat benchmark. Historical estimated OBP/OPS and provisional source limitations remain.

The **live website** is the best place to explore the project. This repository documents its data, production workflow and archived outputs.

## What the Website Includes

| Section | Purpose |
| :--- | :--- |
| **Overview** | Official standings, season results, top-eight playoff cutoff and direct links into the analysis |
| **Melbourne Season Stats** | Sortable cumulative batting and pitching, advanced rates and independent TEAM TOTAL rows |
| **Melbourne Team Insights** | Offensive and pitching comparisons, performance and venue splits, game-by-game results, and available pitch-count analysis |
| **Opponent Batting** | Filterable hitter performance and color-coded scouting assessments |
| **Opponent Pitching** | Pitcher usage, ERA, WHIP, strikeout/walk rates and scouting assessments |
| **League Comparison** | Combined uploaded statistical samples across Melbourne and scouted opponents |
| **Report Text** | Searchable versions of completed tendencies and advance scouting reports |
| **Original PDFs** | Downloadable club reports and preserved historical versions |
| **Data Notes** | Missing games, source exceptions, estimates and reporting-window definitions |

All interactive data remains on the site; the README is an orientation page, not a replacement for the dashboard.

## Where the Data Come From

Game-level player statistics are compiled from supplied GameDay scoring records; official league standings are maintained as separately dated snapshots. The central structured source is **[`data/league_stats.json`](data/league_stats.json)**, with report PDFs in [`reports/`](reports/) and text versions in [`text_reports/`](text_reports/).

December 19 official ladder: Melbourne seventh, 9-7-2, 113 RF/110 RA (+3), .556; Sandringham eighth, 9-8-0, 104 RF/103 RA. Melbourne 18 of 18 and Sandringham 16 of 17 player boxes represented; Doncaster 17 of 19 and Blackburn 13 of 16. Melbourne's 6-5 win is counted once. The December 19 Melbourne box includes 10 hits, one HR, five RBI, 9.0 IP and 139 pitches; the opponent box remains pending.

The dashboard is **not** a live GameDay synchronization or an authoritative replacement for the VSBL's official records. Player-level game coverage often trails the official ladder until the game's box scores are published. Missing or unverified statistics remain blank or explicitly flagged, rather than treated as zero.

### Statistical conventions

- **Batting:** AVG, estimated OBP, SLG, OPS, ISO and BB%. Historical HBP/SF/CI may be incomplete; OBP and OPS are labeled estimates. Known stolen bases are retained; unknown values stay blank.
- **Pitching:** Baseball innings notation (`0.1` = one out, `0.2` = two outs), ERA, WHIP, K/9, BB/9 and K/BB.
- **Melbourne season report qualification (effective December 16, 2026):** AVG requires at least one PA per supplied team game (including equality); for the current 18 supplied games, 18 PA qualifies. ERA remains one out per supplied team game, with existing pitching qualification unchanged. Qualification asterisks appear only on AVG and ERA. Apply this batting rule to all future Melbourne reports. The existing separate dashboard batting qualification is 2 PA per supplied game (36 PA currently); ERA qualification is 18 outs (6.0 IP) in both.
- **Opponent batting qualification (effective December 15, 2026):** Minimum PA equals the number of supplied team game boxes represented in that team's cumulative sample (one PA per supplied game, including equality). Below that cutoff, LIMITED; AVG alone carries the qualification asterisk. Applies to dashboard and new or revised advance reports; archived PDFs unchanged. Melbourne qualification is separate.
- **Opponent batting PDF order:** Qualified batters in **descending OPS**, followed by LIMITED batters in **descending OPS**, with TEAM TOTAL last.
- **Opponent Pitching dashboard qualification (effective November 24, 2026):** pitchers with at least **3.0 IP (nine recorded outs)** are shown with regular STRONG, CAUTION, or ATTACK classifications. Those below 3.0 IP are **LIMITED**, sorted last, and their ERA alone carries the qualification asterisk. This dashboard-only display rule does not change League Comparison, source pitching data, or advance scouting PDF qualification rules.
- **Opponent pitching PDF order:** QUALIFIED PITCHERS | ERA, then NON-QUALIFIED PITCHERS | ERA; each subsection by ascending ERA.
- **Scouting classifications:** Batting THREAT (red), CAUTION (yellow), ATTACK (green), LIMITED (gray); pitching STRONG (red), CAUTION, ATTACK, LIMITED. Explicit coaching-approved player overrides, such as the Sunshine batting STRONG cases, are retained as supplied. Team assessments are evaluated separately relative to league-wide team performances.
- **Team-level scouting-read baseline (effective November 27, 2026):** Compare each team's batting *and* pitching TEAM TOTAL rates to the pooled LEAGUE TOTALS dynamically computed from uploaded team totals in the dashboard's League Comparison, rather than to generic MLB or neutral-league standards. This is a hitter-friendly VSBL environment and difficult for pitchers. For the historical November 27 sample of **10 teams**, pooled batting was **0.291 AVG / 0.372 estimated OBP / 0.428 SLG / 0.800 estimated OPS**, while pooled pitching was **6.61 ERA / 1.80 WHIP / 9.00 K/9 / 5.06 BB/9** across **523.0 IP**. Recalculate the pooled baseline whenever teams or game batches change; never assume it is the full official 16-team league. Lower ERA, WHIP and BB/9 indicate stronger pitching; higher K/9 is favorable, but assess the combination rather than requiring every individual rate to beat average. Higher AVG, OBP, SLG and OPS generally indicate stronger team batting. Consider sample size and missing/inconsistent box scores before assigning an overall team read. Fitzroy's **4.97 ERA / 1.34 WHIP / 8.32 K/9 / 2.59 BB/9** merits **Above Average** team pitching, despite its slightly below-baseline strikeout rate. This guidance is for TEAM TOTAL scouting reads only; do not change individual player categories.
- **Handedness:** Only verified batter/pitcher handedness is displayed. Unknown cells remain empty and inherit their row background.

All TEAM TOTAL and LEAGUE TOTAL rows are separated from player sorting. The official team ladder is never derived by summing incomplete player scouting samples.

## Report Generation and Site Updates

This is a static website deployed with **GitHub Pages**, using JavaScript, HTML, CSS and JSON. Python report generators and GitHub Actions produce and publish downloadable PDFs. The dashboard fetches the structured data at page load; it does not require a backend server or a live sports-data API.

The normal sequence is:

1. Collect the newly published game box score, verify its column mapping and check hits, runs, innings and possible scoring discrepancies.
2. Add the game **once** to the player-stat dataset; update the official ladder separately when supplied.
3. Regenerate cumulative season reporting and, for upcoming opponents, the advance scouting reports.
4. Publish PDFs, update the dashboard and retain a dated explanation of missing or provisional data.
5. With every Melbourne stats or standings update, refresh this README's official record, ladder position, RF/RA/RD, completed games, supplied player-game coverage, latest result, report links and refresh date; retain historical links and source caveats.

**Advance report venue policy:** Melbourne home games list **Surrey Park Arthur Field**. For away games, reports omit the venue and start time rather than inserting unknown placeholders.

## Source Files and Reporting Archive

- [Dashboard website](index.html)
- [Structured season/scouting data](data/league_stats.json)
- [Current December 19 league ladder snapshot](data/official_ladder_20261219.json)
- [Archived December 15 league ladder snapshot](data/official_ladder_20261215.json)
- [Archived December 8 league ladder snapshot](data/official_ladder_20261208.json)
- [Archived November 29 league ladder snapshot](data/official_ladder_20261129.json)
- [Archived November 24 league ladder snapshot](data/official_ladder_20261124.json)
- [November 24 Melbourne–Malvern player scorebook](data/melbourne_malvern_game12_20261124.json)
- [Archived 12-player-game cumulative snapshot](data/melbourne_game12_snapshot.json)
- [December 1 Melbourne–Fitzroy player scorebook](data/melbourne_fitzroy_game13_20261201.json)
- [Archived 13-game Melbourne season report](reports/Melbourne_Season_Stats_Through_Game13_Fitzroy_Updated.pdf)
- [December 5 Melbourne–Cheltenham player scorebook](data/melbourne_cheltenham_game14_20261205.json)
- [December 19 Melbourne–Sandringham player scorebook](data/melbourne_sandringham_game18_20261219.json)
- [Latest 18-game Melbourne season report](reports/Melbourne_Season_Stats_Through_Game18_Sandringham_Updated.pdf)
- [Latest weekly tendencies report](text_reports/Melbourne_Season_Stats_Through_Game18_Sandringham_Updated.txt)
- [Published PDFs](reports/) and [report-generation scripts](scripts/)
- [Historical project and methodology notes](docs/Project_Methodology_Archive_2026-11-18.md)

## Project Context

Melbourne Baseball Club receives recurring performance and opponent analysis from this project during the VSBL 2026–27 season. The goal is to translate available statistics into useful, clearly qualified insights for preparation and coaching. Source quality is treated as part of the analysis: missing game boxes, inconsistent scorebook entries, and provisional historical mappings are documented instead of obscured.

**[Open the Dashboard](https://asmittty11.github.io/melbourne-baseball-dashboard/)** · **[See More SQL & Analytics Projects](https://github.com/asmittty11/baseball-analytics-portfolio)**

<sub>Last README refresh: December 20, 2026. The published dashboard and latest dated source files should be consulted for newer results as the season progresses.</sub>

Williamstown December 8 final scouting: [PDF](reports/Melbourne_vs_Williamstown_Advance_Scouting_Final_Dec08_2026.pdf), [searchable text](text_reports/Melbourne_vs_Williamstown_Advance_Scouting_Final_Dec08_2026.txt), [game batches](data/williamstown_game_batches_dec08_2026.json). All 14 completed Williamstown games now have supplied player batches. October 27 Sunshine corrected box replaces malformed batch E; embedded duplicate L counted once. November 28 Waverley rainout excluded. December 5 Sunshine 1-8 loss included once in player totals and already reflected in standings. Player totals reconcile exactly to the official December 6 ladder: 52 batting runs and 96 pitching runs allowed. Historical PA-component inconsistencies remain documented; undated historical batches are not assigned invented dates.


Advance scouting PDF standard: [Cheltenham-format specification](docs/advance_scouting_pdf_standard.md) and [reusable renderer](scripts/render_advance_report.mjs). Williamstown team batting read: WEAK; pitching: AVERAGE.


Blackburn December 12 final scouting: [PDF](reports/Melbourne_vs_Blackburn_Advance_Scouting_Final_Dec12_2026_Rev2.pdf), [searchable text](text_reports/Melbourne_vs_Blackburn_Advance_Scouting_Final_Dec12_2026.txt), [game batches](data/blackburn_game_batches_dec12_2026.json). Blackburn batting runs 65 reconcile to official RF65; pitching runs 53 exceed official RA49 by four, an inherited source mismatch. Whiting's historical hit-component conflict remains. New 7-2 box reconciles.
