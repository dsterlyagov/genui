# GENUI-2926 — полная техническая документация изменений Badge 2XS и ListView

> Версия: 8 декабря 2026 года. База: исходники `GENUI-2926.zip`. Реализация: `source/` этого пакета. Статус: патч применим к приложенной базе, **не проверен в полном проекте сборкой или браузером**.

## Цель и границы задачи

Добавить в `Badge` третий размер `2xs` с собственными дизайн-токенами отступов и текста; добавить необязательное переопределение цвета иконки `colorIcon`; сделать оба параметра доступными из JSON поля `items[].data.badges[]` виджета `list_view`. Сохранить существующее поведение XS/M и палитр при отсутствии новых полей.

**Изменяем:** `parts/badge/badge.tsx`, `parts/badge/badge.module.css`, `list-view/elements/field-renderer/field-renderer.tsx`.

**Не изменяем:** `RightBadgeGroup`, `BadgeKind`/палитры, `IconRenderer`, `SystemIcon`, `list-view.schema.ts`, всю остальную механику ListView. В `field-renderer.tsx` добавляем ровно две строки.

## Архитектура передачи параметров

`JSON.items[].data.badges[]` → `FieldRenderer` (`badge: BadgeProps`) → `<Badge size={badge.size} colorIcon={badge.colorIcon}>` → `Badge` (выбор `sizeClass`, `label2Xs`, `renderNamedIcon` или `IconLoader`) → CSS-токены и отрисовка.

Строка `item.data.badges.map((badge: BadgeProps) => ...)` уже присутствует в исходном `FieldRenderer`, поэтому добавленные поля `BadgeProps` типизируются автоматически. Это не гарантирует, что внешняя JSON-схема, если она используется до рендера, сохраняет произвольные ключи — её интеграцию нужно проверить отдельно.

## Изменение → обоснование → последствия

### 01. Тип BadgeSize

**Что изменено и почему:** Расширяем тип `'xs' | 'm'` значением `'2xs'`. Без изменения TypeScript отклонит новый размер. `size = 'xs'` по умолчанию сохраняется. Зависимости: `BadgeProps.size` и выбор CSS-класса. Не меняем остальные размеры.

**Ожидаемый результат:** новые параметры влияют только на явно переданные случаи. Проверка должна включать отсутствие новых пропсов и существующие размеры XS/M.

### 02. Новый BadgeProps.colorIcon

**Что изменено и почему:** Добавляем `colorIcon?: string`, необязательный CSS-цвет иконки. Это самостоятельный канал, не подмена `colorText` или `colorSurface`. Не передано — прежнее поведение. Валидация CSS-строк не встроена; доверие и нормализация внешнего JSON должны проверяться на границе данных.

**Ожидаемый результат:** новые параметры влияют только на явно переданные случаи. Проверка должна включать отсутствие новых пропсов и существующие размеры XS/M.

### 03. renderErrorIcon

**Что изменено и почему:** Добавляем аргументы `iconSize`, `color` вместо общего фиксированного ICON_STYLE и жёсткого `currentColor`. Резервная иконка наследует выбранные размер/цвет; иначе при некорректном `iconName` возможно визуальное расхождение.

**Ожидаемый результат:** новые параметры влияют только на явно переданные случаи. Проверка должна включать отсутствие новых пропсов и существующие размеры XS/M.

### 04. renderNamedIcon

**Что изменено и почему:** Добавляем `iconSize`, `color` в сигнатуру. Выбранный SystemIcon и fallback проходят через одинаковую ветку настройки. Системный цвет по умолчанию остаётся `currentColor`; новый явно заданный CSS-цвет переопределяет его.

**Ожидаемый результат:** новые параметры влияют только на явно переданные случаи. Проверка должна включать отсутствие новых пропсов и существующие размеры XS/M.

### 05. Размеры иконок

