<div align="center">

# ⚡ CraftPlugins

### Профессиональные WebAssembly плагины для моушн-дизайна и VFX в [EffectCraft](https://github.com/storytold/effectcraft)

[![Версия Rust](https://img.shields.io/badge/rust-2024%20%7C%201.85+-orange.svg?logo=rust)](https://www.rust-lang.org)
[![Целевая платформа](https://img.shields.io/badge/target-wasm32--unknown--unknown-blue.svg?logo=webassembly)](https://webassembly.org)
[![Версия API](https://img.shields.io/badge/EffectCraft%20API-v1-6366f1.svg)](#архитектура-и-api-v1)
[![Лицензия: MIT](https://img.shields.io/badge/Лицензия-MIT-green.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](#участие-в-разработке)

<p align="center">
  <a href="README.md"><b>English</b></a> •
  <a href="README.ru.md"><b>Русский</b></a> •
  <a href="README.zh-CN.md"><b>简体中文</b></a>
</p>

---

</div>

## 🌟 Обзор проекта

**CraftPlugins** — это набор производительных плагинов визуальных эффектов и моушн-дизайна с открытым исходным кодом, созданных специально для **EffectCraft** (современного open-source аналога Adobe After Effects на Rust).

Вдохновленные культовыми плагинами для After Effects (*Deep Glow*, *Quick Chromatic Aberration*, *Sapphire Shake*, *Displacer Pro*), каждый эффект компилируется в автономный **WebAssembly (`.wasm`)** модуль без внешних зависимостей. Они исполняются в изолированной песочнице с замером вычислительного топлива (fuel limit), работают полностью детерминировано и кроссплатформенно (Linux, macOS, Windows) с околонативной скоростью.

### ✨ Ключевые особенности
- 🚀 **Нулевой оверхед (WASM):** Сборка с целевой платформой `--target wasm32-unknown-unknown`, запуск через защищенную песочницу `wasmi` без раздувания зависимостей хоста.
- 🎨 **32-bpc HDR пайплайн:** Прямая обработка линейных premultiplied `f32` RGBA буферов, сохраняющая полный динамический диапазон и детали ярких светов без постеризации.
- 📦 **Горячая загрузка в 1 клик:** Загружайте файлы `.wasm` прямо в запущенную сессию EffectCraft через меню `Effect ▸ Load Effect Plug-in…` или поместите их в системную папку `Plug-ins`.
- 🎛️ **Кейфреймы и выражения:** Плагины предоставляют нативные свойства (слайдеры, углы, цвета, чекбоксы, точки, выпадающие списки) в панель Effect Controls и графический редактор таймлайна.

---

## ⚡ Быстрое скачивание готовых плагинов (без сборки Rust)

> [!TIP]
> **Моушн-дизайнерам и художникам ничего собирать не нужно!** Просто скачайте готовый `.wasm` файл по ссылке ниже и подключите его в EffectCraft в 1 клик.

| Плагин | Архитектура | Размер | Версия | Прямая ссылка |
| :--- | :---: | :---: | :---: | :--- |
| **Craft Glow** | WASM API v1 | `32 KB` | `v1.2.0` | [⬇️ **Скачать `craft_glow.wasm`**](https://github.com/qwertyonek/craft-plugins/raw/main/dist/craft_glow.wasm) |
| **Craft Chromatic** | WASM API v1 | `37 KB` | `v1.2.0` | [⬇️ **Скачать `craft_chromatic.wasm`**](https://github.com/qwertyonek/craft-plugins/raw/main/dist/craft_chromatic.wasm) |
| **Craft Camera Shake** | WASM API v1 | `40 KB` | `v1.2.0` | [⬇️ **Скачать `craft_camera_shake.wasm`**](https://github.com/qwertyonek/craft-plugins/raw/main/dist/craft_camera_shake.wasm) |
| **Craft Displacer** | WASM API v1 | `43 KB` | `v1.2.0` | [⬇️ **Скачать `craft_displacer.wasm`**](https://github.com/qwertyonek/craft-plugins/raw/main/dist/craft_displacer.wasm) |
| **Craft Halftone & Dither** | WASM API v1 | `41 KB` | `v1.2.0` | [⬇️ **Скачать `craft_halftone_dither.wasm`**](https://github.com/qwertyonek/craft-plugins/raw/main/dist/craft_halftone_dither.wasm) |
| **Craft VHS Glitch** | WASM API v1 | `42 KB` | `v1.2.0` | [⬇️ **Скачать `craft_vhs_glitch.wasm`**](https://github.com/qwertyonek/craft-plugins/raw/main/dist/craft_vhs_glitch.wasm) |
| **Craft Pixel Sort** | WASM API v1 | `51 KB` | `v1.2.0` | [⬇️ **Скачать `craft_pixel_sort.wasm`**](https://github.com/qwertyonek/craft-plugins/raw/main/dist/craft_pixel_sort.wasm) |
| **Craft Anamorphic Flare** | WASM API v1 | `39 KB` | `v1.2.0` | [⬇️ **Скачать `craft_anamorphic_flare.wasm`**](https://github.com/qwertyonek/craft-plugins/raw/main/dist/craft_anamorphic_flare.wasm) |
| **Craft Motion Blur Curves** | WASM API v1 | `44 KB` | `v1.2.0` | [⬇️ **Скачать `craft_motion_blur_curves.wasm`**](https://github.com/qwertyonek/craft-plugins/raw/main/dist/craft_motion_blur_curves.wasm) |
| **Craft Reveal** | WASM API v1 | `29 KB` | `v1.2.0` | [⬇️ **Скачать `craft_reveal.wasm`**](https://github.com/qwertyonek/craft-plugins/raw/main/dist/craft_reveal.wasm) |
| **Craft Time Echo** | WASM API v1 | `34 KB` | `v1.2.0` | [⬇️ **Скачать `craft_time_echo.wasm`**](https://github.com/qwertyonek/craft-plugins/raw/main/dist/craft_time_echo.wasm) |

---


## 🧩 Набор плагинов

| Плагин | Аналог в AE | Категория | Статус | Особенности |
| :--- | :--- | :--- | :---: | :--- |
| **`craft-glow`** | *Deep Glow* | `by qwertyonek` | ✅ `Готов` | Физически корректное затухание по обратному квадрату ($1/r^2$), порог яркости, хроматическая аберрация в ореоле, HDR тонирование. |
| **`craft-chromatic`** | *Quick Chromatic* | `by qwertyonek` | ✅ `Готов` | Радиальное (дисперсия линзы) и линейное (призма) разделение RGB каналов, субпиксельная билинейная интерполяция, размытие каймы. |
| **`craft-camera-shake`** | *Sapphire S_Shake* | `by qwertyonek` | ✅ `Готов` | Процедурный градиентный шум, субпиксельное смещение и вращение, авто-зум для компенсации краев, motion blur. |
| **`craft-displacer`** | *Displacer Pro* | `by qwertyonek` | ✅ `Готов` | Субпиксельное смещение, преломление стекла по яркости, жидкая турбулентность, ударные волны, хроматическая дисперсия. |
| **`craft-halftone-dither`** | *Retro / Halftone* | `by qwertyonek` | ✅ `Готов` | Матричный упорядоченный дизеринг (Bayer 4×4 и 8×8), газетный растр CMYK, палитры ретро-консолей (GameBoy, CGA, Cyberpunk). |
| **`craft-vhs-glitch`** | *Universe VHS* | `by qwertyonek` | ✅ `Готов` | Аналоговые помехи VHS, бегущая полоса трекинга, джиттер строк, 2D пленочный расфокус, NTSC цветовой сдвиг. |
| **`craft-pixel-sort`** | *AE Pixel Sorter* | `by qwertyonek` | ✅ `Готов` | Направленная сортировка пикселей по яркости, насыщенности и тону, двухпороговая маска, длина штриха. |
| **`craft-anamorphic-flare`** | *Starglow / Anamorphic* | `by qwertyonek` | ✅ `Готов` | Голливудские анаморфотные горизонтальные лучи, 3-октавная экспоненциальная диффузия, спектральная дисперсия. |
| **`craft-motion-blur-curves`** | *Sapphire S_BlurMoCurves* | `by qwertyonek` | ✅ `Готов` | Смаз по дуге: направление, кривизна, затухание к краям (taper), линейный/гауссов/центрованный вес, 8–64 сэмпла, зеркальный/зажимной/прозрачный край, джиттер сэмплов. |
| **`craft-reveal`** | *Typewriter / Build* | `by qwertyonek` | ✅ `Готов` | Анимированное раскрытие и вайп с мягкой кромкой, построчное или блочное квантование (читается как сборка, а не вайп), радиальный режим и курсор на фронте. |
| **`craft-time-echo`** | *Twixtor-style trails* | `by qwertyonek` | 🧪 `Single-frame` | Криволинейное motion-эхо, центрированное frame blending, speed-ramp затухание и downsample по tap budget. Работает с текущим кадром; для оптического потока нужен доступ к соседним кадрам. |

---

## 📐 Архитектура и API v1

Плагины EffectCraft строго следуют официальной спецификации **Plug-in API v1**. Модули **не содержат внешних импортов** и взаимодействуют через общую линейную память:

```mermaid
flowchart LR
    A["EffectCraft Host"] -->|"1. ec_alloc(bytes)"| B["WASM линейная память"]
    A -->|"2. Запись параметров и пикселей"| B
    A -->|"3. ec_render(pixels, w, h...)"| C["Ядро плагина (In-Place)"]
    C -->|"4. Возврат 0 (Успех)"| A
```

### Экспортируемые C-функции:
* `ec_api_version() -> i32` — Обязана возвращать `1`.
* `ec_manifest_ptr() -> i32` и `ec_manifest_len() -> i32` — Указатель и длина UTF-8 JSON манифеста в памяти.
* `ec_alloc(bytes: i32) -> i32` — Выделяет 8-байтово выровненный буфер для параметров и пикселей.
* `ec_render(pixels, width, height, params, nparams, time, scale) -> i32` — Обрабатывает кадр premultiplied RGBA `f32` in-place.

### Формат пикселей:
- Пиксели представлены как **Premultiplied RGBA `f32`** (`[r, g, b, a]`).
- Диапазон каналов: от `0.0` до `1.0` (может превышать `1.0` в 32-bpc HDR композициях).
- Для нелинейных расчетов пиксели разворачиваются (`rgb = c[0..3] / a`), а при сохранении снова домножаются на альфу (`c[0..3] = rgb * a`).

> **Границы Craft Time Echo:** EffectCraft API v1 передаёт один кадр. Time Echo строит эхо и центрированное смешивание по заданной художником траектории, а не выполняет optical-flow интерполяцию между соседними кадрами.

---

## 🚀 Быстрый старт и установка

### Способ 1: Поместить в папку Plug-ins (Автозагрузка)
Скопируйте скомпилированные `.wasm` файлы в папку настроек EffectCraft:
- **Linux:** `~/.config/effectcraft/Plug-ins/`
- **macOS:** `~/Library/Application Support/EffectCraft/Plug-ins/`
- **Windows:** `%APPDATA%\EffectCraft\Plug-ins\`

### Способ 2: Загрузка во время работы
1. Запустите **EffectCraft**.
2. Выберите слой на таймлайне или во вьюере.
3. В верхнем меню выберите: **`Effect ▸ Load Effect Plug-in…`**
4. Укажите файл `.wasm`. Эффект мгновенно появится в панели **Effects & Presets** и применится к активному слою!

---

## 🛠️ Сборка из исходников

### Требования
- [Rust toolchain](https://rustup.rs/) (1.85+)
- Установленный таргет WebAssembly:
```bash
rustup target add wasm32-unknown-unknown
```

### Сборка всех плагинов
```bash
# Клонирование репозитория
git clone https://github.com/qwertyonek/craft-plugins.git
cd craft-plugins

# Сборка всех плагинов в release-режиме
cargo build --release --target wasm32-unknown-unknown
```

Готовые файлы `.wasm` появятся в папке:
```text
target/wasm32-unknown-unknown/release/*.wasm
```

### Проверка и тесты

```bash
python3 scripts/verify_manifests.py
cargo fmt --all -- --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
```

### Сопутствующий скрипт (экспериментально)

`scripts/Craft Composer.jsx` — отдельная ScriptUI-панель для выравнивания, stagger, выражений и типографических пресетов. Она использует host-specific `app.run` и не покрывается WASM-сборкой; перед релизом проверяйте её внутри EffectCraft.

---

## 🤝 Участие в разработке

Мы рады пул-реквестам, идеям новых эффектов и предложениям по оптимизации!
1. Сделайте форк репозитория.
2. Создайте ветку фичи (`git checkout -b feat/amazing-plugin`).
3. Зафиксируйте изменения (`git commit -m 'feat: add amazing-plugin'`).
4. Отправьте ветку на GitHub (`git push origin feat/amazing-plugin`).
5. Откройте Pull Request.

---

## 📄 Лицензия

Распространяется под лицензией **MIT License**. Подробнее см. в файле [`LICENSE`](LICENSE).
