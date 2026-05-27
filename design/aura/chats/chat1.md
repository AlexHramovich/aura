# Aura Labs Marketing Site

_Started 2026-05-27 19:07 UTC_

---

## User

на основании дизайн системы сделай базовый маркетинг сайт для Aura Labs, 2-4 страницы с мок контентом

## Assistant

_[tool: list_files]_

_[tool: read_file]_

_[tool: read_file]_

_[tool: update_todos]_

Plan: 4-page marketing site reusing the kit. Home, Product, Customers, Pricing — all wired together. Let me set up scaffolding first.

_[tool: copy_files]_

_[tool: str_replace_edit]_

Now the site.css with extras for product/customer/pricing pages:

_[tool: write_file]_

Now the four pages. First, a shared nav/footer pattern — I'll inline them per page (kit pattern). Home first, trimmed (pricing → its own page), with module links going to product.html.

_[tool: write_file]_

_[tool: write_file]_

Now the Product page — three module deep-dives with custom visuals (live KPI grid, connector schematic, model builder canvas):Now Customers page — featured Maersk story + secondary cases + press strip + logo wall:

_[tool: write_file]_

Now Pricing — three tiers + monthly/annual toggle + full comparison table + add-ons + FAQ:

_[tool: write_file]_

_[tool: update_todos]_

_[tool: done]_

_[tool: fork_verifier_agent]_

Сайт готов — четыре связанные страницы на основе дизайн-системы Aura Labs:

- **index.html** — герой с живым мок-дашбордом, лого-вол, три модуля-тизера, кейс Maersk, финальный CTA
- **product.html** — глубокое погружение в Monitor / Connect / Forecast с собственными визуалами (KPI-сетка, схема коннекторов, канвас model-builder), стенка из 82 коннекторов, specs-блок
- **customers.html** — лого-вол, featured Maersk + пять кейсов, цитаты прессы
- **pricing.html** — три тарифа с переключателем Annual/Monthly, полная compare-таблица, add-ons, FAQ

Везде sentence-case copy, цитрон используется точечно (один акцент на экран), серифные заголовки Instrument Serif, hairline-границы, dotted-grid на тёмных секциях — всё по гайду. Вёрстка фиксирована на 1240px как и сам UI-kit.

## User

Verifier agent check completed

## Assistant

_[tool: str_replace_edit]_

The Forecast canvas nodes use absolute positions sized for a wider column. Fix by tightening node sizes/positions and adding overflow guard.Now reposition the nodes and connector paths in product.html to fit within ~540px canvas width:

_[tool: str_replace_edit]_

_[tool: done]_

_[tool: fork_verifier_agent]_

Канвас Forecast переразмечен — ноды и соединительные линии теперь помещаются внутри колонки на дизайн-ширине 1240px.

## User

Verifier agent check completed

## Assistant

_[tool: str_replace_edit]_

Fixed — output node title теперь читается на тёмном фоне.

