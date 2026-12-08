import { type CSSProperties, type HTMLAttributes, useEffect, useMemo, useState } from 'react'

import { IconLoader } from '#/parts/icon-loader'
import ImageErrorIcon from '#/assets/components/image-error-icon'
import clsx from 'clsx'

import Styles from './badge.module.css'
import {
    KIND_PALETTE,
    KIND_PALETTE_CONSTANT_DARK,
    TRANSPARENT_PALETTE,
    TRANSPARENT_PALETTE_CONSTANT_DARK,
    SOLID_PALETTE,
    SOLID_PALETTE_CONSTANT_DARK
} from './badge.constants'
import { getSystemIconComponent, type SystemIconNames } from '../system-icon/icon-registry'

export type BadgeIconPosition = 'left' | 'right'
export type BadgeKind = 'default' | 'success' | 'warning' | 'error' | 'info' | 'brand' | 'secondary'
export type BadgeCorners = 'Square' | 'Circle'
export type BadgeFill = 'no' | 'transparent' | 'solid'
export type BadgeSize = '2xs' | 'xs' | 'm'
export type BadgeIconName = SystemIconNames

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
    label: string
    kind?: BadgeKind
    /** @deprecated Use `fill` instead. Derived from `surface` when not set. */
    surface?: boolean
    constantDark?: boolean
    // TODO: remove typo alias after clients migrate to `constantDark`
    contstantDark?: boolean
    /** Controls background fill behavior. When omitted, derives from `surface`. */
    fill?: BadgeFill
    /** Пользовательский цвет текста. */
    colorText?: string
    /** Пользовательский цвет подложки. */
    colorSurface?: string
    /** Цвет иконки в формате CSS; без него используется прежнее поведение. */
    colorIcon?: string
    corners?: BadgeCorners
    /** Text and icon size. */
    size?: BadgeSize
    iconPosition?: BadgeIconPosition
    iconUrl?: string
    iconName?: BadgeIconName
    /** Использовать увеличенную типографику для текста бейджа. */
    customLabelSize?: boolean
}

const ICON_SIZE = 16
// Badge 2XS: 14px is chosen to fit the 14px text line in an 18px badge with 2XS vertical padding.
// The exact icon layer size must still be validated against Figma.
const ICON_SIZE_2XS = 14

const renderErrorIcon = (iconSize: number, color: string) => (
    <ImageErrorIcon className={Styles.iconGlyph} style={{ width: iconSize, height: iconSize }} color={color} />
)

const renderNamedIcon = (name: SystemIconNames | undefined, iconSize: number, color: string) => {
    if (!name) return renderErrorIcon(iconSize, color)
    const IconComponent = getSystemIconComponent(name)
    if (!IconComponent) return renderErrorIcon(iconSize, color)
    return <IconComponent className={Styles.iconGlyph} style={{ width: iconSize, height: iconSize }} color={color} />
}

const resolvePalette = (kind: BadgeKind, isConstantDark: boolean, fill: BadgeFill) => {
    const transparent = isConstantDark ? TRANSPARENT_PALETTE_CONSTANT_DARK : TRANSPARENT_PALETTE
    const solid = isConstantDark ? SOLID_PALETTE_CONSTANT_DARK : SOLID_PALETTE
    const no = isConstantDark ? KIND_PALETTE_CONSTANT_DARK : KIND_PALETTE

    if (fill === 'solid') return solid[kind]
    if (fill === 'transparent') return transparent[kind]
    return no[kind]
}

const resolveStyles = (borderRadius: string, text: string, surfaceColor: string, style?: CSSProperties) => ({
    badge: {
        borderRadius,
        color: text,
        backgroundColor: surfaceColor,
        ...style
    } as CSSProperties
})

const resolveIconNode = (
    iconUrl: string | undefined,
    iconName: BadgeIconName | undefined,
    remoteIconFailed: boolean,
    iconColor: string,
    namedIcon: ReturnType<typeof renderNamedIcon>,
    onIconError: () => void
) => {
    if (iconUrl && !remoteIconFailed) {
        return (
            <IconLoader
                key={iconUrl}
                iconUrl={iconUrl}
                className={Styles.remoteIcon}
                style={{ color: iconColor }}
                onError={() => onIconError()}
                fallbackIcon={namedIcon}
            />
        )
    }
    if (iconName) return namedIcon
    return null
}

const renderPositionedIcon = (
    hasIcon: boolean,
    iconPosition: BadgeIconPosition,
    position: BadgeIconPosition,
    iconNode: ReturnType<typeof resolveIconNode>
) => {
    if (!hasIcon || iconPosition !== position) return null
    return (
        <span key={position} className={Styles.icon}>
            {iconNode}
        </span>
    )
}

const Badge = ({
    label,
    iconUrl,
    iconName,
    className,
    kind = 'default',
    surface = false,
    constantDark = false,
    contstantDark = false,
    fill: fillProp,
    colorText,
    colorSurface,
    colorIcon,
    corners = 'Circle',
    size = 'xs',
    iconPosition = 'left',
    style,
    customLabelSize = false,
    ...props
}: BadgeProps) => {
    const [remoteIconFailed, setRemoteIconFailed] = useState(false)

    useEffect(() => {
        setRemoteIconFailed(false)
    }, [iconUrl])

    const isConstantDark = constantDark || contstantDark
    const fill = fillProp ?? (surface ? 'transparent' : 'no')
    const palette = resolvePalette(kind, isConstantDark, fill)
    const text = colorText ?? palette.text
    const surfaceColor = fill === 'no' ? 'transparent' : (colorSurface ?? palette.surface)
    const { icon: iconColor } = palette
    const sizeClass = size === '2xs' ? Styles.size2Xs : size === 'xs' ? Styles.sizeXs : Styles.sizeM
    const iconSize = size === '2xs' ? ICON_SIZE_2XS : ICON_SIZE

    const namedIcon = useMemo(
        () => renderNamedIcon(iconName, iconSize, colorIcon ?? 'currentColor'),
        [iconName, iconSize, colorIcon]
    )

    const iconNode = resolveIconNode(iconUrl, iconName, remoteIconFailed, colorIcon ?? iconColor, namedIcon, () =>
        setRemoteIconFailed(true)
    )

    const hasIcon = Boolean(iconNode)
    const borderRadius = corners === 'Square' ? 'var(--corner-radius-xs)' : 'var(--corner-radius-round)'

    const { badge: badgeStyle } = resolveStyles(borderRadius, text, surfaceColor, style)

    return (
        <span
            className={clsx(
                Styles.badge,
                sizeClass,
                hasIcon ? Styles.hasIcon : Styles.noIcon,
                iconPosition === 'left' ? Styles.iconLeft : Styles.iconRight,
                className
            )}
            style={badgeStyle}
            {...props}
        >
            {renderPositionedIcon(hasIcon, iconPosition, 'left', iconNode)}
            <span className={size === '2xs' ? Styles.label2Xs : customLabelSize ? Styles.customLabelSize : Styles.label}>{label}</span>
            {renderPositionedIcon(hasIcon, iconPosition, 'right', iconNode)}
        </span>
    )
}

export default Badge
