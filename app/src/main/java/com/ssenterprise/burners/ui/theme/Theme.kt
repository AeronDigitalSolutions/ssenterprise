package com.ssenterprise.burners.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val ObsidianBg = Color(0xFF0A0E14)
val SurfaceCard = Color(0xFF10161F)
val SurfaceBorder = Color(0xFF1C2634)
val GasBlue = Color(0xFF38BDF8)
val OilAmber = Color(0xFFF59E0B)
val ChampagneGold = Color(0xFFD4AF7A)
val TextPrimary = Color(0xFFF8FAFC)
val TextSecondary = Color(0xFF94A3B8)
val TextMuted = Color(0xFF64748B)

private val DarkColorScheme = darkColorScheme(
    primary = GasBlue,
    secondary = OilAmber,
    background = ObsidianBg,
    surface = SurfaceCard,
    onPrimary = ObsidianBg,
    onSecondary = ObsidianBg,
    onBackground = TextPrimary,
    onSurface = TextPrimary,
    onSurfaceVariant = TextSecondary
)

@Composable
fun SSEnterpriseTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = DarkColorScheme,
        content = content
    )
}