**Что изменено и почему:** Сохраняем `ICON_SIZE = 16` для XS/M. Для 2XS в текущем патче выбран `ICON_SIZE_2XS = 14`: это **не размер, подтверждённый скриншотом иконки**, а вывод для line-height 14 px и целевой общей высоты 18 px при предполагаемом вертикальном padding 2 px. Замена общей константы на выбор размера предотвращает изменение старых вариантов. Требуется проверка вложенного SVG в Figma и фактических токенов.

**Ожидаемый результат:** новые параметры влияют только на явно переданные случаи. Проверка должна включать отсутствие новых пропсов и существующие размеры XS/M.

### 06. Деструктуризация colorIcon

**Что изменено и почему:** Достаём `colorIcon` из пропсов Badge, чтобы он участвовал в рендеринге и не попал случайно в `...props` на DOM-элемент.

**Ожидаемый результат:** новые параметры влияют только на явно переданные случаи. Проверка должна включать отсутствие новых пропсов и существующие размеры XS/M.

### 07. sizeClass

**Что изменено и почему:** Старая бинарная проверка `isXs` направляла бы любое `2xs` в ветку `sizeM`. Выбор из трёх классов оставляет XS и M прежними и подключает `.size2Xs` только для нового размера.

**Ожидаемый результат:** новые параметры влияют только на явно переданные случаи. Проверка должна включать отсутствие новых пропсов и существующие размеры XS/M.

### 08. useMemo / системные иконки

**Что изменено и почему:** Передаём `renderNamedIcon(iconName, iconSize, colorIcon ?? 'currentColor')` и обновляем зависимости `useMemo`: изменение размера или цвета немедленно пересоздаёт иконку. Оператор `??` не подменяет значения при `undefined`/`null` и сохраняет предыдущий `currentColor`.

**Ожидаемый результат:** новые параметры влияют только на явно переданные случаи. Проверка должна включать отсутствие новых пропсов и существующие размеры XS/M.

### 09. IconLoader

**Что изменено и почему:** Вместо всегда `palette.icon` используем `colorIcon ?? iconColor`. Для отсутствующего параметра старый семантический цвет остаётся прежним, а явный цвет идёт в CSS `color` контейнера загрузчика. Успешность перекраски определяется содержимым SVG/поведением IconLoader; для иконок с фиксированными fill/stroke результат необходимо проверить.

**Ожидаемый результат:** новые параметры влияют только на явно переданные случаи. Проверка должна включать отсутствие новых пропсов и существующие размеры XS/M.

### 10. Класс Badge

**Что изменено и почему:** Меняем в `clsx` выбор `isXs ? sizeXs : sizeM` на `sizeClass`. Классы `hasIcon`/`noIcon` и `iconLeft`/`iconRight` сохранены, то есть структура и логика выбора ветвей не рефакторятся.

**Ожидаемый результат:** новые параметры влияют только на явно переданные случаи. Проверка должна включать отсутствие новых пропсов и существующие размеры XS/M.

### 11. Типографика label

**Что изменено и почему:** Внутренний `.label` всегда задаёт шрифт XS, поэтому одной `.size2Xs` недостаточно. В случае размера 2XS включаем `.label2Xs` раньше `customLabelSize`; для прежних размеров логика флага полностью сохранена.

**Ожидаемый результат:** новые параметры влияют только на явно переданные случаи. Проверка должна включать отсутствие новых пропсов и существующие размеры XS/M.

### 12. CSS .size2Xs / .label2Xs

**Что изменено и почему:** Используем `--font-body-2xs-regular` и `--font-body-2xs-regular-letter-spacing`, следуя принципу существующих XS/M. Gap берём `--spacing-gap-horizontal-2xs` по Figma. Семантическая запись Body.2XS.Regular присутствует в JSON, но точное имя сгенерированной CSS-переменной и доступность токенов spacing в приложенном пакете не гарантированы.

**Ожидаемый результат:** новые параметры влияют только на явно переданные случаи. Проверка должна включать отсутствие новых пропсов и существующие размеры XS/M.

### 13. CSS .size2Xs.noIcon

