# AGENTS.md

This file provides guidance to agents when working with code in this repository.

## Stack

Flutter 3.24.4 (FVM-pinned), Dart 3.5.3, package name `flutter_base_new`.

## Commands

- **Run**: `flutter run --flavor uat -t lib/main.dart`
- **Build Android UAT**: `bash scripts/build_android_uat.sh`
- **Build iOS UAT (unsigned)**: `bash scripts/build_ios_uat.sh`
- **Codegen**: `dart run build_runner build --delete-conflicting-outputs` (generates freezed, json_serializable, flutter_gen, retrofit)
- **Lint**: `flutter analyze`
- **Test**: `flutter test`

## Architecture

Feature-first: `lib/features/{feature}/cubit/`, `screen/`, `views/`, `models/`.
Core: `lib/core/` (DI, networking, routing). Base: `lib/base/` (extensions, theme, widgets).
DI via GetIt — modules load in order: CoreModule → NetworkModule → FeatureModule.

## Non-Obvious Conventions

- **FVM required** — Flutter version pinned to 3.24.4 in `.fvmrc`.
- **i18n class is `VLocale`**, not the default `S`. Generated in `lib/generated/l10n.dart`.
- **Assets via `flutter_gen`** — use `Assets.icons.xxx` (not string paths). Generated in `lib/gen/`.
- **States extend `Equatable`**, not freezed. Only `ApiException` uses freezed union types.
- **Extension files use `X` suffix** — `boolx.dart`, `contextx.dart`, etc.
- **DateTime always GMT+7** — use `dateTimeToGMT7` extension from `lib/base/extension/datetime.dart`.
- **Network env** switched via `Network().initEnv(newEnv: Env.Dev)` — default is Dev.
- **Custom NFC package** at `packages/vtb_vis_nfc` — local path dependency.
- **Smart scan home screen** aliased as `homeSmartScan` in `app_route.dart` to avoid conflict with main `home_screen.dart`.
- **Build flavor is `uat`** — all builds require `--flavor uat -t lib/main.dart`.
- **Use `/base` for shared utilities** — always check `lib/base/` (extension/, theme/, widget/, utils/, constant/) before creating new utilities. Reuse existing extensions, theme helpers, and base widgets instead of duplicating logic.
- **Extract widgets from screens** — when a screen file exceeds ~150 lines or contains multiple distinct UI components, extract each component into its own file under `widgets/` within the feature folder. Keep the screen file focused on layout orchestration and state wiring only.