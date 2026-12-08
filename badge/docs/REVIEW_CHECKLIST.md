# Чек-лист ревью GENUI-2926

- [ ] `git apply --check changes.patch` в целевом репозитории
- [ ] TypeScript компиляция всех затронутых модулей
- [ ] Проверьте токен `font-body-2xs-regular` и letter spacing
- [ ] Проверьте spacing токены vertical-2xs / horizontal-s / horizontal-xs / gap-horizontal-2xs
- [ ] Сверьте размер вложенного SVG: 14px пока предположение
- [ ] Сверьте высоту Badge 2XS = 18px для 3 состояний и без обрезки
- [ ] Сверьте отдельный вариант iconRight в Figma
- [ ] Сверьте noIcon в Figma
- [ ] XS и M визуально неизменны
- [ ] Проверены kind/fill/light/dark palette
- [ ] `colorIcon` произвольный HEX, `currentColor`, unset и CSS var
- [ ] Проверены iconName, iconUrl и fallback при ошибке
- [ ] Проверен полный валидируемый JSON ListView (не только fragment)
- [ ] Нет изменений в RightBadgeGroup