**Что изменено и почему:** Собственное правило вертикального `spacing-padding-vertical-2xs` и симметричного `spacing-padding-horizontal-s`. Правило локализовано размером `size2Xs`: существующий `.noIcon` для XS и `.sizeM.noIcon` не меняются. Сопоставление горизонтального padding со случаем без иконки требует подтверждения отдельным Figma-вариантом.

**Ожидаемый результат:** новые параметры влияют только на явно переданные случаи. Проверка должна включать отсутствие новых пропсов и существующие размеры XS/M.

### 14. CSS .size2Xs.hasIcon.iconLeft

**Что изменено и почему:** Подтверждённые скриншотом Warning Fill токены: top/bottom `vertical/2xs`, left `horizontal/s`, right `horizontal/xs`. Запись `padding: top right bottom left` не вводит новых API-полей; это обычный CSS shorthand.

**Ожидаемый результат:** новые параметры влияют только на явно переданные случаи. Проверка должна включать отсутствие новых пропсов и существующие размеры XS/M.

### 15. CSS .size2Xs.hasIcon.iconRight

**Что изменено и почему:** Горизонтальные значения зеркально поменяны для положения иконки справа. **Это вывод по симметрии**, а не непосредственно видимый 2XS iconRight-макет. Нужна визуальная проверка, чтобы избежать расхождения с Figma.

**Ожидаемый результат:** новые параметры влияют только на явно переданные случаи. Проверка должна включать отсутствие новых пропсов и существующие размеры XS/M.

### 16. CSS .size2Xs .icon

**Что изменено и почему:** Задаём контейнеру иконки размер 14 × 14 px вместе с самим SVG 14 × 14 px. Иначе исходный контейнер `.icon` 16 × 16 px оставит высоту содержимого минимум 16 px. Размер по-прежнему проектный и подлежит подтверждению.

**Ожидаемый результат:** новые параметры влияют только на явно переданные случаи. Проверка должна включать отсутствие новых пропсов и существующие размеры XS/M.

### 17. FieldRenderer: size

**Что изменено и почему:** Добавляем только `size={badge.size}`. Без этого Badge в ListView всегда использует `size='xs'`, даже если в JSON указан `2xs`.

**Ожидаемый результат:** новые параметры влияют только на явно переданные случаи. Проверка должна включать отсутствие новых пропсов и существующие размеры XS/M.

### 18. FieldRenderer: colorIcon

**Что изменено и почему:** Добавляем только `colorIcon={badge.colorIcon}`. Без этого новый проп Badge можно было бы использовать напрямую, но его значение из `items[].data.badges[]` не дошло бы до компонента. Дополнительные существующие пропсы (`fill`, `corners`, `colorText` и проч.) намеренно не прокидываем, так как это отдельная задача.

**Ожидаемый результат:** новые параметры влияют только на явно переданные случаи. Проверка должна включать отсутствие новых пропсов и существующие размеры XS/M.

## Источники требований и границы достоверности

| Утверждение | Источник | Статус |
|---|---|---|
| Новый размер 2XS предусмотрен UI-kit | `TASK.MD`, Figma Badge 2XS | Подтверждено |
| Body.2XS.Regular существует в дизайн-токенах | `DesignSemantic.json`, `DesignBase.json` | Подтверждено |
| Компонент 2XS имеет высоту 18 px «по содержимому» | Скриншоты Figma Success/Warning/Brand | Подтверждено для показанных экземпляров |
| Вертикальный padding `vertical/2xs` | Скриншоты Figma | Подтверждено |
| Gap `horizontal/2xs` | Скриншоты Figma | Подтверждено |
| Вариант iconLeft: left `horizontal/s`, right `horizontal/xs` | Figma Warning Fill | Подтверждено для показанного варианта |
| Отступы iconRight зеркальны iconLeft | Аналогия с исходным Badge | Предположение, проверить |
| Горизонтальные отступы noIcon равны `horizontal/s` | Выбор реализации / Figma Brand без однозначной инспекции icon slot | Предположение, проверить |
| Иконка 2XS 14 px | Расчётная реализация для высоты 18 px | **Не подтверждено размером вложенного SVG** |
| CSS-переменные `--spacing-*` экспортируются активной темой | Скриншоты имен токенов и аналогичные обращения к токенам в исходниках | Требует проверки окружения |
| CSS-токен `--font-body-2xs-regular` экспортируется | JSON семантических токенов содержит Body.2XS.Regular | Требует проверки CSS-экспорта |

