# Role catalogue and art production guide

This is a **proposed content plan**, not a claim that all variants share the same rules. Each role must be tied to a named ruleset before it is enabled in a game.

## Proposed starter catalogue — 30 individual assets

### Werewolf faction — 10
1. Ma Sói — wolf
2. Sói Đầu Đàn — wolf-alpha
3. Sói Trắng — wolf-white (variant-specific faction and win condition must be configured)
4. Sói Con — wolf-cub
5. Sói Nguyền — wolf-cursed
6. Sói Tiên Tri — wolf-seer
7. Sói Bóng Đêm — wolf-shadow
8. Sói Cuồng Nộ — wolf-frenzy
9. Sói Hộ Vệ — wolf-guardian
10. Sói Tha Hóa — wolf-corrupted

### Village faction — 15
11. Dân Làng — villager
12. Tiên Tri — seer
13. Bảo Vệ — protector
14. Phù Thủy — witch
15. Thợ Săn — hunter
16. Thần Tình Yêu — cupid
17. Cô Bé — little-girl
18. Già Làng — elder
19. Thần Hộ Mệnh — guardian
20. Hiệp Sĩ — knight
21. Nhà Tiên Tri — oracle
22. Người Đưa Tin — messenger
23. Kẻ Đánh Thức — awakener
24. Thẩm Phán — judge
25. Người Canh Gác — watcher

### Independent / third-party faction — 5
26. Kẻ Phản Bội — traitor
27. Kẻ Phá Rối — trickster
28. Kẻ Cuồng Sát — serial-killer
29. Người Thổi Sáo — piper
30. Kẻ Bất Tử — immortal

## Art direction
- Portrait trading card; recommended master canvas 4096 × 6144 px (2:3).
- Deliverables per role: master image, optimized card image, thumbnail and optional transparent character cutout.
- One character only per image; no contact sheet, collage, multiple cards or embedded UI text.
- Shared world: premium fantasy chibi, cinematic moonlight, navy/indigo environment, silver-blue rim light, restrained gold ornament, polished materials and readable silhouette.
- Faction language: wolves use crimson accents and sharper shapes; village roles use cyan/blue and warm ivory; independent roles use violet/teal accents.
- Keep essential details away from the bottom edge where website labels may overlap.
- Render text in the website, not baked into artwork, so localization remains possible.

## Suggested file layout
assets/roles/wolf.master.webp  
assets/roles/wolf.card.webp  
assets/roles/wolf-alpha.master.webp  
assets/roles/wolf-alpha.card.webp  
assets/audio/vi/night-begins.mp3  
assets/audio/vi/wolves-wake.mp3  
assets/audio/vi/seer-wakes.mp3  
assets/audio/vi/dawn.mp3  
assets/manifest.json

## Rules fields required before release
Each role needs: stable ID, localized name, faction, setup constraints, night order, action schema, legal targets, once-per-game limits, effects, death triggers, immunity interactions, information revealed, win condition and tests. Custom names alone are not enough to implement a balanced role.
