/* eslint-disable complexity */
import { FC, ReactNode, Ref, memo } from 'react'
import clsx from 'clsx'
import { useNewDesign } from '@sbol/asdk-design-system'
import { SimpleCell, LinkView, Badge, BadgeProps, SpasiboChip, IconLoader } from '#/parts'
import { ICompoundTextSegment } from '#/parts/simple-cell/components'

import fillStringTemplate from '#/utils/fill-string-template'
import { UiField } from '../../list-view.schema'

import OldStyles from './field-renderer.module.css'
import NewStyles from './field-renderer.new.module.css'

import { Iconset } from '../../components'
import { useOpenDeeplink } from '#/hooks'
import { TEXT_COLORS_NEW, TEXT_COLORS_OLD } from './constants'
import { prettyDateFormatter, renderTextWithParagraphs } from './utils'

interface FieldRendererProps {
    field: UiField
    item: Record<string, any>
    selectableSlot?: ReactNode
    /** Ref на слот right-icon: нужен для измерения natural-высоты иконки при verticalAlign: start */
    rightIconSlotRef?: Ref<HTMLDivElement>
}

type SystemTextColors = 'primary' | 'success' | 'secondary' | 'warning' | 'error'

export const FieldRenderer: FC<FieldRendererProps> = memo(({ field, item, selectableSlot, rightIconSlotRef }) => {
    const openDeeplink = useOpenDeeplink()
    const isNewDesign = useNewDesign()
    const Styles = isNewDesign ? NewStyles : OldStyles

    const value = item.data[field.key] || ''
    const displayValue = fillStringTemplate(value, item.data)
    const prettyDate = value.pretty_date && prettyDateFormatter(value.pretty_date)

    const TextColors = isNewDesign ? TEXT_COLORS_NEW : TEXT_COLORS_OLD
    const itemTextColor = item.data.style?.[field.key]?.color || null

    const getFieldClassName = () => {
        const baseClass = Styles.field
        const componentClass = Styles[field['ui:component']]
        const positionClass = Styles[`position-${field['ui:position']}`]

        return `${baseClass} ${componentClass} ${positionClass}`
    }

    if (!field.key) {
        throw new Error(`unknown field key - ${field.key}`)
    }

    const { color, ...restStyles } = field['ui:style'] || {}
    const textColor =
        TextColors[(itemTextColor as SystemTextColors) || (color as SystemTextColors)] || TextColors.primary

    const renderFieldContent = () => {
        const baseClassName = getFieldClassName()
        const fieldStyle = { color: textColor, ...restStyles }

        const textContent = typeof displayValue === 'string' ? displayValue : ''
        const pretty = prettyDate ?? textContent

        switch (field['ui:component']) {
            case 'title':
            default:
                return (
                    <SimpleCell.Text.Title
                        className={baseClassName}
                        style={{ ...fieldStyle }}
                        text={renderTextWithParagraphs(textContent)}
                    />
                )

            case 'subtitle':
                if (!pretty) return null

                return (
                    <SimpleCell.Text.Subtitle
                        className={baseClassName}
                        style={{ ...fieldStyle }}
                        text={renderTextWithParagraphs(pretty)}
                    />
                )

            case 'label':
                return (
                    <SimpleCell.Text.Label
                        className={baseClassName}
                        style={{ ...fieldStyle }}
                        text={renderTextWithParagraphs(textContent)}
                    />
                )

            case 'caption':
                return (
                    <SimpleCell.Text.Caption
                        className={baseClassName}
                        style={{ ...fieldStyle }}
                        text={renderTextWithParagraphs(textContent)}
                    />
                )

            case 'details':
                return (
                    <SimpleCell.Text.Details className={baseClassName} style={{ ...fieldStyle }}>
                        {renderTextWithParagraphs(textContent)}
                    </SimpleCell.Text.Details>
                )

            case 'checkbox':
                return selectableSlot

            case 'radio':
                return selectableSlot

            case 'iconset':
                return (
                    <SimpleCell.Text.Details className={baseClassName} style={{ ...fieldStyle }}>
                        <Iconset value={displayValue as string[]} />
                    </SimpleCell.Text.Details>
                )

            case 'link':
                return (
                    <LinkView
                        className={clsx(Styles.link, baseClassName)}
                        onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            const url = item.data.linkUrl
                            openDeeplink?.({ url })
                        }}
                    >
                        {displayValue}
                    </LinkView>
                )

            case 'rich-text':
                return (
                    <SimpleCell.Text.Subtitle
                        className={baseClassName}
                        style={{ ...fieldStyle }}
                        text={renderTextWithParagraphs(textContent, true)}
                    />
                )

            case 'badge':
                return (
                    <SimpleCell.Right.CustomDetails className={baseClassName} style={{ ...fieldStyle }}>
                        {renderTextWithParagraphs(textContent)}
                        <div className={Styles.badgeGroup}>
                            {item.data.badges &&
                                item.data.badges.map((badge: BadgeProps) => {
                                    return (
                                        <Badge
                                            style={{ alignItems: 'center' }}
                                            key={badge.label}
                                            label={badge.label}
                                            size={badge.size}
                                            colorIcon={badge.colorIcon}
                                            surface={badge.surface}
                                            iconName={badge.iconName}
                                            iconPosition={badge.iconPosition}
                                            kind={badge.kind}
                                            customLabelSize={!item.data.amount}
                                        />
                                    )
                                })}
                        </div>
                    </SimpleCell.Right.CustomDetails>
                )

            case 'compound-text':
                const rawSegments = (Array.isArray(displayValue) ? displayValue : []) as unknown as ICompoundTextSegment[]

                const segments = rawSegments.map(({ color: segmentColor, ...rest }) => ({
                    ...rest,
                    color: segmentColor ? TextColors[segmentColor as SystemTextColors] : undefined
                }))

                return <SimpleCell.Text.CompoundText className={baseClassName} style={{ ...fieldStyle }} segments={segments} />

            case 'spasibo-chip':
                return (
                    <SimpleCell.Right.CustomDetails className={baseClassName} style={{ ...fieldStyle }}>
                        {renderTextWithParagraphs(textContent)}
                        <div className={Styles.spasiboChipGroup}>
                            {(item.data.bonuses?.income || item.data.bonuses?.outcome) && (
                                <>
                                    {item.data.bonuses?.outcome && (
                                        <SpasiboChip status="debited">{item.data.bonuses.outcome}</SpasiboChip>
                                    )}
                                    {item.data.bonuses?.income && (
                                        <SpasiboChip status="credited">{item.data.bonuses.income}</SpasiboChip>
                                    )}
                                </>
                            )}
                        </div>
                    </SimpleCell.Right.CustomDetails>
                )

            case 'detail-info':
                return (
                    <SimpleCell.Right.CustomDetails className={baseClassName} style={{ ...fieldStyle }}>
                        {renderTextWithParagraphs(textContent)}
                        {item.data.info && <p className={Styles.detailInfo}>{item.data.info}</p>}
                    </SimpleCell.Right.CustomDetails>
                )

            case 'right-icon':
                return item.data.rightIcon && (
                    <SimpleCell.Right ref={rightIconSlotRef} className={baseClassName} style={{ ...fieldStyle }}>
                        <IconLoader
                            svg={item.data.rightIcon.svg}
                            iconUrl={item.data.rightIcon.iconUrl}
                            wrapperSize={item.data.rightIcon.wrapperSize}
                            forceSvg={item.data.rightIcon.forceSvg}
                        />
                    </SimpleCell.Right>
                )
        }
    }

    return renderFieldContent()
})

FieldRenderer.displayName = 'FieldRenderer'