### Почему нельзя просто поставить `height: 18px`

У Badge ширина и высота определяются содержимым, как и указано в Figma. Условная высота: `max(line-height, размер контейнера иконки) + padding-top + padding-bottom`. Если line-height 14 px, иконка 14 px, а padding 2 px сверху и снизу, высота получится 18 px. **Это условный расчёт, а не доказательство** значений CSS-переменных из скриншота. В production нужно измерить `getBoundingClientRect().height` при подключённой теме и шрифтах.

### Почему новый цвет не должен ломать прежние палитры

- Исходный `iconName` получал `currentColor`, наследуемый от текста Badge. При отсутствии `colorIcon` остаётся так же.
- Исходный `iconUrl` получал `palette.icon` через `IconLoader.style.color`. При отсутствии `colorIcon` остаётся так же.
- Когда `colorIcon` задан, он переопределяет обе ветки; запасная системная иконка также получает новый цвет.
- `colorIcon` — произвольная CSS-строка, но отображение зависит от поддержки CSS-цветов конкретным компонентом иконки. Принимающая сторона должна ограничивать непроверенные данные при необходимости.

## Полный Git diff (в точности как в changes.patch)

```diff
--- a/parts/badge/badge.tsx
+++ b/parts/badge/badge.tsx
@@ -19,7 +19,7 @@
 export type BadgeKind = 'default' | 'success' | 'warning' | 'error' | 'info' | 'brand' | 'secondary'
 export type BadgeCorners = 'Square' | 'Circle'
 export type BadgeFill = 'no' | 'transparent' | 'solid'
-export type BadgeSize = 'xs' | 'm'
+export type BadgeSize = '2xs' | 'xs' | 'm'
 export type BadgeIconName = SystemIconNames
 
 export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
@@ -36,6 +36,8 @@
     colorText?: string
     /** Пользовательский цвет подложки. */
     colorSurface?: string
+    /** Цвет иконки в формате CSS; без него используется прежнее поведение. */
+    colorIcon?: string
     corners?: BadgeCorners
     /** Text and icon size. */
     size?: BadgeSize
@@ -47,15 +49,19 @@
 }
 
 const ICON_SIZE = 16
-const ICON_STYLE: CSSProperties = { width: ICON_SIZE, height: ICON_SIZE }
+// Badge 2XS: 14px is chosen to fit the 14px text line in an 18px badge with 2XS vertical padding.
+// The exact icon layer size must still be validated against Figma.
+const ICON_SIZE_2XS = 14
 
-const renderErrorIcon = () => <ImageErrorIcon className={Styles.iconGlyph} style={ICON_STYLE} color="currentColor" />
+const renderErrorIcon = (iconSize: number, color: string) => (
+    <ImageErrorIcon className={Styles.iconGlyph} style={{ width: iconSize, height: iconSize }} color={color} />
+)
 
-const renderNamedIcon = (name: SystemIconNames | undefined) => {
-    if (!name) return renderErrorIcon()
+const renderNamedIcon = (name: SystemIconNames | undefined, iconSize: number, color: string) => {
+    if (!name) return renderErrorIcon(iconSize, color)
     const IconComponent = getSystemIconComponent(name)
-    if (!IconComponent) return renderErrorIcon()
-    return <IconComponent className={Styles.iconGlyph} style={ICON_STYLE} color="currentColor" />
+    if (!IconComponent) return renderErrorIcon(iconSize, color)
+    return <IconComponent className={Styles.iconGlyph} style={{ width: iconSize, height: iconSize }} color={color} />
 }
 
 const resolvePalette = (kind: BadgeKind, isConstantDark: boolean, fill: BadgeFill) => {
@@ -127,6 +133,7 @@
     fill: fillProp,
     colorText,
     colorSurface,
+    colorIcon,
     corners = 'Circle',
     size = 'xs',
     iconPosition = 'left',
@@ -146,11 +153,15 @@
     const text = colorText ?? palette.text
     const surfaceColor = fill === 'no' ? 'transparent' : (colorSurface ?? palette.surface)
     const { icon: iconColor } = palette
-    const isXs = size === 'xs'
+    const sizeClass = size === '2xs' ? Styles.size2Xs : size === 'xs' ? Styles.sizeXs : Styles.sizeM
+    const iconSize = size === '2xs' ? ICON_SIZE_2XS : ICON_SIZE
 
-    const namedIcon = useMemo(() => renderNamedIcon(iconName), [iconName])
+    const namedIcon = useMemo(
+        () => renderNamedIcon(iconName, iconSize, colorIcon ?? 'currentColor'),
+        [iconName, iconSize, colorIcon]
+    )
 
-    const iconNode = resolveIconNode(iconUrl, iconName, remoteIconFailed, iconColor, namedIcon, () =>
+    const iconNode = resolveIconNode(iconUrl, iconName, remoteIconFailed, colorIcon ?? iconColor, namedIcon, () =>
         setRemoteIconFailed(true)
     )
 
@@ -163,7 +174,7 @@
         <span
             className={clsx(
                 Styles.badge,
-                isXs ? Styles.sizeXs : Styles.sizeM,
+                sizeClass,
                 hasIcon ? Styles.hasIcon : Styles.noIcon,
                 iconPosition === 'left' ? Styles.iconLeft : Styles.iconRight,
                 className
@@ -172,7 +183,7 @@
             {...props}
         >
             {renderPositionedIcon(hasIcon, iconPosition, 'left', iconNode)}
-            <span className={customLabelSize ? Styles.customLabelSize : Styles.label}>{label}</span>
+            <span className={size === '2xs' ? Styles.label2Xs : customLabelSize ? Styles.customLabelSize : Styles.label}>{label}</span>
             {renderPositionedIcon(hasIcon, iconPosition, 'right', iconNode)}
         </span>
     )
--- a/parts/badge/badge.module.css
+++ b/parts/badge/badge.module.css
@@ -104,3 +104,34 @@
 .customLabelSize {
     font: var(--font-body-m-regular);
 }
+
+/* Badge 2XS: independent geometry from Figma; do not modify XS / M. */
+.size2Xs {
+    font: var(--font-body-2xs-regular);
+    letter-spacing: var(--font-body-2xs-regular-letter-spacing);
+    gap: var(--spacing-gap-horizontal-2xs);
+}
+
+.label2Xs {
+    font: var(--font-body-2xs-regular);
+    letter-spacing: var(--font-body-2xs-regular-letter-spacing);
+}
+
+.size2Xs.noIcon {
+    padding: var(--spacing-padding-vertical-2xs) var(--spacing-padding-horizontal-s);
+}
+
+.size2Xs.hasIcon.iconLeft {
+    padding: var(--spacing-padding-vertical-2xs) var(--spacing-padding-horizontal-xs)
+        var(--spacing-padding-vertical-2xs) var(--spacing-padding-horizontal-s);
+}
+
+.size2Xs.hasIcon.iconRight {
+    padding: var(--spacing-padding-vertical-2xs) var(--spacing-padding-horizontal-s)
+        var(--spacing-padding-vertical-2xs) var(--spacing-padding-horizontal-xs);
+}
+
+.size2Xs .icon {
+    width: 14px;
+    height: 14px;
+}
--- a/list-view/elements/field-renderer/field-renderer.tsx
+++ b/list-view/elements/field-renderer/field-renderer.tsx
@@ -157,6 +157,8 @@
                                             style={{ alignItems: 'center' }}
                                             key={badge.label}
                                             label={badge.label}
+                                            size={badge.size}
+                                            colorIcon={badge.colorIcon}
                                             surface={badge.surface}
                                             iconName={badge.iconName}
                                             iconPosition={badge.iconPosition}
```

## Пример JSON

```json
{
  "items": [
    {
      "data": {
        "badges": [
          {
            "label": "Выплачено",
            "kind": "success",
            "size": "2xs",
            "iconName": "check",
            "colorIcon": "#00875A"
          }
        ]
      }
    }
  ]
}
```

Это иллюстрация структуры `items[].data.badges[]`, **не полный документ по схеме ListView** (для реального виджета нужны его другие поля).

## План ручной проверки перед PR

| № | Сценарий | Ожидаемое поведение |
|---|---|---|
| 1 | Badge без `size` и `colorIcon` | XS; старые цвета и геометрия |
| 2 | Badge XS/M с iconName | Сохранение типографики, отступов и 16 px иконки |
| 3 | Badge 2XS без иконки | Токены 2XS; геометрия соответствует Figma |
| 4 | Badge 2XS iconLeft | Разные left/right padding по Warning Fill |
| 5 | Badge 2XS iconRight | Проверить зеркальное расположение с дизайнером |
| 6 | 2XS и `customLabelSize=true` | label всё равно в Body.2XS.Regular |
| 7 | `colorIcon` отсутствует у iconName | `currentColor` как в старом коде |
| 8 | `colorIcon=#00875A` у iconName | Иконка заданного цвета; текст по палитре |
| 9 | `colorIcon` отсутствует у iconUrl | `palette.icon` как в старом коде |
| 10 | `colorIcon` задан у iconUrl | Перекрашивание, если загруженный SVG это поддерживает |
| 11 | Невалидный iconName / ошибка IconLoader | Резервная иконка с цветом из `colorIcon` |
| 12 | ListView `items[].data.badges[]` с size/colorIcon | Оба значения достигают Badge, сохраняются после JSON-валидации |
| 13 | Высота Badge 2XS | 18 px на конкретных вариантах макета, без клиппинга |
| 14 | Тёмная и светлая тема, kind/fill | Старые схемы сохраняются, новый цвет применяется предсказуемо |

## Автоматические проверки, доступные без полного приложения

- `git apply --check` на исходниках ZIP — успешно.
- `git apply --reverse --check` на изменённых файлах — успешно.
- Меняются ровно три файла, `RightBadgeGroup` не затронут.

**Не выполнено:** TypeScript `tsc`, unit-тесты, Storybook/Figma визуальное сравнение, браузерная проверка 18 px, тест с реальным `IconLoader`, проверка внешнего JSON-пайплайна. Их нельзя заменять успешным `git apply --check`.

## Как применить

```bash
# Из корня репозитория с путями parts/ и list-view/
git apply --check changes.patch
git apply changes.patch
```

Альтернатива — взять три файла из `source/`, сохранив их относительные пути. Не применять патч и замену файлов одновременно.

## Открытые вопросы / решение для ревью

1. Проверить размер вложенной иконки в Figma: 14 px здесь допущение, которое влияет на целевую высоту 18 px.
2. Подтвердить геометрию `noIcon` и `iconRight` на соответствующих отдельных вариантах Figma.
3. Проверить экспорт и доступность `--font-body-2xs-regular`, `--font-body-2xs-regular-letter-spacing`, spacing-токенов в активном UI-kit.
4. Подтвердить что наружная JSON-валидация и потребители принимают `colorIcon` как CSS-цвет, а не только имя токена.
5. Провести сборку и регрессионные проверки XS/M.

## Сводка для PR

**GENUI-2926: добавить Badge 2XS и параметр colorIcon в ListView.** Новый размер использует семантическую типографику и геометрию Figma; Badge может явно переопределять цвет системной и удалённой иконки. Существующие размеры, палитры, RightBadgeGroup и остальная логика ListView сохранены. Для ListView добавлены только два пропса. Макетные допущения и незавершённые проверки перечислены выше.
